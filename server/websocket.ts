import { WebSocketServer, WebSocket } from "ws";
import { Server, IncomingMessage } from "http";
import { storage } from "./storage";
import { parse as parseCookie } from "cookie";

interface ConnectedUser {
  ws: WebSocket;
  userId: string;
}

interface ExtendedWebSocket extends WebSocket {
  userId?: string;
  isAlive?: boolean;
}

const connectedUsers = new Map<string, ConnectedUser>();

export function setupWebSocket(httpServer: Server, sessionStore: any) {
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  // Heartbeat to detect dead connections
  const interval = setInterval(() => {
    wss.clients.forEach((ws) => {
      const extWs = ws as ExtendedWebSocket;
      if (extWs.isAlive === false) {
        if (extWs.userId) {
          connectedUsers.delete(extWs.userId);
        }
        return ws.terminate();
      }
      extWs.isAlive = false;
      ws.ping();
    });
  }, 30000);

  wss.on("close", () => {
    clearInterval(interval);
  });

  wss.on("connection", async (ws: ExtendedWebSocket, req: IncomingMessage) => {
    ws.isAlive = true;
    ws.on("pong", () => {
      ws.isAlive = true;
    });

    ws.on("message", async (data) => {
      try {
        const message = JSON.parse(data.toString());

        switch (message.type) {
          case "auth":
            // Client sends their userId - we trust authenticated session
            // In production, validate against session cookie
            const userId = message.userId;
            if (userId) {
              ws.userId = userId;
              connectedUsers.set(userId, { ws, userId });
              ws.send(JSON.stringify({ type: "auth_success" }));
            } else {
              ws.send(JSON.stringify({ type: "error", message: "Invalid authentication" }));
            }
            break;

          case "send_message":
            if (!ws.userId) {
              ws.send(JSON.stringify({ type: "error", message: "Not authenticated" }));
              return;
            }

            const { conversationId, recipientId, content } = message;

            // Get or create conversation
            let conversation;
            if (conversationId) {
              conversation = await storage.getConversation(conversationId);
              // Verify user is a participant
              if (conversation && 
                  conversation.participant1Id !== ws.userId && 
                  conversation.participant2Id !== ws.userId) {
                ws.send(JSON.stringify({ type: "error", message: "Not authorized for this conversation" }));
                return;
              }
            } else if (recipientId) {
              conversation = await storage.getConversationByParticipants(ws.userId, recipientId);
              if (!conversation) {
                conversation = await storage.createConversation({
                  participant1Id: ws.userId,
                  participant2Id: recipientId,
                });
              }
            }

            if (!conversation) {
              ws.send(JSON.stringify({ type: "error", message: "Invalid conversation" }));
              return;
            }

            // Create message
            const newMessage = await storage.createMessage({
              conversationId: conversation.id,
              senderId: ws.userId,
              content,
            });

            // Send to sender
            ws.send(JSON.stringify({
              type: "new_message",
              message: newMessage,
              conversationId: conversation.id,
            }));

            // Send to recipient if online
            const otherUserId = conversation.participant1Id === ws.userId 
              ? conversation.participant2Id 
              : conversation.participant1Id;
            
            const recipientConnection = connectedUsers.get(otherUserId);
            if (recipientConnection && recipientConnection.ws.readyState === WebSocket.OPEN) {
              recipientConnection.ws.send(JSON.stringify({
                type: "new_message",
                message: newMessage,
                conversationId: conversation.id,
              }));
            }
            break;

          case "mark_read":
            if (!ws.userId) return;
            const { messageId } = message;
            await storage.markMessageAsRead(messageId);
            break;

          case "typing":
            if (!ws.userId) return;
            const { conversationId: typingConvId, isTyping } = message;
            const conv = await storage.getConversation(typingConvId);
            if (!conv) return;

            // Verify user is a participant
            if (conv.participant1Id !== ws.userId && conv.participant2Id !== ws.userId) {
              return;
            }

            const otherParticipant = conv.participant1Id === ws.userId 
              ? conv.participant2Id 
              : conv.participant1Id;
            
            const otherConnection = connectedUsers.get(otherParticipant);
            if (otherConnection && otherConnection.ws.readyState === WebSocket.OPEN) {
              otherConnection.ws.send(JSON.stringify({
                type: "typing",
                conversationId: typingConvId,
                userId: ws.userId,
                isTyping,
              }));
            }
            break;
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
        ws.send(JSON.stringify({ type: "error", message: "Invalid message format" }));
      }
    });

    ws.on("close", () => {
      if (ws.userId) {
        connectedUsers.delete(ws.userId);
      }
    });

    ws.on("error", (error) => {
      console.error("WebSocket error:", error);
      if (ws.userId) {
        connectedUsers.delete(ws.userId);
      }
    });
  });

  return wss;
}

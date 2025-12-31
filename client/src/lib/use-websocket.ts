import { useEffect, useRef, useState, useCallback } from "react";
import { useAuth } from "./auth-context";

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  read: boolean;
  createdAt: string;
}

interface WebSocketMessage {
  type: string;
  message?: Message;
  conversationId?: string;
  userId?: string;
  isTyping?: boolean;
  error?: string;
}

export function useWebSocket() {
  const { user } = useAuth();
  const wsRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [typingUsers, setTypingUsers] = useState<Map<string, boolean>>(new Map());
  const listenersRef = useRef<Map<string, Set<(msg: WebSocketMessage) => void>>>(new Map());

  useEffect(() => {
    if (!user) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
    wsRef.current = ws;

    ws.onopen = () => {
      // Authenticate
      ws.send(JSON.stringify({ type: "auth", userId: user.id }));
    };

    ws.onmessage = (event) => {
      try {
        const data: WebSocketMessage = JSON.parse(event.data);

        if (data.type === "auth_success") {
          setConnected(true);
        } else if (data.type === "new_message" && data.message) {
          setMessages((prev) => [...prev, data.message!]);
          // Notify listeners
          const listeners = listenersRef.current.get("new_message");
          if (listeners) {
            listeners.forEach((listener) => listener(data));
          }
        } else if (data.type === "typing") {
          setTypingUsers((prev) => {
            const next = new Map(prev);
            if (data.isTyping) {
              next.set(data.conversationId || "", true);
            } else {
              next.delete(data.conversationId || "");
            }
            return next;
          });
        }
      } catch (error) {
        console.error("WebSocket message parse error:", error);
      }
    };

    ws.onclose = () => {
      setConnected(false);
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    return () => {
      ws.close();
    };
  }, [user]);

  const sendMessage = useCallback((recipientId: string, content: string, conversationId?: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: "send_message",
        recipientId,
        conversationId,
        content,
      }));
    }
  }, []);

  const sendTypingIndicator = useCallback((conversationId: string, isTyping: boolean) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: "typing",
        conversationId,
        isTyping,
      }));
    }
  }, []);

  const markAsRead = useCallback((messageId: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: "mark_read",
        messageId,
      }));
    }
  }, []);

  const subscribe = useCallback((event: string, callback: (msg: WebSocketMessage) => void) => {
    if (!listenersRef.current.has(event)) {
      listenersRef.current.set(event, new Set());
    }
    listenersRef.current.get(event)!.add(callback);

    return () => {
      listenersRef.current.get(event)?.delete(callback);
    };
  }, []);

  return {
    connected,
    messages,
    typingUsers,
    sendMessage,
    sendTypingIndicator,
    markAsRead,
    subscribe,
  };
}

import { useState, useEffect } from "react";
import { useChat } from "@/lib/chat-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { X, Send, MessageCircle, Heart } from "lucide-react";

export function ChatWidget() {
  const { conversations, activeConversationId, setActiveConversation, sendMessage, toggleFriend } = useChat();
  const [isOpen, setIsOpen] = useState(false);
  const [messageInput, setMessageInput] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const count = conversations.reduce((sum, conv) => sum + conv.unreadCount, 0);
    setUnreadCount(count);
  }, [conversations]);

  const activeConversation = conversations.find(c => c.id === activeConversationId);

  const handleSendMessage = () => {
    if (messageInput.trim() && activeConversationId) {
      sendMessage(activeConversationId, messageInput);
      setMessageInput("");
    }
  };

  const handleToggleFriend = (conversationId: number) => {
    toggleFriend(conversationId);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 h-14 w-14 rounded-full bg-primary text-white shadow-lg hover:bg-primary/90 transition-all hover:scale-110 flex items-center justify-center relative"
        data-testid="chat-widget-toggle"
      >
        <MessageCircle className="h-6 w-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-2 -right-2 h-6 w-6 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>
    );
  }

  return (
    <Card className="fixed bottom-6 right-6 z-50 w-full max-w-sm shadow-2xl border-muted rounded-lg overflow-hidden" data-testid="chat-widget-open">
      <CardHeader className="bg-primary text-white p-4 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-lg">{activeConversation ? activeConversation.userName : "Messages"}</CardTitle>
        <button
          onClick={() => {
            setIsOpen(false);
            setActiveConversation(null);
          }}
          className="hover:opacity-80 transition"
        >
          <X className="h-5 w-5" />
        </button>
      </CardHeader>

      {!activeConversation ? (
        <CardContent className="p-4">
          <div className="space-y-2 mb-4">
            <h3 className="font-semibold text-sm text-muted-foreground">Your Friends</h3>
          </div>
          <ScrollArea className="h-96">
            <div className="space-y-2 pr-4">
              {conversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setActiveConversation(conv.id)}
                  className="w-full text-left p-3 rounded-lg hover:bg-muted transition"
                >
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={conv.userAvatar} />
                      <AvatarFallback>{conv.userName[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{conv.userName}</p>
                      <p className="text-xs text-muted-foreground truncate">{conv.lastMessage || "No messages yet"}</p>
                    </div>
                    {conv.unreadCount > 0 && (
                      <span className="h-2 w-2 rounded-full bg-primary shrink-0"></span>
                    )}
                  </div>
                </button>
              ))}
              {conversations.length === 0 && (
                <p className="text-center text-sm text-muted-foreground py-8">No conversations yet. Add friends to start chatting!</p>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      ) : (
        <>
          <div className="border-b bg-muted/30 p-4 flex items-center justify-between">
            <button
              onClick={() => setActiveConversation(null)}
              className="text-sm font-medium text-primary hover:underline"
            >
              ← Back
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">{activeConversation.userTitle}</span>
              <button
                onClick={() => handleToggleFriend(activeConversation.id)}
                className={`p-2 rounded-full transition ${
                  activeConversation.isFriend
                    ? "bg-red-100 text-red-600 hover:bg-red-200"
                    : "bg-primary/10 text-primary hover:bg-primary/20"
                }`}
              >
                <Heart className={`h-4 w-4 ${activeConversation.isFriend ? "fill-current" : ""}`} />
              </button>
            </div>
          </div>

          <ScrollArea className="h-80 p-4">
            <div className="space-y-4 pr-4">
              {activeConversation.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${msg.senderId === 1 ? "justify-end" : "justify-start"}`}
                >
                  {msg.senderId !== 1 && (
                    <Avatar className="h-8 w-8 shrink-0">
                      <AvatarImage src={msg.senderAvatar} />
                      <AvatarFallback>{msg.senderName[0]}</AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={`max-w-xs rounded-lg px-3 py-2 text-sm ${
                      msg.senderId === 1
                        ? "bg-primary text-white"
                        : "bg-muted text-foreground"
                    }`}
                  >
                    <p>{msg.content}</p>
                    <p className={`text-xs mt-1 ${msg.senderId === 1 ? "text-white/70" : "text-muted-foreground"}`}>
                      {msg.timestamp}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>

          <Separator />

          <div className="p-4 flex gap-2">
            <Input
              placeholder="Type a message..."
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter") {
                  handleSendMessage();
                }
              }}
              className="h-9"
            />
            <Button
              size="sm"
              onClick={handleSendMessage}
              disabled={!messageInput.trim()}
              className="h-9 w-9 p-0 bg-primary hover:bg-primary/90"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </>
      )}
    </Card>
  );
}

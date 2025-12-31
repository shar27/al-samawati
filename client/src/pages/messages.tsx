import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAuth } from "@/lib/auth-context";
import { useWebSocket } from "@/lib/use-websocket";
import { useState, useEffect, useRef } from "react";
import { Send, Search, Plus, Loader2, Circle } from "lucide-react";

interface User {
  id: string;
  name: string;
  title?: string;
  avatar?: string;
}

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  read: boolean;
  createdAt: string;
}

interface Conversation {
  id: string;
  participant1Id: string;
  participant2Id: string;
  otherUser: User | null;
  lastMessage?: Message;
  unreadCount: number;
}

export default function Messages() {
  const { user } = useAuth();
  const { connected, sendMessage: wsSendMessage, subscribe, typingUsers, sendTypingIndicator } = useWebSocket();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [showNewChat, setShowNewChat] = useState(false);
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    loadConversations();
    loadAvailableUsers();
  }, []);

  useEffect(() => {
    const unsubscribe = subscribe("new_message", (data) => {
      if (data.message) {
        if (data.conversationId === activeConversation?.id) {
          setMessages((prev) => [...prev, data.message!]);
        }
        loadConversations();
      }
    });
    return unsubscribe;
  }, [subscribe, activeConversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadConversations = async () => {
    try {
      const res = await fetch("/api/conversations", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setConversations(data);
      }
    } catch (error) {
      console.error("Failed to load conversations:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (conversationId: string) => {
    try {
      setLoadingMessages(true);
      const res = await fetch(`/api/conversations/${conversationId}/messages`, { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setMessages(data.reverse());
      }
    } catch (error) {
      console.error("Failed to load messages:", error);
    } finally {
      setLoadingMessages(false);
    }
  };

  const loadAvailableUsers = async () => {
    try {
      const res = await fetch("/api/users/search", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setAvailableUsers(data);
      }
    } catch (error) {
      console.error("Failed to load users:", error);
    }
  };

  const handleSelectConversation = (conv: Conversation) => {
    setActiveConversation(conv);
    loadMessages(conv.id);
  };

  const handleSendMessage = () => {
    if (!messageInput.trim() || !activeConversation?.otherUser) return;

    wsSendMessage(
      activeConversation.otherUser.id,
      messageInput,
      activeConversation.id
    );
    setMessageInput("");

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    sendTypingIndicator(activeConversation.id, false);
  };

  const handleInputChange = (value: string) => {
    setMessageInput(value);

    if (activeConversation) {
      sendTypingIndicator(activeConversation.id, true);

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      typingTimeoutRef.current = setTimeout(() => {
        sendTypingIndicator(activeConversation.id, false);
      }, 2000);
    }
  };

  const handleStartNewChat = async (recipientId: string) => {
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ recipientId }),
      });

      if (res.ok) {
        const newConv = await res.json();
        setShowNewChat(false);
        await loadConversations();
        const fullConv = conversations.find((c) => c.id === newConv.id);
        if (fullConv) {
          handleSelectConversation(fullConv);
        }
      }
    } catch (error) {
      console.error("Failed to start conversation:", error);
    }
  };

  const filteredConversations = conversations.filter((conv) =>
    conv.otherUser?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const isTyping = activeConversation && typingUsers.get(activeConversation.id);

  return (
    <div className="min-h-screen bg-background font-sans">
      <div className="container max-w-6xl px-4 md:px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold tracking-tight">Messages</h1>
            <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
              <Circle className={`h-2 w-2 ${connected ? "fill-green-500 text-green-500" : "fill-gray-400 text-gray-400"}`} />
              {connected ? "Connected" : "Connecting..."}
            </p>
          </div>
          <Dialog open={showNewChat} onOpenChange={setShowNewChat}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90" data-testid="button-new-chat">
                <Plus className="h-4 w-4 mr-2" />
                New Chat
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Start New Conversation</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                {availableUsers.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4">No other users found</p>
                ) : (
                  availableUsers.map((u) => (
                    <button
                      key={u.id}
                      onClick={() => handleStartNewChat(u.id)}
                      className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition"
                      data-testid={`button-start-chat-${u.id}`}
                    >
                      <Avatar>
                        <AvatarImage src={u.avatar} />
                        <AvatarFallback>{u.name[0]}</AvatarFallback>
                      </Avatar>
                      <div className="text-left">
                        <p className="font-medium">{u.name}</p>
                        <p className="text-sm text-muted-foreground">{u.title}</p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 h-[600px]">
          {/* Conversations List */}
          <Card className="border-muted lg:col-span-1">
            <CardHeader className="p-4">
              <CardTitle className="text-lg">Conversations</CardTitle>
              <div className="mt-4 relative">
                <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search conversations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 h-9"
                  data-testid="input-search-conversations"
                />
              </div>
            </CardHeader>
            <ScrollArea className="h-[480px]">
              <div className="p-4 space-y-2">
                {loading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : filteredConversations.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No conversations yet</p>
                ) : (
                  filteredConversations.map((conv) => (
                    <button
                      key={conv.id}
                      onClick={() => handleSelectConversation(conv)}
                      className={`w-full text-left p-3 rounded-lg transition ${
                        activeConversation?.id === conv.id
                          ? "bg-primary/10 border-primary"
                          : "hover:bg-muted border border-transparent"
                      }`}
                      data-testid={`button-conversation-${conv.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={conv.otherUser?.avatar} />
                          <AvatarFallback>{conv.otherUser?.name?.[0] || "?"}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{conv.otherUser?.name || "Unknown"}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {conv.lastMessage?.content || "No messages yet"}
                          </p>
                        </div>
                        {conv.unreadCount > 0 && (
                          <span className="h-2 w-2 rounded-full bg-primary shrink-0"></span>
                        )}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </ScrollArea>
          </Card>

          {/* Chat Area */}
          {activeConversation ? (
            <Card className="border-muted lg:col-span-2 flex flex-col">
              <CardHeader className="p-4 border-b">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={activeConversation.otherUser?.avatar} />
                    <AvatarFallback>{activeConversation.otherUser?.name?.[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-lg">{activeConversation.otherUser?.name}</CardTitle>
                    <p className="text-xs text-muted-foreground">{activeConversation.otherUser?.title}</p>
                  </div>
                </div>
              </CardHeader>

              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4 pr-4">
                  {loadingMessages ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="h-full flex items-center justify-center py-12">
                      <p className="text-center text-muted-foreground">
                        No messages yet. Start the conversation!
                      </p>
                    </div>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex gap-3 ${msg.senderId === user?.id ? "justify-end" : "justify-start"}`}
                      >
                        {msg.senderId !== user?.id && (
                          <Avatar className="h-8 w-8 shrink-0">
                            <AvatarImage src={activeConversation.otherUser?.avatar} />
                            <AvatarFallback>{activeConversation.otherUser?.name?.[0]}</AvatarFallback>
                          </Avatar>
                        )}
                        <div
                          className={`max-w-xs rounded-lg px-4 py-2 ${
                            msg.senderId === user?.id
                              ? "bg-primary text-white"
                              : "bg-muted text-foreground"
                          }`}
                        >
                          <p className="text-sm">{msg.content}</p>
                          <p className={`text-xs mt-1 ${msg.senderId === user?.id ? "text-white/70" : "text-muted-foreground"}`}>
                            {formatTime(msg.createdAt)}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                  {isTyping && (
                    <div className="flex gap-3">
                      <Avatar className="h-8 w-8 shrink-0">
                        <AvatarImage src={activeConversation.otherUser?.avatar} />
                        <AvatarFallback>{activeConversation.otherUser?.name?.[0]}</AvatarFallback>
                      </Avatar>
                      <div className="bg-muted rounded-lg px-4 py-2">
                        <p className="text-sm text-muted-foreground">typing...</p>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              <Separator />

              <div className="p-4 flex gap-2">
                <Input
                  placeholder="Type your message..."
                  value={messageInput}
                  onChange={(e) => handleInputChange(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      handleSendMessage();
                    }
                  }}
                  className="flex-1"
                  data-testid="input-message"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!messageInput.trim()}
                  className="bg-primary hover:bg-primary/90 text-white px-6"
                  data-testid="button-send-message"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="border-muted lg:col-span-2 flex items-center justify-center">
              <div className="text-center">
                <p className="text-muted-foreground text-lg">Select a conversation to start messaging</p>
                <p className="text-sm text-muted-foreground mt-2">or start a new chat</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

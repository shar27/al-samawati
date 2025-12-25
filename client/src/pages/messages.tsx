import { Navbar } from "@/components/layout/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useChat } from "@/lib/chat-context";
import { useState } from "react";
import { Send, Heart, Search } from "lucide-react";

export default function Messages() {
  const { conversations, activeConversationId, setActiveConversation, sendMessage, toggleFriend } = useChat();
  const [messageInput, setMessageInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const activeConversation = conversations.find(c => c.id === activeConversationId);
  const filteredConversations = conversations.filter(conv =>
    conv.userName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSendMessage = () => {
    if (messageInput.trim() && activeConversationId) {
      sendMessage(activeConversationId, messageInput);
      setMessageInput("");
    }
  };

  const handleToggleFriend = (conversationId: number) => {
    toggleFriend(conversationId);
  };

  return (
    <div className="min-h-screen bg-background font-sans">
      <Navbar />

      <div className="container max-w-6xl px-4 md:px-6 py-8">
        <h1 className="text-3xl font-display font-bold tracking-tight mb-8">Messages</h1>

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
                />
              </div>
            </CardHeader>
            <ScrollArea className="h-[480px]">
              <div className="p-4 space-y-2">
                {filteredConversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => setActiveConversation(conv.id)}
                    className={`w-full text-left p-3 rounded-lg transition ${
                      activeConversationId === conv.id
                        ? "bg-primary/10 border-primary"
                        : "hover:bg-muted border border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={conv.userAvatar} />
                        <AvatarFallback>{conv.userName[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{conv.userName}</p>
                        <p className="text-xs text-muted-foreground truncate">{conv.lastMessage || "No messages yet"}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{conv.lastMessageTime}</p>
                      </div>
                      {conv.unreadCount > 0 && (
                        <span className="h-2 w-2 rounded-full bg-primary shrink-0"></span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </ScrollArea>
          </Card>

          {/* Chat Area */}
          {activeConversation ? (
            <Card className="border-muted lg:col-span-2 flex flex-col">
              <CardHeader className="p-4 border-b">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{activeConversation.userName}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-1">{activeConversation.userTitle}</p>
                  </div>
                  <button
                    onClick={() => handleToggleFriend(activeConversation.id)}
                    className={`p-2 rounded-full transition ${
                      activeConversation.isFriend
                        ? "bg-red-100 text-red-600 hover:bg-red-200"
                        : "bg-primary/10 text-primary hover:bg-primary/20"
                    }`}
                  >
                    <Heart className={`h-5 w-5 ${activeConversation.isFriend ? "fill-current" : ""}`} />
                  </button>
                </div>
              </CardHeader>

              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4 pr-4">
                  {activeConversation.messages.length === 0 ? (
                    <div className="h-full flex items-center justify-center">
                      <p className="text-center text-muted-foreground">
                        No messages yet. Start the conversation!
                      </p>
                    </div>
                  ) : (
                    activeConversation.messages.map((msg) => (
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
                          className={`max-w-xs rounded-lg px-4 py-2 ${
                            msg.senderId === 1
                              ? "bg-primary text-white"
                              : "bg-muted text-foreground"
                          }`}
                        >
                          <p className="text-sm">{msg.content}</p>
                          <p className={`text-xs mt-1 ${msg.senderId === 1 ? "text-white/70" : "text-muted-foreground"}`}>
                            {msg.timestamp}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>

              <Separator />

              <div className="p-4 flex gap-2">
                <Input
                  placeholder="Type your message..."
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      handleSendMessage();
                    }
                  }}
                  className="flex-1"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!messageInput.trim()}
                  className="bg-primary hover:bg-primary/90 text-white px-6"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="border-muted lg:col-span-2 flex items-center justify-center">
              <div className="text-center">
                <p className="text-muted-foreground text-lg">Select a conversation to start messaging</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

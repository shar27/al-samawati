import React, { createContext, useState, useContext } from "react";

export interface Message {
  id: number;
  senderId: number;
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: string;
  read: boolean;
}

export interface Conversation {
  id: number;
  userId: number;
  userName: string;
  userTitle: string;
  userAvatar: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  messages: Message[];
  isFriend: boolean;
}

interface ChatContextType {
  conversations: Conversation[];
  activeConversationId: number | null;
  setActiveConversation: (id: number | null) => void;
  sendMessage: (conversationId: number, content: string) => void;
  toggleFriend: (conversationId: number) => void;
  startConversation: (user: any) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 1,
    userId: 101,
    userName: "Aisha Malik",
    userTitle: "Content Writer & Copywriter",
    userAvatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80",
    lastMessage: "Thanks for connecting! Would love to discuss collaboration opportunities.",
    lastMessageTime: "2 hours ago",
    unreadCount: 1,
    isFriend: true,
    messages: [
      {
        id: 1,
        senderId: 101,
        senderName: "Aisha Malik",
        senderAvatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80",
        content: "Hi! Thanks for connecting! Would love to discuss collaboration opportunities.",
        timestamp: "2 hours ago",
        read: false
      }
    ]
  },
  {
    id: 2,
    userId: 102,
    userName: "Omar Farooq",
    userTitle: "Digital Marketing Specialist",
    userAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80",
    lastMessage: "Let's catch up soon! 📞",
    lastMessageTime: "1 day ago",
    unreadCount: 0,
    isFriend: true,
    messages: [
      {
        id: 1,
        senderId: 102,
        senderName: "Omar Farooq",
        senderAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80",
        content: "Hey, how's everything going?",
        timestamp: "1 day ago",
        read: true
      },
      {
        id: 2,
        senderId: 1,
        senderName: "You",
        senderAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80",
        content: "All good! Been working on some exciting projects.",
        timestamp: "1 day ago",
        read: true
      },
      {
        id: 3,
        senderId: 102,
        senderName: "Omar Farooq",
        senderAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80",
        content: "Let's catch up soon! 📞",
        timestamp: "1 day ago",
        read: true
      }
    ]
  }
];

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [activeConversationId, setActiveConversation] = useState<number | null>(null);

  const sendMessage = (conversationId: number, content: string) => {
    setConversations(conversations.map(conv => {
      if (conv.id === conversationId) {
        const newMessage: Message = {
          id: conv.messages.length + 1,
          senderId: 1,
          senderName: "You",
          senderAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80",
          content,
          timestamp: "now",
          read: true
        };
        return {
          ...conv,
          messages: [...conv.messages, newMessage],
          lastMessage: content,
          lastMessageTime: "now"
        };
      }
      return conv;
    }));
  };

  const toggleFriend = (conversationId: number) => {
    setConversations(conversations.map(conv =>
      conv.id === conversationId
        ? { ...conv, isFriend: !conv.isFriend }
        : conv
    ));
  };

  const startConversation = (user: any) => {
    const exists = conversations.find(c => c.userId === user.id);
    if (exists) {
      setActiveConversation(exists.id);
      return;
    }

    const newConversation: Conversation = {
      id: Math.max(...conversations.map(c => c.id), 0) + 1,
      userId: user.id,
      userName: user.name,
      userTitle: user.title,
      userAvatar: user.image,
      lastMessage: "",
      lastMessageTime: "now",
      unreadCount: 0,
      isFriend: false,
      messages: []
    };
    setConversations([...conversations, newConversation]);
    setActiveConversation(newConversation.id);
  };

  return (
    <ChatContext.Provider value={{
      conversations,
      activeConversationId,
      setActiveConversation,
      sendMessage,
      toggleFriend,
      startConversation
    }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChat must be used within ChatProvider");
  }
  return context;
}

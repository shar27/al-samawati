import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Heart, MessageCircle, UserPlus, Briefcase, CheckCircle, Bell } from "lucide-react";
import { useState } from "react";

interface Notification {
  id: number;
  type: "like" | "comment" | "follow" | "job_application" | "endorsement" | "message";
  user: string;
  avatar: string;
  action: string;
  content?: string;
  timestamp: string;
  read: boolean;
}

export default function Notifications() {
  const [notifications] = useState<Notification[]>([
    {
      id: 1,
      type: "like",
      user: "Fatima Khan",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
      action: "liked your post",
      content: "Amazing article on Islamic finance in tech",
      timestamp: "2 hours ago",
      read: false
    },
    {
      id: 2,
      type: "follow",
      user: "Omar Hassan",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
      action: "started following you",
      timestamp: "5 hours ago",
      read: false
    },
    {
      id: 3,
      type: "comment",
      user: "Aisha Mohammad",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100",
      action: "commented on your post",
      content: "Great insights! Would love to discuss further.",
      timestamp: "1 day ago",
      read: true
    },
    {
      id: 4,
      type: "job_application",
      user: "Ahmed Ali",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100",
      action: "applied for your job",
      content: "Senior React Developer",
      timestamp: "1 day ago",
      read: true
    },
    {
      id: 5,
      type: "endorsement",
      user: "Mariam Ibrahim",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf0?w=100",
      action: "endorsed you for",
      content: "React",
      timestamp: "2 days ago",
      read: true
    },
    {
      id: 6,
      type: "message",
      user: "Hassan Karim",
      avatar: "https://images.unsplash.com/photo-1503227128917-7b3ba541e2fc?w=100",
      action: "sent you a message",
      content: "Hi! Are you interested in collaborating on a project?",
      timestamp: "3 days ago",
      read: true
    }
  ]);

  const getIcon = (type: string) => {
    switch (type) {
      case "like": return <Heart className="h-5 w-5 text-red-500" />;
      case "comment": return <MessageCircle className="h-5 w-5 text-blue-500" />;
      case "follow": return <UserPlus className="h-5 w-5 text-primary" />;
      case "job_application": return <Briefcase className="h-5 w-5 text-secondary" />;
      case "endorsement": return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "message": return <MessageCircle className="h-5 w-5 text-purple-500" />;
      default: return <Bell className="h-5 w-5" />;
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-background font-sans">
      <Navbar />

      <div className="container max-w-2xl px-4 md:px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold text-foreground mb-2">Notifications</h1>
          <p className="text-muted-foreground">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>

        <div className="space-y-0">
          {notifications.map((notification, idx) => (
            <div key={notification.id}>
              <Card className={`border-l-4 ${notification.read ? 'border-l-muted bg-background' : 'border-l-primary bg-primary/5'} rounded-none border-t-0 border-r-0 border-b`}>
                <CardContent className="p-4 flex items-start gap-4">
                  <Avatar className="h-12 w-12 shrink-0">
                    <AvatarImage src={notification.avatar} />
                    <AvatarFallback>{notification.user[0]}</AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm">
                          <span className="font-semibold">{notification.user}</span>{" "}
                          <span className="text-muted-foreground">{notification.action}</span>
                          {notification.content && (
                            <span className="font-semibold"> "{notification.content}"</span>
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">{notification.timestamp}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {getIcon(notification.type)}
                        {!notification.read && (
                          <div className="h-2 w-2 bg-primary rounded-full" />
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>

        {notifications.length === 0 && (
          <Card className="border-muted text-center py-12">
            <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No notifications yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Activity from your network will show up here
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}

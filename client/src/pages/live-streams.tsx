import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth-context";
import { MainNav } from "@/components/main-nav";
import { 
  Video, VideoOff, Users, Radio, Play, Eye, Clock, 
  Loader2, Plus, Send, MessageSquare, Settings
} from "lucide-react";

interface LiveStream {
  id: string;
  title: string;
  thumbnailUrl?: string;
  isLive: boolean;
  viewerCount: number;
  startedAt: string;
  endedAt?: string;
  streamer: {
    id: string;
    name: string;
    avatar?: string;
    title: string;
  };
}

interface ChatMessage {
  id: string;
  user: string;
  message: string;
  timestamp: Date;
}

export default function LiveStreams() {
  const { user } = useAuth();
  const [streams, setStreams] = useState<LiveStream[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStream, setSelectedStream] = useState<LiveStream | null>(null);
  const [showWatchDialog, setShowWatchDialog] = useState(false);
  const [showStartStreamDialog, setShowStartStreamDialog] = useState(false);
  const [streamTitle, setStreamTitle] = useState("");
  const [starting, setStarting] = useState(false);
  const [myStream, setMyStream] = useState<LiveStream | null>(null);
  
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadStreams();
    const interval = setInterval(loadStreams, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const loadStreams = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/live-streams", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setStreams(data);
        
        if (user) {
          const myCurrentStream = data.find((s: LiveStream) => s.streamer.id === user.id && s.isLive);
          setMyStream(myCurrentStream || null);
        }
      }
    } catch (error) {
      console.error("Failed to load streams:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartStream = async () => {
    try {
      setStarting(true);
      const res = await fetch("/api/live-streams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ title: streamTitle }),
      });
      
      if (res.ok) {
        const stream = await res.json();
        setMyStream(stream);
        setShowStartStreamDialog(false);
        setStreamTitle("");
        loadStreams();
      }
    } catch (error) {
      console.error("Failed to start stream:", error);
    } finally {
      setStarting(false);
    }
  };

  const handleEndStream = async () => {
    if (!myStream) return;
    
    try {
      const res = await fetch(`/api/live-streams/${myStream.id}/end`, {
        method: "POST",
        credentials: "include",
      });
      
      if (res.ok) {
        setMyStream(null);
        loadStreams();
      }
    } catch (error) {
      console.error("Failed to end stream:", error);
    }
  };

  const handleWatchStream = (stream: LiveStream) => {
    setSelectedStream(stream);
    setShowWatchDialog(true);
    setChatMessages([
      { id: "1", user: "System", message: `Welcome to ${stream.title}!`, timestamp: new Date() },
    ]);
    
    fetch(`/api/live-streams/${stream.id}/viewers`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ count: stream.viewerCount + 1 }),
    });
  };

  const handleSendMessage = () => {
    if (!newMessage.trim() || !user) return;
    
    setChatMessages(prev => [...prev, {
      id: Date.now().toString(),
      user: user.name,
      message: newMessage,
      timestamp: new Date(),
    }]);
    setNewMessage("");
  };

  const formatDuration = (startedAt: string) => {
    const start = new Date(startedAt);
    const now = new Date();
    const diff = Math.floor((now.getTime() - start.getTime()) / 1000);
    const hours = Math.floor(diff / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    const seconds = diff % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const formatViewers = (count: number) => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };

  return (
    <div className="min-h-screen bg-background">
      <MainNav />
      
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold flex items-center gap-3">
              <Radio className="h-8 w-8 text-red-500" />
              Live Streams
            </h1>
            <p className="text-muted-foreground mt-1">
              Watch and broadcast Islamic lectures, Quran recitations, and community events
            </p>
          </div>
          {myStream ? (
            <div className="flex items-center gap-3">
              <Badge variant="destructive" className="animate-pulse">
                <Radio className="h-3 w-3 mr-1" />
                LIVE
              </Badge>
              <Button 
                variant="outline"
                onClick={handleEndStream}
                data-testid="button-end-stream"
              >
                <VideoOff className="h-4 w-4 mr-2" />
                End Stream
              </Button>
            </div>
          ) : (
            <Button 
              onClick={() => setShowStartStreamDialog(true)}
              className="bg-red-600 hover:bg-red-700"
              data-testid="button-go-live"
            >
              <Video className="h-4 w-4 mr-2" />
              Go Live
            </Button>
          )}
        </div>

        {myStream && (
          <Card className="mb-8 border-red-500/50 bg-red-500/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-24 bg-black rounded-lg flex items-center justify-center">
                    <Video className="h-8 w-8 text-red-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{myStream.title}</h3>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                      <span className="flex items-center gap-1">
                        <Eye className="h-4 w-4" />
                        {formatViewers(myStream.viewerCount)} watching
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {formatDuration(myStream.startedAt)}
                      </span>
                    </div>
                  </div>
                </div>
                <Badge variant="destructive" className="animate-pulse">
                  <Radio className="h-3 w-3 mr-1" />
                  LIVE
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                Your stream is live! Share the link with your audience. In a production environment, 
                this would connect to a media server like WebRTC or RTMP.
              </p>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="live" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:w-[300px]">
            <TabsTrigger value="live" data-testid="tab-live">
              <Radio className="h-4 w-4 mr-2" />
              Live Now
            </TabsTrigger>
            <TabsTrigger value="upcoming" data-testid="tab-upcoming">
              <Clock className="h-4 w-4 mr-2" />
              Upcoming
            </TabsTrigger>
          </TabsList>

          <TabsContent value="live" className="space-y-6">
            {loading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : streams.filter(s => s.isLive).length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                  <Video className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Live Streams</h3>
                  <p className="text-muted-foreground max-w-md">
                    There are no live streams at the moment. Check back later or start your own stream!
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {streams.filter(s => s.isLive).map(stream => (
                  <Card 
                    key={stream.id} 
                    className="overflow-hidden cursor-pointer hover:border-primary/50 transition-colors group"
                    onClick={() => handleWatchStream(stream)}
                    data-testid={`stream-${stream.id}`}
                  >
                    <div className="relative aspect-video bg-black">
                      {stream.thumbnailUrl ? (
                        <img 
                          src={stream.thumbnailUrl} 
                          alt={stream.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20">
                          <Video className="h-12 w-12 text-muted-foreground" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Play className="h-12 w-12 text-white" />
                      </div>
                      <Badge 
                        variant="destructive" 
                        className="absolute top-2 left-2 animate-pulse"
                      >
                        <Radio className="h-3 w-3 mr-1" />
                        LIVE
                      </Badge>
                      <div className="absolute bottom-2 left-2 flex items-center gap-2 text-white text-sm">
                        <span className="bg-black/60 px-2 py-0.5 rounded flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {formatViewers(stream.viewerCount)}
                        </span>
                        <span className="bg-black/60 px-2 py-0.5 rounded">
                          {formatDuration(stream.startedAt)}
                        </span>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={stream.streamer.avatar} />
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {stream.streamer.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold truncate">{stream.title}</h3>
                          <p className="text-sm text-muted-foreground truncate">
                            {stream.streamer.name}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="upcoming" className="space-y-6">
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Clock className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Scheduled Streams</h3>
                <p className="text-muted-foreground max-w-md">
                  Stream scheduling will be available in a future update.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <Dialog open={showStartStreamDialog} onOpenChange={setShowStartStreamDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Start Live Stream</DialogTitle>
            <DialogDescription>
              Go live and share your knowledge with the community
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="stream-title">Stream Title</Label>
              <Input
                id="stream-title"
                placeholder="e.g., Friday Khutbah, Quran Recitation"
                value={streamTitle}
                onChange={(e) => setStreamTitle(e.target.value)}
                data-testid="input-stream-title"
              />
            </div>
            <div className="p-3 bg-muted rounded-lg text-sm text-muted-foreground">
              <p className="font-medium mb-2">Note:</p>
              <p>
                This is a demo implementation. In production, this would integrate with 
                WebRTC, RTMP, or a service like Mux/Cloudflare Stream for actual video streaming.
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setShowStartStreamDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleStartStream} 
              disabled={starting || !streamTitle}
              className="bg-red-600 hover:bg-red-700"
              data-testid="button-confirm-start-stream"
            >
              {starting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Video className="h-4 w-4 mr-2" />}
              Go Live
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showWatchDialog} onOpenChange={setShowWatchDialog}>
        <DialogContent className="sm:max-w-4xl h-[80vh] p-0">
          <div className="flex flex-col h-full">
            <div className="relative aspect-video bg-black flex-shrink-0">
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20">
                <div className="text-center">
                  <Video className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Stream video would appear here
                  </p>
                </div>
              </div>
              <Badge 
                variant="destructive" 
                className="absolute top-4 left-4 animate-pulse"
              >
                <Radio className="h-3 w-3 mr-1" />
                LIVE
              </Badge>
              <div className="absolute bottom-4 left-4 flex items-center gap-2 text-white text-sm">
                <span className="bg-black/60 px-2 py-1 rounded flex items-center gap-1">
                  <Eye className="h-3 w-3" />
                  {selectedStream && formatViewers(selectedStream.viewerCount)}
                </span>
              </div>
            </div>
            
            <div className="p-4 border-b">
              <div className="flex items-center gap-4">
                <Avatar>
                  <AvatarImage src={selectedStream?.streamer.avatar} />
                  <AvatarFallback>{selectedStream?.streamer.name?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold">{selectedStream?.title}</h3>
                  <p className="text-sm text-muted-foreground">{selectedStream?.streamer.name}</p>
                </div>
              </div>
            </div>
            
            <div className="flex-1 flex flex-col min-h-0">
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {chatMessages.map(msg => (
                  <div key={msg.id} className="flex gap-2 text-sm">
                    <span className="font-medium text-primary">{msg.user}:</span>
                    <span className="text-muted-foreground">{msg.message}</span>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
              
              <div className="p-4 border-t flex gap-2">
                <Input
                  placeholder="Send a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                  data-testid="input-chat-message"
                />
                <Button 
                  size="icon" 
                  onClick={handleSendMessage}
                  data-testid="button-send-chat"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

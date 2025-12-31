import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, MessageCircle, Heart, Share2, Play } from "lucide-react";

interface LiveStreamProps {
  streamer: {
    name: string;
    avatar: string;
    title: string;
  };
  viewerCount: number;
  title: string;
  thumbnail: string;
}

export function LiveStreamCard({ streamer, viewerCount, title, thumbnail }: LiveStreamProps) {
  return (
    <Card className="border-muted hover:border-primary/30 transition-colors overflow-hidden">
      <div className="relative aspect-video bg-black group cursor-pointer">
        <img 
          src={thumbnail} 
          alt={title} 
          className="w-full h-full object-cover opacity-80 group-hover:opacity-60 transition-opacity"
        />
        <div className="absolute top-4 left-4 z-10">
          <Badge variant="destructive" className="animate-pulse bg-red-600 text-white border-none font-bold">
            LIVE
          </Badge>
        </div>
        <div className="absolute top-4 right-4 z-10 flex items-center gap-1 bg-black/60 px-2 py-1 rounded text-white text-xs">
          <Users className="h-3 w-3" />
          <span>{viewerCount}</span>
        </div>
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="h-16 w-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border-2 border-white">
            <Play className="h-8 w-8 text-white fill-white ml-1" />
          </div>
        </div>
      </div>
      
      <CardContent className="p-4">
        <div className="flex gap-3">
          <Avatar className="h-10 w-10 border-2 border-red-500 p-[2px]">
            <AvatarImage src={streamer.avatar} className="rounded-full" />
            <AvatarFallback>{streamer.name[0]}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-base leading-tight truncate">{title}</h3>
            <p className="text-sm text-muted-foreground truncate">{streamer.name} • {streamer.title}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4 mt-4">
          <Button variant="ghost" size="sm" className="flex-1 gap-2 text-muted-foreground hover:text-red-500">
            <Heart className="h-4 w-4" />
            Like
          </Button>
          <Button variant="ghost" size="sm" className="flex-1 gap-2 text-muted-foreground hover:text-primary">
            <MessageCircle className="h-4 w-4" />
            Chat
          </Button>
          <Button variant="ghost" size="sm" className="flex-1 gap-2 text-muted-foreground hover:text-primary">
            <Share2 className="h-4 w-4" />
            Share
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

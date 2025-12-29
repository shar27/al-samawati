import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Share2 } from "lucide-react";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Reaction {
  type: "like" | "love" | "interesting" | "celebrate";
  label: string;
  icon: React.ReactNode;
  color: string;
}

const reactions: Reaction[] = [
  { type: "like", label: "Like", icon: "👍", color: "text-blue-500" },
  { type: "love", label: "Love", icon: "❤️", color: "text-red-500" },
  { type: "interesting", label: "Interesting", icon: "💡", color: "text-yellow-500" },
  { type: "celebrate", label: "Celebrate", icon: "🎉", color: "text-purple-500" },
];

interface AdvancedReactionsProps {
  onReact?: (type: string) => void;
  likeCount?: number;
  commentCount?: number;
  shareCount?: number;
  currentReaction?: string;
}

export function AdvancedReactions({
  onReact,
  likeCount = 0,
  commentCount = 0,
  shareCount = 0,
  currentReaction,
}: AdvancedReactionsProps) {
  const [myReaction, setMyReaction] = useState<string | null>(currentReaction || null);

  const handleReact = (reactionType: string) => {
    setMyReaction(myReaction === reactionType ? null : reactionType);
    onReact?.(reactionType);
  };

  const currentReactionObj = reactions.find(r => r.type === myReaction);

  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      {/* Reaction Button with Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className={`flex items-center gap-2 ${myReaction ? "text-primary" : ""}`}
          >
            {myReaction ? (
              <span className="text-lg">{currentReactionObj?.icon}</span>
            ) : (
              <Heart className="h-4 w-4" />
            )}
            {likeCount > 0 && <span>{likeCount}</span>}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48">
          {reactions.map((reaction) => (
            <DropdownMenuItem
              key={reaction.type}
              onClick={() => handleReact(reaction.type)}
              className="cursor-pointer flex items-center gap-2"
            >
              <span className="text-xl">{reaction.icon}</span>
              <span>{reaction.label}</span>
              {myReaction === reaction.type && (
                <span className="ml-auto text-primary">✓</span>
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Comment Button */}
      <Button variant="ghost" size="sm" className="flex items-center gap-2">
        <MessageCircle className="h-4 w-4" />
        {commentCount > 0 && <span>{commentCount}</span>}
      </Button>

      {/* Share Button */}
      <Button variant="ghost" size="sm" className="flex items-center gap-2">
        <Share2 className="h-4 w-4" />
        {shareCount > 0 && <span>{shareCount}</span>}
      </Button>
    </div>
  );
}

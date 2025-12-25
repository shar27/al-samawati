import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Heart, MessageCircle, Share2, Image as ImageIcon, Link as LinkIcon, FileText } from "lucide-react";
import { useState } from "react";

interface Post {
  id: number;
  author: {
    name: string;
    title: string;
    avatar: string;
  };
  timestamp: string;
  content: string;
  engagement: {
    likes: number;
    comments: number;
    shares: number;
  };
  liked?: boolean;
}

const INITIAL_POSTS: Post[] = [
  {
    id: 1,
    author: {
      name: "Fatima Zahra",
      title: "Educational Consultant • Founder",
      avatar: "https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80"
    },
    timestamp: "2 hours ago",
    content: "Excited to announce that we're launching a new scholarship program for underprivileged Muslim youth interested in STEM. If you know anyone who could benefit, please share. Together, we can build a more equitable future for our Ummah. 🌟",
    engagement: {
      likes: 247,
      comments: 42,
      shares: 18
    },
    liked: false
  },
  {
    id: 2,
    author: {
      name: "Ahmed Hassan",
      title: "Senior Full Stack Developer",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80"
    },
    timestamp: "5 hours ago",
    content: "Just finished a beautiful project for a local charity organization. Alhamdulillah, it's amazing to use my skills to serve the community. If you need web development work and want to work with someone who prioritizes ethical practices, let's connect!",
    engagement: {
      likes: 189,
      comments: 28,
      shares: 12
    },
    liked: false
  },
  {
    id: 3,
    author: {
      name: "Yusuf Al-Fayed",
      title: "Legal Consultant • Islamic Finance Expert",
      avatar: "https://images.unsplash.com/photo-1556157382-97eda2d62296?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80"
    },
    timestamp: "1 day ago",
    content: "Starting a weekly Q&A series on Islamic financing principles for entrepreneurs. Many Muslims want to start businesses but are unsure how to ensure they're halal-compliant. Looking forward to breaking down complex concepts into simple, actionable guidance.",
    engagement: {
      likes: 412,
      comments: 67,
      shares: 34
    },
    liked: false
  }
];

export default function Feed() {
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [postContent, setPostContent] = useState("");
  const [currentUser] = useState(() => {
    const user = localStorage.getItem("currentUser");
    return user ? JSON.parse(user) : null;
  });

  const handleCreatePost = () => {
    if (!postContent.trim() || !currentUser) return;

    const newPost: Post = {
      id: posts.length + 1,
      author: {
        name: currentUser.name,
        title: currentUser.title,
        avatar: currentUser.avatar
      },
      timestamp: "now",
      content: postContent,
      engagement: {
        likes: 0,
        comments: 0,
        shares: 0
      },
      liked: false
    };

    setPosts([newPost, ...posts]);
    setPostContent("");
  };

  const toggleLike = (postId: number) => {
    setPosts(posts.map(post => 
      post.id === postId 
        ? {
            ...post,
            liked: !post.liked,
            engagement: {
              ...post.engagement,
              likes: post.liked ? post.engagement.likes - 1 : post.engagement.likes + 1
            }
          }
        : post
    ));
  };

  if (!currentUser) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background font-sans">
      <Navbar />

      <div className="container max-w-2xl px-4 md:px-6 py-8">
        {/* Create Post Card */}
        <Card className="mb-6 border-muted">
          <CardContent className="p-6">
            <div className="flex gap-4">
              <Avatar className="h-12 w-12 shrink-0">
                <AvatarImage src={currentUser.avatar} />
                <AvatarFallback>{currentUser.name[0]}</AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-3">
                <Textarea
                  placeholder="Share your thoughts, projects, or opportunities with the community..."
                  className="resize-none min-h-[100px] focus-visible:ring-primary"
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                />
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    <button className="p-2 hover:bg-muted rounded-full transition text-muted-foreground hover:text-foreground">
                      <ImageIcon className="h-5 w-5" />
                    </button>
                    <button className="p-2 hover:bg-muted rounded-full transition text-muted-foreground hover:text-foreground">
                      <LinkIcon className="h-5 w-5" />
                    </button>
                    <button className="p-2 hover:bg-muted rounded-full transition text-muted-foreground hover:text-foreground">
                      <FileText className="h-5 w-5" />
                    </button>
                  </div>
                  <Button 
                    onClick={handleCreatePost}
                    disabled={!postContent.trim()}
                    className="px-6 bg-primary hover:bg-primary/90 text-white"
                  >
                    Post
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Posts Feed */}
        <div className="space-y-6">
          {posts.map((post) => (
            <Card key={post.id} className="border-muted hover:border-primary/30 transition-colors">
              <CardContent className="p-6">
                <div className="flex gap-4 mb-4">
                  <Avatar className="h-12 w-12 shrink-0">
                    <AvatarImage src={post.author.avatar} />
                    <AvatarFallback>{post.author.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-foreground">{post.author.name}</h3>
                        <p className="text-xs text-muted-foreground">{post.author.title}</p>
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">{post.timestamp}</span>
                    </div>
                  </div>
                </div>

                <p className="text-foreground leading-relaxed mb-4 whitespace-pre-wrap">{post.content}</p>

                <Separator className="my-4" />

                <div className="flex justify-between text-xs text-muted-foreground mb-4">
                  <span>{post.engagement.likes} likes</span>
                  <div className="flex gap-4">
                    <span>{post.engagement.comments} comments</span>
                    <span>{post.engagement.shares} shares</span>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="flex justify-around">
                  <button 
                    onClick={() => toggleLike(post.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-full transition ${
                      post.liked 
                        ? 'text-red-500 hover:bg-red-50' 
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${post.liked ? 'fill-red-500' : ''}`} />
                    <span className="text-sm font-medium">Like</span>
                  </button>
                  <button className="flex items-center gap-2 px-3 py-2 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition">
                    <MessageCircle className="h-4 w-4" />
                    <span className="text-sm font-medium">Comment</span>
                  </button>
                  <button className="flex items-center gap-2 px-3 py-2 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition">
                    <Share2 className="h-4 w-4" />
                    <span className="text-sm font-medium">Share</span>
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

import { ShareToLinkedin } from "@/components/share-to-linkedin";
import { LiveStreamCard } from "@/components/live-stream-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Heart, MessageCircle, Share2, Image as ImageIcon, Link as LinkIcon, FileText, Linkedin, Bell, MessageSquare, Users, Settings, Video } from "lucide-react";
import { useState, useEffect } from "react";

interface Comment {
  id: number;
  authorName: string;
  authorAvatar: string;
  content: string;
  timestamp: string;
}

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
  commentList?: Comment[];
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
      comments: 2,
      shares: 18
    },
    liked: false,
    commentList: [
      {
        id: 1,
        authorName: "Ahmed Hassan",
        authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80",
        content: "This is amazing! We need more initiatives like this.",
        timestamp: "1 hour ago"
      }
    ]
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
      comments: 1,
      shares: 12
    },
    liked: false,
    commentList: []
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
      comments: 0,
      shares: 34
    },
    liked: false,
    commentList: []
  }
];

const MOCK_NOTIFICATIONS = [
  { id: 1, type: "like", user: "Aisha Khan", icon: "❤️" },
  { id: 2, type: "comment", user: "Omar Ibrahim", icon: "💬" },
  { id: 3, type: "follow", user: "Zainab Ali", icon: "👤" },
  { id: 4, type: "application", user: "New job application", icon: "💼" },
  { id: 5, type: "endorsement", user: "You were endorsed for React", icon: "⭐" },
];

const MOCK_GROUPS = [
  { id: 1, name: "Tech & Innovation", members: "12.5K" },
  { id: 2, name: "Islamic Finance", members: "8.3K" },
  { id: 3, name: "Muslim Entrepreneurs", members: "15.2K" },
  { id: 4, name: "Women in Tech", members: "6.8K" },
];

export default function Feed() {
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [postContent, setPostContent] = useState("");
  const [expandedComments, setExpandedComments] = useState<Set<number>>(new Set());
  const [commentInputs, setCommentInputs] = useState<{ [key: number]: string }>({});
  const [showLinkedinShare, setShowLinkedinShare] = useState(false);
  const [sharePostContent, setSharePostContent] = useState("");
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
      liked: false,
      commentList: []
    };

    setPosts([newPost, ...posts]);
    setPostContent("");
  };

  const handleShareToLinkedin = (content: string) => {
    setSharePostContent(content);
    setShowLinkedinShare(true);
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

  const toggleCommentSection = (postId: number) => {
    const newExpanded = new Set(expandedComments);
    if (newExpanded.has(postId)) {
      newExpanded.delete(postId);
    } else {
      newExpanded.add(postId);
    }
    setExpandedComments(newExpanded);
  };

  const handleAddComment = (postId: number) => {
    const commentText = commentInputs[postId]?.trim();
    if (!commentText || !currentUser) return;

    setPosts(posts.map(post => {
      if (post.id === postId) {
        const newComment: Comment = {
          id: (post.commentList?.length || 0) + 1,
          authorName: currentUser.name,
          authorAvatar: currentUser.avatar,
          content: commentText,
          timestamp: "now"
        };

        return {
          ...post,
          commentList: [...(post.commentList || []), newComment],
          engagement: {
            ...post.engagement,
            comments: post.engagement.comments + 1
          }
        };
      }
      return post;
    }));

    setCommentInputs({ ...commentInputs, [postId]: "" });
  };

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Top Navbar */}
      <div className="sticky top-0 z-50 bg-background border-b border-muted px-4 py-3">
        <div className="container max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-display font-bold text-primary">UmmahConnect</h1>
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-muted rounded-full transition relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <button className="p-2 hover:bg-muted rounded-full transition">
              <MessageSquare className="h-5 w-5" />
            </button>
            <button className="p-2 hover:bg-muted rounded-full transition">
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* 3-Column Layout */}
      <div className="container max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-12 gap-6">
          
          {/* LEFT SIDEBAR - Profile & Groups */}
          <div className="col-span-3 space-y-4">
            {/* Profile Card */}
            <Card className="border-muted overflow-hidden">
              <div className="h-24 bg-gradient-to-r from-primary to-secondary"></div>
              <CardContent className="p-4 relative">
                <div className="flex flex-col items-center -mt-12 mb-4">
                  <Avatar className="h-20 w-20 border-4 border-background">
                    <AvatarImage src={currentUser?.avatar} />
                    <AvatarFallback>{currentUser?.name?.[0]}</AvatarFallback>
                  </Avatar>
                </div>
                <h3 className="font-bold text-center">{currentUser?.name}</h3>
                <p className="text-xs text-muted-foreground text-center">{currentUser?.title}</p>
                <Separator className="my-3" />
                <div className="grid grid-cols-2 gap-2 text-center text-xs">
                  <div>
                    <p className="font-bold">247</p>
                    <p className="text-muted-foreground">Connections</p>
                  </div>
                  <div>
                    <p className="font-bold">15</p>
                    <p className="text-muted-foreground">Following</p>
                  </div>
                </div>
                <Button className="w-full mt-4 bg-primary hover:bg-primary/90">View Profile</Button>
              </CardContent>
            </Card>

            {/* Groups Card */}
            <Card className="border-muted">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Groups
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {MOCK_GROUPS.map((group) => (
                  <button key={group.id} className="w-full text-left hover:bg-muted p-2 rounded transition">
                    <p className="text-sm font-medium">{group.name}</p>
                    <p className="text-xs text-muted-foreground">{group.members} members</p>
                  </button>
                ))}
                <Button variant="outline" className="w-full mt-2">View All Groups</Button>
              </CardContent>
            </Card>
          </div>

          {/* CENTER - FEED */}
          <div className="col-span-6 space-y-6">
            {/* Create Post Card */}
            <Card className="border-muted">
              <CardContent className="p-6">
                <div className="flex gap-4">
                  <Avatar className="h-12 w-12 shrink-0">
                    <AvatarImage src={currentUser?.avatar} />
                    <AvatarFallback>{currentUser?.name?.[0]}</AvatarFallback>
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
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                          onClick={() => alert("Starting Live Stream... (Requires Backend Upgrade)")}
                        >
                          <Video className="h-4 w-4 mr-2" />
                          Go Live
                        </Button>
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
                </div>
              </CardContent>
            </Card>

            {/* Live Streams Section */}
            <div className="flex gap-4 overflow-x-auto pb-2 -mx-2 px-2 snap-x">
              <div className="min-w-[300px] snap-center">
                <LiveStreamCard 
                  streamer={{
                    name: "Sheikh Ahmed",
                    title: "Imam & Scholar",
                    avatar: "https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80"
                  }}
                  viewerCount={1240}
                  title="Weekly Tafseer Session: Surah Al-Kahf"
                  thumbnail="https://images.unsplash.com/photo-1609599006353-e629aaabfeae?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
                />
              </div>
              <div className="min-w-[300px] snap-center">
                <LiveStreamCard 
                  streamer={{
                    name: "Tech Meetup Group",
                    title: "Community Event",
                    avatar: "https://images.unsplash.com/photo-1556157382-97eda2d62296?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80"
                  }}
                  viewerCount={85}
                  title="Halal Fintech: Future Trends Panel"
                  thumbnail="https://images.unsplash.com/photo-1543269865-cbf427effbad?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
                />
              </div>
            </div>

            {/* Posts Feed with Infinite Scroll */}
            <div className="space-y-6" style={{ maxHeight: 'calc(100vh - 200px)', overflowY: 'auto' }}>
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

                    <div className="flex justify-around mb-4">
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
                      <button 
                        onClick={() => toggleCommentSection(post.id)}
                        className="flex items-center gap-2 px-3 py-2 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span className="text-sm font-medium">Comment</span>
                      </button>
                      <button 
                        onClick={() => handleShareToLinkedin(post.content)}
                        className="flex items-center gap-2 px-3 py-2 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition"
                      >
                        <Linkedin className="h-4 w-4" />
                        <span className="text-sm font-medium">LinkedIn</span>
                      </button>
                    </div>

                    {/* Comments Section */}
                    {expandedComments.has(post.id) && (
                      <>
                        <Separator className="my-4" />
                        <div className="space-y-4">
                          {/* Existing Comments */}
                          {post.commentList && post.commentList.length > 0 && (
                            <div className="space-y-3 mb-4">
                              {post.commentList.map((comment) => (
                                <div key={comment.id} className="flex gap-3">
                                  <Avatar className="h-8 w-8 shrink-0">
                                    <AvatarImage src={comment.authorAvatar} />
                                    <AvatarFallback>{comment.authorName[0]}</AvatarFallback>
                                  </Avatar>
                                  <div className="flex-1">
                                    <div className="bg-muted rounded-lg px-3 py-2">
                                      <p className="font-medium text-sm">{comment.authorName}</p>
                                      <p className="text-sm text-foreground">{comment.content}</p>
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-1">{comment.timestamp}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Add Comment */}
                          <div className="flex gap-3">
                            <Avatar className="h-8 w-8 shrink-0">
                              <AvatarImage src={currentUser?.avatar} />
                              <AvatarFallback>{currentUser?.name?.[0]}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 flex gap-2">
                              <Input
                                placeholder="Write a comment..."
                                value={commentInputs[post.id] || ""}
                                onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                                onKeyPress={(e) => {
                                  if (e.key === "Enter") {
                                    handleAddComment(post.id);
                                  }
                                }}
                                className="h-9"
                              />
                              <Button
                                size="sm"
                                onClick={() => handleAddComment(post.id)}
                                disabled={!commentInputs[post.id]?.trim()}
                                className="bg-primary hover:bg-primary/90 text-white px-4"
                              >
                                Post
                              </Button>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* RIGHT SIDEBAR - Notifications & Quick Links */}
          <div className="col-span-3 space-y-4">
            {/* Notifications Card */}
            <Card className="border-muted">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  Updates
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {MOCK_NOTIFICATIONS.map((notif) => (
                  <button key={notif.id} className="w-full text-left hover:bg-muted p-2 rounded transition">
                    <p className="text-sm">{notif.icon} {notif.user}</p>
                    <p className="text-xs text-muted-foreground">a few moments ago</p>
                  </button>
                ))}
                <Button variant="outline" className="w-full">View All</Button>
              </CardContent>
            </Card>

            {/* Suggestions Card */}
            <Card className="border-muted">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">People You May Know</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={`https://images.unsplash.com/photo-${1500000000000 + i}?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80`} />
                      <AvatarFallback>U{i}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">Professional {i}</p>
                      <p className="text-xs text-muted-foreground truncate">Tech Expert</p>
                    </div>
                    <Button size="sm" variant="outline">+</Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* LinkedIn Share Modal */}
      {showLinkedinShare && (
        <ShareToLinkedin
          postContent={sharePostContent}
          onClose={() => setShowLinkedinShare(false)}
          onShare={() => {
            setShowLinkedinShare(false);
            alert("Post shared to LinkedIn! (Demo: In production, this would use LinkedIn API)");
          }}
        />
      )}
    </div>
  );
}

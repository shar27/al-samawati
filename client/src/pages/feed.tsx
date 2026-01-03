import { ShareToLinkedin } from "@/components/share-to-linkedin";
import { LiveStreamCard } from "@/components/live-stream-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Heart, MessageCircle, Share2, Image as ImageIcon, Link as LinkIcon, FileText, Bell, MessageSquare, Users, Settings, Video, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { postsAPI, commentsAPI, reactionsAPI, notificationsAPI } from "@/lib/api";
import { MainNav } from "@/components/main-nav";

interface Author {
  id: string;
  name: string;
  title: string;
  avatar: string | null;
}

interface Comment {
  id: string;
  authorId: string;
  content: string;
  createdAt: string;
  author?: Author;
}

interface Post {
  id: string;
  authorId: string;
  content: string;
  imageUrl?: string | null;
  createdAt: string;
  author?: Author;
  comments: Comment[];
  reactions: { id: string; userId: string; type: string }[];
  likeCount: number;
  commentCount: number;
  liked: boolean;
}

const MOCK_GROUPS = [
  { id: 1, name: "Tech & Innovation", members: "12.5K" },
  { id: 2, name: "Islamic Finance", members: "8.3K" },
  { id: 3, name: "Muslim Entrepreneurs", members: "15.2K" },
  { id: 4, name: "Women in Tech", members: "6.8K" },
];

export default function Feed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [postContent, setPostContent] = useState("");
  const [posting, setPosting] = useState(false);
  const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set());
  const [commentInputs, setCommentInputs] = useState<{ [key: string]: string }>({});
  const [showLinkedinShare, setShowLinkedinShare] = useState(false);
  const [sharePostContent, setSharePostContent] = useState("");
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    loadPosts();
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const [notifs, countData] = await Promise.all([
        notificationsAPI.getAll(10),
        notificationsAPI.getUnreadCount(),
      ]);
      setNotifications(notifs);
      setUnreadCount(countData.count);
    } catch (error) {
      console.error("Failed to load notifications:", error);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsAPI.markAllAsRead();
      setUnreadCount(0);
      setNotifications(notifications.map(n => ({ ...n, read: true })));
    } catch (error) {
      console.error("Failed to mark notifications as read:", error);
    }
  };

  const formatNotificationText = (notif: any) => {
    const name = notif.actor?.name || "Someone";
    switch (notif.type) {
      case "like": return <><strong>{name}</strong> liked your post</>;
      case "comment": return <><strong>{name}</strong> commented on your post</>;
      case "follow": return <><strong>{name}</strong> started following you</>;
      case "job_application": return <><strong>{name}</strong> applied to your job</>;
      default: return <><strong>{name}</strong> interacted with you</>;
    }
  };

  const getNotificationEmoji = (type: string) => {
    switch (type) {
      case "like": return "❤️";
      case "comment": return "💬";
      case "follow": return "👤";
      case "job_application": return "💼";
      default: return "🔔";
    }
  };

  const loadPosts = async () => {
    try {
      setLoading(true);
      const data = await postsAPI.getAll();
      const postsWithDetails = await Promise.all(
        data.map(async (post: any) => {
          const [comments, reactions] = await Promise.all([
            commentsAPI.getByPost(post.id).catch(() => []),
            reactionsAPI.getByPost(post.id).catch(() => []),
          ]);
          return {
            ...post,
            comments,
            reactions,
            likeCount: reactions.length,
            commentCount: comments.length,
            liked: user ? reactions.some((r: any) => r.userId === user.id) : false,
          };
        })
      );
      setPosts(postsWithDetails);
    } catch (error) {
      console.error("Failed to load posts:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async () => {
    if (!postContent.trim() || !user) return;

    try {
      setPosting(true);
      const newPost = await postsAPI.create(postContent);
      setPosts([
        {
          ...newPost,
          author: { id: user.id, name: user.name, title: user.title, avatar: user.avatar },
          comments: [],
          reactions: [],
          likeCount: 0,
          commentCount: 0,
          liked: false,
        },
        ...posts,
      ]);
      setPostContent("");
    } catch (error) {
      console.error("Failed to create post:", error);
      alert("Failed to create post. Please try again.");
    } finally {
      setPosting(false);
    }
  };

  const handleShareToLinkedin = (content: string) => {
    setSharePostContent(content);
    setShowLinkedinShare(true);
  };

  const toggleLike = async (postId: string) => {
    if (!user) return;

    try {
      await reactionsAPI.toggle(postId, "like");
      setPosts(posts.map(post => {
        if (post.id === postId) {
          const wasLiked = post.liked;
          return {
            ...post,
            liked: !wasLiked,
            likeCount: wasLiked ? post.likeCount - 1 : post.likeCount + 1,
          };
        }
        return post;
      }));
    } catch (error) {
      console.error("Failed to toggle like:", error);
    }
  };

  const toggleCommentSection = (postId: string) => {
    const newExpanded = new Set(expandedComments);
    if (newExpanded.has(postId)) {
      newExpanded.delete(postId);
    } else {
      newExpanded.add(postId);
    }
    setExpandedComments(newExpanded);
  };

  const handleAddComment = async (postId: string) => {
    const commentText = commentInputs[postId]?.trim();
    if (!commentText || !user) return;

    try {
      const newComment = await commentsAPI.create(postId, commentText);
      setPosts(posts.map(post => {
        if (post.id === postId) {
          return {
            ...post,
            comments: [...post.comments, { ...newComment, author: { id: user.id, name: user.name, title: user.title, avatar: user.avatar } }],
            commentCount: post.commentCount + 1,
          };
        }
        return post;
      }));
      setCommentInputs({ ...commentInputs, [postId]: "" });
    } catch (error) {
      console.error("Failed to add comment:", error);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Top Navbar */}
      <MainNav/>
      <div className="sticky top-0 z-50 bg-background border-b border-muted px-4 py-3">
        <div className="container max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-display font-bold text-primary">Al-Samawati</h1>
          <div className="flex items-center gap-4">
            <Popover>
              <PopoverTrigger asChild>
                <button className="p-2 hover:bg-muted rounded-full transition relative" data-testid="button-notifications">
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                  )}
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-0" align="end">
                <div className="p-4 border-b flex items-center justify-between">
                  <h4 className="font-semibold">Notifications</h4>
                  {unreadCount > 0 && (
                    <button 
                      onClick={handleMarkAllRead}
                      className="text-xs text-primary hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-muted-foreground text-sm">
                      No notifications yet
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div 
                        key={notif.id} 
                        className={`flex items-center gap-3 p-3 hover:bg-muted cursor-pointer ${!notif.read ? 'bg-primary/5' : ''}`}
                      >
                        <span className="text-lg">{getNotificationEmoji(notif.type)}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm">{formatNotificationText(notif)}</p>
                          <p className="text-xs text-muted-foreground">{formatDate(notif.createdAt)}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="p-2 border-t">
                  <Button variant="ghost" className="w-full text-sm" onClick={() => window.location.href = '/notifications'}>
                    View All Notifications
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
            <button className="p-2 hover:bg-muted rounded-full transition" onClick={() => window.location.href = '/messages'} data-testid="button-messages">
              <MessageSquare className="h-5 w-5" />
            </button>
            <button className="p-2 hover:bg-muted rounded-full transition" onClick={() => window.location.href = '/profile'} data-testid="button-settings">
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* 3-Column Layout */}
      <div className="container max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT SIDEBAR - Profile & Groups */}
          <div className="lg:col-span-3 space-y-4">
            {/* Profile Card */}
            <Card className="border-muted overflow-hidden">
              <div className="h-24 bg-gradient-to-r from-primary to-secondary"></div>
              <CardContent className="p-4 relative">
                <div className="flex flex-col items-center -mt-12 mb-4">
                  <Avatar className="h-20 w-20 border-4 border-background">
                    <AvatarImage src={user?.avatar || undefined} />
                    <AvatarFallback>{user?.name?.[0]}</AvatarFallback>
                  </Avatar>
                </div>
                <h3 className="font-bold text-center" data-testid="text-username">{user?.name}</h3>
                <p className="text-xs text-muted-foreground text-center">{user?.title}</p>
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
<Button className="w-full mt-4 bg-primary hover:bg-primary/90" onClick={() => window.location.href = '/profile'} data-testid="button-view-profile">View Profile</Button>              </CardContent>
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
                  <button key={group.id} className="w-full text-left hover:bg-muted p-2 rounded transition" data-testid={`button-group-${group.id}`}>
                    <p className="text-sm font-medium">{group.name}</p>
                    <p className="text-xs text-muted-foreground">{group.members} members</p>
                  </button>
                ))}
                <Button variant="outline" className="w-full mt-2">View All Groups</Button>
              </CardContent>
            </Card>
          </div>

          {/* CENTER - FEED */}
          <div className="lg:col-span-6 space-y-6">
            {/* Create Post Card */}
            <Card className="border-muted">
              <CardContent className="p-6">
                <div className="flex gap-4">
                  <Avatar className="h-12 w-12 shrink-0">
                    <AvatarImage src={user?.avatar || undefined} />
                    <AvatarFallback>{user?.name?.[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-3">
                    <Textarea
                      placeholder="Share your thoughts, projects, or opportunities with the community..."
                      className="resize-none min-h-[100px] focus-visible:ring-primary"
                      value={postContent}
                      onChange={(e) => setPostContent(e.target.value)}
                      data-testid="input-post-content"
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
                          onClick={() => alert("Live streaming coming soon!")}
                          data-testid="button-go-live"
                        >
                          <Video className="h-4 w-4 mr-2" />
                          Go Live
                        </Button>
                        <Button 
                          onClick={handleCreatePost}
                          disabled={!postContent.trim() || posting}
                          className="px-6 bg-primary hover:bg-primary/90 text-white"
                          data-testid="button-create-post"
                        >
                          {posting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Post"}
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

            {/* Loading State */}
            {loading && (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}

            {/* Empty State */}
            {!loading && posts.length === 0 && (
              <Card className="border-muted">
                <CardContent className="p-12 text-center">
                  <MessageCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="font-bold text-lg mb-2">No posts yet</h3>
                  <p className="text-muted-foreground">Be the first to share something with the community!</p>
                </CardContent>
              </Card>
            )}

            {/* Posts Feed */}
            <div className="space-y-6">
              {posts.map((post) => (
                <Card key={post.id} className="border-muted hover:border-primary/30 transition-colors" data-testid={`card-post-${post.id}`}>
                  <CardContent className="p-6">
                    <div className="flex gap-4 mb-4">
                      <Avatar className="h-12 w-12 shrink-0">
                        <AvatarImage src={post.author?.avatar || undefined} />
                        <AvatarFallback>{post.author?.name?.[0] || "U"}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-bold text-foreground">{post.author?.name || "Unknown User"}</h3>
                            <p className="text-xs text-muted-foreground">{post.author?.title}</p>
                          </div>
                          <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">{formatDate(post.createdAt)}</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-foreground leading-relaxed mb-4 whitespace-pre-wrap">{post.content}</p>

                    {post.imageUrl && (
                      <img src={post.imageUrl} alt="Post image" className="rounded-lg w-full mb-4" />
                    )}

                    <Separator className="my-4" />

                    <div className="flex justify-between text-xs text-muted-foreground mb-4">
                      <span>{post.likeCount} likes</span>
                      <div className="flex gap-4">
                        <span>{post.commentCount} comments</span>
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
                        data-testid={`button-like-${post.id}`}
                      >
                        <Heart className={`h-4 w-4 ${post.liked ? 'fill-red-500' : ''}`} />
                        <span className="text-sm font-medium">Like</span>
                      </button>
                      <button 
                        onClick={() => toggleCommentSection(post.id)}
                        className="flex items-center gap-2 px-3 py-2 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition"
                        data-testid={`button-comment-${post.id}`}
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span className="text-sm font-medium">Comment</span>
                      </button>
                      <button 
                        onClick={() => handleShareToLinkedin(post.content)}
                        className="flex items-center gap-2 px-3 py-2 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition"
                        data-testid={`button-share-${post.id}`}
                      >
                        <Share2 className="h-4 w-4" />
                        <span className="text-sm font-medium">Share</span>
                      </button>
                    </div>

                    {/* Comments Section */}
                    {expandedComments.has(post.id) && (
                      <div className="space-y-4 pt-4 border-t border-muted">
                        {/* Existing Comments */}
                        {post.comments.map((comment) => (
                          <div key={comment.id} className="flex gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={comment.author?.avatar || undefined} />
                              <AvatarFallback>{comment.author?.name?.[0] || "U"}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 bg-muted rounded-lg p-3">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-sm">{comment.author?.name || "User"}</span>
                                <span className="text-xs text-muted-foreground">{formatDate(comment.createdAt)}</span>
                              </div>
                              <p className="text-sm mt-1">{comment.content}</p>
                            </div>
                          </div>
                        ))}

                        {/* Add Comment */}
                        <div className="flex gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={user?.avatar || undefined} />
                            <AvatarFallback>{user?.name?.[0]}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1 flex gap-2">
                            <input
                              type="text"
                              placeholder="Write a comment..."
                              className="flex-1 bg-muted rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                              value={commentInputs[post.id] || ""}
                              onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                              onKeyDown={(e) => e.key === "Enter" && handleAddComment(post.id)}
                              data-testid={`input-comment-${post.id}`}
                            />
                            <Button 
                              size="sm" 
                              onClick={() => handleAddComment(post.id)}
                              disabled={!commentInputs[post.id]?.trim()}
                              data-testid={`button-submit-comment-${post.id}`}
                            >
                              Post
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* RIGHT SIDEBAR - Notifications & Trending */}
          <div className="lg:col-span-3 space-y-4">
            {/* Notifications Card */}
            <Card className="border-muted">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  Notifications
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3 p-2 hover:bg-muted rounded transition cursor-pointer">
                  <span className="text-lg">❤️</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate"><strong>Aisha Khan</strong> liked your post</p>
                    <p className="text-xs text-muted-foreground">2 hours ago</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-2 hover:bg-muted rounded transition cursor-pointer">
                  <span className="text-lg">💬</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate"><strong>Omar Ibrahim</strong> commented on your post</p>
                    <p className="text-xs text-muted-foreground">5 hours ago</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-2 hover:bg-muted rounded transition cursor-pointer">
                  <span className="text-lg">👤</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate"><strong>Zainab Ali</strong> started following you</p>
                    <p className="text-xs text-muted-foreground">1 day ago</p>
                  </div>
                </div>
                <Button variant="outline" className="w-full mt-2">View All</Button>
              </CardContent>
            </Card>

            {/* Trending Topics */}
            <Card className="border-muted">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Trending Topics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Badge variant="secondary" className="mr-2 mb-2">#IslamicFinance</Badge>
                <Badge variant="secondary" className="mr-2 mb-2">#TechForGood</Badge>
                <Badge variant="secondary" className="mr-2 mb-2">#MuslimEntrepreneurs</Badge>
                <Badge variant="secondary" className="mr-2 mb-2">#Halal</Badge>
                <Badge variant="secondary" className="mr-2 mb-2">#CareerGrowth</Badge>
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
          onShare={() => setShowLinkedinShare(false)}
        />
      )}
    </div>
  );
}
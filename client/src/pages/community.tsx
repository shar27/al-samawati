import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MOSQUE_POSTS } from "@/lib/constants";
import { MapPin, Clock, MessageSquare, HandHeart, Calendar } from "lucide-react";

export default function Community() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <Navbar />
      
      <div className="container px-4 md:px-6 py-12">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge className="mb-4 bg-secondary/20 text-secondary-foreground hover:bg-secondary/30">Community Hub</Badge>
          <h1 className="text-4xl font-display font-bold mb-4">Collaboration for the Ummah</h1>
          <p className="text-muted-foreground text-lg">
            Connect with local mosques, find volunteer opportunities, and collaborate on community projects.
          </p>
        </div>

        <Tabs defaultValue="projects" className="max-w-4xl mx-auto">
          <TabsList className="grid w-full grid-cols-2 mb-8 h-12">
            <TabsTrigger value="projects" className="text-base">Mosque Projects & Jobs</TabsTrigger>
            <TabsTrigger value="imams" className="text-base">Imam Connect</TabsTrigger>
          </TabsList>

          <TabsContent value="projects" className="space-y-6">
            {MOSQUE_POSTS.map((post) => (
              <Card key={post.id} className="overflow-hidden">
                <div className="flex flex-col md:flex-row">
                  <div className="w-full md:w-48 h-48 md:h-auto relative">
                    <img 
                      src={post.image} 
                      alt={post.mosqueName} 
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 p-6">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <Badge variant={post.type === "Job" ? "default" : "secondary"} className="mb-2">
                          {post.type}
                        </Badge>
                        <h3 className="text-xl font-bold">{post.title}</h3>
                      </div>
                      <span className="text-sm text-muted-foreground whitespace-nowrap">{post.postedAt}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                      <span className="font-semibold text-foreground">{post.mosqueName}</span>
                      <span>•</span>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {post.location}
                      </div>
                    </div>
                    
                    <p className="text-muted-foreground mb-6 line-clamp-2">
                      {post.description}
                    </p>

                    <div className="flex items-center justify-between mt-auto">
                      <div className="text-sm font-medium">
                        Budget: <span className="text-primary">{post.budget}</span>
                      </div>
                      <Button size="sm" className="gap-2">
                        <HandHeart className="h-4 w-4" /> Apply Now
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="imams">
             <Card className="p-12 text-center bg-muted/20 border-dashed">
                <div className="mx-auto h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                   <MessageSquare className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Direct Message Imams</h3>
                <p className="text-muted-foreground max-w-md mx-auto mb-8">
                  A secure, respectful channel for professionals to offer their services to community leaders, and for Imams to request specific expertise.
                </p>
                <Button>Join Waitlist for Imam Connect</Button>
             </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

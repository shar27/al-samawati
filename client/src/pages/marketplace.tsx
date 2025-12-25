import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Search, Star, ShieldCheck, MapPin, SlidersHorizontal, MessageSquare } from "lucide-react";
import { PROFESSIONALS, CATEGORIES } from "@/lib/constants";
import { useChat } from "@/lib/chat-context";
import { useState } from "react";

export default function Marketplace() {
  const [priceRange, setPriceRange] = useState([20, 150]);
  const { startConversation } = useChat();

  const handleMessageClick = (professional: typeof PROFESSIONALS[0]) => {
    startConversation({
      id: professional.id,
      name: professional.name,
      title: professional.title,
      image: professional.image
    });
  };

  return (
    <div className="min-h-screen bg-background font-sans">
      <Navbar />

      <div className="container px-4 md:px-6 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Filters Sidebar */}
          <aside className="w-full md:w-64 space-y-8 shrink-0">
            <div>
              <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4" /> Filters
              </h3>
              <div className="space-y-6">
                
                {/* Search */}
                <div className="space-y-2">
                  <Label>Search</Label>
                  <Input placeholder="Keywords..." />
                </div>

                <Separator />

                {/* Category */}
                <div className="space-y-3">
                  <Label>Category</Label>
                  <div className="space-y-2">
                    {CATEGORIES.slice(0, 5).map((category) => (
                      <div key={category} className="flex items-center space-x-2">
                        <Checkbox id={`cat-${category}`} />
                        <label
                          htmlFor={`cat-${category}`}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {category}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Price */}
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <Label>Hourly Rate</Label>
                    <span className="text-xs text-muted-foreground">${priceRange[0]} - ${priceRange[1]}/hr</span>
                  </div>
                  <Slider 
                    defaultValue={[20, 150]} 
                    max={200} 
                    step={5} 
                    onValueChange={setPriceRange}
                    className="py-4"
                  />
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="verified" checked />
                    <label htmlFor="verified" className="text-sm font-medium">Verified Only</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="available" />
                    <label htmlFor="available" className="text-sm font-medium">Available Now</label>
                  </div>
                </div>

              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            <div className="mb-6">
              <h1 className="text-3xl font-display font-bold text-foreground">Marketplace</h1>
              <p className="text-muted-foreground">Found {PROFESSIONALS.length} professionals matching your criteria</p>
            </div>

            <div className="grid gap-6">
              {PROFESSIONALS.map((prof) => (
                <Card key={prof.id} className="overflow-hidden hover:border-primary/50 transition-colors">
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row gap-6">
                      <div className="shrink-0">
                        <img 
                          src={prof.image} 
                          alt={prof.name}
                          className="h-24 w-24 rounded-full object-cover border-2 border-muted"
                        />
                      </div>
                      
                      <div className="flex-1 space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-xl font-bold flex items-center gap-2">
                              {prof.name}
                              {prof.verified && <ShieldCheck className="h-5 w-5 text-primary" />}
                            </h3>
                            <p className="text-muted-foreground font-medium">{prof.title}</p>
                          </div>
                          <div className="text-right hidden sm:block">
                            <div className="text-2xl font-bold text-primary">${prof.hourlyRate}</div>
                            <div className="text-sm text-muted-foreground">per hour</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1 bg-secondary/10 px-2 py-0.5 rounded text-secondary-foreground">
                            <Star className="h-3.5 w-3.5 fill-secondary text-secondary" />
                            <span className="font-bold">{prof.rating}</span>
                            <span className="text-muted-foreground">({prof.reviews})</span>
                          </div>
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <MapPin className="h-3.5 w-3.5" />
                            <span>Remote / USA</span>
                          </div>
                        </div>

                        <p className="text-sm leading-relaxed">{prof.description}</p>

                        <div className="flex flex-wrap gap-2 pt-2">
                          {prof.skills.map(skill => (
                            <Badge key={skill} variant="secondary" className="font-normal text-xs bg-muted text-muted-foreground hover:bg-muted-foreground/10">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="flex sm:flex-col justify-between sm:justify-center gap-3 sm:border-l sm:pl-6 shrink-0 min-w-[140px]">
                         <div className="sm:hidden text-lg font-bold text-primary">${prof.hourlyRate}/hr</div>
                         <div className="flex gap-2 sm:flex-col w-full">
                           <Button className="flex-1 w-full bg-primary hover:bg-primary/90">Hire Now</Button>
                           <Button 
                             variant="outline" 
                             size="sm"
                             onClick={() => handleMessageClick(prof)}
                             className="flex-1 w-full gap-2"
                           >
                             <MessageSquare className="h-4 w-4" />
                             <span className="hidden sm:inline">Message</span>
                           </Button>
                         </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

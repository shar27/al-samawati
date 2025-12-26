import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, Star, ShieldCheck, HeartHandshake, Users, ArrowRight } from "lucide-react";
import { PROFESSIONALS, CATEGORIES } from "@/lib/constants";
import { Link } from "wouter";
import heroImage from "@assets/generated_images/muslim_professionals_collaborating_in_a_modern_office.png";
import patternBg from "@assets/generated_images/subtle_islamic_geometric_pattern_background.png";

export default function Home() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 md:pt-24 lg:pt-32 pb-16">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-transparent z-10" />
          <img 
            src={heroImage} 
            alt="Muslim professionals collaborating" 
            className="h-full w-full object-cover opacity-90 object-center"
          />
        </div>

        <div className="container relative z-20 px-4 md:px-6">
          <div className="max-w-2xl space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl font-display font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-7xl">
                Work with Purpose. <br />
                <span className="text-primary">Connect with Faith.</span>
              </h1>
              <p className="max-w-[600px] text-lg text-muted-foreground md:text-xl leading-relaxed">
                The premier ecosystem for Muslim professionals, freelancers, and community leaders. 
                Ethical collaboration for the modern Ummah.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 max-w-md">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input 
                  placeholder="What service are you looking for?" 
                  className="pl-9 h-12 bg-background/80 border-primary/20 focus-visible:ring-primary"
                />
              </div>
              <Button size="lg" className="h-12 px-8 bg-primary hover:bg-primary/90 text-white font-medium">
                Search
              </Button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 max-w-md pt-4">
              <Link href="/signup">
                <Button size="sm" variant="outline" className="w-full border-primary text-primary hover:bg-primary/10">
                  Sign Up as Professional
                </Button>
              </Link>
              <Link href="/mosque-signup">
                <Button size="sm" variant="outline" className="w-full border-secondary text-secondary hover:bg-secondary/10">
                  Register Your Mosque
                </Button>
              </Link>
            </div>
            
            <div className="flex items-center gap-6 text-sm text-muted-foreground pt-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-secondary" />
                <span>Verified Professionals</span>
              </div>
              <div className="flex items-center gap-2">
                <HeartHandshake className="h-4 w-4 text-secondary" />
                <span>Ethical Guidelines</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-20 bg-muted/30 relative">
        <div 
          className="absolute inset-0 opacity-[0.03] z-0 pointer-events-none"
          style={{ backgroundImage: `url(${patternBg})`, backgroundSize: '400px' }}
        />
        <div className="container relative z-10 px-4 md:px-6">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-display font-bold tracking-tight">Browse Talent</h2>
              <p className="text-muted-foreground mt-2">Find experts for your next project.</p>
            </div>
            <Link href="/marketplace">
              <Button variant="ghost" className="hidden sm:flex group text-primary hover:text-primary hover:bg-primary/10">
                View All Categories <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {CATEGORIES.map((category) => (
              <Card key={category} className="group hover:border-primary/50 transition-colors cursor-pointer bg-card/50 backdrop-blur-sm">
                <CardContent className="p-6 flex flex-col items-center justify-center text-center h-full min-h-[140px] space-y-3">
                  <div className="p-3 rounded-full bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                    {/* Simplified icon logic for prototype */}
                    <Users className="h-5 w-5" />
                  </div>
                  <span className="font-medium text-sm">{category}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Value Proposition */}
      <section className="py-24 bg-primary text-white overflow-hidden relative">
        <div 
           className="absolute inset-0 opacity-10 pointer-events-none mix-blend-overlay"
           style={{ backgroundImage: `url(${patternBg})`, backgroundSize: '300px' }}
        />
        <div className="container relative z-10 px-4 md:px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl md:text-4xl font-display font-bold">More than just a marketplace. A community.</h2>
              <p className="text-primary-foreground/80 text-lg leading-relaxed">
                UmmahConnect isn't just about gigs. It's about building an economy based on shared values. 
                Whether you're a mosque needing a website, or a startup looking for halal financing advice, 
                we bring the community together.
              </p>
              <div className="space-y-4 pt-4">
                <div className="flex gap-4">
                  <div className="h-12 w-12 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                    <HeartHandshake className="h-6 w-6 text-secondary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Community First</h3>
                    <p className="text-primary-foreground/70">A portion of platform fees goes to supporting community projects and scholarships.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="h-12 w-12 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                    <ShieldCheck className="h-6 w-6 text-secondary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Vetted & Verified</h3>
                    <p className="text-primary-foreground/70">We verify professionals to ensure quality and trust for all parties involved.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-4 bg-secondary/20 rounded-2xl blur-xl"></div>
              <Card className="relative bg-white/5 border-white/10 backdrop-blur-md p-6 text-white">
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-white/20"></div>
                    <div>
                      <div className="h-4 w-32 bg-white/20 rounded mb-2"></div>
                      <div className="h-3 w-20 bg-white/20 rounded"></div>
                    </div>
                  </div>
                  <div className="h-24 bg-white/10 rounded-lg"></div>
                  <div className="flex justify-between pt-2">
                    <div className="h-8 w-24 bg-secondary rounded-md"></div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Talent */}
      <section className="py-24">
        <div className="container px-4 md:px-6">
          <h2 className="text-3xl font-display font-bold tracking-tight mb-10 text-center">Top Rated Professionals</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PROFESSIONALS.slice(0, 3).map((prof) => (
              <Card key={prof.id} className="overflow-hidden hover:shadow-lg transition-shadow border-muted">
                <div className="h-24 bg-gradient-to-r from-primary/10 to-primary/5"></div>
                <CardContent className="pt-0 -mt-12 px-6 pb-6 relative">
                  <div className="flex justify-between items-start">
                    <img 
                      src={prof.image} 
                      alt={prof.name}
                      className="h-24 w-24 rounded-full border-4 border-card object-cover"
                    />
                    <div className="mt-14 flex items-center gap-1 bg-secondary/10 px-2 py-1 rounded-full text-xs font-medium text-secondary-foreground/80">
                      <Star className="h-3 w-3 fill-secondary text-secondary" />
                      <span>{prof.rating}</span>
                      <span className="text-muted-foreground">({prof.reviews})</span>
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                      {prof.name} 
                      {prof.verified && <ShieldCheck className="h-4 w-4 text-primary" />}
                    </h3>
                    <p className="text-primary font-medium text-sm">{prof.title}</p>
                    <p className="text-muted-foreground text-sm mt-3 line-clamp-2">{prof.description}</p>
                  </div>
                  
                  <div className="mt-6 flex flex-wrap gap-2">
                    {prof.skills.map(skill => (
                      <span key={skill} className="px-2 py-1 bg-muted rounded text-xs font-medium text-muted-foreground">
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="mt-6 pt-6 border-t flex justify-between items-center">
                    <span className="font-bold text-lg">${prof.hourlyRate}<span className="text-sm font-normal text-muted-foreground">/hr</span></span>
                    <Button variant="outline" size="sm" className="hover:border-primary hover:text-primary">View Profile</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link href="/marketplace">
              <Button size="lg" className="px-8">Browse All Talent</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

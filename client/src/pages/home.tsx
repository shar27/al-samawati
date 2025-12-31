import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, Star, ShieldCheck, HeartHandshake, Users, ArrowRight, CheckCircle2 } from "lucide-react";
import { PROFESSIONALS, CATEGORIES } from "@/lib/constants";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { useEffect } from "react";
import heroImage from "@assets/generated_images/flat_vector_illustration_of_muslim_professionals_in_undraw_style.png";

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/feed");
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-primary/5">
      {/* Navbar */}
      <nav className="border-b border-muted bg-background/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 md:px-6 py-4 flex items-center justify-between">
          <div className="inline-flex items-center gap-2">
            <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-xl">U</span>
            </div>
            <span className="font-display text-2xl font-bold">UmmahConnect</span>
          </div>
          
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" className="text-foreground hover:bg-primary/10">
                Sign In
              </Button>
            </Link>
            <Link href="/signup">
              <Button className="bg-primary hover:bg-primary/90 text-white">
                Join for Free
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 md:px-6 py-20 md:py-32">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Side */}
          <div className="space-y-8 order-2 lg:order-1">
            <div className="space-y-4">
              <h1 className="text-5xl md:text-6xl font-display font-bold tracking-tight text-foreground">
                Welcome to your professional community
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed">
                UmmahConnect is the premier platform for Muslim professionals, entrepreneurs, and community leaders. 
                Connect, collaborate, and grow together on your terms.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="space-y-3 max-w-sm">
              <Link href="/signup">
                <Button className="w-full h-12 bg-primary hover:bg-primary/90 text-white text-base font-medium">
                  Join for Free
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" className="w-full h-12 border-primary text-primary hover:bg-primary/10 text-base font-medium">
                  Sign In
                </Button>
              </Link>
            </div>

            <p className="text-sm text-muted-foreground">
              Free for individuals • Premium options available for professionals
            </p>
          </div>

          {/* Right Side - Hero Image */}
          <div className="order-1 lg:order-2 flex justify-center lg:justify-end">
            <img 
              src={heroImage} 
              alt="Muslim professionals collaborating" 
              className="w-full max-w-lg object-contain drop-shadow-xl hover:scale-105 transition-transform duration-500"
            />
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="border-t border-muted bg-muted/30 py-16">
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-2xl font-display font-bold mb-8 text-center">Why Join UmmahConnect?</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center space-y-3">
              <div className="flex justify-center mb-4">
                <CheckCircle2 className="h-8 w-8 text-secondary" />
              </div>
              <h3 className="font-semibold text-lg">Verified Professionals</h3>
              <p className="text-muted-foreground">All members are verified to ensure authenticity and quality</p>
            </div>

            <div className="text-center space-y-3">
              <div className="flex justify-center mb-4">
                <CheckCircle2 className="h-8 w-8 text-secondary" />
              </div>
              <h3 className="font-semibold text-lg">Faith-Based Values</h3>
              <p className="text-muted-foreground">Operate with integrity and follow Islamic principles</p>
            </div>

            <div className="text-center space-y-3">
              <div className="flex justify-center mb-4">
                <CheckCircle2 className="h-8 w-8 text-secondary" />
              </div>
              <h3 className="font-semibold text-lg">Community Driven</h3>
              <p className="text-muted-foreground">Connect with mosques, professionals, and entrepreneurs</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary text-white py-20">
        <div className="container mx-auto px-4 md:px-6 text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-4xl font-display font-bold">Ready to get started?</h2>
            <p className="text-xl text-primary-foreground/80 max-w-2xl mx-auto">
              Join thousands of Muslim professionals already using UmmahConnect
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button size="lg" className="bg-white text-primary hover:bg-white/90 font-semibold h-12 px-8">
                Create Free Account
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 font-semibold h-12 px-8">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-muted bg-background/50 py-8">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-white font-bold">U</span>
              </div>
              <span className="font-semibold text-foreground">UmmahConnect</span>
            </div>
            <div className="flex gap-6">
              <a href="#" className="hover:text-primary transition">About</a>
              <a href="#" className="hover:text-primary transition">Privacy</a>
              <a href="#" className="hover:text-primary transition">Terms</a>
              <a href="#" className="hover:text-primary transition">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

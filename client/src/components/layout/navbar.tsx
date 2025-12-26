import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface CurrentUser {
  id: number;
  name: string;
  email: string;
  title: string;
  avatar: string;
}

export function Navbar() {
  const [location, navigate] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);

  useEffect(() => {
    const user = localStorage.getItem("currentUser");
    if (user) {
      setCurrentUser(JSON.parse(user));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    setCurrentUser(null);
    navigate("/");
  };

  const navLinks = [
    { href: "/marketplace", label: "Find Talent" },
    { href: "/community", label: "Community & Mosques" },
    { href: "/jobs", label: "Find Work" },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 md:px-6">
        <Link href={currentUser ? "/feed" : "/"}>
          <a className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-lg">U</span>
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-foreground">
              UmmahConnect
            </span>
          </a>
        </Link>

        {currentUser ? (
          <>
            {/* Desktop Nav - Logged In */}
            <div className="hidden md:flex items-center gap-8">
              <div className="flex items-center gap-6">
                <Link href="/feed">
                  <a className={cn(
                    "text-sm font-medium transition-colors hover:text-primary",
                    location === "/feed"
                      ? "text-primary font-semibold"
                      : "text-muted-foreground"
                  )}>
                    Feed
                  </a>
                </Link>
                <Link href="/messages">
                  <a className={cn(
                    "text-sm font-medium transition-colors hover:text-primary",
                    location === "/messages"
                      ? "text-primary font-semibold"
                      : "text-muted-foreground"
                  )}>
                    Messages
                  </a>
                </Link>
                {navLinks.map((link) => (
                  <Link key={link.href} href={link.href}>
                    <a className={cn(
                      "text-sm font-medium transition-colors hover:text-primary",
                      location === link.href
                        ? "text-primary font-semibold"
                        : "text-muted-foreground"
                    )}>
                      {link.label}
                    </a>
                  </Link>
                ))}
              </div>
              <div className="flex items-center gap-4">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="outline-none">
                      <Avatar className="h-9 w-9 cursor-pointer hover:opacity-80 transition">
                        <AvatarImage src={currentUser.avatar} />
                        <AvatarFallback>{currentUser.name[0]}</AvatarFallback>
                      </Avatar>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="px-2 py-1.5 text-sm">
                      <p className="font-semibold">{currentUser.name}</p>
                      <p className="text-xs text-muted-foreground">{currentUser.email}</p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate("/profile")}>My Profile</DropdownMenuItem>
                    <DropdownMenuItem>Settings</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                      Log Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* Mobile Menu Toggle - Logged In */}
            <button className="md:hidden" onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>

            {/* Mobile Nav - Logged In */}
            {isOpen && (
              <div className="md:hidden border-t p-4 bg-background absolute top-16 left-0 right-0">
                <div className="flex flex-col gap-4">
                  <Link href="/feed">
                    <a onClick={() => setIsOpen(false)} className="text-sm font-medium text-muted-foreground hover:text-primary py-2">
                      Feed
                    </a>
                  </Link>
                  <Link href="/messages">
                    <a onClick={() => setIsOpen(false)} className="text-sm font-medium text-muted-foreground hover:text-primary py-2">
                      Messages
                    </a>
                  </Link>
                  {navLinks.map((link) => (
                    <Link key={link.href} href={link.href}>
                      <a onClick={() => setIsOpen(false)} className="text-sm font-medium text-muted-foreground hover:text-primary py-2">
                        {link.label}
                      </a>
                    </Link>
                  ))}
                  <div className="border-t pt-4 flex flex-col gap-2 mt-4">
                    <p className="font-semibold text-sm">{currentUser.name}</p>
                    <Button variant="outline" className="w-full text-sm" onClick={handleLogout}>
                      Log Out
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            {/* Desktop Nav - Not Logged In */}
            <div className="hidden md:flex items-center gap-8">
              <div className="flex items-center gap-6">
                {navLinks.map((link) => (
                  <Link key={link.href} href={link.href}>
                    <a className={cn(
                      "text-sm font-medium transition-colors hover:text-primary",
                      location === link.href
                        ? "text-primary font-semibold"
                        : "text-muted-foreground"
                    )}>
                      {link.label}
                    </a>
                  </Link>
                ))}
              </div>
              <div className="flex items-center gap-4">
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="font-medium">
                    Log In
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm" className="font-medium bg-primary hover:bg-primary/90">
                    Sign Up
                  </Button>
                </Link>
              </div>
            </div>

            {/* Mobile Menu Toggle - Not Logged In */}
            <button className="md:hidden" onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>

            {/* Mobile Nav - Not Logged In */}
            {isOpen && (
              <div className="md:hidden border-t p-4 bg-background absolute top-16 left-0 right-0">
                <div className="flex flex-col gap-4">
                  {navLinks.map((link) => (
                    <Link key={link.href} href={link.href}>
                      <a onClick={() => setIsOpen(false)} className="text-sm font-medium text-muted-foreground hover:text-primary py-2">
                        {link.label}
                      </a>
                    </Link>
                  ))}
                  <div className="flex flex-col gap-2 mt-4 border-t pt-4">
                    <Link href="/login">
                      <Button variant="outline" className="w-full">Log In</Button>
                    </Link>
                    <Link href="/signup">
                      <Button className="w-full bg-primary hover:bg-primary/90">Sign Up</Button>
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </nav>
  );
}

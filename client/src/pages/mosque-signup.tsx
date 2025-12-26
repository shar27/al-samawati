import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { useState } from "react";

export default function MosqueSignup() {
  const [, navigate] = useLocation();
  const { register, handleSubmit } = useForm();
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = (data: any) => {
    setIsLoading(true);
    setTimeout(() => {
      localStorage.setItem("currentUser", JSON.stringify({
        id: Math.random(),
        name: data.mosqueName,
        email: data.email,
        title: "Mosque",
        avatar: "https://images.unsplash.com/photo-1542206391-7f949282956d?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80",
        userType: "mosque",
        location: data.location,
        contact: data.contactPerson
      }));
      navigate("/mosque-profile");
      setIsLoading(false);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/5 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <Link href="/">
            <a className="inline-flex items-center gap-2 mb-8 hover:opacity-80 transition">
              <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-white font-bold text-xl">U</span>
              </div>
              <span className="font-display text-2xl font-bold">UmmahConnect</span>
            </a>
          </Link>
          <h1 className="text-3xl font-display font-bold">Register Your Mosque</h1>
          <p className="text-muted-foreground">Join the community hub for Islamic institutions</p>
        </div>

        <Card className="border-muted">
          <CardHeader>
            <CardTitle className="text-xl">Mosque Registration</CardTitle>
            <CardDescription>Set up your mosque's profile and connect with professionals</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="mosqueName">Mosque Name</Label>
                <Input
                  id="mosqueName"
                  type="text"
                  placeholder="e.g., Masjid Al-Noor"
                  {...register("mosqueName", { required: true })}
                  className="h-10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location/City</Label>
                <Input
                  id="location"
                  type="text"
                  placeholder="e.g., London, UK"
                  {...register("location", { required: true })}
                  className="h-10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="mosque@example.com"
                  {...register("email", { required: true })}
                  className="h-10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contactPerson">Contact Person Name</Label>
                <Input
                  id="contactPerson"
                  type="text"
                  placeholder="Name of imam or administrator"
                  {...register("contactPerson", { required: true })}
                  className="h-10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  {...register("password", { required: true })}
                  className="h-10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  {...register("confirmPassword", { required: true })}
                  className="h-10"
                />
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="terms"
                  {...register("terms", { required: true })}
                  className="h-4 w-4 rounded border-muted"
                />
                <label htmlFor="terms" className="text-xs text-muted-foreground">
                  I agree to the Terms of Service and Privacy Policy
                </label>
              </div>

              <Button 
                type="submit" 
                className="w-full h-10 bg-primary hover:bg-primary/90 text-white font-medium mt-6"
                disabled={isLoading}
              >
                {isLoading ? "Creating mosque profile..." : "Register Mosque"}
              </Button>
            </form>

            <div className="mt-6 space-y-4">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-muted"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">Or</span>
                </div>
              </div>

              <Link href="/signup">
                <Button variant="outline" className="w-full h-10">
                  Register as Professional Instead
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground">
          Already registered?{" "}
          <Link href="/login">
            <a className="text-primary hover:underline font-medium">Sign in</a>
          </Link>
        </p>
      </div>
    </div>
  );
}

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Router as WouterRouter, Switch, Route } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ChatProvider } from "@/lib/chat-context";
import { ChatWidget } from "@/components/chat/chat-widget";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Marketplace from "@/pages/marketplace";
import Community from "@/pages/community";
import Login from "@/pages/login";
import Signup from "@/pages/signup";
import MosqueSignup from "@/pages/mosque-signup";
import Feed from "@/pages/feed";
import Messages from "@/pages/messages";
import Notifications from "@/pages/notifications";
import SearchPage from "@/pages/search";
import JobApplications from "@/pages/job-applications";
import SavedJobsPage from "@/pages/saved-jobs";
import Profile from "@/pages/profile";
import MosqueProfile from "@/pages/mosque-profile";
import Fundraising from "@/pages/fundraising";
import SpeakToImam from "@/pages/speak-to-imam";
import LiveStreams from "@/pages/live-streams";
import { ReactNode } from "react";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component }: { component: any }) {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }
  
  if (!isAuthenticated) {
    window.location.href = "/";
    return null;
  }
  
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />
      <Route path="/mosque-signup" component={MosqueSignup} />
      <Route path="/feed" component={() => <ProtectedRoute component={Feed} />} />
      <Route path="/messages" component={() => <ProtectedRoute component={Messages} />} />
      <Route path="/notifications" component={() => <ProtectedRoute component={Notifications} />} />
      <Route path="/search" component={() => <ProtectedRoute component={SearchPage} />} />
      <Route path="/job-applications" component={() => <ProtectedRoute component={JobApplications} />} />
      <Route path="/saved-jobs" component={() => <ProtectedRoute component={SavedJobsPage} />} />
      <Route path="/profile" component={() => <ProtectedRoute component={Profile} />} />
      <Route path="/mosque-profile" component={() => <ProtectedRoute component={MosqueProfile} />} />
      <Route path="/marketplace" component={() => <ProtectedRoute component={Marketplace} />} />
      <Route path="/community" component={() => <ProtectedRoute component={Community} />} />
      <Route path="/fundraising" component={() => <ProtectedRoute component={Fundraising} />} />
      <Route path="/speak-to-imam" component={() => <ProtectedRoute component={SpeakToImam} />} />
      <Route path="/live-streams" component={() => <ProtectedRoute component={LiveStreams} />} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <ChatProvider>
            <WouterRouter>
              <Router />
              <ChatWidget />
            </WouterRouter>
            <Toaster />
          </ChatProvider>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;

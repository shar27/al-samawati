import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Router as WouterRouter, Switch, Route } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ChatProvider } from "@/lib/chat-context";
import { ChatWidget } from "@/components/chat/chat-widget";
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

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />
      <Route path="/mosque-signup" component={MosqueSignup} />
      <Route path="/feed" component={Feed} />
      <Route path="/messages" component={Messages} />
      <Route path="/notifications" component={Notifications} />
      <Route path="/search" component={SearchPage} />
      <Route path="/job-applications" component={JobApplications} />
      <Route path="/saved-jobs" component={SavedJobsPage} />
      <Route path="/profile" component={Profile} />
      <Route path="/mosque-profile" component={MosqueProfile} />
      <Route path="/marketplace" component={Marketplace} />
      <Route path="/community" component={Community} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ChatProvider>
          <WouterRouter>
            <Router />
            <ChatWidget />
          </WouterRouter>
          <Toaster />
        </ChatProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

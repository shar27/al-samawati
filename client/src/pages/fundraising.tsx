import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { FundraisingCard } from "@/components/fundraising-card";
import { useAuth } from "@/lib/auth-context";
import { Heart, Plus, Search, Filter, Building2, Loader2, TrendingUp, Users, ExternalLink } from "lucide-react";

interface Campaign {
  id: string;
  title: string;
  description: string;
  story?: string;
  imageUrl?: string;
  goalAmount: number;
  raisedAmount: number;
  currency: string;
  category: string;
  status: string;
  deadline?: string;
  launchGoodUrl?: string;
  owner: {
    id: string;
    name: string;
    avatar?: string;
  };
  mosque?: {
    id: string;
    name: string;
    isVerified: boolean;
  };
  ownerMembership?: {
    role: string;
    status: string;
  };
}

interface Mosque {
  id: string;
  name: string;
  isVerified: boolean;
}

const CATEGORIES = [
  { value: "education", label: "Education" },
  { value: "healthcare", label: "Healthcare" },
  { value: "mosque", label: "Mosque Projects" },
  { value: "emergency", label: "Emergency Relief" },
  { value: "community", label: "Community" },
  { value: "other", label: "Other" },
];

export default function Fundraising() {
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showDonateDialog, setShowDonateDialog] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [userMosques, setUserMosques] = useState<Mosque[]>([]);
  
  // Create campaign form
  const [newCampaign, setNewCampaign] = useState({
    title: "",
    description: "",
    goalAmount: "",
    category: "community",
    mosqueId: "",
    launchGoodUrl: "",
  });
  const [creating, setCreating] = useState(false);
  
  // Donate form
  const [donationAmount, setDonationAmount] = useState("");
  const [donationMessage, setDonationMessage] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [donating, setDonating] = useState(false);

  useEffect(() => {
    loadCampaigns();
    if (user) {
      loadUserMosques();
    }
  }, [user]);

  const loadCampaigns = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/fundraising-campaigns", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        // Fetch full details for each campaign
        const enriched = await Promise.all(
          data.map(async (c: any) => {
            const detailRes = await fetch(`/api/fundraising-campaigns/${c.id}`, { credentials: "include" });
            if (detailRes.ok) {
              return detailRes.json();
            }
            return c;
          })
        );
        setCampaigns(enriched);
      }
    } catch (error) {
      console.error("Failed to load campaigns:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserMosques = async () => {
    try {
      const res = await fetch("/api/mosque-memberships/me", { credentials: "include" });
      if (res.ok) {
        const memberships = await res.json();
        const approvedMemberships = memberships.filter((m: any) => m.status === "approved");
        
        const mosques = await Promise.all(
          approvedMemberships.map(async (m: any) => {
            const mosqueRes = await fetch(`/api/mosques/${m.mosqueId}`, { credentials: "include" });
            if (mosqueRes.ok) {
              return mosqueRes.json();
            }
            return null;
          })
        );
        
        setUserMosques(mosques.filter(Boolean));
      }
    } catch (error) {
      console.error("Failed to load user mosques:", error);
    }
  };

  const handleCreateCampaign = async () => {
    if (!newCampaign.title || !newCampaign.description || !newCampaign.goalAmount) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      setCreating(true);
      const res = await fetch("/api/fundraising-campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title: newCampaign.title,
          description: newCampaign.description,
          goalAmount: Math.round(parseFloat(newCampaign.goalAmount) * 100),
          category: newCampaign.category,
          mosqueId: newCampaign.mosqueId || null,
          launchGoodUrl: newCampaign.launchGoodUrl || null,
          status: "active",
        }),
      });

      if (res.ok) {
        setShowCreateDialog(false);
        setNewCampaign({ title: "", description: "", goalAmount: "", category: "community", mosqueId: "", launchGoodUrl: "" });
        loadCampaigns();
      } else {
        const error = await res.json();
        alert(error.message || "Failed to create campaign");
      }
    } catch (error) {
      console.error("Failed to create campaign:", error);
      alert("Failed to create campaign");
    } finally {
      setCreating(false);
    }
  };

  const handleDonate = async () => {
    if (!selectedCampaign || !donationAmount) return;

    try {
      setDonating(true);
      const res = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          campaignId: selectedCampaign.id,
          amount: Math.round(parseFloat(donationAmount) * 100),
          currency: "USD",
          isAnonymous,
          message: donationMessage,
        }),
      });

      if (res.ok) {
        setShowDonateDialog(false);
        setDonationAmount("");
        setDonationMessage("");
        setIsAnonymous(false);
        loadCampaigns();
        alert("Thank you for your donation!");
      } else {
        const error = await res.json();
        alert(error.message || "Failed to process donation");
      }
    } catch (error) {
      console.error("Failed to donate:", error);
      alert("Failed to process donation");
    } finally {
      setDonating(false);
    }
  };

  const openDonateDialog = (campaign: Campaign) => {
    setSelectedCampaign(campaign);
    setShowDonateDialog(true);
  };

  const filteredCampaigns = campaigns.filter((c) => {
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         c.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || c.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const totalRaised = campaigns.reduce((sum, c) => sum + c.raisedAmount, 0);
  const totalCampaigns = campaigns.length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white py-12 px-4">
        <div className="container max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold mb-2">Fundraising</h1>
              <p className="text-white/80">Support verified causes from our community</p>
            </div>
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button className="bg-white text-primary hover:bg-white/90" data-testid="button-create-campaign">
                  <Plus className="h-4 w-4 mr-2" />
                  Start Fundraiser
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Create Fundraising Campaign</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div>
                    <Label>Campaign Title</Label>
                    <Input
                      placeholder="Help build a new school..."
                      value={newCampaign.title}
                      onChange={(e) => setNewCampaign({ ...newCampaign, title: e.target.value })}
                      data-testid="input-campaign-title"
                    />
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Textarea
                      placeholder="Tell your story and why this cause matters..."
                      value={newCampaign.description}
                      onChange={(e) => setNewCampaign({ ...newCampaign, description: e.target.value })}
                      data-testid="input-campaign-description"
                    />
                  </div>
                  <div>
                    <Label>Goal Amount (USD)</Label>
                    <Input
                      type="number"
                      placeholder="5000"
                      value={newCampaign.goalAmount}
                      onChange={(e) => setNewCampaign({ ...newCampaign, goalAmount: e.target.value })}
                      data-testid="input-campaign-goal"
                    />
                  </div>
                  <div>
                    <Label>Category</Label>
                    <Select value={newCampaign.category} onValueChange={(v) => setNewCampaign({ ...newCampaign, category: v })}>
                      <SelectTrigger data-testid="select-campaign-category">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((cat) => (
                          <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {userMosques.length > 0 && (
                    <div>
                      <Label>Link to Mosque (Optional)</Label>
                      <Select value={newCampaign.mosqueId} onValueChange={(v) => setNewCampaign({ ...newCampaign, mosqueId: v })}>
                        <SelectTrigger data-testid="select-campaign-mosque">
                          <SelectValue placeholder="Select mosque for verification" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">No mosque</SelectItem>
                          {userMosques.map((mosque) => (
                            <SelectItem key={mosque.id} value={mosque.id}>
                              <div className="flex items-center gap-2">
                                <Building2 className="h-4 w-4" />
                                {mosque.name}
                                {mosque.isVerified && <Badge variant="secondary" className="text-xs">Verified</Badge>}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground mt-1">
                        Linking to your mosque adds credibility to your campaign
                      </p>
                    </div>
                  )}
                  <div>
                    <Label>LaunchGood Campaign URL (Optional)</Label>
                    <Input
                      placeholder="https://www.launchgood.com/campaign/your-campaign"
                      value={newCampaign.launchGoodUrl}
                      onChange={(e) => setNewCampaign({ ...newCampaign, launchGoodUrl: e.target.value })}
                      data-testid="input-launchgood-url"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Already have a LaunchGood campaign? Link it here to let supporters donate on LaunchGood
                    </p>
                  </div>
                  <Button 
                    className="w-full" 
                    onClick={handleCreateCampaign}
                    disabled={creating}
                    data-testid="button-submit-campaign"
                  >
                    {creating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Create Campaign
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <Card className="bg-white/10 border-white/20">
              <CardContent className="p-4 text-center">
                <TrendingUp className="h-6 w-6 mx-auto mb-2" />
                <p className="text-2xl font-bold">${(totalRaised / 100).toLocaleString()}</p>
                <p className="text-sm text-white/70">Total Raised</p>
              </CardContent>
            </Card>
            <Card className="bg-white/10 border-white/20">
              <CardContent className="p-4 text-center">
                <Heart className="h-6 w-6 mx-auto mb-2" />
                <p className="text-2xl font-bold">{totalCampaigns}</p>
                <p className="text-sm text-white/70">Active Campaigns</p>
              </CardContent>
            </Card>
            <Card className="bg-white/10 border-white/20">
              <CardContent className="p-4 text-center">
                <Users className="h-6 w-6 mx-auto mb-2" />
                <p className="text-2xl font-bold">1.2K+</p>
                <p className="text-sm text-white/70">Donors</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="container max-w-6xl mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search campaigns..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search-campaigns"
            />
          </div>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-full md:w-48" data-testid="select-category-filter">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {CATEGORIES.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredCampaigns.length === 0 && (
          <Card className="border-muted">
            <CardContent className="p-12 text-center">
              <Heart className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="font-bold text-lg mb-2">No campaigns found</h3>
              <p className="text-muted-foreground mb-4">Be the first to start a fundraising campaign!</p>
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Start Fundraiser
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Campaigns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCampaigns.map((campaign) => (
            <FundraisingCard
              key={campaign.id}
              id={campaign.id}
              title={campaign.title}
              description={campaign.description}
              imageUrl={campaign.imageUrl}
              goalAmount={campaign.goalAmount}
              raisedAmount={campaign.raisedAmount}
              currency={campaign.currency}
              category={campaign.category}
              deadline={campaign.deadline}
              launchGoodUrl={campaign.launchGoodUrl}
              owner={campaign.owner}
              mosque={campaign.mosque}
              ownerMembership={campaign.ownerMembership}
              onDonate={() => openDonateDialog(campaign)}
            />
          ))}
        </div>
      </div>

      {/* Donate Dialog */}
      <Dialog open={showDonateDialog} onOpenChange={setShowDonateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Donate to {selectedCampaign?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <Label>Amount (USD)</Label>
              <Input
                type="number"
                placeholder="50"
                value={donationAmount}
                onChange={(e) => setDonationAmount(e.target.value)}
                data-testid="input-donation-amount"
              />
            </div>
            <div className="flex gap-2">
              {[10, 25, 50, 100].map((amount) => (
                <Button
                  key={amount}
                  variant="outline"
                  size="sm"
                  onClick={() => setDonationAmount(amount.toString())}
                >
                  ${amount}
                </Button>
              ))}
            </div>
            <div>
              <Label>Message (Optional)</Label>
              <Textarea
                placeholder="Leave a message of support..."
                value={donationMessage}
                onChange={(e) => setDonationMessage(e.target.value)}
                data-testid="input-donation-message"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="anonymous"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="rounded"
              />
              <Label htmlFor="anonymous" className="text-sm">Donate anonymously</Label>
            </div>
            <Button 
              className="w-full bg-secondary hover:bg-secondary/90" 
              onClick={handleDonate}
              disabled={!donationAmount || donating}
              data-testid="button-confirm-donation"
            >
              {donating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Heart className="h-4 w-4 mr-2" />}
              Donate ${donationAmount || "0"}
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              Donations are processed securely. You'll receive a confirmation email.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Search, Plus, Heart, MapPin, X, ChevronLeft, MessageSquare,
  Car, Home, Smartphone, Shirt, Sofa, Baby, Dumbbell, Book, MoreHorizontal,
  Grid3X3, List, SlidersHorizontal, Clock, Eye, Tag, Loader2
} from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { listingsAPI } from "@/lib/api";

interface Listing {
  id: string;
  sellerId: string;
  title: string;
  description: string;
  price: number;
  category: string;
  condition: string;
  images: string[];
  location?: string;
  city?: string;
  postcode?: string;
  status: string;
  views: number;
  createdAt: string;
  seller?: {
    id: string;
    name: string;
    avatar?: string;
    title?: string;
  };
}

const CATEGORIES = [
  { id: "vehicles", name: "Vehicles", icon: Car },
  { id: "property", name: "Property Rentals", icon: Home },
  { id: "electronics", name: "Electronics", icon: Smartphone },
  { id: "clothing", name: "Clothing", icon: Shirt },
  { id: "furniture", name: "Home & Garden", icon: Sofa },
  { id: "family", name: "Family", icon: Baby },
  { id: "sports", name: "Sports & Outdoors", icon: Dumbbell },
  { id: "books", name: "Books & Education", icon: Book },
  { id: "other", name: "Other", icon: MoreHorizontal },
];

const CONDITIONS = [
  { value: "new", label: "New" },
  { value: "like_new", label: "Like New" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
  { value: "poor", label: "For Parts" },
];

export default function Marketplace() {
  const { user } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  // Create listing form
  const [newListing, setNewListing] = useState({
    title: "",
    description: "",
    price: "",
    category: "",
    condition: "good",
    images: [] as string[],
    city: "",
    postcode: "",
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadListings();
    loadSaved();
  }, [selectedCategory]);

  const loadListings = async () => {
    try {
      setLoading(true);
      const data = await listingsAPI.getAll({
        category: selectedCategory || undefined,
        search: searchQuery || undefined,
      });
      setListings(data);
    } catch (error) {
      console.error("Failed to load listings:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadSaved = async () => {
    try {
      const saved = await listingsAPI.getSaved();
      setSavedIds(new Set(saved.map((l: Listing) => l.id)));
    } catch (error) {
      // Not logged in or error
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadListings();
  };

  const handleCreateListing = async () => {
    if (!newListing.title || !newListing.price || !newListing.category) return;
    
    try {
      setCreating(true);
      await listingsAPI.create({
        title: newListing.title,
        description: newListing.description,
        price: Math.round(parseFloat(newListing.price) * 100), // Convert to pence
        category: newListing.category,
        condition: newListing.condition,
        images: newListing.images,
        city: newListing.city,
        postcode: newListing.postcode,
      });
      setShowCreateModal(false);
      setNewListing({
        title: "",
        description: "",
        price: "",
        category: "",
        condition: "good",
        images: [],
        city: "",
        postcode: "",
      });
      loadListings();
    } catch (error) {
      console.error("Failed to create listing:", error);
    } finally {
      setCreating(false);
    }
  };

  const toggleSave = async (listingId: string) => {
    try {
      if (savedIds.has(listingId)) {
        await listingsAPI.unsave(listingId);
        setSavedIds(prev => {
          const next = new Set(prev);
          next.delete(listingId);
          return next;
        });
      } else {
        await listingsAPI.save(listingId);
        setSavedIds(prev => new Set(prev).add(listingId));
      }
    } catch (error) {
      console.error("Failed to toggle save:", error);
    }
  };

  const formatPrice = (pence: number) => {
    return `£${(pence / 100).toFixed(2)}`;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getConditionLabel = (condition: string) => {
    return CONDITIONS.find(c => c.value === condition)?.label || condition;
  };

  // Listing Detail View
  if (selectedListing) {
    return (
      <div className="min-h-screen bg-background">
        <div className="sticky top-0 z-50 bg-background border-b px-4 py-3">
          <div className="container max-w-6xl mx-auto flex items-center gap-4">
            <button 
              onClick={() => setSelectedListing(null)}
              className="p-2 hover:bg-muted rounded-full"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h1 className="font-semibold">Listing Details</h1>
          </div>
        </div>

        <div className="container max-w-6xl mx-auto px-4 py-6">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Images */}
            <div className="space-y-4">
              <div className="aspect-square bg-muted rounded-lg overflow-hidden">
                {selectedListing.images && selectedListing.images.length > 0 ? (
                  <img 
                    src={selectedListing.images[0]} 
                    alt={selectedListing.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                    <Tag className="h-16 w-16" />
                  </div>
                )}
              </div>
              {selectedListing.images && selectedListing.images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {selectedListing.images.slice(1, 5).map((img, i) => (
                    <div key={i} className="aspect-square bg-muted rounded-lg overflow-hidden">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Details */}
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold mb-2">{selectedListing.title}</h1>
                <p className="text-3xl font-bold text-primary">{formatPrice(selectedListing.price)}</p>
              </div>

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  Listed {formatDate(selectedListing.createdAt)}
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="h-4 w-4" />
                  {selectedListing.views} views
                </span>
              </div>

              <div className="flex gap-2">
                <Badge variant="secondary">{CATEGORIES.find(c => c.id === selectedListing.category)?.name || selectedListing.category}</Badge>
                <Badge variant="outline">{getConditionLabel(selectedListing.condition)}</Badge>
              </div>

              {selectedListing.city && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{selectedListing.city}{selectedListing.postcode ? `, ${selectedListing.postcode}` : ""}</span>
                </div>
              )}

              <Separator />

              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">{selectedListing.description}</p>
              </div>

              <Separator />

              {/* Seller Info */}
              <div className="p-4 bg-muted/30 rounded-lg">
                <h3 className="font-semibold mb-3">Seller Information</h3>
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={selectedListing.seller?.avatar || undefined} />
                    <AvatarFallback>{selectedListing.seller?.name?.[0] || "?"}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-medium">{selectedListing.seller?.name}</p>
                    {selectedListing.seller?.title && (
                      <p className="text-sm text-muted-foreground">{selectedListing.seller.title}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button className="flex-1 gap-2" size="lg">
                  <MessageSquare className="h-5 w-5" />
                  Message Seller
                </Button>
                <Button 
                  variant="outline" 
                  size="lg"
                  onClick={() => toggleSave(selectedListing.id)}
                >
                  <Heart className={`h-5 w-5 ${savedIds.has(selectedListing.id) ? "fill-red-500 text-red-500" : ""}`} />
                </Button>
              </div>

              <p className="text-xs text-muted-foreground text-center">
                💰 Cash on collection only • Meet in a public place
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-background border-b px-4 py-3">
        <div className="container max-w-7xl mx-auto flex items-center justify-between gap-4">
          <h1 className="text-xl font-bold">Marketplace</h1>
          
          <form onSubmit={handleSearch} className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search Marketplace"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </form>

          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === "grid" ? "secondary" : "ghost"}
              size="icon"
              onClick={() => setViewMode("grid")}
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "secondary" : "ghost"}
              size="icon"
              onClick={() => setViewMode("list")}
            >
              <List className="h-4 w-4" />
            </Button>
            <Button onClick={() => setShowCreateModal(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Sell
            </Button>
          </div>
        </div>
      </div>

      <div className="container max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className="w-64 shrink-0 hidden lg:block">
            <div className="sticky top-24 space-y-6">
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4" />
                  Categories
                </h3>
                <div className="space-y-1">
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition ${
                      !selectedCategory ? "bg-primary text-white" : "hover:bg-muted"
                    }`}
                  >
                    <Grid3X3 className="h-5 w-5" />
                    <span>All Categories</span>
                  </button>
                  {CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition ${
                          selectedCategory === cat.id ? "bg-primary text-white" : "hover:bg-muted"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                        <span>{cat.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold mb-3">Quick Links</h3>
                <div className="space-y-1">
                  <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left hover:bg-muted">
                    <Heart className="h-5 w-5" />
                    <span>Saved Items</span>
                  </button>
                  <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left hover:bg-muted">
                    <Tag className="h-5 w-5" />
                    <span>Your Listings</span>
                  </button>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {/* Category pills for mobile */}
            <div className="lg:hidden mb-4 overflow-x-auto">
              <div className="flex gap-2 pb-2">
                <Button
                  variant={!selectedCategory ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(null)}
                >
                  All
                </Button>
                {CATEGORIES.map((cat) => (
                  <Button
                    key={cat.id}
                    variant={selectedCategory === cat.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(cat.id)}
                    className="whitespace-nowrap"
                  >
                    {cat.name}
                  </Button>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <h2 className="text-lg font-semibold">
                {selectedCategory 
                  ? CATEGORIES.find(c => c.id === selectedCategory)?.name 
                  : "Today's Picks"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {listings.length} items available
              </p>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : listings.length === 0 ? (
              <div className="text-center py-12">
                <Tag className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-semibold mb-2">No listings found</h3>
                <p className="text-muted-foreground mb-4">Be the first to list something!</p>
                <Button onClick={() => setShowCreateModal(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Listing
                </Button>
              </div>
            ) : (
              <div className={viewMode === "grid" 
                ? "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4"
                : "space-y-4"
              }>
                {listings.map((listing) => (
                  <Card 
                    key={listing.id} 
                    className="overflow-hidden cursor-pointer hover:shadow-lg transition group"
                    onClick={() => setSelectedListing(listing)}
                  >
                    <div className={viewMode === "grid" ? "" : "flex"}>
                      <div className={`relative ${viewMode === "grid" ? "aspect-square" : "w-48 h-36 shrink-0"} bg-muted`}>
                        {listing.images && listing.images.length > 0 ? (
                          <img 
                            src={listing.images[0]} 
                            alt={listing.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                            <Tag className="h-8 w-8" />
                          </div>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSave(listing.id);
                          }}
                          className="absolute top-2 right-2 p-2 bg-white/90 rounded-full opacity-0 group-hover:opacity-100 transition hover:bg-white"
                        >
                          <Heart className={`h-4 w-4 ${savedIds.has(listing.id) ? "fill-red-500 text-red-500" : ""}`} />
                        </button>
                      </div>
                      <CardContent className={viewMode === "grid" ? "p-3" : "p-4 flex-1"}>
                        <p className="font-bold text-lg text-primary">{formatPrice(listing.price)}</p>
                        <h3 className="font-medium line-clamp-2 text-sm">{listing.title}</h3>
                        {listing.city && (
                          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {listing.city}
                          </p>
                        )}
                        {viewMode === "list" && (
                          <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{listing.description}</p>
                        )}
                      </CardContent>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Create Listing Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-background p-4 border-b flex items-center justify-between">
              <h2 className="text-lg font-bold">Create New Listing</h2>
              <button onClick={() => setShowCreateModal(false)} className="p-2 hover:bg-muted rounded-full">
                <X className="h-5 w-5" />
              </button>
            </div>
            <CardContent className="p-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  placeholder="What are you selling?"
                  value={newListing.title}
                  onChange={(e) => setNewListing({ ...newListing, title: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Price (£) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={newListing.price}
                  onChange={(e) => setNewListing({ ...newListing, price: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <select
                  id="category"
                  value={newListing.category}
                  onChange={(e) => setNewListing({ ...newListing, category: e.target.value })}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background"
                >
                  <option value="">Select a category</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="condition">Condition *</Label>
                <select
                  id="condition"
                  value={newListing.condition}
                  onChange={(e) => setNewListing({ ...newListing, condition: e.target.value })}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background"
                >
                  {CONDITIONS.map((cond) => (
                    <option key={cond.value} value={cond.value}>{cond.label}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your item..."
                  rows={4}
                  value={newListing.description}
                  onChange={(e) => setNewListing({ ...newListing, description: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    placeholder="e.g., London"
                    value={newListing.city}
                    onChange={(e) => setNewListing({ ...newListing, city: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postcode">Postcode</Label>
                  <Input
                    id="postcode"
                    placeholder="e.g., E1 6AN"
                    value={newListing.postcode}
                    onChange={(e) => setNewListing({ ...newListing, postcode: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Images (URLs)</Label>
                <Input
                  placeholder="Paste image URL and press Enter"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const input = e.target as HTMLInputElement;
                      if (input.value) {
                        setNewListing({
                          ...newListing,
                          images: [...newListing.images, input.value],
                        });
                        input.value = "";
                      }
                    }
                  }}
                />
                {newListing.images.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {newListing.images.map((url, i) => (
                      <div key={i} className="relative">
                        <img src={url} alt="" className="h-16 w-16 object-cover rounded" />
                        <button
                          onClick={() => setNewListing({
                            ...newListing,
                            images: newListing.images.filter((_, idx) => idx !== i),
                          })}
                          className="absolute -top-1 -right-1 p-1 bg-red-500 text-white rounded-full"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Separator />

              <div className="bg-muted/50 p-3 rounded-lg text-sm text-muted-foreground">
                💰 <strong>Cash on collection only</strong> - We recommend meeting in a public place for safety.
              </div>

              <Button
                onClick={handleCreateListing}
                disabled={!newListing.title || !newListing.price || !newListing.category || creating}
                className="w-full"
              >
                {creating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Post Listing
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
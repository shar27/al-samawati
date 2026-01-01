import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth-context";
import { MainNav } from "@/components/main-nav";
import { 
  Search, Calendar, Clock, Star, Users, Video, Phone, 
  MessageSquare, CheckCircle, XCircle, Loader2, Plus,
  Globe, BookOpen, Heart, Shield
} from "lucide-react";

interface ImamService {
  id: string;
  title: string;
  description: string;
  specializations?: string[];
  languages?: string[];
  pricePerSession: number;
  sessionDuration: number;
  isAvailable: boolean;
  rating?: number;
  totalSessions: number;
  imam: {
    id: string;
    name: string;
    avatar?: string;
    title: string;
  };
  mosque?: {
    id: string;
    name: string;
    isVerified: boolean;
  };
}

interface Booking {
  id: string;
  scheduledAt: string;
  duration: number;
  topic?: string;
  status: string;
  paymentStatus: string;
  amount: number;
  meetingUrl?: string;
  service?: {
    id: string;
    title: string;
    pricePerSession: number;
  };
  imam?: {
    id: string;
    name: string;
    avatar?: string;
  };
  client?: {
    id: string;
    name: string;
    avatar?: string;
  };
}

const SPECIALIZATIONS = [
  { value: "marriage", label: "Marriage Counseling", icon: Heart },
  { value: "fiqh", label: "Islamic Jurisprudence (Fiqh)", icon: BookOpen },
  { value: "quran", label: "Quran Studies", icon: BookOpen },
  { value: "youth", label: "Youth Guidance", icon: Users },
  { value: "spiritual", label: "Spiritual Guidance", icon: Heart },
  { value: "general", label: "General Consultation", icon: MessageSquare },
];

const DAYS_OF_WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function SpeakToImam() {
  const { user } = useAuth();
  const [services, setServices] = useState<ImamService[]>([]);
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  const [imamBookings, setImamBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSpecialization, setSelectedSpecialization] = useState<string>("all");
  
  const [showBookingDialog, setShowBookingDialog] = useState(false);
  const [selectedService, setSelectedService] = useState<ImamService | null>(null);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [bookingTopic, setBookingTopic] = useState("");
  const [booking, setBooking] = useState(false);
  
  const [showCreateServiceDialog, setShowCreateServiceDialog] = useState(false);
  const [newService, setNewService] = useState({
    title: "",
    description: "",
    pricePerSession: "",
    sessionDuration: "30",
    specializations: [] as string[],
    languages: ["english"],
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadServices();
    if (user) {
      loadMyBookings();
      loadImamBookings();
    }
  }, [user]);

  const loadServices = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/imam-services", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setServices(data);
      }
    } catch (error) {
      console.error("Failed to load imam services:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadMyBookings = async () => {
    try {
      const res = await fetch("/api/imam-bookings/me", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setMyBookings(data);
      }
    } catch (error) {
      console.error("Failed to load bookings:", error);
    }
  };

  const loadImamBookings = async () => {
    try {
      const res = await fetch("/api/imam-bookings/imam", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setImamBookings(data);
      }
    } catch (error) {
      console.error("Failed to load imam bookings:", error);
    }
  };

  const handleBook = async () => {
    if (!selectedService || !bookingDate || !bookingTime) return;
    
    try {
      setBooking(true);
      const scheduledAt = new Date(`${bookingDate}T${bookingTime}`).toISOString();
      
      const res = await fetch("/api/imam-bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          serviceId: selectedService.id,
          scheduledAt,
          topic: bookingTopic,
        }),
      });
      
      if (res.ok) {
        setShowBookingDialog(false);
        setBookingDate("");
        setBookingTime("");
        setBookingTopic("");
        loadMyBookings();
      }
    } catch (error) {
      console.error("Failed to book:", error);
    } finally {
      setBooking(false);
    }
  };

  const handleCreateService = async () => {
    try {
      setCreating(true);
      const res = await fetch("/api/imam-services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...newService,
          pricePerSession: parseInt(newService.pricePerSession) * 100,
          sessionDuration: parseInt(newService.sessionDuration),
        }),
      });
      
      if (res.ok) {
        setShowCreateServiceDialog(false);
        setNewService({
          title: "",
          description: "",
          pricePerSession: "",
          sessionDuration: "30",
          specializations: [],
          languages: ["english"],
        });
        loadServices();
      }
    } catch (error) {
      console.error("Failed to create service:", error);
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateBooking = async (bookingId: string, status: string, meetingUrl?: string) => {
    try {
      const res = await fetch(`/api/imam-bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status, meetingUrl }),
      });
      
      if (res.ok) {
        loadMyBookings();
        loadImamBookings();
      }
    } catch (error) {
      console.error("Failed to update booking:", error);
    }
  };

  const filteredServices = services.filter(service => {
    const matchesSearch = service.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.imam.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSpec = selectedSpecialization === "all" || 
      service.specializations?.includes(selectedSpecialization);
    return matchesSearch && matchesSpec;
  });

  const formatPrice = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-500">Pending</Badge>;
      case "confirmed":
        return <Badge variant="outline" className="bg-green-500/10 text-green-500">Confirmed</Badge>;
      case "completed":
        return <Badge variant="outline" className="bg-blue-500/10 text-blue-500">Completed</Badge>;
      case "cancelled":
        return <Badge variant="outline" className="bg-red-500/10 text-red-500">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <MainNav />
      
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold">Speak to an Imam</h1>
            <p className="text-muted-foreground mt-1">
              Book private consultations with qualified Islamic scholars
            </p>
          </div>
          <Button 
            onClick={() => setShowCreateServiceDialog(true)}
            className="bg-primary hover:bg-primary/90"
            data-testid="button-offer-service"
          >
            <Plus className="h-4 w-4 mr-2" />
            Offer Your Services
          </Button>
        </div>

        <Tabs defaultValue="browse" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:w-[400px]">
            <TabsTrigger value="browse" data-testid="tab-browse">Browse Imams</TabsTrigger>
            <TabsTrigger value="my-bookings" data-testid="tab-my-bookings">My Bookings</TabsTrigger>
            <TabsTrigger value="my-clients" data-testid="tab-my-clients">My Clients</TabsTrigger>
          </TabsList>

          <TabsContent value="browse" className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search imams by name or specialty..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-imams"
                />
              </div>
              <Select value={selectedSpecialization} onValueChange={setSelectedSpecialization}>
                <SelectTrigger className="w-full md:w-[200px]" data-testid="select-specialization">
                  <SelectValue placeholder="Specialization" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Specializations</SelectItem>
                  {SPECIALIZATIONS.map(spec => (
                    <SelectItem key={spec.value} value={spec.value}>{spec.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {loading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredServices.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                  <Users className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Imams Available</h3>
                  <p className="text-muted-foreground max-w-md">
                    No imam services match your search. Try adjusting your filters or check back later.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredServices.map(service => (
                  <Card key={service.id} className="overflow-hidden hover:border-primary/50 transition-colors" data-testid={`card-imam-${service.id}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start gap-4">
                        <Avatar className="h-14 w-14">
                          <AvatarImage src={service.imam.avatar} />
                          <AvatarFallback className="bg-primary/10 text-primary text-lg">
                            {service.imam.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-lg truncate">{service.imam.name}</CardTitle>
                          <p className="text-sm text-muted-foreground truncate">{service.title}</p>
                          {service.mosque && (
                            <div className="flex items-center gap-1 mt-1">
                              <span className="text-xs text-muted-foreground">{service.mosque.name}</span>
                              {service.mosque.isVerified && (
                                <Shield className="h-3 w-3 text-primary" />
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {service.description}
                      </p>
                      
                      {service.specializations && service.specializations.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {service.specializations.slice(0, 3).map(spec => (
                            <Badge key={spec} variant="secondary" className="text-xs">
                              {SPECIALIZATIONS.find(s => s.value === spec)?.label || spec}
                            </Badge>
                          ))}
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span>{service.sessionDuration} min</span>
                          </div>
                          {service.rating && (
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 text-secondary fill-secondary" />
                              <span>{service.rating}/5</span>
                            </div>
                          )}
                        </div>
                        <span className="font-semibold text-primary">
                          {formatPrice(service.pricePerSession)}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between pt-2">
                        <span className="text-xs text-muted-foreground">
                          {service.totalSessions} sessions completed
                        </span>
                        <Button 
                          size="sm"
                          onClick={() => {
                            setSelectedService(service);
                            setShowBookingDialog(true);
                          }}
                          disabled={!service.isAvailable}
                          data-testid={`button-book-${service.id}`}
                        >
                          <Calendar className="h-4 w-4 mr-1" />
                          Book Now
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="my-bookings" className="space-y-4">
            <h2 className="text-xl font-semibold">Your Upcoming Consultations</h2>
            {myBookings.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                  <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Bookings Yet</h3>
                  <p className="text-muted-foreground">
                    You haven't booked any consultations. Browse available imams to get started.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {myBookings.map(booking => (
                  <Card key={booking.id} data-testid={`booking-${booking.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <Avatar>
                            <AvatarImage src={booking.imam?.avatar} />
                            <AvatarFallback>{booking.imam?.name?.charAt(0) || "?"}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{booking.imam?.name}</p>
                            <p className="text-sm text-muted-foreground">{booking.service?.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {formatDate(booking.scheduledAt)} - {booking.duration} min
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {getStatusBadge(booking.status)}
                          {booking.status === "confirmed" && booking.meetingUrl && (
                            <Button size="sm" asChild>
                              <a href={booking.meetingUrl} target="_blank" rel="noopener noreferrer">
                                <Video className="h-4 w-4 mr-1" />
                                Join
                              </a>
                            </Button>
                          )}
                          {booking.status === "pending" && (
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={() => handleUpdateBooking(booking.id, "cancelled")}
                            >
                              Cancel
                            </Button>
                          )}
                        </div>
                      </div>
                      {booking.topic && (
                        <p className="text-sm text-muted-foreground mt-3 pl-14">
                          Topic: {booking.topic}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="my-clients" className="space-y-4">
            <h2 className="text-xl font-semibold">Client Bookings</h2>
            {imamBookings.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                  <Users className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Client Bookings</h3>
                  <p className="text-muted-foreground">
                    You don't have any pending or upcoming consultations.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {imamBookings.map(booking => (
                  <Card key={booking.id} data-testid={`imam-booking-${booking.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <Avatar>
                            <AvatarImage src={booking.client?.avatar} />
                            <AvatarFallback>{booking.client?.name?.charAt(0) || "?"}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{booking.client?.name}</p>
                            <p className="text-sm text-muted-foreground">{booking.service?.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {formatDate(booking.scheduledAt)} - {booking.duration} min
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {getStatusBadge(booking.status)}
                          {booking.status === "pending" && (
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                onClick={() => handleUpdateBooking(booking.id, "confirmed", "https://meet.google.com/xxx")}
                              >
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Confirm
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => handleUpdateBooking(booking.id, "cancelled")}
                              >
                                <XCircle className="h-4 w-4 mr-1" />
                                Decline
                              </Button>
                            </div>
                          )}
                          {booking.status === "confirmed" && (
                            <Button 
                              size="sm"
                              onClick={() => handleUpdateBooking(booking.id, "completed")}
                            >
                              Mark Complete
                            </Button>
                          )}
                        </div>
                      </div>
                      {booking.topic && (
                        <p className="text-sm text-muted-foreground mt-3 pl-14">
                          Topic: {booking.topic}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      <Dialog open={showBookingDialog} onOpenChange={setShowBookingDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Book Consultation</DialogTitle>
            <DialogDescription>
              Schedule a session with {selectedService?.imam.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-4 p-3 bg-muted rounded-lg">
              <Avatar>
                <AvatarImage src={selectedService?.imam.avatar} />
                <AvatarFallback>{selectedService?.imam.name?.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{selectedService?.imam.name}</p>
                <p className="text-sm text-muted-foreground">{selectedService?.title}</p>
                <p className="text-sm font-medium text-primary">
                  {selectedService && formatPrice(selectedService.pricePerSession)} / {selectedService?.sessionDuration} min
                </p>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="booking-date">Date</Label>
              <Input
                id="booking-date"
                type="date"
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
                data-testid="input-booking-date"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="booking-time">Time</Label>
              <Input
                id="booking-time"
                type="time"
                value={bookingTime}
                onChange={(e) => setBookingTime(e.target.value)}
                data-testid="input-booking-time"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="booking-topic">Topic (Optional)</Label>
              <Textarea
                id="booking-topic"
                placeholder="Briefly describe what you'd like to discuss..."
                value={bookingTopic}
                onChange={(e) => setBookingTopic(e.target.value)}
                data-testid="input-booking-topic"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setShowBookingDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleBook} 
              disabled={booking || !bookingDate || !bookingTime}
              data-testid="button-confirm-booking"
            >
              {booking ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Confirm Booking
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showCreateServiceDialog} onOpenChange={setShowCreateServiceDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Offer Your Services</DialogTitle>
            <DialogDescription>
              Create a consultation service to offer guidance to the community
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="service-title">Service Title</Label>
              <Input
                id="service-title"
                placeholder="e.g., Marriage Counseling, Spiritual Guidance"
                value={newService.title}
                onChange={(e) => setNewService({ ...newService, title: e.target.value })}
                data-testid="input-service-title"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="service-description">Description</Label>
              <Textarea
                id="service-description"
                placeholder="Describe your service and qualifications..."
                value={newService.description}
                onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                data-testid="input-service-description"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="service-price">Price per Session ($)</Label>
                <Input
                  id="service-price"
                  type="number"
                  placeholder="25"
                  value={newService.pricePerSession}
                  onChange={(e) => setNewService({ ...newService, pricePerSession: e.target.value })}
                  data-testid="input-service-price"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="service-duration">Session Duration</Label>
                <Select 
                  value={newService.sessionDuration} 
                  onValueChange={(v) => setNewService({ ...newService, sessionDuration: v })}
                >
                  <SelectTrigger data-testid="select-service-duration">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="45">45 minutes</SelectItem>
                    <SelectItem value="60">60 minutes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Specializations</Label>
              <div className="flex flex-wrap gap-2">
                {SPECIALIZATIONS.map(spec => (
                  <Badge
                    key={spec.value}
                    variant={newService.specializations.includes(spec.value) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => {
                      const specs = newService.specializations.includes(spec.value)
                        ? newService.specializations.filter(s => s !== spec.value)
                        : [...newService.specializations, spec.value];
                      setNewService({ ...newService, specializations: specs });
                    }}
                  >
                    {spec.label}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setShowCreateServiceDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleCreateService} 
              disabled={creating || !newService.title || !newService.description || !newService.pricePerSession}
              data-testid="button-create-service"
            >
              {creating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Create Service
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

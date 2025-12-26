import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Calendar, Clock, User, DollarSign } from "lucide-react";
import { useState } from "react";

interface Booking {
  id: number;
  date: string;
  time: string;
  type: "speak" | "consultation" | "event";
  userName: string;
  status: "pending" | "confirmed";
}

export function CalendarBooking() {
  const [bookings, setBookings] = useState<Booking[]>([
    {
      id: 1,
      date: "Dec 28, 2024",
      time: "2:00 PM",
      type: "speak",
      userName: "Ahmed Hassan",
      status: "confirmed"
    },
    {
      id: 2,
      date: "Dec 30, 2024",
      time: "3:30 PM",
      type: "consultation",
      userName: "Fatima Khan",
      status: "pending"
    }
  ]);

  const [showBookingForm, setShowBookingForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedType, setSelectedType] = useState<"speak" | "consultation" | "event">("speak");

  const handleBooking = () => {
    if (selectedDate && selectedTime) {
      const newBooking: Booking = {
        id: bookings.length + 1,
        date: selectedDate,
        time: selectedTime,
        type: selectedType,
        userName: "Current User",
        status: "pending"
      };
      setBookings([...bookings, newBooking]);
      setShowBookingForm(false);
      setSelectedDate("");
      setSelectedTime("");
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "speak": return "Speak to Imam";
      case "consultation": return "Consultation";
      case "event": return "Event Planning";
      default: return type;
    }
  };

  const getTypePrice = (type: string) => {
    switch (type) {
      case "speak": return "$25";
      case "consultation": return "$50";
      case "event": return "$100";
      default: return "$0";
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-lg">Upcoming Bookings</h3>
        <Button
          size="sm"
          onClick={() => setShowBookingForm(true)}
          className="gap-2 bg-primary hover:bg-primary/90"
        >
          <Calendar className="h-4 w-4" />
          New Booking
        </Button>
      </div>

      <div className="space-y-3">
        {bookings.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No bookings yet. Create a booking to schedule a session.
          </p>
        ) : (
          bookings.map((booking) => (
            <Card key={booking.id} className="p-4 border-muted hover:border-primary/50 transition">
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-2">
                  <p className="font-semibold">{getTypeLabel(booking.type)}</p>
                  <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {booking.date}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      {booking.time}
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      {booking.userName}
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4" />
                      {getTypePrice(booking.type)}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      booking.status === "confirmed"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {booking.status}
                  </span>
                  <Button size="sm" variant="outline">
                    Manage
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {showBookingForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">Book a Session</h3>
              <button
                onClick={() => setShowBookingForm(false)}
                className="hover:opacity-80"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Session Type</label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value as any)}
                  className="w-full px-3 py-2 border border-muted rounded-lg bg-background text-foreground"
                >
                  <option value="speak">Speak to Imam (30 min) - $25</option>
                  <option value="consultation">Consultation (1 hour) - $50</option>
                  <option value="event">Event Planning - $100</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Select Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-3 py-2 border border-muted rounded-lg bg-background text-foreground"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Select Time</label>
                <select
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full px-3 py-2 border border-muted rounded-lg bg-background text-foreground"
                >
                  <option value="">Choose a time</option>
                  <option value="9:00 AM">9:00 AM</option>
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="11:00 AM">11:00 AM</option>
                  <option value="2:00 PM">2:00 PM</option>
                  <option value="3:00 PM">3:00 PM</option>
                  <option value="4:00 PM">4:00 PM</option>
                  <option value="5:00 PM">5:00 PM</option>
                </select>
              </div>

              <div className="bg-primary/5 rounded-lg p-3 text-sm">
                <p className="text-muted-foreground mb-1">Total Cost:</p>
                <p className="font-semibold text-lg">{getTypePrice(selectedType)}</p>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowBookingForm(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleBooking}
                  disabled={!selectedDate || !selectedTime}
                  className="flex-1 bg-primary hover:bg-primary/90"
                >
                  Confirm Booking
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

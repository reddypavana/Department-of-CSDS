import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useUserRole } from "@/hooks/useUserRole";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { format } from "date-fns";
import { Calendar, Clock, MapPin, Plus, Upload, Bell, Trash2 } from "lucide-react";
import { uploadMultipleFiles } from "@/lib/storage";

interface Event {
  id: string;
  title: string;
  description: string;
  event_date: string;
  event_time: string;
  department: string;
  location: string;
  reminder_time: string;
  image_urls: string[];
  created_by: string;
}

interface EventsSectionProps {
  role: "student" | "faculty" | "parent";
}

const EventsSection = ({ role }: EventsSectionProps) => {
  const { user } = useAuth();
  const { isFaculty } = useUserRole();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    event_date: "",
    event_time: "",
    department: "",
    location: "",
    reminder_time: "",
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const { data, error } = await supabase.from("events").select("*").order("event_date", { ascending: true });
      if (error) throw error;
      setEvents(data || []);
    } catch (error) {
      toast.error("Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let imageUrls: string[] = [];
      if (selectedImages.length > 0) {
        imageUrls = await uploadMultipleFiles("events", selectedImages);
      }
      const { error } = await supabase.from("events").insert({
        ...formData,
        image_urls: imageUrls,
        created_by: user!.id,
      });
      if (error) throw error;
      toast.success("Event created!");
      setShowForm(false);
      setFormData({ title: "", description: "", event_date: "", event_time: "", department: "", location: "", reminder_time: "" });
      setSelectedImages([]);
      fetchEvents();
    } catch (error) {
      toast.error("Failed to create event");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from("events").delete().eq("id", id);
      if (error) throw error;
      toast.success("Event deleted");
      fetchEvents();
    } catch (error) {
      toast.error("Failed to delete event");
    }
  };

  const now = new Date();

  const upcomingEvents = events.filter((e) => new Date(e.event_date) >= now);
  const pastEvents = events.filter((e) => new Date(e.event_date) < now);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">Events</h1>
          <p className="text-sm text-muted-foreground">
            {role === "parent" ? "View department events" : "View and manage events"}
          </p>
        </div>
        {role === "faculty" && isFaculty && (
          <Button onClick={() => setShowForm(!showForm)} size="sm">
            <Plus className="mr-1.5 h-4 w-4" />
            Create Event
          </Button>
        )}
      </div>

      {showForm && role === "faculty" && (
        <Card className="p-4 mb-6">
          <h2 className="font-semibold mb-3">New Event</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <Label>Title *</Label>
              <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Date *</Label>
                <Input type="date" value={formData.event_date} onChange={(e) => setFormData({ ...formData, event_date: e.target.value })} required />
              </div>
              <div>
                <Label>Time</Label>
                <Input type="time" value={formData.event_time} onChange={(e) => setFormData({ ...formData, event_time: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Department</Label>
                <Input value={formData.department} onChange={(e) => setFormData({ ...formData, department: e.target.value })} />
              </div>
              <div>
                <Label>Location</Label>
                <Input value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
              </div>
            </div>
            <div>
              <Label>Images</Label>
              <Input type="file" accept="image/*" multiple onChange={(e) => setSelectedImages(Array.from(e.target.files || []))} />
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm">Create</Button>
              <Button type="button" variant="outline" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <Card className="p-8 text-center"><p className="text-muted-foreground">Loading events...</p></Card>
      ) : events.length === 0 ? (
        <Card className="p-8 text-center">
          <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No events yet</p>
        </Card>
      ) : (
        <div className="space-y-6">
          {upcomingEvents.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-foreground mb-3">Upcoming Events</h2>
              <div className="space-y-3">
                {upcomingEvents.map((event) => (
                  <EventCard key={event.id} event={event} canDelete={role === "faculty" && isFaculty && event.created_by === user?.id} onDelete={handleDelete} />
                ))}
              </div>
            </div>
          )}
          {pastEvents.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-muted-foreground mb-3">Past Events</h2>
              <div className="space-y-3 opacity-75">
                {pastEvents.map((event) => (
                  <EventCard key={event.id} event={event} canDelete={role === "faculty" && isFaculty && event.created_by === user?.id} onDelete={handleDelete} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const EventCard = ({ event, canDelete, onDelete }: { event: Event; canDelete: boolean; onDelete: (id: string) => void }) => (
  <Card className="p-4">
    <div className="flex justify-between items-start">
      <div className="flex-1">
        <h3 className="font-semibold text-lg mb-1">{event.title}</h3>
        {event.description && <p className="text-sm text-muted-foreground mb-2">{event.description}</p>}
        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-primary" />{format(new Date(event.event_date), "PPP")}</span>
          {event.event_time && <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-primary" />{event.event_time}</span>}
          {event.location && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-primary" />{event.location}</span>}
        </div>
        {event.image_urls?.length > 0 && (
          <div className="mt-3 flex gap-2 flex-wrap">
            {event.image_urls.map((url, idx) => (
              <img key={idx} src={url} alt={`Event ${idx + 1}`} className="h-20 w-20 object-cover rounded-lg border border-border" />
            ))}
          </div>
        )}
      </div>
      {canDelete && (
        <Button variant="ghost" size="icon" onClick={() => onDelete(event.id)} className="text-destructive hover:text-destructive">
          <Trash2 className="h-4 w-4" />
        </Button>
      )}
    </div>
  </Card>
);

export default EventsSection;

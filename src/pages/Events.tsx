import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useUserRole } from '@/hooks/useUserRole';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Calendar, Clock, MapPin, Plus, Upload, Bell, Trash2 } from 'lucide-react';
import { uploadMultipleFiles } from '@/lib/storage';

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
  created_at: string;
}

export default function Events() {
  const { user } = useAuth();
  const { isFaculty, loading: roleLoading } = useUserRole();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    event_date: '',
    event_time: '',
    department: '',
    location: '',
    reminder_time: '',
  });

  useEffect(() => {
    if (!roleLoading) {
      fetchEvents();
    }
  }, [roleLoading]);

  const fetchEvents = async () => {
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('event_date', { ascending: true });

      if (error) throw error;
      setEvents(data || []);
    } catch (error) {
      console.error('Error fetching events:', error);
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSelectedImages(Array.from(e.target.files));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isFaculty) {
      toast.error('Only faculty can create events');
      return;
    }

    try {
      let imageUrls: string[] = [];
      
      if (selectedImages.length > 0) {
        toast.info('Uploading images...');
        imageUrls = await uploadMultipleFiles('events', selectedImages);
      }

      const { error } = await supabase.from('events').insert({
        ...formData,
        image_urls: imageUrls,
        created_by: user!.id,
      });

      if (error) throw error;

      toast.success('Event created successfully!');
      setShowForm(false);
      setFormData({
        title: '',
        description: '',
        event_date: '',
        event_time: '',
        department: '',
        location: '',
        reminder_time: '',
      });
      setSelectedImages([]);
      fetchEvents();
    } catch (error) {
      console.error('Error creating event:', error);
      toast.error('Failed to create event');
    }
  };

  const handleDelete = async (id: string) => {
    if (!isFaculty) {
      toast.error('Only faculty can delete events');
      return;
    }

    try {
      const { error } = await supabase
        .from('events')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Event deleted');
      fetchEvents();
    } catch (error) {
      console.error('Error deleting event:', error);
      toast.error('Failed to delete event');
    }
  };

  if (roleLoading || loading) {
    return (
      <div className="min-h-screen bg-gradient-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-bg">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">Events</h1>
            <p className="text-muted-foreground">View and manage college events</p>
          </div>
          {isFaculty && (
            <Button onClick={() => setShowForm(!showForm)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Event
            </Button>
          )}
        </div>

        {showForm && isFaculty && (
          <Card className="p-6 mb-8">
            <h2 className="text-2xl font-semibold mb-4">Create New Event</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="title">Event Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="event_date">Event Date *</Label>
                  <Input
                    id="event_date"
                    type="date"
                    value={formData.event_date}
                    onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="event_time">Event Time</Label>
                  <Input
                    id="event_time"
                    type="time"
                    value={formData.event_time}
                    onChange={(e) => setFormData({ ...formData, event_time: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="department">Department</Label>
                  <Input
                    id="department"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    placeholder="e.g., CSE, ECE"
                  />
                </div>

                <div>
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Venue"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="reminder_time">Reminder Time</Label>
                <Input
                  id="reminder_time"
                  type="datetime-local"
                  value={formData.reminder_time}
                  onChange={(e) => setFormData({ ...formData, reminder_time: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="images">Event Images</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="images"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageSelect}
                  />
                  <Upload className="h-5 w-5 text-muted-foreground" />
                </div>
                {selectedImages.length > 0 && (
                  <p className="text-sm text-muted-foreground mt-2">
                    {selectedImages.length} file(s) selected
                  </p>
                )}
              </div>

              <div className="flex gap-2">
                <Button type="submit">Create Event</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}

        {events.length === 0 ? (
          <Card className="p-8 text-center">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No events scheduled yet</p>
          </Card>
        ) : (
          <div className="grid gap-6">
            {events.map((event) => (
              <Card key={event.id} className="p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-2xl font-semibold mb-2">{event.title}</h3>
                    {event.description && (
                      <p className="text-muted-foreground mb-4">{event.description}</p>
                    )}
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-primary" />
                        <span>{format(new Date(event.event_date), 'PPP')}</span>
                      </div>
                      
                      {event.event_time && (
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-primary" />
                          <span>{event.event_time}</span>
                        </div>
                      )}
                      
                      {event.location && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-primary" />
                          <span>{event.location}</span>
                        </div>
                      )}

                      {event.reminder_time && (
                        <div className="flex items-center gap-2">
                          <Bell className="h-4 w-4 text-primary" />
                          <span>Reminder: {format(new Date(event.reminder_time), 'PPp')}</span>
                        </div>
                      )}

                      {event.department && (
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">Department:</span>
                          <span>{event.department}</span>
                        </div>
                      )}
                    </div>

                    {event.image_urls && event.image_urls.length > 0 && (
                      <div className="mt-4 flex gap-2 flex-wrap">
                        {event.image_urls.map((url, idx) => (
                          <img
                            key={idx}
                            src={url}
                            alt={`Event ${idx + 1}`}
                            className="h-24 w-24 object-cover rounded"
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {isFaculty && event.created_by === user?.id && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(event.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

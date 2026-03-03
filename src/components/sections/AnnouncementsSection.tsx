import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useUserRole } from "@/hooks/useUserRole";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { format } from "date-fns";
import { Bell, Megaphone, Plus, Trash2, Pencil, Loader2 } from "lucide-react";

interface Announcement {
  id: string;
  title: string;
  description: string | null;
  created_by: string;
  created_at: string;
}

interface AnnouncementsSectionProps {
  role: "student" | "faculty" | "parent";
}

const AnnouncementsSection = ({ role }: AnnouncementsSectionProps) => {
  const { user } = useAuth();
  const { isFaculty } = useUserRole();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({ title: "", description: "" });

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const { data, error } = await supabase
        .from("announcements")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setAnnouncements(data || []);
    } catch {
      toast.error("Failed to load announcements");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error("Title is required");
      return;
    }
    setSubmitting(true);
    try {
      if (editingId) {
        const { error } = await supabase
          .from("announcements")
          .update({ title: formData.title.trim(), description: formData.description.trim() || null })
          .eq("id", editingId);
        if (error) throw error;
        toast.success("Announcement updated!");
      } else {
        const { error } = await supabase.from("announcements").insert({
          title: formData.title.trim(),
          description: formData.description.trim() || null,
          created_by: user!.id,
        });
        if (error) throw error;
        toast.success("Announcement created!");
      }
      resetForm();
      fetchAnnouncements();
    } catch {
      toast.error("Server Error. Try Again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (a: Announcement) => {
    setEditingId(a.id);
    setFormData({ title: a.title, description: a.description || "" });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from("announcements").delete().eq("id", id);
      if (error) throw error;
      toast.success("Announcement deleted");
      fetchAnnouncements();
    } catch {
      toast.error("Failed to delete announcement");
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ title: "", description: "" });
  };

  const canManage = role === "faculty" && isFaculty;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">
            {canManage ? "Manage Announcements" : "Announcements"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {canManage ? "Create and manage department announcements" : "Latest department notices and updates"}
          </p>
        </div>
        {canManage && (
          <Button onClick={() => { resetForm(); setShowForm(!showForm); }} size="sm">
            <Plus className="mr-1.5 h-4 w-4" />
            New Announcement
          </Button>
        )}
      </div>

      {showForm && canManage && (
        <Card className="p-4 mb-6">
          <h2 className="font-semibold mb-3">{editingId ? "Edit Announcement" : "New Announcement"}</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <Label>Title *</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                maxLength={200}
              />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                maxLength={1000}
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={submitting}>
                {submitting && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                {editingId ? "Update" : "Create"}
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={resetForm}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <Card className="p-8 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mx-auto mb-2" />
          <p className="text-muted-foreground">Loading announcements...</p>
        </Card>
      ) : announcements.length === 0 ? (
        <Card className="p-8 text-center">
          <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No announcements yet</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {announcements.map((a) => (
            <Card key={a.id} className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                  <Megaphone className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground text-sm">{a.title}</h3>
                  {a.description && <p className="text-xs text-muted-foreground mt-1">{a.description}</p>}
                  <p className="text-[10px] text-muted-foreground mt-2">
                    {format(new Date(a.created_at), "PPP")}
                  </p>
                </div>
                {canManage && a.created_by === user?.id && (
                  <div className="flex gap-1 shrink-0">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(a)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDelete(a.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default AnnouncementsSection;

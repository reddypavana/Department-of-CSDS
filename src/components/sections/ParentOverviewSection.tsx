import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Trophy, Calendar, Award, GraduationCap, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const ParentOverviewSection = () => {
  const [stats, setStats] = useState({ events: 0, certificates: 0, announcements: 0 });
  const [recentEvents, setRecentEvents] = useState<{ title: string; event_date: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [eventsRes, certsRes, announcementsRes, recentRes] = await Promise.all([
          supabase.from("events").select("id", { count: "exact", head: true }),
          supabase.from("certificates").select("id", { count: "exact", head: true }),
          supabase.from("announcements").select("id", { count: "exact", head: true }),
          supabase.from("events").select("title, event_date").order("event_date", { ascending: false }).limit(5),
        ]);
        setStats({
          events: eventsRes.count || 0,
          certificates: certsRes.count || 0,
          announcements: announcementsRes.count || 0,
        });
        setRecentEvents(recentRes.data || []);
      } catch {
        // silent - show zeros
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-1">Department Updates</h1>
      <p className="text-sm text-muted-foreground mb-6">Stay connected with department activities</p>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
        {[
          { label: "Total Events", value: stats.events, icon: Calendar, color: "text-primary" },
          { label: "Certificates Issued", value: stats.certificates, icon: Award, color: "text-primary" },
          { label: "Announcements", value: stats.announcements, icon: Trophy, color: "text-primary" },
        ].map((stat) => (
          <Card key={stat.label} className="p-4 text-center">
            <stat.icon className={`h-6 w-6 mx-auto mb-2 ${stat.color}`} />
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </Card>
        ))}
      </div>

      {recentEvents.length > 0 && (
        <>
          <h2 className="text-lg font-semibold text-foreground mb-3">Recent Events</h2>
          <div className="space-y-3">
            {recentEvents.map((event, i) => (
              <Card key={i} className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-foreground">{event.title}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{event.event_date}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ParentOverviewSection;

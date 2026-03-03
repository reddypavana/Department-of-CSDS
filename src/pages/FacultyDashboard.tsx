import { useSearchParams } from "react-router-dom";
import { Image, Presentation, Bell, Calendar } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { BrochureTool } from "@/components/tools/BrochureTool";
import AnnouncementsSection from "@/components/sections/AnnouncementsSection";
import FacultyPosterSection from "@/components/sections/FacultyPosterSection";
import EventsSection from "@/components/sections/EventsSection";

const navItems = [
  { label: "Poster Creator", path: "/faculty?tab=poster", icon: <Image className="h-4 w-4" /> },
  { label: "PPT Creator", path: "/faculty?tab=ppt", icon: <Presentation className="h-4 w-4" /> },
  { label: "Manage Events", path: "/faculty?tab=events", icon: <Calendar className="h-4 w-4" /> },
  { label: "Manage Announcements", path: "/faculty?tab=announcements", icon: <Bell className="h-4 w-4" /> },
];

const FacultyDashboard = () => {
  const [searchParams] = useSearchParams();
  const tab = searchParams.get("tab") || "poster";

  const renderContent = () => {
    switch (tab) {
      case "poster":
        return <FacultyPosterSection />;
      case "ppt":
        return (
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-1">PPT Creator</h1>
            <p className="text-sm text-muted-foreground mb-6">Create and manage presentations</p>
            <BrochureTool />
          </div>
        );
      case "events":
        return <EventsSection role="faculty" />;
      case "announcements":
        return <AnnouncementsSection role="faculty" />;
      default:
        return null;
    }
  };

  return (
    <DashboardLayout
      title="Faculty Dashboard"
      subtitle="Manage content & announcements"
      navItems={navItems}
    >
      {renderContent()}
    </DashboardLayout>
  );
};

export default FacultyDashboard;

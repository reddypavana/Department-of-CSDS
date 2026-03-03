import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { format } from "date-fns";
import { FileText, CheckCircle, Clock, XCircle } from "lucide-react";

interface Certificate {
  id: string;
  certificate_code: string;
  student_name: string;
  event_name: string;
  event_date: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

const CertificateHistorySection = () => {
  const { user } = useAuth();
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        const { data, error } = await supabase
          .from("certificates")
          .select("*")
          .eq("user_id", user!.id)
          .order("created_at", { ascending: false });

        if (error) throw error;
        setCertificates((data as Certificate[]) || []);
      } catch (error) {
        console.error("Error fetching certificates:", error);
        toast.error("Failed to load certificates");
      } finally {
        setLoading(false);
      }
    };

    fetchCertificates();
  }, [user]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "rejected":
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      approved: "default",
      pending: "secondary",
      rejected: "destructive",
    };
    return <Badge variant={variants[status] || "secondary"}>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>;
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-1">Certificate History</h1>
      <p className="text-sm text-muted-foreground mb-6">View and track your certificates</p>

      {loading ? (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">Loading certificates...</p>
        </Card>
      ) : certificates.length === 0 ? (
        <Card className="p-8 text-center">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No certificates generated yet</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {certificates.map((cert) => (
            <Card key={cert.id} className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    {getStatusIcon(cert.status)}
                    <h3 className="font-semibold">{cert.student_name}</h3>
                    {getStatusBadge(cert.status)}
                  </div>
                  <p className="text-sm text-foreground mb-1">{cert.event_name}</p>
                  <div className="text-xs text-muted-foreground space-y-0.5">
                    <p>Date: {format(new Date(cert.event_date), "PPP")}</p>
                    <p>
                      Code: <span className="font-mono">{cert.certificate_code}</span>
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default CertificateHistorySection;

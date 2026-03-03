import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { FileText, CheckCircle, Clock, XCircle } from 'lucide-react';

interface Certificate {
  id: string;
  certificate_code: string;
  student_name: string;
  event_name: string;
  event_date: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export default function CertificateHistory() {
  const { user } = useAuth();
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    try {
      const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCertificates(data as Certificate[] || []);
    } catch (error) {
      console.error('Error fetching certificates:', error);
      toast.error('Failed to load certificates');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      approved: 'default',
      pending: 'secondary',
      rejected: 'destructive',
    };
    return (
      <Badge variant={variants[status] || 'secondary'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-bg">
      <Header />
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">
            Certificate History
          </h1>
          <p className="text-muted-foreground">
            View and manage your generated certificates
          </p>
        </div>

        {loading ? (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">Loading certificates...</p>
          </Card>
        ) : certificates.length === 0 ? (
          <Card className="p-8 text-center">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">No certificates generated yet</p>
            <Button onClick={() => window.location.href = '/certificate-generator'}>
              Generate Your First Certificate
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {certificates.map((cert) => (
              <Card key={cert.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {getStatusIcon(cert.status)}
                      <h3 className="text-xl font-semibold">{cert.student_name}</h3>
                      {getStatusBadge(cert.status)}
                    </div>
                    <p className="text-lg text-foreground mb-1">{cert.event_name}</p>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>Event Date: {format(new Date(cert.event_date), 'PPP')}</p>
                      <p>Certificate Code: <span className="font-mono">{cert.certificate_code}</span></p>
                      <p>Generated: {format(new Date(cert.created_at), 'PPP')}</p>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        <Card className="mt-8 p-6 bg-primary/5 border-primary/20">
          <h3 className="font-semibold mb-2">ℹ️ Certificate Status</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• <span className="font-semibold">Pending:</span> Certificate awaiting admin approval</li>
            <li>• <span className="font-semibold">Approved:</span> Certificate verified and can be shared</li>
            <li>• <span className="font-semibold">Rejected:</span> Certificate did not meet verification criteria</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}

import { useState, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Download, Save, History } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useBranding } from '@/contexts/BrandingContext';
import { supabase } from '@/integrations/supabase/client';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { toast } from 'sonner';
import QRCode from 'react-qr-code';
import { Link } from 'react-router-dom';

type CertificateStyle = 'gold' | 'minimal' | 'modern';

export default function CertificateGenerator() {
  const { user } = useAuth();
  const { logos } = useBranding();
  const certificateRef = useRef<HTMLDivElement>(null);
  
  const [formData, setFormData] = useState({
    studentName: '',
    usn: '',
    eventName: '',
    issuedBy: '',
    hodName: '',
    coordinatorName: '',
    certificateType: 'participation',
  });
  const [date, setDate] = useState<Date>();
  const [style, setStyle] = useState<CertificateStyle>('gold');
  const [certificateCode, setCertificateCode] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  const generateCertificateCode = async () => {
    try {
      const { data, error } = await supabase.rpc('generate_certificate_code');
      if (error) throw error;
      return data as string;
    } catch (error) {
      console.error('Error generating certificate code:', error);
      const fallbackCode = `PESCE-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      return fallbackCode;
    }
  };

  const handleSaveCertificate = async () => {
    if (!formData.studentName || !formData.eventName || !date) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSaving(true);
    try {
      const code = await generateCertificateCode();
      const qrData = `${window.location.origin}/verify-certificate/${code}`;

      const { error } = await supabase.from('certificates').insert({
        certificate_code: code,
        student_name: formData.studentName,
        usn: formData.usn,
        event_name: formData.eventName,
        event_date: format(date, 'yyyy-MM-dd'),
        issued_by: formData.issuedBy,
        hod_name: formData.hodName,
        coordinator_name: formData.coordinatorName,
        certificate_type: formData.certificateType,
        color_theme: style,
        qr_code_data: qrData,
        user_id: user!.id,
        status: 'pending',
      });

      if (error) throw error;

      setCertificateCode(code);
      toast.success('Certificate saved! Awaiting admin approval.');
    } catch (error) {
      console.error('Error saving certificate:', error);
      toast.error('Failed to save certificate');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!certificateRef.current) return;
    
    try {
      toast.info('Generating PDF...');
      
      const canvas = await html2canvas(certificateRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });
      
      const imgWidth = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`certificate-${formData.studentName || 'student'}.pdf`);
      
      toast.success('PDF downloaded successfully!');
    } catch (error) {
      toast.error('Failed to generate PDF');
      console.error(error);
    }
  };

  const getStyleClasses = () => {
    switch (style) {
      case 'gold':
        return {
          container: 'border-8 border-double border-[hsl(45,100%,51%)] bg-gradient-to-br from-[hsl(45,100%,96%)] to-white',
          title: 'font-serif text-[hsl(45,100%,35%)] text-5xl',
          subtitle: 'font-serif text-[hsl(45,100%,45%)]',
          name: 'font-serif text-[hsl(45,100%,25%)] text-6xl',
          text: 'font-serif text-[hsl(45,100%,30%)]',
        };
      case 'minimal':
        return {
          container: 'border-2 border-border bg-background',
          title: 'font-sans text-foreground text-4xl',
          subtitle: 'font-sans text-muted-foreground',
          name: 'font-sans text-foreground text-5xl',
          text: 'font-sans text-foreground',
        };
      case 'modern':
        return {
          container: 'rounded-2xl border-4 border-primary/20 bg-gradient-to-br from-primary/5 to-background shadow-2xl',
          title: 'font-sans text-primary text-4xl',
          subtitle: 'font-sans text-primary/70',
          name: 'font-sans text-primary text-5xl',
          text: 'font-sans text-foreground',
        };
    }
  };

  const styleClasses = getStyleClasses();

  return (
    <div className="min-h-screen bg-gradient-bg">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-foreground mb-8 text-center">
          Student Certificate Generator
        </h1>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form Panel */}
          <Card className="p-6 space-y-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="studentName">Student Name *</Label>
                <Input
                  id="studentName"
                  value={formData.studentName}
                  onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                  placeholder="Enter student name"
                />
              </div>

              <div>
                <Label htmlFor="usn">USN (University Seat Number)</Label>
                <Input
                  id="usn"
                  value={formData.usn}
                  onChange={(e) => setFormData({ ...formData, usn: e.target.value })}
                  placeholder="e.g., 4PE21CS001"
                />
              </div>

              <div>
                <Label htmlFor="certificateType">Certificate Type</Label>
                <Select value={formData.certificateType} onValueChange={(value) => setFormData({ ...formData, certificateType: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="participation">Participation</SelectItem>
                    <SelectItem value="achievement">Achievement</SelectItem>
                    <SelectItem value="excellence">Excellence</SelectItem>
                    <SelectItem value="appreciation">Appreciation</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="eventName">Event / Program Name *</Label>
                <Input
                  id="eventName"
                  value={formData.eventName}
                  onChange={(e) => setFormData({ ...formData, eventName: e.target.value })}
                  placeholder="Enter event or program name"
                />
              </div>

              <div>
                <Label>Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon />
                      {date ? format(date, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div>
                <Label htmlFor="hodName">HOD Name</Label>
                <Input
                  id="hodName"
                  value={formData.hodName}
                  onChange={(e) => setFormData({ ...formData, hodName: e.target.value })}
                  placeholder="Head of Department"
                />
              </div>

              <div>
                <Label htmlFor="coordinatorName">Coordinator Name</Label>
                <Input
                  id="coordinatorName"
                  value={formData.coordinatorName}
                  onChange={(e) => setFormData({ ...formData, coordinatorName: e.target.value })}
                  placeholder="Event Coordinator"
                />
              </div>

              <div>
                <Label htmlFor="issuedBy">Issued By</Label>
                <Input
                  id="issuedBy"
                  value={formData.issuedBy}
                  onChange={(e) => setFormData({ ...formData, issuedBy: e.target.value })}
                  placeholder="Principal/Authority"
                />
              </div>

              <div>
                <Label>Certificate Style</Label>
                <Select value={style} onValueChange={(value) => setStyle(value as CertificateStyle)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gold">Gold</SelectItem>
                    <SelectItem value="minimal">Minimal</SelectItem>
                    <SelectItem value="modern">Modern</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <Button 
                  onClick={handleSaveCertificate} 
                  disabled={isSaving}
                  className="flex-1" 
                  size="lg"
                  variant="secondary"
                >
                  {isSaving ? 'Saving...' : (
                    <>
                      <Save className="mr-2" />
                      Save Certificate
                    </>
                  )}
                </Button>
                <Button onClick={handleDownloadPDF} className="flex-1" size="lg">
                  <Download className="mr-2" />
                  Download PDF
                </Button>
              </div>

              <Link to="/certificate-history">
                <Button variant="outline" className="w-full" size="lg">
                  <History className="mr-2" />
                  View Certificate History
                </Button>
              </Link>
            </div>
          </Card>

          {/* Live Preview Panel */}
          <div className="flex items-center justify-center">
            <div
              ref={certificateRef}
              className={cn(
                "w-full aspect-[1.414/1] p-12 flex flex-col items-center justify-center relative",
                styleClasses.container
              )}
            >
              {/* Header Logos */}
              <div className="absolute top-8 left-8 right-8 flex justify-between items-start">
                {logos.leftCollegeLogo && (
                  <img
                    src={logos.leftCollegeLogo}
                    alt="Left College Logo"
                    className="h-20 w-auto object-contain"
                  />
                )}
                {logos.rightCollegeLogo && (
                  <img
                    src={logos.rightCollegeLogo}
                    alt="Right College Logo"
                    className="h-20 w-auto object-contain"
                  />
                )}
              </div>

              {/* College Header */}
              <div className="text-center mb-8 mt-16">
                <h2 className="text-xl font-bold mb-1">
                  People's Education Trust (R.), P.E.S. College of Engineering, Mandya
                </h2>
                <div className="flex items-center justify-center gap-2">
                  <p className="text-lg">Department of Computer Science and Engineering Data Science</p>
                  {logos.departmentLogo && (
                    <img
                      src={logos.departmentLogo}
                      alt="Department Logo"
                      className="h-12 w-auto object-contain"
                    />
                  )}
                </div>
                <p className="text-sm mt-1">
                  An Autonomous Institution Aided by Government of Karnataka, Affiliated to VTU, Belagavi
                </p>
              </div>

              {/* Certificate Content */}
              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                <h1 className={cn("font-bold mb-4", styleClasses.title)}>
                  CERTIFICATE OF {formData.certificateType.toUpperCase()}
                </h1>
                
                <p className={cn("text-xl", styleClasses.subtitle)}>
                  This certificate is awarded to
                </p>
                
                <h2 className={cn("font-bold my-4", styleClasses.name)}>
                  {formData.studentName || 'Student Name'}
                </h2>
                
                <p className={cn("text-lg", styleClasses.text)}>
                  For successfully participating in
                </p>
                
                <p className={cn("text-2xl font-semibold", styleClasses.subtitle)}>
                  {formData.eventName || 'Event Name'}
                </p>
                
                <div className={cn("mt-8 grid grid-cols-2 gap-4 text-sm", styleClasses.text)}>
                  <div>
                    <p>Date: {date ? format(date, 'PPP') : '___________'}</p>
                    {formData.usn && <p className="mt-1">USN: {formData.usn}</p>}
                  </div>
                  <div className="text-right">
                    {formData.hodName && <p>HOD: {formData.hodName}</p>}
                    {formData.coordinatorName && <p className="mt-1">Coordinator: {formData.coordinatorName}</p>}
                    {formData.issuedBy && <p className="mt-1">Issued By: {formData.issuedBy}</p>}
                  </div>
                </div>

                {/* QR Code and Certificate Code */}
                {certificateCode && (
                  <div className="absolute bottom-16 right-8 text-center">
                    <div className="bg-white p-2 rounded">
                      <QRCode value={`${window.location.origin}/verify-certificate/${certificateCode}`} size={80} />
                    </div>
                    <p className={cn("text-xs mt-1", styleClasses.text)}>
                      {certificateCode}
                    </p>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="absolute bottom-4 text-xs text-muted-foreground">
                ✨ Built by Pavana ✨
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

type Orientation = "landscape" | "portrait";
type Style = "minimal" | "modern" | "gold" | "classic" | "border" | "elegant";

export const CertificateTool = () => {
  const [formData, setFormData] = useState({
    studentName: "",
    usn: "",
    department: "",
    eventName: "",
    date: new Date().toISOString().split('T')[0],
    leftSignature: "",
    rightSignature: "",
  });
  const [orientation, setOrientation] = useState<Orientation>("landscape");
  const [style, setStyle] = useState<Style>("modern");

  const getStyleClasses = () => {
    const styles = {
      minimal: "bg-background border-2 border-border",
      modern: "bg-gradient-to-br from-primary/5 to-secondary/5 border border-primary/20",
      gold: "bg-gradient-to-br from-yellow-50 to-amber-50 border-4 border-yellow-600",
      classic: "bg-background border-8 border-double border-primary",
      border: "bg-background border-4 border-primary shadow-lg",
      elegant: "bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-300",
    };
    return styles[style];
  };

  const handleGeneratePDF = async () => {
    const element = document.getElementById("certificate-preview");
    if (!element) return;

    try {
      const canvas = await html2canvas(element, { scale: 2 });
      const imgData = canvas.toDataURL("image/png");
      
      const pdf = new jsPDF({
        orientation: orientation,
        unit: "mm",
        format: "a4",
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`certificate-${formData.studentName.replace(/\s+/g, '-')}.pdf`);
      
      toast.success("Certificate PDF generated successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to generate PDF");
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Certificate Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="studentName">Student Name</Label>
            <Input
              id="studentName"
              value={formData.studentName}
              onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
              placeholder="Enter student name"
            />
          </div>

          <div>
            <Label htmlFor="usn">USN</Label>
            <Input
              id="usn"
              value={formData.usn}
              onChange={(e) => setFormData({ ...formData, usn: e.target.value })}
              placeholder="Enter USN"
            />
          </div>

          <div>
            <Label htmlFor="department">Department</Label>
            <Input
              id="department"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              placeholder="e.g., Computer Science"
            />
          </div>

          <div>
            <Label htmlFor="eventName">Event / Reason</Label>
            <Input
              id="eventName"
              value={formData.eventName}
              onChange={(e) => setFormData({ ...formData, eventName: e.target.value })}
              placeholder="e.g., Workshop Completion"
            />
          </div>

          <div>
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="leftSignature">Left Signature</Label>
              <Input
                id="leftSignature"
                value={formData.leftSignature}
                onChange={(e) => setFormData({ ...formData, leftSignature: e.target.value })}
                placeholder="Coordinator"
              />
            </div>
            <div>
              <Label htmlFor="rightSignature">Right Signature</Label>
              <Input
                id="rightSignature"
                value={formData.rightSignature}
                onChange={(e) => setFormData({ ...formData, rightSignature: e.target.value })}
                placeholder="HOD"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="orientation">Orientation</Label>
            <Select value={orientation} onValueChange={(value: Orientation) => setOrientation(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="landscape">Landscape</SelectItem>
                <SelectItem value="portrait">Portrait</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="style">Template Style</Label>
            <Select value={style} onValueChange={(value: Style) => setStyle(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="minimal">Minimal</SelectItem>
                <SelectItem value="modern">Modern</SelectItem>
                <SelectItem value="gold">Gold</SelectItem>
                <SelectItem value="classic">Classic</SelectItem>
                <SelectItem value="border">Border</SelectItem>
                <SelectItem value="elegant">Elegant</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button onClick={handleGeneratePDF} className="w-full">
            Generate Certificate PDF
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Live Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            id="certificate-preview"
            className={`${getStyleClasses()} p-12 rounded-lg ${
              orientation === "landscape" ? "aspect-[1.414/1]" : "aspect-[1/1.414]"
            } flex flex-col items-center justify-center text-center space-y-6`}
          >
            <h2 className="text-3xl font-bold text-primary">CERTIFICATE OF ACHIEVEMENT</h2>
            <p className="text-sm text-muted-foreground">This is to certify that</p>
            <p className="text-2xl font-bold text-foreground">
              {formData.studentName || "Student Name"}
            </p>
            <p className="text-sm text-muted-foreground">
              USN: {formData.usn || "USN"}
            </p>
            <p className="text-sm text-muted-foreground">
              Department: {formData.department || "Department"}
            </p>
            <p className="text-base mt-4">
              has successfully completed <strong>{formData.eventName || "Event Name"}</strong>
            </p>
            <p className="text-sm text-muted-foreground mt-6">
              Date: {formData.date}
            </p>
            <div className="flex justify-between w-full mt-8 px-8">
              <div className="text-center">
                <div className="border-t border-foreground/20 pt-2">
                  <p className="text-xs">{formData.leftSignature || "Signature"}</p>
                </div>
              </div>
              <div className="text-center">
                <div className="border-t border-foreground/20 pt-2">
                  <p className="text-xs">{formData.rightSignature || "Signature"}</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

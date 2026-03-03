import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

type Layout = "2-page" | "3-fold" | "minimal" | "modern";

export const BrochureTool = () => {
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    section1: "",
    section2: "",
    section3: "",
  });
  const [layout, setLayout] = useState<Layout>("3-fold");

  const handleExportPDF = async () => {
    const element = document.getElementById("brochure-preview");
    if (!element) return;

    try {
      const canvas = await html2canvas(element, { scale: 2 });
      const imgData = canvas.toDataURL("image/png");
      
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`brochure-${formData.title.replace(/\s+/g, '-')}.pdf`);
      
      toast.success("Brochure PDF exported successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to export PDF");
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Brochure Content</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Enter brochure title"
            />
          </div>

          <div>
            <Label htmlFor="subtitle">Subtitle</Label>
            <Input
              id="subtitle"
              value={formData.subtitle}
              onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
              placeholder="Enter subtitle"
            />
          </div>

          <div>
            <Label htmlFor="section1">Section 1</Label>
            <Textarea
              id="section1"
              value={formData.section1}
              onChange={(e) => setFormData({ ...formData, section1: e.target.value })}
              placeholder="Enter first section content"
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="section2">Section 2</Label>
            <Textarea
              id="section2"
              value={formData.section2}
              onChange={(e) => setFormData({ ...formData, section2: e.target.value })}
              placeholder="Enter second section content"
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="section3">Section 3</Label>
            <Textarea
              id="section3"
              value={formData.section3}
              onChange={(e) => setFormData({ ...formData, section3: e.target.value })}
              placeholder="Enter third section content"
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="layout">Page Layout</Label>
            <Select value={layout} onValueChange={(value: Layout) => setLayout(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2-page">2-Page</SelectItem>
                <SelectItem value="3-fold">3-Fold</SelectItem>
                <SelectItem value="minimal">Minimal</SelectItem>
                <SelectItem value="modern">Modern</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button onClick={handleExportPDF} className="w-full">
            Export Brochure PDF
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            id="brochure-preview"
            className="bg-gradient-to-br from-primary/5 to-secondary/5 border border-border p-8 rounded-lg aspect-[1/1.414] overflow-auto"
          >
            <div className="space-y-6">
              <div className="text-center space-y-2 pb-4 border-b">
                <h2 className="text-3xl font-bold text-primary">
                  {formData.title || "Brochure Title"}
                </h2>
                <p className="text-lg text-muted-foreground">
                  {formData.subtitle || "Subtitle"}
                </p>
              </div>

              <div className={layout === "3-fold" ? "grid grid-cols-3 gap-4" : "space-y-4"}>
                <div className="space-y-2">
                  <h3 className="font-semibold text-foreground">Section 1</h3>
                  <p className="text-sm text-muted-foreground">
                    {formData.section1 || "Section 1 content will appear here"}
                  </p>
                </div>
                <div className="space-y-2">
                  <h3 className="font-semibold text-foreground">Section 2</h3>
                  <p className="text-sm text-muted-foreground">
                    {formData.section2 || "Section 2 content will appear here"}
                  </p>
                </div>
                <div className="space-y-2">
                  <h3 className="font-semibold text-foreground">Section 3</h3>
                  <p className="text-sm text-muted-foreground">
                    {formData.section3 || "Section 3 content will appear here"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

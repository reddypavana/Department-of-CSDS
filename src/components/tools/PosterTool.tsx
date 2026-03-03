import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import collegeLogo from "@/assets/college-logo.png";

type Size = "a4" | "a3" | "square" | "story";
type FontStyle = "sans" | "serif" | "mono" | "display";

export const PosterTool = () => {
  const [formData, setFormData] = useState({
    tagline: "",
    backgroundColor: "#6366f1",
    fontSize: 32,
    fontStyle: "sans" as FontStyle,
    collegeName: "P.E.S COLLEGE OF ENGINEERING, MANDYA\nAn Autonomous Institution Aided by Government of Karnataka, Affiliated to VTU, Belagavi\nDepartment of Computer Science and Engineering (Data Science)",
  });
  const [size, setSize] = useState<Size>("a4");

  const getSizeClasses = () => {
    const sizes = {
      a4: "aspect-[1/1.414]",
      a3: "aspect-[1/1.414]",
      square: "aspect-square",
      story: "aspect-[9/16]",
    };
    return sizes[size];
  };

  const getFontClass = () => {
    const fonts = {
      sans: "font-sans",
      serif: "font-serif",
      mono: "font-mono",
      display: "font-bold tracking-tight",
    };
    return fonts[formData.fontStyle];
  };

  const handleDownload = async (format: "png" | "pdf") => {
    const element = document.getElementById("poster-preview");
    if (!element) return;

    try {
      const canvas = await html2canvas(element, { scale: 2 });
      
      if (format === "png") {
        const imgData = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.href = imgData;
        link.download = `poster-${Date.now()}.png`;
        link.click();
        toast.success("Poster PNG downloaded!");
      } else {
        const imgData = canvas.toDataURL("image/png");
        const pdf = new jsPDF({
          orientation: size === "story" ? "portrait" : "portrait",
          unit: "mm",
          format: size === "a3" ? "a3" : "a4",
        });
        
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        
        pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
        pdf.save(`poster-${Date.now()}.pdf`);
        toast.success("Poster PDF downloaded!");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to download poster");
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Poster Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="size">Poster Size</Label>
            <Select value={size} onValueChange={(value: Size) => setSize(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="a4">A4 (210 × 297 mm)</SelectItem>
                <SelectItem value="a3">A3 (297 × 420 mm)</SelectItem>
                <SelectItem value="square">Square (1080 × 1080)</SelectItem>
                <SelectItem value="story">Instagram Story (1080 × 1920)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="collegeName">College Name</Label>
            <Input
              id="collegeName"
              value={formData.collegeName}
              onChange={(e) => setFormData({ ...formData, collegeName: e.target.value })}
              placeholder="Enter college name"
            />
          </div>

          <div>
            <Label htmlFor="tagline">Tagline Text</Label>
            <Input
              id="tagline"
              value={formData.tagline}
              onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
              placeholder="Enter your tagline"
            />
          </div>

          <div>
            <Label htmlFor="backgroundColor">Background Color</Label>
            <div className="flex gap-2">
              <Input
                id="backgroundColor"
                type="color"
                value={formData.backgroundColor}
                onChange={(e) => setFormData({ ...formData, backgroundColor: e.target.value })}
                className="w-20 h-10"
              />
              <Input
                value={formData.backgroundColor}
                onChange={(e) => setFormData({ ...formData, backgroundColor: e.target.value })}
                placeholder="#000000"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="fontSize">Font Size: {formData.fontSize}px</Label>
            <Slider
              id="fontSize"
              value={[formData.fontSize]}
              onValueChange={([value]) => setFormData({ ...formData, fontSize: value })}
              min={16}
              max={72}
              step={2}
              className="mt-2"
            />
          </div>

          <div>
            <Label htmlFor="fontStyle">Font Style</Label>
            <Select
              value={formData.fontStyle}
              onValueChange={(value: FontStyle) => setFormData({ ...formData, fontStyle: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sans">Sans Serif</SelectItem>
                <SelectItem value="serif">Serif</SelectItem>
                <SelectItem value="mono">Monospace</SelectItem>
                <SelectItem value="display">Display</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2">
            <Button onClick={() => handleDownload("png")} className="flex-1">
              Download PNG
            </Button>
            <Button onClick={() => handleDownload("pdf")} variant="outline" className="flex-1">
              Download PDF
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            id="poster-preview"
            className={`${getSizeClasses()} rounded-lg flex flex-col items-center justify-between p-6 text-white relative`}
            style={{ backgroundColor: formData.backgroundColor }}
          >
            {/* Logo Header */}
            <div className="w-full flex items-start justify-between">
              {/* Left Logo */}
              <img 
                src={collegeLogo} 
                alt="College Logo Left" 
                className="h-12 w-12 object-contain bg-white rounded-full p-1"
              />
              
              {/* College Name Header */}
              <div className="text-center flex-1 px-2">
                <p className="font-bold text-sm tracking-wide uppercase opacity-90 whitespace-pre-line leading-tight">
                  {formData.collegeName || "College Name"}
                </p>
                <div className="w-16 h-0.5 bg-white/50 mx-auto mt-2"></div>
              </div>
              
              {/* Right Logo */}
              <img 
                src={collegeLogo} 
                alt="College Logo Right" 
                className="h-12 w-12 object-contain bg-white rounded-full p-1"
              />
            </div>
            
            {/* Main Tagline */}
            <p
              className={`${getFontClass()} text-center break-words flex-1 flex items-center px-4`}
              style={{ fontSize: `${formData.fontSize}px` }}
            >
              {formData.tagline || "Your tagline will appear here"}
            </p>
            
            {/* Footer with college name */}
            <div className="text-center w-full opacity-70">
              <p className="text-xs tracking-wider whitespace-pre-line leading-tight">
                {formData.collegeName || "College Name"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

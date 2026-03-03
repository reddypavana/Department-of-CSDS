import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Download, Loader2, Sparkles, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import ImageModal from "@/components/ImageModal";

interface GeneratedImage {
  id: string;
  image_url: string;
  prompt: string;
}

const FacultyPosterSection = () => {
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("");
  const [colorPalette, setColorPalette] = useState("");
  const [resolution, setResolution] = useState("1024x1024");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState("");
  const [gallery, setGallery] = useState<GeneratedImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a description");
      return;
    }
    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-image", {
        body: { prompt, style, colorPalette, resolution },
      });
      if (error) throw error;
      if (data.error) { toast.error(data.error); return; }
      if (data.imageUrl) {
        setGeneratedImage(data.imageUrl);
        await supabase.from("generated_images").insert([{ prompt, style: style || "Default", color_palette: colorPalette, resolution, image_url: data.imageUrl }]);
        toast.success("Poster generated!");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to generate");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!generatedImage) return;
    try {
      const response = await fetch(generatedImage);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `poster-${Date.now()}.png`;
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success("Downloaded!");
    } catch {
      const link = document.createElement("a");
      link.href = generatedImage;
      link.download = `poster-${Date.now()}.png`;
      link.click();
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-1">Poster Creator</h1>
      <p className="text-sm text-muted-foreground mb-6">Create professional posters with AI</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1 text-foreground">Style</label>
              <Select value={style} onValueChange={setStyle}>
                <SelectTrigger className="bg-background border-border"><SelectValue placeholder="Choose" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cartoon">Cartoon</SelectItem>
                  <SelectItem value="Realistic">Realistic</SelectItem>
                  <SelectItem value="Cyberpunk">Cyberpunk</SelectItem>
                  <SelectItem value="Sketch">Sketch</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 text-foreground">Color Palette</label>
              <Select value={colorPalette} onValueChange={setColorPalette}>
                <SelectTrigger className="bg-background border-border"><SelectValue placeholder="Choose" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Vibrant">Vibrant</SelectItem>
                  <SelectItem value="Pastel">Pastel</SelectItem>
                  <SelectItem value="Dark">Dark</SelectItem>
                  <SelectItem value="Neon">Neon</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1 text-foreground">Describe Your Poster</label>
            <Textarea
              placeholder="Example: Create a poster for annual tech fest with futuristic theme..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={4}
              className="bg-background border-border resize-none"
            />
          </div>
          <Button onClick={handleGenerate} disabled={isGenerating || !prompt.trim()} className="w-full">
            {isGenerating ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generating...</> : <><Sparkles className="mr-2 h-4 w-4" />Generate with AI</>}
          </Button>
        </Card>

        <Card className="p-4">
          <h2 className="font-semibold mb-3 text-card-foreground">Preview</h2>
          <div className="aspect-[4/3] bg-secondary/50 rounded-lg flex items-center justify-center overflow-hidden border border-border">
            {isGenerating ? (
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">Creating your poster...</p>
              </div>
            ) : generatedImage ? (
              <img src={generatedImage} alt="Generated" className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-2">
                <Sparkles className="h-10 w-10 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">Preview will appear here</p>
              </div>
            )}
          </div>
          {generatedImage && !isGenerating && (
            <div className="mt-3 flex gap-2">
              <Button onClick={handleDownload} size="sm" className="flex-1"><Download className="mr-1.5 h-4 w-4" />Download</Button>
            </div>
          )}
        </Card>
      </div>

      <ImageModal isOpen={!!selectedImage} onClose={() => setSelectedImage(null)} imageUrl={selectedImage || ""} />
    </div>
  );
};

export default FacultyPosterSection;

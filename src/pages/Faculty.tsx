import { useState, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ImageModal from "@/components/ImageModal";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Download, Loader2, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface GeneratedImage {
  id: string;
  image_url: string;
  prompt: string;
  created_at: string;
}

const Faculty = () => {
  const [templateType, setTemplateType] = useState("");
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("");
  const [colorPalette, setColorPalette] = useState("");
  const [resolution, setResolution] = useState("1024x1024");
  const [lighting, setLighting] = useState("");
  const [includeBranding, setIncludeBranding] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState("");
  const [gallery, setGallery] = useState<GeneratedImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    loadGallery();
  }, []);

  const loadGallery = async () => {
    const { data, error } = await supabase
      .from('generated_images')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(6);
    
    if (error) {
      console.error('Error loading gallery:', error);
    } else {
      setGallery(data || []);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a description for your image");
      return;
    }

    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-image', {
        body: {
          prompt,
          style,
          colorPalette,
          lighting,
          resolution
        }
      });

      if (error) throw error;

      if (data.error) {
        toast.error(data.error);
        return;
      }

      if (data.imageUrl) {
        setGeneratedImage(data.imageUrl);
        
        // Save to database
        const { error: insertError } = await supabase
          .from('generated_images')
          .insert([{
            prompt,
            style: style || 'Default',
            color_palette: colorPalette,
            resolution,
            lighting,
            image_url: data.imageUrl
          }]);

        if (insertError) {
          console.error('Error saving image:', insertError);
        } else {
          loadGallery();
        }
        
        toast.success("Image generated successfully!");
      }
    } catch (error: any) {
      console.error('Error generating image:', error);
      toast.error(error.message || "Failed to generate image");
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
      const link = document.createElement('a');
      link.href = url;
      link.download = `ai-generated-${Date.now()}.png`;
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success("Image downloaded!");
    } catch (error) {
      // Fallback for base64 images
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = `ai-generated-${Date.now()}.png`;
      link.click();
      toast.success("Image downloaded!");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-bg">
      <Header />
      
      <main className="flex-1 py-8 md:py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-8 md:mb-12">
              <h1 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">Faculty Dashboard</h1>
              <p className="text-base md:text-lg text-muted-foreground">Create professional academic materials with AI</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
              {/* Left Side - Controls */}
              <div className="space-y-4 md:space-y-6">
                <Card className="p-4 md:p-6 bg-card/70 backdrop-blur-xl border-border/50 shadow-medium hover:shadow-glow transition-all duration-300">
                  <h2 className="text-lg md:text-xl font-semibold mb-4 text-card-foreground">Template Selection</h2>
                  <Select value={templateType} onValueChange={setTemplateType}>
                    <SelectTrigger className="bg-background border-border">
                      <SelectValue placeholder="Choose template type" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border z-50">
                      <SelectItem value="report">Report Cover Generator</SelectItem>
                      <SelectItem value="presentation">Presentation Background</SelectItem>
                      <SelectItem value="notice">Notice/Announcement Template</SelectItem>
                    </SelectContent>
                  </Select>
                </Card>

                <Card className="p-4 md:p-6 bg-card/70 backdrop-blur-xl border-border/50 shadow-medium hover:shadow-glow transition-all duration-300">
                  <h2 className="text-lg md:text-xl font-semibold mb-4 text-card-foreground">Customize Your Design</h2>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-foreground">Style</label>
                      <Select value={style} onValueChange={setStyle}>
                        <SelectTrigger className="bg-background border-border">
                          <SelectValue placeholder="Choose style" />
                        </SelectTrigger>
                        <SelectContent className="bg-popover border-border z-50">
                          <SelectItem value="Cartoon">Cartoon</SelectItem>
                          <SelectItem value="Realistic">Realistic</SelectItem>
                          <SelectItem value="Anime">Anime</SelectItem>
                          <SelectItem value="Oil Painting">Oil Painting</SelectItem>
                          <SelectItem value="Cyberpunk">Cyberpunk</SelectItem>
                          <SelectItem value="Sketch">Sketch</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-foreground">Color Palette</label>
                      <Select value={colorPalette} onValueChange={setColorPalette}>
                        <SelectTrigger className="bg-background border-border">
                          <SelectValue placeholder="Choose color palette" />
                        </SelectTrigger>
                        <SelectContent className="bg-popover border-border z-50">
                          <SelectItem value="Vibrant">Vibrant</SelectItem>
                          <SelectItem value="Pastel">Pastel</SelectItem>
                          <SelectItem value="Dark">Dark</SelectItem>
                          <SelectItem value="Neon">Neon</SelectItem>
                          <SelectItem value="Metallic">Metallic</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-foreground">Resolution</label>
                      <Select value={resolution} onValueChange={setResolution}>
                        <SelectTrigger className="bg-background border-border">
                          <SelectValue placeholder="Choose resolution" />
                        </SelectTrigger>
                        <SelectContent className="bg-popover border-border z-50">
                          <SelectItem value="512x512">512×512</SelectItem>
                          <SelectItem value="1024x1024">1024×1024</SelectItem>
                          <SelectItem value="2048x2048">2048×2048</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-foreground">Lighting</label>
                      <Select value={lighting} onValueChange={setLighting}>
                        <SelectTrigger className="bg-background border-border">
                          <SelectValue placeholder="Choose lighting" />
                        </SelectTrigger>
                        <SelectContent className="bg-popover border-border z-50">
                          <SelectItem value="Soft Light">Soft Light</SelectItem>
                          <SelectItem value="Hard Light">Hard Light</SelectItem>
                          <SelectItem value="Cinematic">Cinematic</SelectItem>
                          <SelectItem value="Studio Light">Studio Light</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* College Branding Toggle */}
                    <div className="space-y-2 p-4 bg-secondary/20 rounded-xl border border-border/30">
                      <label className="flex items-center justify-between cursor-pointer">
                        <div className="space-y-1">
                          <span className="text-sm font-medium text-foreground">College Branding</span>
                          <p className="text-xs text-muted-foreground">Automatically adds college header and logo</p>
                        </div>
                        <div className="relative">
                          <input
                            type="checkbox"
                            checked={includeBranding}
                            onChange={(e) => setIncludeBranding(e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-muted rounded-full peer peer-checked:bg-primary transition-colors cursor-pointer"></div>
                          <div className="absolute left-1 top-1 w-4 h-4 bg-background rounded-full transition-transform peer-checked:translate-x-5"></div>
                        </div>
                      </label>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-foreground">Describe Your Design</label>
                      <Textarea
                        placeholder="Example: Create a professional report cover for Computer Science Department annual report with blue theme and modern geometric patterns..."
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        rows={5}
                        className="bg-background border-border resize-none"
                      />
                    </div>

                    <Button
                      onClick={handleGenerate}
                      disabled={isGenerating || !prompt.trim()}
                      className="w-full h-12 md:h-14 text-base md:text-lg font-semibold bg-gradient-primary hover:shadow-glow transition-all duration-300 rounded-2xl"
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-5 w-5" />
                          Generate with AI
                        </>
                      )}
                    </Button>
                  </div>
                </Card>
              </div>

              {/* Right Side - Preview */}
              <div className="space-y-4 md:space-y-6">
                <Card className="p-4 md:p-6 bg-card/70 backdrop-blur-xl border-border/50 shadow-medium hover:shadow-glow transition-all duration-300">
                  <h2 className="text-lg md:text-xl font-semibold mb-4 text-card-foreground">Preview</h2>
                  <div className="aspect-[4/3] bg-secondary/50 rounded-2xl flex items-center justify-center overflow-hidden border border-border/50">
                    {isGenerating ? (
                      <div className="flex flex-col items-center gap-4">
                        <Loader2 className="h-12 w-12 animate-spin text-primary" />
                        <p className="text-muted-foreground">Creating your image...</p>
                      </div>
                    ) : generatedImage ? (
                      <img src={generatedImage} alt="Generated" className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="flex flex-col items-center gap-2 px-4">
                        <Sparkles className="h-12 w-12 text-muted-foreground/50" />
                        <p className="text-muted-foreground text-center">Your AI-generated image will appear here</p>
                      </div>
                    )}
                  </div>
                  {generatedImage && !isGenerating && (
                    <div className="mt-4 flex flex-col sm:flex-row gap-3">
                      <Button onClick={handleDownload} className="flex-1 bg-gradient-primary hover:shadow-glow transition-all">
                        <Download className="mr-2 h-4 w-4" />
                        Download
                      </Button>
                      <Button variant="outline" className="flex-1 border-primary/50 hover:bg-primary/10">Share</Button>
                    </div>
                  )}
                </Card>

                {gallery.length > 0 && (
                  <Card className="p-4 md:p-6 bg-card/70 backdrop-blur-xl border-border/50 shadow-medium">
                    <h2 className="text-lg md:text-xl font-semibold mb-4 text-card-foreground">Recent Creations</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 overflow-x-auto">
                      {gallery.map((img) => (
                        <div 
                          key={img.id}
                          onClick={() => setSelectedImage(img.image_url)}
                          className="aspect-square bg-secondary/50 rounded-xl overflow-hidden border border-border/50 cursor-pointer hover:scale-105 hover:shadow-glow transition-all duration-300"
                        >
                          <img src={img.image_url} alt={img.prompt} className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  </Card>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <footer className="border-t border-border/50 bg-card/50 backdrop-blur-xl mt-auto py-4">
        <p className="text-center text-sm text-muted-foreground">
          Built with AI by Pavana
        </p>
      </footer>

      <ImageModal 
        isOpen={!!selectedImage} 
        onClose={() => setSelectedImage(null)} 
        imageUrl={selectedImage || ""} 
      />
    </div>
  );
};

export default Faculty;

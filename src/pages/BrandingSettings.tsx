import { useRef, ChangeEvent } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useBranding } from '@/contexts/BrandingContext';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Upload, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

export default function BrandingSettings() {
  const { user } = useAuth();
  const { logos, updateLogo, resetLogo } = useBranding();
  
  const leftLogoRef = useRef<HTMLInputElement>(null);
  const rightLogoRef = useRef<HTMLInputElement>(null);
  const deptLogoRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (
    e: ChangeEvent<HTMLInputElement>,
    type: 'leftCollegeLogo' | 'rightCollegeLogo' | 'departmentLogo'
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      if (!file.type.startsWith('image/')) {
        toast.error('Please upload an image file');
        return;
      }
      await updateLogo(type, file);
      toast.success('Logo updated successfully!');
    }
  };

  const handleReset = (type: 'leftCollegeLogo' | 'rightCollegeLogo' | 'departmentLogo') => {
    resetLogo(type);
    toast.success('Logo reset to default');
  };

  const LogoUploadCard = ({
    title,
    description,
    logoKey,
    inputRef,
  }: {
    title: string;
    description: string;
    logoKey: 'leftCollegeLogo' | 'rightCollegeLogo' | 'departmentLogo';
    inputRef: React.RefObject<HTMLInputElement>;
  }) => (
    <Card className="p-6">
      <div className="space-y-4">
        <div>
          <Label className="text-lg font-semibold">{title}</Label>
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        </div>

        {/* Preview */}
        <div className="border-2 border-dashed border-border rounded-lg p-8 flex items-center justify-center bg-muted/30 min-h-[200px]">
          {logos[logoKey] ? (
            <img
              src={logos[logoKey]!}
              alt={title}
              className="max-h-32 max-w-full object-contain"
            />
          ) : (
            <p className="text-muted-foreground">No logo uploaded</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFileChange(e, logoKey)}
          />
          <Button
            onClick={() => inputRef.current?.click()}
            className="flex-1"
            variant="default"
          >
            <Upload className="mr-2 h-4 w-4" />
            {logos[logoKey] ? 'Replace' : 'Upload'}
          </Button>
          {logos[logoKey] && (
            <Button
              onClick={() => handleReset(logoKey)}
              variant="outline"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset
            </Button>
          )}
        </div>
      </div>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-bg">
      <Header />
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">
            Branding Settings
          </h1>
          <p className="text-muted-foreground">
            Upload and manage your college logos. These will automatically appear in all generated posters and certificates.
          </p>
        </div>

        <div className="space-y-6">
          <LogoUploadCard
            title="Left College Logo"
            description="Appears in the top-left corner of all pages and generated content. Recommended size: 100x100px (PNG with transparent background)"
            logoKey="leftCollegeLogo"
            inputRef={leftLogoRef}
          />

          <LogoUploadCard
            title="Right College Logo"
            description="Appears in the top-right corner of all pages and generated content. Recommended size: 100x100px (PNG with transparent background)"
            logoKey="rightCollegeLogo"
            inputRef={rightLogoRef}
          />

          <LogoUploadCard
            title="Department Logo"
            description="Appears next to the department title. Recommended size: 80x80px (PNG with transparent background)"
            logoKey="departmentLogo"
            inputRef={deptLogoRef}
          />
        </div>

        <Card className="mt-8 p-6 bg-primary/5 border-primary/20">
          <h3 className="font-semibold mb-2">💡 Tips</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Use PNG format with transparent backgrounds for best results</li>
            <li>• Keep file sizes under 5MB for optimal performance</li>
            <li>• Square logos (1:1 aspect ratio) work best</li>
            <li>• High resolution logos (300 DPI) ensure quality in PDFs</li>
            <li>• Logos are stored in your browser and persist across sessions</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}

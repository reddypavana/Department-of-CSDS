import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface BrandingLogos {
  leftCollegeLogo: string | null;
  rightCollegeLogo: string | null;
  departmentLogo: string | null;
}

interface BrandingContextType {
  logos: BrandingLogos;
  updateLogo: (type: keyof BrandingLogos, file: File | null) => Promise<void>;
  resetLogo: (type: keyof BrandingLogos) => void;
}

const BrandingContext = createContext<BrandingContextType | undefined>(undefined);

const DEFAULT_LOGOS: BrandingLogos = {
  leftCollegeLogo: null,
  rightCollegeLogo: null,
  departmentLogo: null,
};

export const BrandingProvider = ({ children }: { children: ReactNode }) => {
  const [logos, setLogos] = useState<BrandingLogos>(() => {
    const saved = localStorage.getItem('branding-logos');
    return saved ? JSON.parse(saved) : DEFAULT_LOGOS;
  });

  useEffect(() => {
    localStorage.setItem('branding-logos', JSON.stringify(logos));
  }, [logos]);

  const updateLogo = async (type: keyof BrandingLogos, file: File | null) => {
    if (!file) {
      setLogos(prev => ({ ...prev, [type]: null }));
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setLogos(prev => ({ ...prev, [type]: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const resetLogo = (type: keyof BrandingLogos) => {
    setLogos(prev => ({ ...prev, [type]: null }));
  };

  return (
    <BrandingContext.Provider value={{ logos, updateLogo, resetLogo }}>
      {children}
    </BrandingContext.Provider>
  );
};

export const useBranding = () => {
  const context = useContext(BrandingContext);
  if (context === undefined) {
    throw new Error('useBranding must be used within a BrandingProvider');
  }
  return context;
};

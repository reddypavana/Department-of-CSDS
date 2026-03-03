import { Building2, GraduationCap } from "lucide-react";

export const LogoHeader = () => {
  return (
    <div className="h-14 bg-background border-b flex items-center justify-between px-6">
      <div className="flex items-center gap-2">
        <Building2 className="h-8 w-8 text-primary" />
        <span className="text-sm font-semibold text-muted-foreground">PESCE</span>
      </div>
      
      <h1 className="text-xl font-bold text-foreground">Student Tools Module</h1>
      
      <div className="flex items-center gap-2">
        <GraduationCap className="h-8 w-8 text-primary" />
        <span className="text-sm font-semibold text-muted-foreground">CSE</span>
      </div>
    </div>
  );
};

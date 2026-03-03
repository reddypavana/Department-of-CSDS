import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sparkles, LogOut, Settings } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useBranding } from "@/contexts/BrandingContext";

const Header = () => {
  const { user, signOut } = useAuth();
  const { logos } = useBranding();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-card/50 backdrop-blur-xl">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {logos.leftCollegeLogo && (
              <img src={logos.leftCollegeLogo} alt="College Logo" className="h-10 w-auto object-contain" />
            )}
            <Link to="/" className="flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold text-foreground">AI Visual Studio</span>
            </Link>
          </div>
          
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/faculty" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              Faculty Tools
            </Link>
            <Link to="/student" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              Student Tools
            </Link>
            <Link to="/verify-certificate" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              Certificates
            </Link>
            <Link to="/events" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              Events
            </Link>
            <Link to="/student-tools" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              Tools
            </Link>
            <Link to="/parent" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              Parent Corner
            </Link>
            
            {user ? (
              <>
                <Link to="/branding-settings">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="text-muted-foreground hover:text-primary"
                  >
                    <Settings className="h-4 w-4" />
                  </Button>
                </Link>
                <Button 
                  onClick={signOut}
                  variant="outline" 
                  size="sm"
                  className="border-primary/50 hover:bg-primary/10"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="outline" size="sm" className="border-primary/50 hover:bg-primary/10">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm" className="bg-gradient-primary hover:shadow-glow transition-all">
                    Register
                  </Button>
                </Link>
              </>
            )}
            {logos.rightCollegeLogo && user && (
              <img src={logos.rightCollegeLogo} alt="College Logo" className="h-10 w-auto object-contain ml-2" />
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;

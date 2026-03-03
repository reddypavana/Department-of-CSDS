const Footer = () => {
  return (
    <footer className="border-t border-border bg-card mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="font-bold text-lg mb-3 text-foreground">AI Visual Studio</h3>
            <p className="text-sm text-muted-foreground">
              Transform text into stunning visuals with AI-powered generation
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-3 text-foreground">Quick Links</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Faculty Tools</li>
              <li>Student Tools</li>
              <li>Parent Corner</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-3 text-foreground">Contact</h4>
            <p className="text-sm text-muted-foreground">
              Computer Science Department<br />
              Your Institution Name<br />
              contact@institution.edu
            </p>
          </div>
        </div>
        
        <div className="mt-8 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          <p>© 2025 AI Visual Studio. Created with ❤️ for academic excellence.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

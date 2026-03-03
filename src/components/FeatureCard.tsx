import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  onClick?: () => void;
}

const FeatureCard = ({ icon: Icon, title, description, onClick }: FeatureCardProps) => {
  return (
    <Card 
      className="group cursor-pointer transition-all hover:shadow-lg border-border bg-card"
      onClick={onClick}
      style={{ boxShadow: 'var(--shadow-soft)' }}
    >
      <CardContent className="p-6 text-center">
        <div className="mb-4 inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all">
          <Icon className="h-6 w-6" />
        </div>
        <h3 className="font-semibold text-lg mb-2 text-card-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
};

export default FeatureCard;

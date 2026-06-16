import React from "react";
import { Badge } from "@/components/ui/badge";

// Icon should be a React element, e.g. <ShieldCheck />
interface AcceptHeaderProps {
  icon: React.ReactNode;
  title: string;
  badgeText: string;
  badgeClass?: string;
  headline: string;
}

const AcceptHeader: React.FC<AcceptHeaderProps> = ({ icon, title, badgeText, badgeClass = "bg-amber-500/10 text-amber-600 border-amber-500/30 gap-1", headline }) => (
  <>
    <div className="flex items-center gap-3 flex-wrap md:flex-nowrap">
      {icon}
      <h1 className="text-3xl font-bold flex items-center gap-2">
        {title}
        <Badge variant="outline" className={badgeClass}>
          {badgeText}
        </Badge>
      </h1>
    </div>
    <p className="text-muted-foreground max-w-2xl mt-2">
      {headline}
    </p>
  </>
);

export default AcceptHeader;

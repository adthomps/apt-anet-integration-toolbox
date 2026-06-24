import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ExternalLink } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { methodReferenceFamilyIds, referenceFamilyById } from '@/content/reference';

interface RelatedReferenceLinksProps {
  methodId?: string;
}

const RelatedReferenceLinks: React.FC<RelatedReferenceLinksProps> = ({ methodId }) => {
  const familyIds = methodId ? methodReferenceFamilyIds[methodId] || [] : [];
  const families = familyIds.map((id) => referenceFamilyById[id]).filter(Boolean);

  if (families.length === 0) return null;

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <BookOpen className="h-4 w-4 text-primary" />
              Related Reference
            </div>
            <p className="text-sm text-muted-foreground">
              Cross-cutting Authorize.net API, authentication, and attribution guidance for this method.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {families.map((family) => (
              <Link
                key={family.id}
                to={`/reference/${family.id}`}
                className="inline-flex items-center gap-1 rounded-md border border-primary/30 bg-background px-3 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
              >
                {family.shortTitle}
                <ExternalLink className="h-3 w-3" />
              </Link>
            ))}
            <Link
              to="/reference"
              className="inline-flex items-center gap-2"
            >
              <Badge variant="outline" className="border-primary/30 text-primary">
                Library
              </Badge>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default RelatedReferenceLinks;


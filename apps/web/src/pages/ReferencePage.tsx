import React, { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Activity, BookOpen, Code, KeyRound, Landmark, Network, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import GuideCard from '@/components/GuideCard';
import { parseGuidesFromMarkdown } from '@/lib/guideParser';
import { referenceFamilies, referenceFamilyById, type ReferenceFamilyId } from '@/content/reference';

const iconByFamily: Record<ReferenceFamilyId, React.ElementType> = {
  'anet-api': Code,
  'soap-api': Network,
  'nvp-api': Landmark,
  'rest-api': BookOpen,
  'worker-endpoints': Network,
  auth: KeyRound,
};

const ReferencePage: React.FC = () => {
  const navigate = useNavigate();
  const { familyId } = useParams<{ familyId?: string }>();
  const selectedFamily = familyId ? referenceFamilyById[familyId as ReferenceFamilyId] : undefined;
  const parsedGuides = useMemo(
    () => parseGuidesFromMarkdown(selectedFamily?.guides || []),
    [selectedFamily]
  );

  if (familyId && !selectedFamily) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-accent/5 p-6">
        <div className="mx-auto max-w-5xl space-y-6">
          <Button variant="ghost" size="sm" onClick={() => navigate('/reference')} className="gap-1 -ml-2">
            <ArrowLeft className="h-4 w-4" />
            Reference Library
          </Button>
          <Card>
            <CardHeader>
              <CardTitle>Reference Not Found</CardTitle>
              <CardDescription>No Authorize.net reference family exists for this URL.</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-accent/5 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <Button variant="ghost" size="sm" onClick={() => navigate(familyId ? '/reference' : '/')} className="gap-1 -ml-2">
            <ArrowLeft className="h-4 w-4" />
            {familyId ? 'Reference Library' : 'Back'}
          </Button>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/reference/auth"
              className="inline-flex items-center gap-2 rounded-md border border-primary/30 bg-primary/5 px-3 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
            >
              <KeyRound className="h-4 w-4" />
              Authentication Options
            </Link>
            <Link
              to="/reference/webhooks/health"
              className="inline-flex items-center gap-2 rounded-md border border-primary/30 bg-primary/5 px-3 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
            >
              <Activity className="h-4 w-4" />
              Webhook Health
            </Link>
          </div>
        </div>

        {!selectedFamily ? (
          <>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-8 w-8 text-primary" />
                <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                  Authorize.net Reference Library
                </h1>
              </div>
              <p className="max-w-3xl text-muted-foreground">
                Modernized API-family guidance for payment actions, authentication options, legacy NVP flows,
                SOAP-era profile concepts, REST operations, OAuth, and solution attribution.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {referenceFamilies.map((family) => {
                const Icon = iconByFamily[family.id];
                return (
                  <Card key={family.id} className="border-primary/20">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-xl">
                        <Icon className="h-5 w-5 text-primary" />
                        {family.title}
                      </CardTitle>
                      <CardDescription>{family.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex flex-wrap gap-2">
                        {family.tags.map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <Button asChild className="w-full">
                        <Link to={`/reference/${family.id}`}>Open Reference</Link>
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                {React.createElement(iconByFamily[selectedFamily.id], { className: 'h-7 w-7 text-primary' })}
                <h1 className="text-3xl font-bold">{selectedFamily.title}</h1>
              </div>
              <p className="max-w-3xl text-muted-foreground">{selectedFamily.description}</p>
              <div className="flex flex-wrap gap-2">
                {selectedFamily.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-0">
              {parsedGuides.map((guide, index) => (
                <GuideCard
                  key={guide.title}
                  guide={guide}
                  stepNumber={index + 1}
                  isLast={index === parsedGuides.length - 1}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ReferencePage;


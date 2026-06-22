import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, CheckCircle, ShieldAlert, Play, BookOpen, Sparkles } from 'lucide-react';
import { comparisonCards } from '@/data';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-accent/5 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-2">
            <ShieldCheck className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Authorize.net Integration Toolbox Information & Testing
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Compare retained Accept Suite, hosted, legacy, Simple Checkout, and Invoicing integration methods.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Badge variant="outline" className="gap-2">
              <ShieldCheck className="h-4 w-4" />
              Sandbox Environment
            </Badge>
            <a
              href="/feature-matrix"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 transition text-sm font-medium"
              style={{ textDecoration: 'none' }}
            >
              <Sparkles className="h-4 w-4" />
              Feature Matrix
            </a>
          </div>
        </div>

        {/* Comparison Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {comparisonCards.length === 0 ? (
            <div className="col-span-full text-center text-muted-foreground py-12">
              <span className="text-lg font-semibold">No payment methods available. Please check your configuration.</span>
            </div>
          ) : (
            comparisonCards.map((card) => {
            // Defensive checks for missing/incomplete data
            let error = null;
            const name = card?.name || 'Unknown Method';
            const badge = card?.badge;
            const pciScope = card?.pciScope || '';
            const description = card?.description || '';
            const displayMethods = Array.isArray(card?.displayMethods) ? card.displayMethods : [];
            const keyFeatures = Array.isArray(card?.keyFeatures) ? card.keyFeatures : [];
            const bestUseCases = Array.isArray(card?.bestUseCases) ? card.bestUseCases : [];

            // If any required field is missing, mark as incomplete
            const isIncomplete = !card?.name || !card?.badge || !card?.description;
            // If card is totally broken, show error
            if (!card || typeof card !== 'object') error = 'Card data missing or invalid.';

            const isSaqA = badge?.type === "saq-a";
            const hasDisplayMethods = displayMethods.length > 0;
            const hasKeyFeatures = keyFeatures.length > 0;

            return (
              <Card key={card.id || name} className="border-primary/20 flex flex-col">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 flex-wrap">
                    <span>{name}</span>
                    {badge ? (
                      <Badge
                        variant="outline"
                        className={`gap-1 shrink-0 ${
                          isSaqA
                            ? "bg-success/10 text-success border-success/30"
                            : "bg-warning/10 text-warning border-warning/30"
                        }`}
                      >
                        {isSaqA ? <ShieldCheck className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
                        {badge.text}
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="gap-1 shrink-0 bg-muted text-muted-foreground border-muted">
                        Missing Badge
                      </Badge>
                    )}
                  </CardTitle>
                  <div className="text-xs text-muted-foreground bg-muted/50 rounded px-2 py-1 inline-block mt-2">
                    {pciScope || <span className="italic text-muted-foreground">No PCI scope info</span>}
                  </div>
                  <CardDescription className="mt-2">
                    {error ? (
                      <span className="text-destructive font-semibold">{error}</span>
                    ) : isIncomplete ? (
                      <span className="italic text-muted-foreground">Content unavailable or incomplete.</span>
                    ) : (
                      description
                    )}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 flex-1">
                  {hasDisplayMethods && (
                    <div>
                      <h4 className="font-medium mb-2">Display Methods:</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {displayMethods.map((method, idx) => (
                          <li key={idx} className="flex items-center gap-2">
                            <CheckCircle className="h-3 w-3 text-primary" />
                            {method}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {hasKeyFeatures && (
                    <div>
                      <h4 className="font-medium mb-2">Key Features:</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {keyFeatures.map((feature, idx) => (
                          <li key={idx}>• {feature}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div>
                    <h4 className="font-medium mb-2">Best For:</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {bestUseCases.length > 0 ? (
                        bestUseCases.map((item, idx) => (
                          <li key={idx}>• {item}</li>
                        ))
                      ) : (
                        <li className="italic text-muted-foreground">No use cases listed.</li>
                      )}
                    </ul>
                  </div>
                </CardContent>
                <CardFooter className="flex gap-1 flex-wrap">
                  <Button
                    variant="outline"
                    onClick={() => navigate(`/overview/${card.id}`)}
                    className="flex-1 gap-1"
                    disabled={!!error || isIncomplete}
                  >
                    <BookOpen className="h-4 w-4" />
                    Overview
                  </Button>
                  <Button
                    onClick={() => navigate(`/demo/${card.id}`)}
                    className="flex-1 gap-1"
                    disabled={!!error || isIncomplete}
                  >
                    <Play className="h-4 w-4" />
                    Demo
                  </Button>
                </CardFooter>
              </Card>
            );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default HomePage;

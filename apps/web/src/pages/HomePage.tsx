import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ShieldCheck, CheckCircle, ShieldAlert, Play, BookOpen, Code2, Ban, Package } from 'lucide-react';
import { comparisonCards, type ComparisonCard } from '@/data';

// ── ID sets for tab filtering ────────────────────────────────────────────────

const HOSTED_IDS = new Set([
  'acceptjs', 'acceptui', 'accepthosted', 'acceptcustomer',
  'sim', 'dpm', 'simpleCheckout', 'invoicing',
]);

const DIRECT_IDS = new Set(['xmlJsonApi', 'soapApi', 'restApi', 'nvpApi']);

const hostedCards = comparisonCards.filter(c => HOSTED_IDS.has(c.id));
const directCards = comparisonCards.filter(c => DIRECT_IDS.has(c.id));

// ── Badge helper ─────────────────────────────────────────────────────────────

const getBadgeClass = (type?: string) => {
  if (type === 'saq-a') return 'bg-success/10 text-success border-success/30';
  if (type === 'saq-aep') return 'bg-warning/10 text-warning border-warning/30';
  if (type === 'api-protocol') return 'bg-primary/10 text-primary border-primary/30';
  return 'bg-muted text-muted-foreground border-muted-foreground/30';
};

const getBadgeIcon = (type?: string) => {
  if (type === 'saq-a') return ShieldCheck;
  if (type === 'saq-aep') return ShieldAlert;
  if (type === 'api-protocol') return Code2;
  return Ban;
};

// ── Shared MethodCard component ───────────────────────────────────────────────

interface MethodCardProps {
  card: ComparisonCard;
}

const MethodCard: React.FC<MethodCardProps> = ({ card }) => {
  const navigate = useNavigate();
  const badge = card?.badge;
  const pciScope = card?.pciScope || '';
  const description = card?.description || '';
  const displayMethods = Array.isArray(card?.displayMethods) ? card.displayMethods : [];
  const keyFeatures = Array.isArray(card?.keyFeatures) ? card.keyFeatures : [];
  const bestUseCases = Array.isArray(card?.bestUseCases) ? card.bestUseCases : [];
  const hasDemo = card?.hasDemo !== false;
  const BadgeIcon = getBadgeIcon(badge?.type);
  const isDirectApi = badge?.type === 'api-protocol' || badge?.type === 'legacy';

  return (
    <Card className="border-primary/20 flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 flex-wrap">
          <span>{card.name}</span>
          {badge ? (
            <Badge variant="outline" className={`gap-1 shrink-0 ${getBadgeClass(badge.type)}`}>
              <BadgeIcon className="h-3 w-3" />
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
        <CardDescription className="mt-2">{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 flex-1">
        {!isDirectApi && displayMethods.length > 0 && (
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
        {keyFeatures.length > 0 && (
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
        >
          <BookOpen className="h-4 w-4" />
          Overview
        </Button>
        {hasDemo ? (
          <Button onClick={() => navigate(`/demo/${card.id}`)} className="flex-1 gap-1">
            <Play className="h-4 w-4" />
            Demo
          </Button>
        ) : (
          <Button variant="secondary" onClick={() => navigate(`/guides/${card.id}`)} className="flex-1 gap-1">
            <BookOpen className="h-4 w-4" />
            Guides
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

// ── HomePage ─────────────────────────────────────────────────────────────────

const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-accent/5 p-6">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-2">
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              Compare Accept Suite, hosted, legacy, and direct API integration methods for Authorize.net.
            </p>
          </div>
        </div>

        {/* Tabs: Hosted Solutions | Direct APIs | ISV & Platforms */}
        <Tabs defaultValue="hosted">
          <TabsList className="mb-4">
            <TabsTrigger value="hosted">Hosted Solutions</TabsTrigger>
            <TabsTrigger value="direct">Direct APIs</TabsTrigger>
            <TabsTrigger value="isv">ISV &amp; Platforms</TabsTrigger>
          </TabsList>

          {/* ── Hosted Solutions ── */}
          <TabsContent value="hosted">
            <p className="text-sm text-muted-foreground mb-4">
              Integration methods where Authorize.net (or a hosted form/button) collects payment data.
              Includes the modern Accept Suite and legacy hosted methods.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              {hostedCards.map(card => <MethodCard key={card.id} card={card} />)}
            </div>
          </TabsContent>

          {/* ── Direct APIs ── */}
          <TabsContent value="direct">
            <p className="text-sm text-muted-foreground mb-4">
              The Authorize.net API protocol families used alongside hosted methods to build complete payment workflows.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              {directCards.map(card => <MethodCard key={card.id} card={card} />)}
            </div>
          </TabsContent>

          {/* ── ISV & Platforms ── */}
          <TabsContent value="isv">
            <p className="text-sm text-muted-foreground mb-4">
              Pre-built Authorize.net integrations for ecommerce platforms and headless commerce frameworks.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              <Card className="border-primary/20 flex flex-col">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 flex-wrap">
                    <Package className="h-5 w-5 text-primary shrink-0" />
                    <span>Medusa Commerce</span>
                    <Badge variant="outline" className="gap-1 shrink-0 text-xs bg-primary/10 text-primary border-primary/30">
                      Headless
                    </Badge>
                  </CardTitle>
                  <CardDescription className="mt-2">
                    Authorize.net payment provider plugin for Medusa v2. Handles charge, capture, refund, and
                    cancel through the Medusa payment module system using the XML/JSON API.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 flex-1">
                  <div>
                    <h4 className="font-medium mb-2">Key Features:</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Medusa v2 payment provider plugin</li>
                      <li>• authorize, capture, refund, cancel lifecycle</li>
                      <li>• XML/JSON API (createTransactionRequest)</li>
                      <li>• REST Webhooks for authoritative fulfillment</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Best For:</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Headless commerce storefronts on Medusa</li>
                      <li>• Teams using Medusa's modular payment system</li>
                    </ul>
                  </div>
                </CardContent>
                <CardFooter className="flex gap-1 flex-wrap">
                  <Button asChild variant="outline" className="flex-1 gap-1">
                    <Link to="/overview/xmlJsonApi">
                      <BookOpen className="h-4 w-4" />
                      XML/JSON API
                    </Link>
                  </Button>
                  <Button asChild variant="secondary" className="flex-1 gap-1">
                    <Link to="/overview/restApi">
                      <BookOpen className="h-4 w-4" />
                      REST / Webhooks
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default HomePage;

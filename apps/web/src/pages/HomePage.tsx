import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ShieldCheck, CheckCircle, ShieldAlert, Play, BookOpen, Code, Network, Globe, Landmark, Package } from 'lucide-react';
import { comparisonCards } from '@/data';

// ── Direct API protocol cards ────────────────────────────────────────────────

interface DirectApiCard {
  id: string;
  title: string;
  referenceId: string;
  icon: React.ElementType;
  badge: string;
  badgeVariant: 'primary' | 'legacy';
  description: string;
  keyFeatures: string[];
  bestUseCases: string[];
}

const DIRECT_API_CARDS: DirectApiCard[] = [
  {
    id: 'anet-api',
    title: 'XML / JSON API',
    referenceId: 'anet-api',
    icon: Code,
    badge: 'Primary API',
    badgeVariant: 'primary',
    description:
      'The core Authorize.net server API for programmatic payments, CIM profile management, ARB subscriptions, reporting, and fraud management.',
    keyFeatures: [
      'createTransactionRequest for all payment types',
      'CIM: stored customer profiles and payment methods',
      'ARB: recurring billing subscriptions',
      'Reporting, fraud filters, and advanced management',
    ],
    bestUseCases: [
      'Server-to-server payment processing',
      'Charging stored CIM profiles',
      'All modern Authorize.net integrations',
    ],
  },
  {
    id: 'soap-api',
    title: 'SOAP API',
    referenceId: 'soap-api',
    icon: Network,
    badge: 'Legacy',
    badgeVariant: 'legacy',
    description:
      'Legacy WSDL-based API for CIM profile management, ARB subscriptions, and reporting. Supported but receives no new features — use XML/JSON for new code.',
    keyFeatures: [
      'CreateCustomerProfile / GetCustomerProfile',
      'ARB subscription creation and management',
      'Legacy transaction reporting',
      'Migrate new work to XML/JSON API',
    ],
    bestUseCases: [
      'Maintaining existing SOAP integrations',
      'Legacy CIM profile workflows',
    ],
  },
  {
    id: 'rest-api',
    title: 'REST / Webhooks',
    referenceId: 'rest-api',
    icon: Globe,
    badge: 'Event-Driven',
    badgeVariant: 'primary',
    description:
      'Event-driven webhooks for authoritative payment notifications and OAuth 2.0 for ISV/partner authorization and merchant boarding.',
    keyFeatures: [
      'Webhook subscriptions: authcapture, fraud, void, refund',
      'HMAC-SHA512 payload verification',
      'OAuth 2.0 for ISV/partner integrations (Solution ID)',
      'Merchant boarding and closure',
    ],
    bestUseCases: [
      'Authoritative fulfillment trigger (replaces relay response)',
      'ISV/partner OAuth authorization',
    ],
  },
  {
    id: 'nvp-api',
    title: 'AIM / NVP API',
    referenceId: 'nvp-api',
    icon: Landmark,
    badge: 'Legacy',
    badgeVariant: 'legacy',
    description:
      'Legacy Name-Value Pair API covering AIM (direct server-to-server POST), SIM (hosted form with HMAC-SHA512 fingerprint), and DPM (merchant-hosted direct post). Predecessor to XML/JSON API and Accept.js.',
    keyFeatures: [
      'AIM: direct NVP POST to secure.authorize.net',
      'SIM: HMAC-SHA512 signed redirect to hosted form',
      'DPM: merchant-hosted form posting card data directly',
      'Migrate to XML/JSON API + Accept.js or Accept Hosted',
    ],
    bestUseCases: [
      'Maintaining existing AIM/SIM/DPM integrations',
      'Understanding legacy Authorize.net flows',
    ],
  },
];

// ── HomePage ─────────────────────────────────────────────────────────────────

const HomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-accent/5 p-6">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-2">
            <ShieldCheck className="h-7 w-7 shrink-0 text-primary sm:h-8 sm:w-8" />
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
              {comparisonCards.length === 0 ? (
                <div className="col-span-full text-center text-muted-foreground py-12">
                  <span className="text-lg font-semibold">No payment methods available. Please check your configuration.</span>
                </div>
              ) : (
                comparisonCards.map((card) => {
                  const name = card?.name || 'Unknown Method';
                  const badge = card?.badge;
                  const pciScope = card?.pciScope || '';
                  const description = card?.description || '';
                  const displayMethods = Array.isArray(card?.displayMethods) ? card.displayMethods : [];
                  const keyFeatures = Array.isArray(card?.keyFeatures) ? card.keyFeatures : [];
                  const bestUseCases = Array.isArray(card?.bestUseCases) ? card.bestUseCases : [];
                  const isIncomplete = !card?.name || !card?.badge || !card?.description;
                  const hasError = !card || typeof card !== 'object';
                  const isSaqA = badge?.type === 'saq-a';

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
                                  ? 'bg-success/10 text-success border-success/30'
                                  : 'bg-warning/10 text-warning border-warning/30'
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
                          {hasError ? (
                            <span className="text-destructive font-semibold">Card data missing or invalid.</span>
                          ) : isIncomplete ? (
                            <span className="italic text-muted-foreground">Content unavailable or incomplete.</span>
                          ) : (
                            description
                          )}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4 flex-1">
                        {displayMethods.length > 0 && (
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
                          disabled={!!hasError || isIncomplete}
                        >
                          <BookOpen className="h-4 w-4" />
                          Overview
                        </Button>
                        <Button
                          onClick={() => navigate(`/demo/${card.id}`)}
                          className="flex-1 gap-1"
                          disabled={!!hasError || isIncomplete}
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
          </TabsContent>

          {/* ── Direct APIs ── */}
          <TabsContent value="direct">
            <p className="text-sm text-muted-foreground mb-4">
              The Authorize.net API protocol families used alongside hosted methods to build complete payment workflows.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              {DIRECT_API_CARDS.map((card) => {
                const Icon = card.icon;
                const isPrimary = card.badgeVariant === 'primary';
                return (
                  <Card key={card.id} className="border-primary/20 flex flex-col">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 flex-wrap">
                        <Icon className="h-5 w-5 text-primary shrink-0" />
                        <span>{card.title}</span>
                        <Badge
                          variant="outline"
                          className={`gap-1 shrink-0 text-xs ${
                            isPrimary
                              ? 'bg-primary/10 text-primary border-primary/30'
                              : 'bg-muted text-muted-foreground border-muted-foreground/30'
                          }`}
                        >
                          {card.badge}
                        </Badge>
                      </CardTitle>
                      <CardDescription className="mt-2">{card.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 flex-1">
                      <div>
                        <h4 className="font-medium mb-2">Key Features:</h4>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          {card.keyFeatures.map((f, idx) => (
                            <li key={idx}>• {f}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">Best For:</h4>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          {card.bestUseCases.map((u, idx) => (
                            <li key={idx}>• {u}</li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button asChild className="w-full gap-1">
                        <Link to={`/reference/${card.referenceId}`}>
                          <BookOpen className="h-4 w-4" />
                          Open Reference
                        </Link>
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* ── ISV & Platforms ── */}
          <TabsContent value="isv">
            <p className="text-sm text-muted-foreground mb-4">
              Pre-built Authorize.net integrations for ecommerce platforms and headless commerce frameworks.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {/* Medusa */}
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
                <CardFooter>
                  <Button asChild variant="outline" className="w-full gap-1">
                    <Link to="/reference/anet-api">
                      <BookOpen className="h-4 w-4" />
                      XML/JSON API Reference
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

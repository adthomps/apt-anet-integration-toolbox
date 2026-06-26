

import React from 'react';
import { useParams } from 'react-router-dom';
import { methodData } from '@/data';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, ShieldCheck, ShieldAlert, Ban, Code2 } from 'lucide-react';
import MethodTopNav from '@/components/MethodTopNav';

const OverviewPage: React.FC = () => {
  const { methodId } = useParams<{ methodId: string }>();
  const data = methodData[methodId ?? ''];


  if (!data) {
    return (
      <div className="max-w-2xl mx-auto py-10">
        <Card>
          <CardHeader>
            <CardTitle>Not Found</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">No overview found for this method.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const badgeType = data.badge.type;
  const badgeClass =
    badgeType === 'saq-a' ? 'bg-success/10 text-success border-success/30' :
    badgeType === 'saq-aep' ? 'bg-warning/10 text-warning border-warning/30' :
    badgeType === 'api-protocol' ? 'bg-primary/10 text-primary border-primary/30' :
    'bg-muted text-muted-foreground border-muted-foreground/30';
  const BadgeIcon =
    badgeType === 'saq-a' ? ShieldCheck :
    badgeType === 'saq-aep' ? ShieldAlert :
    badgeType === 'api-protocol' ? Code2 :
    Ban;


  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/5 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Navigation */}
        <MethodTopNav activeTab="overview" />
        {/* Title, Badge, Tags, Description */}
        <div className="space-y-2">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-3xl font-bold">{data.name} Overview</h1>
            <Badge variant="outline" className={`gap-1 ${badgeClass}`}>
              <BadgeIcon className="h-3 w-3" />
              {data.badge.text}
            </Badge>
          </div>
          <p className="text-muted-foreground max-w-2xl">{data.description}</p>
          {data.tags && (
            <div className="flex gap-2 pt-2">
              {data.tags.map(tag => (
                <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
              ))}
            </div>
          )}
        </div>

        {/* How It Works */}
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">How It Works</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 flex-wrap">
              {data.howItWorks.steps.map((step, index) => (
                <React.Fragment key={index}>
                  {step.label ? (
                    <div className="flex items-center gap-2 text-sm">
                      <step.icon className="h-4 w-4 text-primary" />
                      <span>{step.label}</span>
                    </div>
                  ) : (
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Integration Architecture */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Integration Architecture</CardTitle>
            <CardDescription>{data.integrationArchitecture.dataFlow}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-muted/50 rounded-lg p-4">
              <code className="text-sm text-primary font-medium">{data.integrationArchitecture.flow}</code>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              {/* Components */}
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-foreground">Components</h4>
                <div className="grid gap-2">
                  {data.integrationArchitecture.components.map((component, index) => (
                    <div key={index} className="bg-background border rounded-lg p-3 flex items-start gap-3">
                      <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                        <component.icon className="h-4 w-4 text-primary" />
                      </div>
                      <div className="space-y-0.5">
                        <div className="font-medium text-sm">{component.name}</div>
                        <div className="text-xs text-muted-foreground">{component.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* Implementation Steps */}
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-foreground">Implementation Steps</h4>
                <ol className="space-y-2 text-sm text-muted-foreground">
                  {data.integrationDetails.map((step, index) => (
                    <li key={index} className="flex gap-2">
                      <span className="text-primary font-medium shrink-0">{index + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
            {/* Supported Payment Types */}
            <div className="flex items-center gap-3 pt-2 border-t">
              <span className="text-sm font-medium text-muted-foreground">Supports:</span>
              <div className="flex gap-2 flex-wrap">
                {data.integrationArchitecture.supports.map(item => (
                  <Badge key={item} variant="outline" className={`text-xs ${badgeClass}`}>
                    {item}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Content Grid: Available Options & Best Use Cases */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Available Options */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Available Options</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {data.availableOptions.map((option, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>{option}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
          {/* Best Use Cases */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Best Use Cases</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {data.bestUseCases.map((useCase, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>{useCase}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Security & Compliance */}
        <Card className={data.warnings.length > 0 ? 'border-warning/20' : ''}>
          <CardHeader>
            <CardTitle className="text-base">Security & Compliance</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {data.securityCompliance.map((item, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* API Support */}
        {data.apiSupport && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Code2 className="h-4 w-4 text-primary" />
                API Support
              </CardTitle>
              <CardDescription>Which Authorize.net API families this method uses</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">NVP / Form POST API</div>
                  {data.apiSupport.nvp ? (
                    <p className="text-sm text-foreground">{data.apiSupport.nvp}</p>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">Not used by this method</p>
                  )}
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">XML/JSON API (Authorize.net API)</div>
                  <p className="text-sm text-foreground">{data.apiSupport.xmlJson}</p>
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">SOAP API</div>
                  {data.apiSupport.soap ? (
                    <p className="text-sm text-foreground">{data.apiSupport.soap}</p>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">No SOAP equivalent for this method</p>
                  )}
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">REST API / Webhooks</div>
                  <p className="text-sm text-foreground">{data.apiSupport.rest}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Warnings (if any) */}
        {data.warnings.length > 0 && (
          <Card className="bg-warning/5 border-warning/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2 text-warning">
                <Ban className="h-4 w-4" />
                Do Not Do This
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {data.warnings.map((warning, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-warning">•</span>
                    <span>{warning}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default OverviewPage;
                                                                                              
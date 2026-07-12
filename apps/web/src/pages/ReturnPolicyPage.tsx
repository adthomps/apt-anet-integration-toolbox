import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RotateCcw, FlaskConical } from 'lucide-react';

const ReturnPolicyPage: React.FC = () => (
  <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/5 p-6">
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <RotateCcw className="h-7 w-7 text-primary" />
            Return Policy
          </h1>
          <Badge variant="outline" className="gap-1 bg-warning/10 text-warning border-warning/30">
            <FlaskConical className="h-3 w-3" />
            Sandbox Reference Page
          </Badge>
        </div>
        <p className="text-muted-foreground">
          Applied Practical Thinking — Authorize.net Integration Toolbox
        </p>
      </div>

      <Card className="border-warning/30 bg-warning/5">
        <CardContent className="p-4 text-sm text-foreground">
          This page exists so the toolbox's SIM and DPM demo forms have a real, working URL to supply for
          Authorize.net's <code>x_return_policy_url</code> field. This project does not sell anything, so no
          purchases are ever made and nothing is ever actually returned. Any amounts submitted through the demo
          forms are processed against an Authorize.net <strong>sandbox</strong> account only.
        </CardContent>
      </Card>

      <Card className="border-primary/20 shadow-md">
        <CardHeader>
          <CardTitle>Why this page exists</CardTitle>
          <CardDescription>Context for developers reviewing the demo forms</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>
            Several legacy Authorize.net hosted-form integrations (SIM and DPM) accept an
            {' '}<code className="text-foreground">x_return_policy_url</code> field. Authorize.net's hosted payment
            page links to that URL so the customer can review the merchant's return policy before completing a
            purchase. Earlier versions of this toolbox's demo forms pointed that field at a placeholder URL. This
            page — and its counterpart, the{' '}
            <Link to="/policies/cancel-policy" className="text-primary underline underline-offset-2">
              Cancellation Policy
            </Link>{' '}
            page — give the demos a real destination to link to.
          </p>
        </CardContent>
      </Card>

      <Card className="border-primary/20 shadow-md">
        <CardHeader>
          <CardTitle>Reference return policy text</CardTitle>
          <CardDescription>Illustrative only — not a binding policy for any real transaction</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <p>
            Because this toolbox does not process real orders, the following is provided purely as an example of
            the kind of language a merchant's Return Policy page would typically contain, for demo and testing
            purposes:
          </p>
          <ul className="space-y-2 list-disc pl-5">
            <li>Eligible items may be returned within 30 days of the original transaction date.</li>
            <li>Refunds are issued to the original payment method once a returned item is received and inspected.</li>
            <li>Digital goods and services are non-refundable once delivered or rendered, except where required by law.</li>
            <li>Contact support with your order/transaction ID to initiate a return.</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  </div>
);

export default ReturnPolicyPage;

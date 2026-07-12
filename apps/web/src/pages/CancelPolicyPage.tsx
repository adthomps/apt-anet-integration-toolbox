import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Ban, FlaskConical } from 'lucide-react';

const CancelPolicyPage: React.FC = () => (
  <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/5 p-6">
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Ban className="h-7 w-7 text-primary" />
            Cancellation Policy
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
          Authorize.net's <code>x_cancel_url</code> field. If you land here after clicking "Cancel Order" on a
          demo hosted payment form, no charge was made — the sandbox transaction was simply abandoned.
        </CardContent>
      </Card>

      <Card className="border-primary/20 shadow-md">
        <CardHeader>
          <CardTitle>Why this page exists</CardTitle>
          <CardDescription>Context for developers reviewing the demo forms</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>
            Legacy Authorize.net hosted-form integrations (SIM and DPM) accept an{' '}
            <code className="text-foreground">x_cancel_url</code> field, along with an{' '}
            <code className="text-foreground">x_cancel_url_text</code> label (defaults to "Cancel Order" in this
            toolbox's demos). Authorize.net's hosted payment page uses that field as the destination when a
            customer decides not to complete the purchase. Earlier versions of this toolbox's demo forms pointed
            that field at a placeholder URL. This page — and its counterpart, the{' '}
            <Link to="/policies/return-policy" className="text-primary underline underline-offset-2">
              Return Policy
            </Link>{' '}
            page — give the demos a real destination to link to.
          </p>
        </CardContent>
      </Card>

      <Card className="border-primary/20 shadow-md">
        <CardHeader>
          <CardTitle>Reference cancellation policy text</CardTitle>
          <CardDescription>Illustrative only — not a binding policy for any real transaction</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <p>
            Because this toolbox does not process real orders, the following is provided purely as an example of
            the kind of language a merchant's Cancellation Policy page would typically contain, for demo and
            testing purposes:
          </p>
          <ul className="space-y-2 list-disc pl-5">
            <li>Orders may be canceled at no charge any time before the transaction is submitted for settlement.</li>
            <li>Recurring or subscription charges can be canceled before the next scheduled billing date.</li>
            <li>Once a transaction has settled, cancellation is handled as a return/refund instead.</li>
            <li>Contact support with your order/transaction ID to request a cancellation.</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  </div>
);

export default CancelPolicyPage;

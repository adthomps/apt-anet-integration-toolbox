import React from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { BadgeCheck, AlertTriangle, ArrowLeft } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

type ReceiptStatus = 'approved' | 'declined' | 'error' | 'held' | 'pending';

const METHOD_LABELS: Record<string, string> = {
  sim: 'SIM',
  dpm: 'DPM',
  simplecheckout: 'Simple Checkout',
};

const MODE_LABELS: Record<string, string> = {
  link: 'Link',
  get: 'Get',
  post: 'Post',
};

const MODE_DESCRIPTIONS: Record<string, string> = {
  link: 'Link receipt flow endpoint. Authorize.net typically shows its hosted receipt page first, then the Receipt Link sends users here as the branded destination.',
  get: 'GET receipt flow endpoint. This route parses return values from query parameters.',
  post: 'POST receipt flow endpoint. This route is used with POST-style receipt and relay return workflows.',
};

function normalizeStatus(raw: string | null): ReceiptStatus {
  const value = (raw || '').trim().toLowerCase();
  if (value === 'approved') return 'approved';
  if (value === 'declined') return 'declined';
  if (value === 'error') return 'error';
  if (value === 'held') return 'held';
  if (value === 'pending') return 'pending';
  return 'pending';
}

function deriveStatusFromResponseCode(code: string | null): ReceiptStatus {
  const value = (code || '').trim();
  if (value === '1') return 'approved';
  if (value === '2') return 'declined';
  if (value === '3') return 'error';
  if (value === '4') return 'held';
  return 'pending';
}

function parseReceiptData(search: string) {
  const query = new URLSearchParams(search);
  const transId = query.get('x_trans_id') || query.get('transId') || '';
  const responseCode =
    query.get('x_response_code') ||
    query.get('x_response_reason_code') ||
    query.get('responseCode') ||
    '';
  const reasonText = query.get('x_response_reason_text') || query.get('reasonText') || '';
  const invoiceNumber = query.get('x_invoice_num') || query.get('invoiceNumber') || '';
  const customerId = query.get('x_cust_id') || query.get('customerId') || '';
  const amount = query.get('x_amount') || query.get('amount') || '';
  const currency = query.get('x_currency_code') || query.get('currency') || 'USD';
  const description = query.get('x_description') || query.get('description') || '';
  const explicitStatus = query.get('status');

  const status = explicitStatus
    ? normalizeStatus(explicitStatus)
    : deriveStatusFromResponseCode(responseCode);

  return {
    transId,
    responseCode,
    reasonText,
    invoiceNumber,
    customerId,
    amount,
    currency,
    description,
    status,
  };
}

const ReceiptMethodsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { methodId = '', mode = '' } = useParams<{ methodId?: string; mode?: string }>();

  const normalizedMethod = methodId.toLowerCase();
  const normalizedMode = mode.toLowerCase();

  const methodLabel = METHOD_LABELS[normalizedMethod] || methodId;
  const modeLabel = MODE_LABELS[normalizedMode] || mode;
  const modeDescription =
    MODE_DESCRIPTIONS[normalizedMode] ||
    'Receipt flow endpoint. This route normalizes status output and displays callback payload details.';
  const receipt = parseReceiptData(location.search);

  const hasPayload = Boolean(
    receipt.transId ||
      receipt.responseCode ||
      receipt.reasonText ||
      receipt.invoiceNumber ||
      receipt.customerId ||
      receipt.amount ||
      receipt.description
  );

  const isApproved = receipt.status === 'approved';

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-3xl font-bold">{`${methodLabel} ${modeLabel} Receipt`}</h1>
              <Badge variant="outline">{methodLabel}</Badge>
              <Badge variant="secondary">{modeLabel}</Badge>
            </div>
            <p className="text-muted-foreground">{modeDescription}</p>
          </div>
          <Button variant="outline" onClick={() => navigate(`/demo/${normalizedMethod}`)}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Demo
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {isApproved ? (
                <>
                  <BadgeCheck className="h-5 w-5 text-green-600" />
                  Payment Successful
                </>
              ) : (
                <>
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                  Payment Status: {receipt.status}
                </>
              )}
            </CardTitle>
            <CardDescription>
              {hasPayload
                ? 'Transaction details parsed from URL parameters.'
                : normalizedMode === 'link'
                ? 'No return payload detected yet. Link mode may return without query payload depending on gateway settings.'
                : 'No return payload detected yet. Submit through the SIM flow first to populate this receipt.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {normalizedMode === 'link' && !hasPayload && (
              <div className="rounded-md border border-primary/30 bg-primary/5 p-3">
                <p className="font-medium">Link-mode note</p>
                <p className="text-muted-foreground">
                  It is normal to see an Authorize.net hosted receipt page first in LINK mode. The "Receipt Link"
                  on that page then routes to this branded receipt view.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Field label="Transaction ID" value={receipt.transId} />
              <Field label="Response Code" value={receipt.responseCode} />
              <Field label="Invoice Number" value={receipt.invoiceNumber} />
              <Field label="Customer ID" value={receipt.customerId} />
              <Field label="Amount" value={receipt.amount ? `${receipt.amount} ${receipt.currency}` : ''} />
              <Field label="Description" value={receipt.description} />
            </div>

            {receipt.reasonText && (
              <div className="rounded-md border bg-muted/40 p-3">
                <p className="font-medium">Reason Text</p>
                <p className="text-muted-foreground">{receipt.reasonText}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const Field: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="rounded-md border p-3 bg-background">
    <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
    <p className="font-medium break-all">{value || '-'}</p>
  </div>
);

export default ReceiptMethodsPage;

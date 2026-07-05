import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Receipt } from 'lucide-react';
import CopyButton from '@/components/ui/copy-button';
import { getJSON } from '@/lib/api';

type OrderStatus = 'idle' | 'loading' | 'ready' | 'not-found' | 'error';

type OrderData = {
  referenceId?: string | null;
  transId?: string | null;
  status?: string | null;
  amount?: string | number | null;
  authCode?: string | null;
  accountNumber?: string | null;
  accountType?: string | null;
  transactionStatus?: string | null;
  responseCode?: string | null;
};

const OrderDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loadStatus, setLoadStatus] = useState<OrderStatus>('idle');
  const [loadError, setLoadError] = useState<string>('');
  const [orderData, setOrderData] = useState<OrderData>({ referenceId: id || null });

  const transIdFromQuery = useMemo(() => searchParams.get('transId'), [searchParams]);

  const loadOrderDetails = useCallback(async () => {
    if (!id) {
      setLoadStatus('not-found');
      return;
    }
    setLoadStatus('loading');
    setLoadError('');

    try {
      let resolvedTransId = transIdFromQuery || orderData.transId || null;
      let paymentStatusResp: any = null;

      if (!resolvedTransId) {
        paymentStatusResp = await getJSON(`/payment-status?referenceId=${encodeURIComponent(id)}`);
        if (paymentStatusResp?.success) {
          resolvedTransId = paymentStatusResp.gateway_transaction_id || paymentStatusResp.transId || paymentStatusResp.transactionId || null;
        }
      }

      if (!resolvedTransId) {
        setOrderData({
          referenceId: id,
          transId: null,
          status: paymentStatusResp?.status || orderData.status || 'pending',
        });
        setLoadStatus('not-found');
        return;
      }

      const detailsResp = await getJSON(`/transaction-details?transId=${encodeURIComponent(resolvedTransId)}`);
      if (!detailsResp?.success) {
        setLoadError(detailsResp?.error || 'Unable to load transaction details');
        setLoadStatus('error');
        return;
      }

      setOrderData({
        referenceId: detailsResp.referenceId || id,
        transId: detailsResp.transId || resolvedTransId,
        status: detailsResp.status || paymentStatusResp?.status || orderData.status || 'pending',
        amount: detailsResp.amount || null,
        authCode: detailsResp.authCode || null,
        accountNumber: detailsResp.accountNumber || null,
        accountType: detailsResp.accountType || null,
        transactionStatus: detailsResp.transactionStatus || null,
        responseCode: detailsResp.responseCode || null,
      });
      setLoadStatus('ready');
    } catch (err: any) {
      setLoadError(err?.message || 'Failed to load order details');
      setLoadStatus('error');
    }
  }, [id, transIdFromQuery, orderData.transId, orderData.status]);

  useEffect(() => {
    void loadOrderDetails();
  }, [loadOrderDetails]);

  const statusBadge = (() => {
    const normalized = (orderData.status || '').toLowerCase();
    if (normalized === 'approved') return <Badge className="bg-success/100">Approved</Badge>;
    if (normalized === 'declined') return <Badge variant="destructive">Declined</Badge>;
    if (normalized === 'held') return <Badge variant="outline">Under Review</Badge>;
    return <Badge variant="outline">Pending</Badge>;
  })();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/5 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="gap-1 -ml-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div className="flex bg-muted rounded-lg p-1">
            <Button variant="ghost" size="sm" onClick={() => navigate('/')}>Home</Button>
          </div>
        </div>

        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5 text-primary" />
              Order Details
            </CardTitle>
            <CardDescription>Authoritative transaction details from direct gateway lookup</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Order Reference</label>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="font-mono">{id}</Badge>
                {id && <CopyButton text={id} label="Copy" successLabel="Copied" />}
              </div>
              <p className="text-xs text-muted-foreground">Use this ID to look up the order in your system.</p>
            </div>

            {loadStatus === 'loading' && (
              <p className="text-sm text-muted-foreground">Loading transaction details...</p>
            )}

            {loadStatus === 'not-found' && (
              <p className="text-sm text-muted-foreground">
                Transaction details are not available yet. If payment just completed, refresh in a few seconds.
              </p>
            )}

            {loadStatus === 'error' && (
              <p className="text-sm text-destructive">{loadError || 'Failed to load order details.'}</p>
            )}

            {(loadStatus === 'ready' || loadStatus === 'not-found') && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {orderData.transId && (
                  <div>
                    <p className="text-xs text-muted-foreground">Transaction ID</p>
                    <p className="font-mono text-sm">{orderData.transId}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <div className="mt-1">{statusBadge}</div>
                </div>
                {orderData.amount && (
                  <div>
                    <p className="text-xs text-muted-foreground">Amount</p>
                    <p className="font-semibold">${orderData.amount}</p>
                  </div>
                )}
                {orderData.authCode && (
                  <div>
                    <p className="text-xs text-muted-foreground">Auth Code</p>
                    <p className="font-mono text-sm">{orderData.authCode}</p>
                  </div>
                )}
                {orderData.accountNumber && (
                  <div>
                    <p className="text-xs text-muted-foreground">Payment Method</p>
                    <p className="text-sm">{orderData.accountType || 'Card'} ending in {orderData.accountNumber}</p>
                  </div>
                )}
                {orderData.transactionStatus && (
                  <div>
                    <p className="text-xs text-muted-foreground">Gateway Status</p>
                    <p className="text-sm">{orderData.transactionStatus}</p>
                  </div>
                )}
              </div>
            )}

            {(loadStatus === 'not-found' || loadStatus === 'error' || (orderData.status || '').toLowerCase() === 'pending') && (
              <div className="rounded-md border bg-muted/30 p-3">
                <p className="text-sm text-muted-foreground mb-2">
                  If this order is still pending, you can recheck now. The page will attempt a direct transaction lookup when a transaction ID is available.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={loadStatus === 'loading'}
                  onClick={() => void loadOrderDetails()}
                >
                  {loadStatus === 'loading' ? 'Checking...' : 'Check Transaction Now'}
                </Button>
              </div>
            )}
          </CardContent>
          <CardFooter>
            <Button onClick={() => navigate('/')}>Return to Home</Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default OrderDetails;

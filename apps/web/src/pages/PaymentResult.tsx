import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, XCircle, AlertCircle, ArrowLeft } from 'lucide-react';

const FINAL_STATUSES = new Set(['approved', 'declined', 'cancelled', 'error']);

function normalizeStatus(rawStatus?: string | null, responseCode?: string | null) {
  const status = (rawStatus || '').toLowerCase();
  if (status === 'approved' || status === 'declined' || status === 'cancelled' || status === 'error' || status === 'held' || status === 'pending') {
    return status;
  }
  if (responseCode === '1') return 'approved';
  if (responseCode === '2') return 'declined';
  if (responseCode === '3') return 'error';
  if (responseCode === '4') return 'held';
  return 'pending';
}

const PaymentResult = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<string>('pending');
  type TransactionDetails = {
    transactionId?: string | null;
    transId?: string | null;
    responseCode?: string | null;
    authCode?: string | null;
    amount?: string | number | null;
    accountNumber?: string | null;
    accountType?: string | null;
    customerProfileId?: string | null;
    customerPaymentProfileId?: string | null;
    responseText?: string | null;
    status?: string | null;
    referenceId?: string | null;
    customerInfo?: Record<string, unknown> | null;
    [key: string]: unknown;
  };

  const [transactionDetails, setTransactionDetails] = useState<TransactionDetails>({});

  useEffect(() => {
    const statusParam = searchParams.get('status');
    const responseCodeParam = searchParams.get('responseCode');
    setStatus(normalizeStatus(statusParam, responseCodeParam));

    // Extract all transaction details from URL params
    const details = {
      transactionId: searchParams.get('transactionId'),
      transId: searchParams.get('transId'),
      responseCode: searchParams.get('responseCode'),
      authCode: searchParams.get('authCode'),
      amount: searchParams.get('amount'),
      accountNumber: searchParams.get('accountNumber'),
      accountType: searchParams.get('accountType'),
      customerProfileId: searchParams.get('customerProfileId'),
      customerPaymentProfileId: searchParams.get('customerPaymentProfileId'),
      responseText: searchParams.get('responseText'),
      referenceId: searchParams.get('referenceId'),
    };

    setTransactionDetails(details);

    // If a referenceId is present, fetch authoritative status from the worker.
    const referenceId = searchParams.get('referenceId');
    const transId = searchParams.get('transId');
    let cancelled = false;

    const mergeWorkerResult = (resp: Record<string, unknown>) => {
      const gatewayResponseCode = (resp.gateway_response_code as string | undefined) || (resp.responseCode as string | undefined) || null;
      const mergedTransId = (resp.gateway_transaction_id as string | undefined) || (resp.transId as string | undefined) || (resp.transactionId as string | undefined) || null;
      const nextStatus = normalizeStatus(resp.status as string | undefined, gatewayResponseCode);
      if (!cancelled) {
        setStatus(nextStatus);
        setTransactionDetails((prev: TransactionDetails) => ({
          ...prev,
          ...(resp as Record<string, unknown>),
          transId: mergedTransId || prev.transId || null,
          responseCode: gatewayResponseCode || prev.responseCode || null,
        }));
      }
      return { nextStatus, mergedTransId };
    };

    const fetchStatusByTransaction = async (transactionId: string) => {
      try {
        const { getJSON } = await import('@/lib/api');
        const resp = await getJSON(`/payment-status?transId=${encodeURIComponent(transactionId)}`);
        if (resp && resp.success) {
          mergeWorkerResult(resp as Record<string, unknown>);
        }
      } catch (err) {
        console.warn('Failed to fetch payment status by transId', err);
      }
    };

    const fetchStatusByReferenceWithPolling = async (refId: string) => {
      try {
        const { getJSON } = await import('@/lib/api');
        for (let attempt = 0; attempt < 8; attempt += 1) {
          if (cancelled) return;
          const resp = await getJSON(`/payment-status?referenceId=${encodeURIComponent(refId)}`);
          if (resp && resp.success) {
            const { nextStatus, mergedTransId } = mergeWorkerResult(resp as Record<string, unknown>);
            if (mergedTransId || FINAL_STATUSES.has(nextStatus)) {
              return;
            }
          }
          await new Promise((resolve) => setTimeout(resolve, 1500));
        }
      } catch (err) {
        console.warn('Failed to fetch payment status', err);
      }
    };

    if (transId) {
      fetchStatusByTransaction(transId);
    } else if (referenceId) {
      fetchStatusByReferenceWithPolling(referenceId);
    }

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  const getStatusIcon = () => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-16 w-16 text-success" />;
      case 'declined':
        return <XCircle className="h-16 w-16 text-destructive" />;
      case 'pending':
        return <AlertCircle className="h-16 w-16 text-warning" />;
      case 'held':
        return <AlertCircle className="h-16 w-16 text-warning" />;
      case 'cancelled':
        return <AlertCircle className="h-16 w-16 text-warning" />;
      default:
        return <AlertCircle className="h-16 w-16 text-destructive" />;
    }
  };

  const getStatusBadge = () => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-success/100">Payment Successful</Badge>;
      case 'pending':
        return <Badge variant="outline">Payment Processing</Badge>;
      case 'held':
        return <Badge variant="outline">Payment Under Review</Badge>;
      case 'declined':
        return <Badge variant="destructive">Payment Declined</Badge>;
      case 'cancelled':
        return <Badge variant="outline">Payment Cancelled</Badge>;
      default:
        return <Badge variant="destructive">Payment Error</Badge>;
    }
  };

  const getStatusMessage = () => {
    switch (status) {
      case 'approved':
        return 'Your payment has been processed successfully.';
      case 'pending':
        return 'Your payment is being processed. If you completed the payment, it may take a moment to confirm. Check your email for confirmation.';
      case 'held':
        return 'Your payment is under review. Please wait for confirmation before retrying.';
      case 'declined':
        return 'Your payment was declined. Please try again with a different payment method.';
      case 'cancelled':
        return 'You cancelled the payment process.';
      default:
        return 'An error occurred while processing your payment.';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            {getStatusIcon()}
          </div>
          <div className="space-y-2">
            {getStatusBadge()}
            <CardTitle className="text-3xl">Payment Result</CardTitle>
            <CardDescription className="text-lg">
              {getStatusMessage()}
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Order Summary & IDs */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Order Summary</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {transactionDetails.referenceId && (
                <div>
                  <p className="text-muted-foreground">Reference ID</p>
                  <p className="font-mono">{transactionDetails.referenceId}</p>
                </div>
              )}
              {transactionDetails.transId && (
                <div>
                  <p className="text-muted-foreground">Transaction ID</p>
                  <p className="font-mono">{transactionDetails.transId}</p>
                </div>
              )}
              {transactionDetails.amount && (
                <div>
                  <p className="text-muted-foreground">Amount</p>
                  <p className="font-semibold">${transactionDetails.amount}</p>
                </div>
              )}
              {transactionDetails.status && (
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <p className="font-mono capitalize">{transactionDetails.status as string}</p>
                </div>
              )}
            </div>
          </div>
          {status === 'approved' && (transactionDetails.transactionId || transactionDetails.transId) && (
            <>
              <Separator />
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Transaction Details</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Transaction ID</p>
                    <p className="font-mono">{transactionDetails.transactionId || transactionDetails.transId}</p>
                  </div>
                  {transactionDetails.authCode && (
                    <div>
                      <p className="text-muted-foreground">Authorization Code</p>
                      <p className="font-mono">{transactionDetails.authCode}</p>
                    </div>
                  )}
                  {transactionDetails.amount && (
                    <div>
                      <p className="text-muted-foreground">Amount</p>
                      <p className="font-semibold">${transactionDetails.amount}</p>
                    </div>
                  )}
                  {transactionDetails.accountNumber && (
                    <div>
                      <p className="text-muted-foreground">Payment Method</p>
                      <p>{transactionDetails.accountType} ending in {transactionDetails.accountNumber}</p>
                    </div>
                  )}
                </div>

                {/* Customer Info Summary */}
                {transactionDetails.customerInfo && (
                  <div className="mt-4 p-4 bg-muted/50 border rounded-lg">
                    <h4 className="font-semibold mb-2">Customer Info</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      {['firstName','lastName','email','address','city','state','zipCode','country'].map((k) => (
                        (transactionDetails.customerInfo as Record<string, unknown>)[k] ? (
                          <div key={k}>
                            <p className="text-muted-foreground capitalize">{k}</p>
                            <p className="font-mono">{String((transactionDetails.customerInfo as Record<string, unknown>)[k])}</p>
                          </div>
                        ) : null
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Customer Profile Info */}
                {(transactionDetails.customerProfileId || transactionDetails.customerPaymentProfileId) && (
                  <div className="mt-4 p-4 bg-success/10 dark:bg-success/10 border border-success/20 dark:border-success/30 rounded-lg">
                    <h4 className="font-semibold text-success dark:text-success mb-2">
                      ✅ Payment Method Saved
                    </h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      {transactionDetails.customerProfileId && (
                        <div>
                          <p className="text-success dark:text-success">Customer Profile ID</p>
                          <p className="font-mono text-success dark:text-success">
                            {transactionDetails.customerProfileId}
                          </p>
                        </div>
                      )}
                      {transactionDetails.customerPaymentProfileId && (
                        <div>
                          <p className="text-success dark:text-success">Payment Profile ID</p>
                          <p className="font-mono text-success dark:text-success">
                            {transactionDetails.customerPaymentProfileId}
                          </p>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-success dark:text-success mt-2">
                      Your payment method has been saved for faster checkout next time.
                    </p>
                  </div>
                )}
              </div>
            </>
          )}

          {status === 'declined' && transactionDetails.responseText && (
            <>
              <Separator />
              <div className="space-y-2">
                <h3 className="font-semibold">Decline Reason</h3>
                <p className="text-sm text-muted-foreground">{transactionDetails.responseText}</p>
              </div>
            </>
          )}

          <Separator />

          <div className="flex justify-center gap-4">
            <Button
              onClick={() => navigate('/')}
              variant="outline"
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Button>
            {transactionDetails.referenceId && (
              <Button
                variant="outline"
                onClick={() => {
                  const referenceId = String(transactionDetails.referenceId);
                  const resolvedTransId = transactionDetails.transId || transactionDetails.transactionId;
                  const query = resolvedTransId ? `?transId=${encodeURIComponent(String(resolvedTransId))}` : '';
                  navigate(`/orders/${referenceId}${query}`);
                }}
              >
                View Order
              </Button>
            )}
            {status === 'declined' && (
              <Button onClick={() => navigate('/')}>
                Try Again
              </Button>
            )}
          </div>

          {status === 'approved' && (
            <div className="text-center text-sm text-muted-foreground">
              <p>A confirmation email has been sent to your email address.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentResult;

import React, { useState } from 'react';
import {
  CreditCard,
  Info,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  CheckCircle,
  Copy,
  XCircle,
  ShieldCheck,
  Clock
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';

interface PaymentResponse {
  success: boolean;
  transactionId?: string;
  authCode?: string;
  responseCode?: string;
  messageCode?: string;
  description?: string;
  avsResultCode?: string;
  cvvResultCode?: string;
  accountNumber?: string;
  accountType?: string;
  error?: string;
  errorCode?: string;
  resultCode?: string;
  gateway?: {
    messages: any[];
    errors: any[];
    responseCode?: string;
  };
  requestId: string;
  processing?: {
    startTime: number;
    endTime: number;
    duration: number;
    timestamp: string;
  };
  rawResponse?: any;
}

interface PaymentResponseDisplayProps {
  response: PaymentResponse & { rawResponse?: any; parsedGateway?: any };
  onDismiss?: () => void;
  debugInfo?: any;
}

export const PaymentResponseDisplay = ({ response, onDismiss }: PaymentResponseDisplayProps) => {
  const { toast } = useToast();
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);

  const copyToClipboard = (text: string, label: string = 'Response data') => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: "Copied!",
        description: `${label} copied to clipboard`,
        variant: "default"
      });
    }).catch(() => {
      toast({
        title: "Copy failed",
        description: "Unable to copy to clipboard",
        variant: "destructive"
      });
    });
  };

  const copyFullResponse = () => {
    const fullData = JSON.stringify(response, null, 2);
    copyToClipboard(fullData, 'Full response data');
  };

  const formatDuration = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const getAVSDescription = (code: string) => {
    const avsMap: { [key: string]: string } = {
      'A': 'Address matches, ZIP does not',
      'B': 'Address matches, ZIP not verified',
      'E': 'AVS error',
      'G': 'Non-U.S. Card Issuing Bank',
      'N': 'No Match on Address or ZIP',
      'P': 'AVS not applicable for this transaction',
      'R': 'Retry',
      'S': 'Service not supported by issuer',
      'U': 'Address information is unavailable',
      'W': '9 digit ZIP matches, Address does not',
      'X': 'Address and 9 digit ZIP match',
      'Y': 'Address and 5 digit ZIP match',
      'Z': '5 digit ZIP matches, Address does not'
    };
    return avsMap[code] || `Unknown (${code})`;
  };

  const getCVVDescription = (code: string) => {
    const cvvMap: { [key: string]: string } = {
      'M': 'Match',
      'N': 'No Match',
      'P': 'Not Processed',
      'S': 'Should have been present',
      'U': 'Issuer unable to process request'
    };
    return cvvMap[code] || `Unknown (${code})`;
  };

  // Extract key datapoints from parsedGateway or rawResponse
  const transactionId =
    response.parsedGateway?.transactionResponse?.transId ||
    response.parsedGateway?.transactionResponse?.trans_id ||
    response.rawResponse?.transactionResponse?.transId ||
    response.rawResponse?.transactionResponse?.trans_id ||
    response.parsedGateway?.transId ||
    response.parsedGateway?.trans_id ||
    response.rawResponse?.transId ||
    response.rawResponse?.trans_id ||
    null;

  const authCode =
    response.parsedGateway?.transactionResponse?.authCode ||
    response.parsedGateway?.transactionResponse?.auth_code ||
    response.rawResponse?.transactionResponse?.authCode ||
    response.rawResponse?.transactionResponse?.auth_code ||
    response.parsedGateway?.authCode ||
    response.parsedGateway?.auth_code ||
    response.rawResponse?.authCode ||
    response.rawResponse?.auth_code ||
    null;

  // Card info (last4, type)
  const cardLast4 =
    response.parsedGateway?.transactionResponse?.accountNumber ||
    response.rawResponse?.transactionResponse?.accountNumber ||
    response.parsedGateway?.accountNumber ||
    response.rawResponse?.accountNumber ||
    null;
  const cardType =
    response.parsedGateway?.transactionResponse?.accountType ||
    response.rawResponse?.transactionResponse?.accountType ||
    response.parsedGateway?.accountType ||
    response.rawResponse?.accountType ||
    null;

  // Card art mapping
  const cardArtMap: Record<string, { label: string; svg: JSX.Element }> = {
    visa: {
      label: 'Visa',
      svg: (
        <svg width="32" height="20" viewBox="0 0 32 20" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="32" height="20" rx="4" fill="#1A1F71" />
          <text x="16" y="14" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">VISA</text>
        </svg>
      ),
    },
    mastercard: {
      label: 'Mastercard',
      svg: (
        <svg width="32" height="20" viewBox="0 0 32 20" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="32" height="20" rx="4" fill="#fff" />
          <circle cx="13" cy="10" r="6" fill="#EB001B" />
          <circle cx="19" cy="10" r="6" fill="#F79E1B" fillOpacity="0.8" />
        </svg>
      ),
    },
    amex: {
      label: 'Amex',
      svg: (
        <svg width="32" height="20" viewBox="0 0 32 20" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="32" height="20" rx="4" fill="#2E77BB" />
          <text x="16" y="14" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">AMEX</text>
        </svg>
      ),
    },
    discover: {
      label: 'Discover',
      svg: (
        <svg width="32" height="20" viewBox="0 0 32 20" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="32" height="20" rx="4" fill="#fff" />
          <text x="16" y="14" textAnchor="middle" fill="#F76B1C" fontSize="10" fontWeight="bold">DISCOVER</text>
        </svg>
      ),
    },
    diners: {
      label: 'Diners',
      svg: (
        <svg width="32" height="20" viewBox="0 0 32 20" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="32" height="20" rx="4" fill="#fff" />
          <circle cx="16" cy="10" r="6" fill="#0079BE" />
        </svg>
      ),
    },
    jcb: {
      label: 'JCB',
      svg: (
        <svg width="32" height="20" viewBox="0 0 32 20" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="32" height="20" rx="4" fill="#fff" />
          <text x="16" y="14" textAnchor="middle" fill="#0079BE" fontSize="10" fontWeight="bold">JCB</text>
        </svg>
      ),
    },
  };

  // Normalize cardType for art
  function getCardArt(type: string | null | undefined) {
    if (!type) return null;
    const t = type.toLowerCase();
    if (t.includes('visa')) return cardArtMap.visa;
    if (t.includes('master')) return cardArtMap.mastercard;
    if (t.includes('amex')) return cardArtMap.amex;
    if (t.includes('discover')) return cardArtMap.discover;
    if (t.includes('diners')) return cardArtMap.diners;
    if (t.includes('jcb')) return cardArtMap.jcb;
    return null;
  }

  const cardArt = getCardArt(cardType);

  // Robustly extract key datapoints from both parsed and raw responses
  function safeGet(obj: any, paths: string[]): any {
    for (const path of paths) {
      const parts = path.split('.');
      let val = obj;
      for (const p of parts) {
        if (val && typeof val === 'object' && p in val) {
          val = val[p];
        } else {
          val = undefined;
          break;
        }
      }
      if (val !== undefined && val !== null) return val;
    }
    return null;
  }

  // Try both parsedGateway and rawResponse for each field
  const transactionIdSafe =
    safeGet(response.parsedGateway, [
      'transactionResponse.transId',
      'transactionResponse.trans_id',
      'transId',
      'trans_id',
    ]) ||
    safeGet(response.rawResponse, [
      'transactionResponse.transId',
      'transactionResponse.trans_id',
      'transId',
      'trans_id',
    ]);

  const authCodeSafe =
    safeGet(response.parsedGateway, [
      'transactionResponse.authCode',
      'transactionResponse.auth_code',
      'authCode',
      'auth_code',
    ]) ||
    safeGet(response.rawResponse, [
      'transactionResponse.authCode',
      'transactionResponse.auth_code',
      'authCode',
      'auth_code',
    ]);

  const cardLast4Safe =
    safeGet(response.parsedGateway, [
      'transactionResponse.accountNumber',
      'accountNumber',
    ]) ||
    safeGet(response.rawResponse, [
      'transactionResponse.accountNumber',
      'accountNumber',
    ]);

  const cardTypeSafe =
    safeGet(response.parsedGateway, [
      'transactionResponse.accountType',
      'accountType',
    ]) ||
    safeGet(response.rawResponse, [
      'transactionResponse.accountType',
      'accountType',
    ]);

  const cardArtSafe = getCardArt(cardTypeSafe);

  return (
    <div className="border border-border rounded-lg p-4 bg-card shadow-card">
      <div className="flex items-center gap-4 mb-2">
        <div className="font-semibold text-lg flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-primary" />
          Payment Response
        </div>
        {cardArtSafe && (
          <div className="ml-2 flex items-center gap-1">
            {cardArtSafe.svg}
            <span className="text-xs text-muted-foreground">{cardArtSafe.label}</span>
            {cardLast4Safe && (
              <span className="text-xs text-muted-foreground ml-1">•••• {String(cardLast4Safe).replace(/\D/g, '').slice(-4)}</span>
            )}
          </div>
        )}
        {transactionIdSafe && (
          <div className="ml-auto text-xs text-muted-foreground">
            <span className="font-medium">Request ID:</span> {transactionIdSafe}
          </div>
        )}
      </div>
      <Card className={`shadow-card ${response.success ? 'border-success/20 bg-success/10' : 'border-destructive/20 bg-destructive/10'}`}>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {response.success ? (
                <CheckCircle className="h-6 w-6 text-success" />
              ) : (
                <XCircle className="h-6 w-6 text-destructive" />
              )}
              <span className={response.success ? 'text-success' : 'text-destructive'}>
                Payment {response.success ? 'Successful' : 'Failed'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={copyFullResponse}>
                <Copy className="h-4 w-4 mr-2" />
                Copy for Support
              </Button>
              {onDismiss && (
                <Button variant="ghost" size="sm" onClick={onDismiss}>
                  Dismiss
                </Button>
              )}
            </div>
          </CardTitle>
          <CardDescription>
            {response.success 
              ? 'Transaction completed successfully'
              : 'Transaction could not be processed'
            }
            {response.processing && (
              <span className="ml-2 text-xs">
                • Processed in {formatDuration(response.processing.duration)}
              </span>
            )}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Success Details */}
          {response.success && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Extract transaction details from parsedGateway or rawResponse if not present in response */}
                {(() => {
                  const parsed = response.parsedGateway || response.rawResponse || {};
                  const tx = parsed.transactionResponse || {};
                  const transactionId = response.transactionId || tx.transId || '';
                  const authCode = response.authCode || tx.authCode || '';
                  const accountNumber = response.accountNumber || tx.accountNumber || '';
                  const accountType = response.accountType || tx.accountType || '';
                  return (
                    <>
                      <div className="space-y-1">
                        <label className="text-sm font-medium text-muted-foreground">Transaction ID</label>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="font-mono">
                            {transactionId}
                          </Badge>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => copyToClipboard(transactionId, 'Transaction ID')}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      {authCode && (
                        <div className="space-y-1">
                          <label className="text-sm font-medium text-muted-foreground">Auth Code</label>
                          <Badge variant="outline" className="font-mono">
                            {authCode}
                          </Badge>
                        </div>
                      )}
                      {accountNumber && (
                        <div className="space-y-1">
                          <label className="text-sm font-medium text-muted-foreground">Card</label>
                          <div className="flex items-center gap-2">
                            <CreditCard className="h-4 w-4" />
                            <span className="text-sm">{accountType} {accountNumber}</span>
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>

              {(response.avsResultCode || response.cvvResultCode) && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4" />
                    Security Verification
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 bg-muted/50 rounded-lg">
                    {response.avsResultCode && (
                      <div>
                        <span className="text-xs font-medium">AVS Result: </span>
                        <Badge variant="outline" className="ml-1">
                          {response.avsResultCode}
                        </Badge>
                        <div className="text-xs text-muted-foreground mt-1">
                          {getAVSDescription(response.avsResultCode)}
                        </div>
                      </div>
                    )}
                    {response.cvvResultCode && (
                      <div>
                        <span className="text-xs font-medium">CVV Result: </span>
                        <Badge variant="outline" className="ml-1">
                          {response.cvvResultCode}
                        </Badge>
                        <div className="text-xs text-muted-foreground mt-1">
                          {getCVVDescription(response.cvvResultCode)}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  {response.description || (response.parsedGateway?.messages?.message?.[0]?.text || 'Payment has been successfully processed and authorized.')}
                </AlertDescription>
              </Alert>
            </div>
          )}

          {/* Failure Details */}
          {!response.success && (
            <div className="space-y-4">
              {/* Show Transaction ID for failed transactions if available */}
              {(response.transactionId || response.rawResponse?.transactionResponse?.transId) && (
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg border">
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-muted-foreground">Transaction ID</label>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="font-mono">
                        {response.transactionId || response.rawResponse?.transactionResponse?.transId}
                      </Badge>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => copyToClipboard(
                          response.transactionId || response.rawResponse?.transactionResponse?.transId || '', 
                          'Transaction ID'
                        )}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Use this ID when contacting support about this transaction
                    </p>
                  </div>
                </div>
              )}

              {/* Show error code and message from parsed gateway response or raw response */}
              {(() => {
                let errorCode = null;
                let errorText = null;
                const parsed = response.parsedGateway || response.rawResponse;
                if (parsed && typeof parsed === 'object' && parsed.messages && Array.isArray(parsed.messages.message)) {
                  errorCode = parsed.messages.message.map((m: any) => m.code).join(', ');
                  errorText = parsed.messages.message.map((m: any) => m.text || m.description || JSON.stringify(m)).join(' | ');
                }
                return (errorText || response.error) ? (
                  <Alert variant="destructive">
                    <XCircle className="h-4 w-4" />
                    <AlertDescription>
                      <div className="space-y-2">
                        <div className="font-medium">{errorText || response.error}</div>
                        {errorCode && (
                          <div className="text-sm">Error Code: {errorCode}</div>
                        )}
                      </div>
                    </AlertDescription>
                  </Alert>
                ) : null;
              })()}

              {(response.avsResultCode || response.cvvResultCode) && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Security Check Results</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 bg-muted/50 rounded-lg">
                    {response.avsResultCode && (
                      <div>
                        <span className="text-xs font-medium">AVS: </span>
                        <Badge variant={response.avsResultCode === 'Y' ? 'default' : 'destructive'}>
                          {response.avsResultCode}
                        </Badge>
                        <div className="text-xs text-muted-foreground mt-1">
                          {getAVSDescription(response.avsResultCode)}
                        </div>
                      </div>
                    )}
                    {response.cvvResultCode && (
                      <div>
                        <span className="text-xs font-medium">CVV: </span>
                        <Badge variant={response.cvvResultCode === 'M' ? 'default' : 'destructive'}>
                          {response.cvvResultCode}
                        </Badge>
                        <div className="text-xs text-muted-foreground mt-1">
                          {getCVVDescription(response.cvvResultCode)}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <Separator />

          {/* Technical Details */}
          <Collapsible open={showTechnicalDetails} onOpenChange={setShowTechnicalDetails}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full justify-between p-0">
                <span className="flex items-center gap-2">
                  {showTechnicalDetails ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  Technical Details
                </span>
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-4 mt-4">
              {/* Request Information */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Request Information</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 bg-muted/50 rounded-lg font-mono text-xs">
                  <div>Request ID: {(() => {
                    const parsed = response.parsedGateway || response.rawResponse || {};
                    const tx = parsed.transactionResponse || {};
                    return tx.transId || response.transactionId || response.requestId || '';
                  })()}</div>
                  {response.processing && (
                    <>
                      <div>Duration: {formatDuration(response.processing.duration)}</div>
                      <div>Timestamp: {new Date(response.processing.timestamp).toLocaleString()}</div>
                      <div>Response Code: {response.responseCode}</div>
                    </>
                  )}
                </div>
              </div>

              {/* Raw Gateway Response (always show if present) */}
              {response.rawResponse && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-muted-foreground">Raw Gateway Response</label>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => copyToClipboard(typeof response.rawResponse === 'string' ? response.rawResponse : JSON.stringify(response.rawResponse, null, 2), 'Raw response')}
                    >
                      <Copy className="h-3 w-3 mr-1" />
                      Copy
                    </Button>
                  </div>
                  <pre className="p-3 bg-muted/50 rounded-lg text-xs overflow-auto max-h-40 border">
                    {typeof response.rawResponse === 'string' ? response.rawResponse : JSON.stringify(response.rawResponse, null, 2)}
                  </pre>
                </div>
              )}
              {/* Parsed Gateway Response (if available and different from raw) */}
              {response.parsedGateway && response.parsedGateway !== response.rawResponse && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Parsed Gateway Response</label>
                  <pre className="p-3 bg-muted/50 rounded-lg text-xs overflow-auto max-h-40 border">
                    {JSON.stringify(response.parsedGateway, null, 2)}
                  </pre>
                </div>
              )}
            </CollapsibleContent>
          </Collapsible>

          {/* Processing Time Info */}
          {response.processing && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>
                Processed at {new Date(response.processing.timestamp).toLocaleString()} 
                in {formatDuration(response.processing.duration)}
              </span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentResponseDisplay;

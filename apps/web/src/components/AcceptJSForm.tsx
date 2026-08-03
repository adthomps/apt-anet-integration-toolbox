import React, { useState, useEffect, useCallback } from 'react';
import TestInfoCard from './TestInfoCard';
import DemoEnvironmentBanner from './DemoEnvironmentBanner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  ShieldAlert, CreditCard, User, MapPin, ArrowLeft,
  Landmark, Code, FileText, BookOpen, Sparkles, GitBranch, Monitor, ChevronDown, Copy,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useFlavor } from '@/hooks/use-flavor';
import { postJSON, getAuthConfig, getJSON } from '@/lib/api';
import PaymentResponseDisplay from './PaymentResponseDisplay';

interface AcceptJSFormV1Props {
  onBack: () => void;
  onOverview: () => void;
  onApi: () => void;
  onGuides?: () => void;
  onAI?: () => void;
  onDiagram?: () => void;
  onDemo?: () => void;
  activeTab?: 'overview' | 'guides' | 'api' | 'ai' | 'diagram' | 'demo';
  hideHero?: boolean;
}

const REDACTED = '[REDACTED]';

function createCorrelationId(prefix = 'acceptjs') {
  try {
    return `${prefix}_${crypto.randomUUID()}`;
  } catch {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

const redactOpaqueData = (opaqueData: any) => opaqueData
  ? { ...opaqueData, dataValue: opaqueData.dataValue ? REDACTED : opaqueData.dataValue }
  : opaqueData;

const buildProcessDebugInfo = (data: any, requestBody: any, tokenizationResponse: any) => {
  const workerDebug = data?.debugInfo || data?.details?.debugInfo || {};
  const parsedGateway = workerDebug.apiResponseParsed || data?.gatewayResponse || data?.details?.gatewayResponse || null;
  const apiResponseRaw = workerDebug.apiResponseRaw || data?.rawResponse || data?.details?.rawResponse || parsedGateway;

  return {
    tokenizationResponse,
    requestBody,
    apiResponseParsed: parsedGateway,
    apiResponseRaw,
    rawResponse: apiResponseRaw,
    error: data?.error || workerDebug.error || null,
  };
};

const AcceptJSFormV1 = ({ onBack, onOverview, onApi, onGuides, onAI, onDiagram, onDemo, activeTab, hideHero }: AcceptJSFormV1Props) => {
  const { toast } = useToast();
  const { gatewaySelection, gatewaySelectionLabel, gatewayFlavor, environmentName, setGatewaySelection } = useFlavor();

  // Customer info
  const [customerInfo, setCustomerInfo] = useState({
    firstName: 'John', lastName: 'Doe',
    email: 'john.doe@example.com', phone: '(555) 123-4567',
    address: '123 Main Street', city: 'Sample City', state: 'CA', zip: '98001',
    amount: '99.99',
  });

  // Card fields — all cardData fields supported by AcceptJS
  const [cardFields, setCardFields] = useState({
    fullName: '',
    cardNumber: '',
    expMonth: '',
    expYear: '',
    cvv: '',
    zip: '',
  });

  // Bank fields
  const [bankFields, setBankFields] = useState({
    accountType: '',
    routingNumber: '',
    accountNumber: '',
    nameOnAccount: '',
    bankName: '',
  });

  const [paymentType, setPaymentType] = useState<'card' | 'bank'>('card');
  const [isAcceptJSLoaded, setIsAcceptJSLoaded] = useState(false);
  const [acceptJSError, setAcceptJSError] = useState<string | null>(null);
  const [authConfig, setAuthConfig] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentToken, setPaymentToken] = useState<any>(null);
  const [paymentResponse, setPaymentResponse] = useState<any>(null);
  const [showResponseDetails, setShowResponseDetails] = useState(true);
  const [responseType, setResponseType] = useState<'success' | 'failure' | null>(null);
  const [debugMode, setDebugMode] = useState(false);
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [showDebug, setShowDebug] = useState(false);
  const [flowCorrelationId, setFlowCorrelationId] = useState<string | null>(null);

  const emitSandboxUiEvent = useCallback(async (stage: string, correlationId?: string, payload?: Record<string, unknown>) => {
    if (environmentName !== 'sandbox') return;
    try {
      await postJSON('/acceptjs-sandbox/ui-event', {
        stage,
        correlationId: correlationId || flowCorrelationId || null,
        payload: {
          environmentName,
          gatewayFlavor,
          ...(payload || {}),
        },
      });
    } catch {
      // Best-effort tracing only.
    }
  }, [environmentName, flowCorrelationId, gatewayFlavor]);

  const copyDebugSection = async (label: string, value: any) => {
    try {
      const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
      await navigator.clipboard.writeText(text || '');
      toast({ title: 'Copied', description: `${label} copied to clipboard.` });
    } catch {
      toast({ title: 'Copy failed', description: 'Unable to copy diagnostics.', variant: 'destructive' });
    }
  };

  // Load AcceptJS v1
  useEffect(() => {
    const load = async () => {
      try {
        const config = environmentName === 'sandbox'
          ? await getJSON('/acceptjs-sandbox/auth-config')
          : await getAuthConfig(gatewayFlavor, environmentName);
        if (!config.success) throw new Error(config.error || 'Failed to load auth config');
        if (!config.environment?.jsUrl) {
          setAcceptJSError('Missing Accept.js URL in configuration.');
          return;
        }
        setAuthConfig(config);
        const existing = document.querySelector('script[src*="Accept.js"]');
        if (existing) existing.remove();
        const script = document.createElement('script');
        script.src = `${config.environment.jsUrl}/v1/Accept.js`;
        script.charset = 'utf-8';
        script.onload = () => { setIsAcceptJSLoaded(true); setAcceptJSError(null); };
        script.onerror = () => { setAcceptJSError('Failed to load /v1/Accept.js'); setIsAcceptJSLoaded(false); };
        document.head.appendChild(script);
        void emitSandboxUiEvent('auth-config-loaded', undefined, {
          credentialSet: config.credentialSet || null,
          hasApiLoginId: Boolean(config.apiLoginId),
          hasClientKey: Boolean(config.clientKey),
          jsUrl: config.environment?.jsUrl || null,
        });
      } catch (err) {
        setAcceptJSError(err instanceof Error ? err.message : 'Failed to initialize');
        setIsAcceptJSLoaded(false);
        void emitSandboxUiEvent('auth-config-error', undefined, {
          error: err instanceof Error ? err.message : 'Failed to initialize',
        });
      }
    };
    load();
    return () => {
      const script = document.querySelector('script[src*="Accept.js"]');
      if (script) script.remove();
      setIsAcceptJSLoaded(false);
      setAcceptJSError(null);
    };
  }, [emitSandboxUiEvent, environmentName, gatewayFlavor]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const correlationId = createCorrelationId();
    setFlowCorrelationId(correlationId);
    void emitSandboxUiEvent('tokenize-attempt', correlationId, { paymentType });

    if (!isAcceptJSLoaded || !(window as any).Accept) {
      void emitSandboxUiEvent('tokenize-blocked-library-not-loaded', correlationId);
      toast({ title: 'Error', description: 'Payment library not loaded.', variant: 'destructive' });
      return;
    }
    if (!authConfig) {
      void emitSandboxUiEvent('tokenize-blocked-auth-not-ready', correlationId);
      toast({ title: 'Error', description: 'Auth config not ready.', variant: 'destructive' });
      return;
    }

    const authData = { clientKey: authConfig.clientKey, apiLoginID: authConfig.apiLoginId };
    const secureData: any = { authData };
    if (paymentType === 'card') {
      secureData.cardData = {
        cardNumber: cardFields.cardNumber.replace(/\D/g, ''),
        month: cardFields.expMonth,
        year: cardFields.expYear,
        cardCode: cardFields.cvv,
        ...(cardFields.zip && { zip: cardFields.zip }),
        ...(cardFields.fullName && { fullName: cardFields.fullName }),
      };
    } else {
      secureData.bankData = {
        accountType: bankFields.accountType,
        routingNumber: bankFields.routingNumber,
        accountNumber: bankFields.accountNumber,
        nameOnAccount: bankFields.nameOnAccount,
        bankName: bankFields.bankName || undefined,
      };
    }
    (window as any).Accept.dispatchData(secureData, (response: any) => {
      const tokenizationResponse = {
        messages: response?.messages,
        opaqueData: redactOpaqueData(response?.opaqueData),
      };
      setDebugInfo((prev: any) => ({
        ...prev,
        correlationId,
        uiFlow: 'acceptjs-v1',
        stage: 'tokenized',
        routing: {
          gatewayFlavor,
          environmentName,
          jsUrl: authConfig?.environment?.jsUrl,
        },
        tokenizationResponse,
      }));
      if (debugMode) {
        setShowDebug(true);
      }

      if (response.messages.resultCode === 'Error') {
        let msg = '';
        for (let i = 0; i < response.messages.message.length; i++) {
          msg += response.messages.message[i].code + ': ' + response.messages.message[i].text;
        }
        void emitSandboxUiEvent('tokenize-error', correlationId, {
          resultCode: response?.messages?.resultCode || null,
          messageCount: response?.messages?.message?.length || 0,
          firstCode: response?.messages?.message?.[0]?.code || null,
        });
        setDebugInfo((prev: any) => ({ ...prev, error: msg }));
        toast({ title: 'Tokenization Error', description: msg, variant: 'destructive' });
      } else {
        void emitSandboxUiEvent('tokenize-success', correlationId, {
          dataDescriptor: response?.opaqueData?.dataDescriptor || null,
        });
        setPaymentToken({ opaqueData: response.opaqueData, messages: response.messages });
        toast({ title: 'Token Generated', description: 'Review opaqueData before processing.' });
      }
    });
  };

  const processPayment = async () => {
    if (!paymentToken) return;
    setIsProcessing(true);
    try {
      const correlationId = flowCorrelationId || createCorrelationId();
      if (!flowCorrelationId) setFlowCorrelationId(correlationId);
      void emitSandboxUiEvent('process-attempt', correlationId);
      const requestBody = {
        opaqueData: paymentToken.opaqueData,
        customerInfo: {
          firstName: customerInfo.firstName, lastName: customerInfo.lastName,
          email: customerInfo.email, phone: customerInfo.phone,
          address: customerInfo.address, city: customerInfo.city,
          state: customerInfo.state, zipCode: customerInfo.zip,
          country: 'US', amount: parseFloat(customerInfo.amount),
        },
      };
      const safeRequestBody = {
        ...requestBody,
        opaqueData: redactOpaqueData(requestBody.opaqueData),
      };
      const base = `/process-payment?gatewayFlavor=${encodeURIComponent(gatewayFlavor)}&environmentName=${encodeURIComponent(environmentName)}`;
      const processUrl = debugMode ? `${base}&debugMode=true` : base;
      const sandboxBasicUrl = '/acceptjs-sandbox/process-payment';
      const activeUrl = environmentName === 'sandbox' ? sandboxBasicUrl : processUrl;
      const activeBody = environmentName === 'sandbox'
        ? {
          opaqueData: requestBody.opaqueData,
          amount: requestBody.customerInfo.amount,
        }
        : requestBody;
      const data = await postJSON(activeUrl, activeBody, {
        headers: {
          'x-debug-correlation-id': correlationId,
          'x-ui-flow': 'acceptjs-v1',
        },
      });

      const shouldCaptureDiagnostics = debugMode || !data?.success;
      if (shouldCaptureDiagnostics) {
        setDebugInfo((prev: any) => {
          const next = buildProcessDebugInfo(
            data,
            environmentName === 'sandbox'
              ? {
                opaqueData: redactOpaqueData(activeBody.opaqueData),
                amount: activeBody.amount,
              }
              : safeRequestBody,
            prev?.tokenizationResponse
          );
          return {
            ...next,
            correlationId: data?.correlationId || data?.details?.correlationId || correlationId,
            uiFlow: 'acceptjs-v1',
            stage: 'processed',
            processUrl: activeUrl,
          };
        });
        setShowDebug(true);
      }

      if (data?.success) {
        void emitSandboxUiEvent('process-success', correlationId, {
          transactionId: data.transactionId || data?.gatewayResponse?.transactionResponse?.transId || null,
        });
        setPaymentResponse({
          ...data,
          rawResponse: data.gatewayResponse || data,
          parsedGateway: data.gatewayResponse || data,
        });
        setFlowCorrelationId(null);
        setResponseType('success');
        setShowResponseDetails(true);
        toast({ title: 'Payment Processed', description: `Transaction ID: ${data.transactionId}` });
        setPaymentToken(null);
      } else {
        void emitSandboxUiEvent('process-failure', correlationId, {
          error: data?.error || null,
          errorCode: data?.errorEnvelope?.code || null,
        });
        setPaymentResponse({
          ...data,
          rawResponse: data.gatewayResponse || data.details?.gatewayResponse || data,
          parsedGateway: data.gatewayResponse || data.details?.gatewayResponse || data,
        });
        setResponseType('failure');
        setShowResponseDetails(true);
        toast({ title: 'Payment Failed', description: data?.error || 'Payment could not be processed', variant: 'destructive' });
      }
    } catch (err: any) {
      void emitSandboxUiEvent('process-error', flowCorrelationId || undefined, {
        error: err?.message || String(err),
      });
      if (debugMode) {
        setDebugInfo((prev: any) => ({
          ...prev,
          error: err.message,
        }));
        setShowDebug(true);
      }
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background p-6">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Header */}
        {!hideHero && (
          <div className="flex flex-col md:flex-row items-start justify-between gap-4">
            <div className="space-y-2">
              <Button variant="ghost" size="sm" onClick={onBack} className="gap-1 -ml-2 mb-2">
                <ArrowLeft className="h-4 w-4" />Back
              </Button>
              <div className="space-y-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-3xl font-bold">{method.name} Demo</h1>
                  <Badge variant="outline" className="gap-1 bg-muted text-muted-foreground border-muted-foreground/30">
                    <ShieldAlert className="h-3 w-3" />{method.badge.text}
                  </Badge>
                </div>
                <p className="text-muted-foreground max-w-2xl">{method.description}</p>
                {method.tags && (
                  <div className="flex gap-2 pt-2">
                    {method.tags.map(tag => <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>)}
                  </div>
                )}
              </div>
            </div>
            <div className="flex bg-muted rounded-lg p-1 shrink-0">
              <Button variant={activeTab === 'overview' ? 'outline' : 'ghost'} size="sm" onClick={onOverview} className="rounded-md gap-1"><FileText className="h-3 w-3" />Overview</Button>
              <Button variant={activeTab === 'guides' ? 'outline' : 'ghost'} size="sm" onClick={onGuides} className="rounded-md gap-1"><BookOpen className="h-3 w-3" />Guides</Button>
              <Button variant={activeTab === 'api' ? 'outline' : 'ghost'} size="sm" onClick={onApi} className="rounded-md gap-1"><Code className="h-3 w-3" />API Examples</Button>
              <Button variant={activeTab === 'ai' ? 'outline' : 'ghost'} size="sm" onClick={onAI} className="rounded-md gap-1"><Sparkles className="h-3 w-3" />AI Starter</Button>
              <Button variant={activeTab === 'diagram' ? 'outline' : 'ghost'} size="sm" onClick={onDiagram} className="rounded-md gap-1"><GitBranch className="h-3 w-3" />Diagrams</Button>
              <Button variant={activeTab === 'demo' ? 'outline' : 'ghost'} size="sm" onClick={onDemo} className="rounded-md gap-1"><Monitor className="h-3 w-3" />Demo</Button>
            </div>
          </div>
        )}

        {/* AcceptJS notice */}
        <Alert className="border-primary/30 bg-primary/5">
          <AlertDescription className="text-sm">
            AcceptJS demo — uses <code className="font-mono text-xs bg-muted px-1 rounded">/v1/Accept.js</code> and calls <code className="font-mono text-xs bg-muted px-1 rounded">Accept.dispatchData()</code> to tokenize card or bank data.
          </AlertDescription>
        </Alert>

        {/* Environment banner */}
        <DemoEnvironmentBanner
          gatewaySelection={gatewaySelection}
          gatewaySelectionLabel={gatewaySelectionLabel}
          environmentName={environmentName}
          setGatewaySelection={setGatewaySelection}
          debugMode={debugMode}
          onDebugModeChange={setDebugMode}
        />

        {(debugMode || paymentResponse?.success === false) && debugInfo && (
          <Collapsible open={showDebug} onOpenChange={setShowDebug}>
            <Card className="border-primary/60 bg-primary/10">
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover:bg-primary/15 transition-colors">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm flex items-center gap-2 text-primary font-semibold">
                      <Code className="h-4 w-4 text-primary" />
                      Technical Details
                    </CardTitle>
                    {debugInfo?.correlationId && (
                      <Badge variant="outline" className="text-xs mr-2">
                        Trace: {debugInfo.correlationId}
                      </Badge>
                    )}
                    <ChevronDown className={`h-4 w-4 transition-transform ${showDebug ? 'rotate-180' : ''}`} />
                  </div>
                  <CardDescription className="text-primary">
                    Tokenization and process diagnostics for troubleshooting
                  </CardDescription>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="space-y-4">
                  {[
                    { key: 'tokenizationResponse', label: 'Tokenization Response', value: debugInfo?.tokenizationResponse },
                    { key: 'requestBody', label: 'Request Body', value: debugInfo?.requestBody },
                    { key: 'apiResponseParsed', label: 'API Response Parsed', value: debugInfo?.apiResponseParsed },
                    { key: 'apiResponseRaw', label: 'API Response Raw / Raw Response', value: debugInfo?.apiResponseRaw ?? debugInfo?.rawResponse },
                    { key: 'error', label: 'Error', value: debugInfo?.error },
                  ].map(section => (
                    <div className="space-y-2" key={section.key}>
                      <div className="flex items-center justify-between gap-2">
                        <Label className={`text-sm font-semibold${section.key === 'error' ? ' text-destructive' : ''}`}>
                          {section.label}
                        </Label>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 gap-1"
                          onClick={() => copyDebugSection(section.label, section.value)}
                          disabled={section.value === null || section.value === undefined}
                        >
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </Button>
                      </div>
                      <pre className={`bg-muted p-4 rounded-lg text-xs overflow-x-auto border max-h-64${section.key === 'error' ? ' text-destructive' : ''}`}>
                        {section.value === null || section.value === undefined
                          ? 'No data captured.'
                          : typeof section.value === 'string'
                            ? section.value
                            : JSON.stringify(section.value, null, 2)}
                      </pre>
                    </div>
                  ))}
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        )}

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Customer Information */}
          <Card className="shadow-card bg-gradient-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><User className="h-5 w-5 text-primary" />Customer Information</CardTitle>
              <CardDescription>Enter customer details for the payment transaction</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ajs-firstName">First Name</Label>
                  <Input id="ajs-firstName" placeholder="John" value={customerInfo.firstName} onChange={e => setCustomerInfo(p => ({ ...p, firstName: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ajs-lastName">Last Name</Label>
                  <Input id="ajs-lastName" placeholder="Doe" value={customerInfo.lastName} onChange={e => setCustomerInfo(p => ({ ...p, lastName: e.target.value }))} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ajs-email">Email</Label>
                <Input id="ajs-email" type="email" value={customerInfo.email} onChange={e => setCustomerInfo(p => ({ ...p, email: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ajs-phone">Phone</Label>
                <Input id="ajs-phone" value={customerInfo.phone} onChange={e => setCustomerInfo(p => ({ ...p, phone: e.target.value }))} />
              </div>
              <Separator />
              <div className="space-y-4">
                <Label className="flex items-center gap-2"><MapPin className="h-4 w-4" />Billing Address</Label>
                <Input placeholder="123 Main Street" value={customerInfo.address} onChange={e => setCustomerInfo(p => ({ ...p, address: e.target.value }))} />
                <div className="grid grid-cols-3 gap-2">
                  <Input placeholder="City" value={customerInfo.city} onChange={e => setCustomerInfo(p => ({ ...p, city: e.target.value }))} />
                  <Input placeholder="State" value={customerInfo.state} onChange={e => setCustomerInfo(p => ({ ...p, state: e.target.value }))} />
                  <Input placeholder="ZIP" value={customerInfo.zip} onChange={e => setCustomerInfo(p => ({ ...p, zip: e.target.value }))} />
                </div>
              </div>
              <Separator />
              <div className="space-y-2">
                <Label htmlFor="ajs-amount">Payment Amount</Label>
                <Input id="ajs-amount" type="number" step="0.01" placeholder="99.99" value={customerInfo.amount} onChange={e => setCustomerInfo(p => ({ ...p, amount: e.target.value }))} />
              </div>
            </CardContent>
          </Card>

          {/* Payment Information */}
          <Card className="shadow-card bg-gradient-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {paymentType === 'card' ? <CreditCard className="h-5 w-5 text-primary" /> : <Landmark className="h-5 w-5 text-primary" />}
                Payment Information
              </CardTitle>
              <CardDescription>Tokenize payment data via <code className="font-mono text-xs">/v1/Accept.js</code> — Accept.dispatchData()</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <Tabs value={paymentType} onValueChange={v => setPaymentType(v as 'card' | 'bank')}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="card" className="flex items-center gap-2"><CreditCard className="h-4 w-4" />Credit Card</TabsTrigger>
                    <TabsTrigger value="bank" className="flex items-center gap-2"><Landmark className="h-4 w-4" />Bank Account</TabsTrigger>
                  </TabsList>

                  {/* Card tab */}
                  <TabsContent value="card" className="space-y-4 mt-5">
                    <div className="space-y-1.5">
                      <Label htmlFor="ajsf-fullName">Full Name</Label>
                      <Input
                        id="ajsf-fullName"
                        placeholder="John Doe"
                        value={cardFields.fullName}
                        onChange={e => setCardFields(p => ({ ...p, fullName: e.target.value }))}
                        autoComplete="cc-name"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="ajs-cardNumber">Card Number</Label>
                      <Input
                        id="ajs-cardNumber"
                        placeholder="4111111111111111"
                        value={cardFields.cardNumber}
                        onChange={e => setCardFields(p => ({ ...p, cardNumber: e.target.value.replace(/\D/g, '').slice(0, 16) }))}
                        inputMode="numeric"
                        maxLength={16}
                        className="font-mono"
                        autoComplete="cc-number"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1.5">
                        <Label htmlFor="ajs-expMonth">Month</Label>
                        <Input
                          id="ajs-expMonth"
                          placeholder="MM"
                          value={cardFields.expMonth}
                          onChange={e => setCardFields(p => ({ ...p, expMonth: e.target.value.replace(/\D/g, '').slice(0, 2) }))}
                          maxLength={2}
                          inputMode="numeric"
                          className="text-center font-mono"
                          autoComplete="cc-exp-month"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="ajs-expYear">Year</Label>
                        <Input
                          id="ajs-expYear"
                          placeholder="YYYY"
                          value={cardFields.expYear}
                          onChange={e => setCardFields(p => ({ ...p, expYear: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                          maxLength={4}
                          inputMode="numeric"
                          className="text-center font-mono"
                          autoComplete="cc-exp-year"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="ajs-cvv">Card Code</Label>
                        <Input
                          id="ajs-cvv"
                          type="password"
                          placeholder="000"
                          value={cardFields.cvv}
                          onChange={e => setCardFields(p => ({ ...p, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                          maxLength={4}
                          inputMode="numeric"
                          className="text-center font-mono"
                          autoComplete="cc-csc"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="ajs-zip">ZIP / Postal Code</Label>
                      <Input
                        id="ajs-zip"
                        placeholder="98001"
                        value={cardFields.zip}
                        onChange={e => setCardFields(p => ({ ...p, zip: e.target.value.slice(0, 10) }))}
                        maxLength={10}
                        className="font-mono w-36"
                        autoComplete="postal-code"
                      />
                    </div>
                  </TabsContent>

                  {/* Bank tab */}
                  <TabsContent value="bank" className="space-y-4 mt-5">
                    <div className="space-y-1.5">
                      <Label htmlFor="ajs-accountType">Account Type</Label>
                      <Select value={bankFields.accountType} onValueChange={v => setBankFields(p => ({ ...p, accountType: v }))}>
                        <SelectTrigger id="ajs-accountType">
                          <SelectValue placeholder="Select account type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="checking">Checking</SelectItem>
                          <SelectItem value="savings">Savings</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="ajs-routingNumber">Routing Number</Label>
                        <Input
                          id="ajs-routingNumber"
                          placeholder="111000025"
                          value={bankFields.routingNumber}
                          onChange={e => setBankFields(p => ({ ...p, routingNumber: e.target.value.replace(/\D/g, '').slice(0, 9) }))}
                          maxLength={9}
                          inputMode="numeric"
                          className="font-mono"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="ajs-accountNumber">Account Number</Label>
                        <Input
                          id="ajs-accountNumber"
                          placeholder="123456789"
                          value={bankFields.accountNumber}
                          onChange={e => setBankFields(p => ({ ...p, accountNumber: e.target.value.replace(/\D/g, '').slice(0, 17) }))}
                          maxLength={17}
                          inputMode="numeric"
                          className="font-mono"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="ajs-nameOnAccount">Name on Account</Label>
                      <Input
                        id="ajs-nameOnAccount"
                        placeholder="John Doe"
                        value={bankFields.nameOnAccount}
                        onChange={e => setBankFields(p => ({ ...p, nameOnAccount: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="ajs-bankName">Bank Name <span className="text-muted-foreground">(optional)</span></Label>
                      <Input
                        id="ajs-bankName"
                        placeholder="First National Bank"
                        value={bankFields.bankName}
                        onChange={e => setBankFields(p => ({ ...p, bankName: e.target.value }))}
                      />
                    </div>
                    <Alert>
                      <Landmark className="h-4 w-4" />
                      <AlertDescription className="text-xs">ACH payments take 1-3 business days. Use test routing number <strong>111000025</strong> in sandbox.</AlertDescription>
                    </Alert>
                  </TabsContent>
                </Tabs>

                <div className="space-y-2">
                  <Button type="submit" className="w-full shadow-button" disabled={!isAcceptJSLoaded}>
                    {!isAcceptJSLoaded ? 'Loading /v1/Accept.js…' : `Generate ${paymentType === 'card' ? 'Card' : 'Bank'} Payment Token`}
                  </Button>
                  {!isAcceptJSLoaded && (
                    <Alert>
                      <AlertDescription>{acceptJSError || 'Loading Authorize.net Accept.js v1 library…'}</AlertDescription>
                    </Alert>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Token display & processing */}
        {paymentToken && (
          <Card className="shadow-card bg-gradient-card">
            <CardHeader>
              <CardTitle>Payment Token (opaqueData)</CardTitle>
              <CardDescription>Token generated via Accept.dispatchData(). Send this to your server to process the payment.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-1"><Label>Result Code</Label><Input value={paymentToken.messages?.resultCode || ''} readOnly /></div>
                <div className="space-y-1"><Label>Message Code</Label><Input value={paymentToken.messages?.message?.map((m: any) => m.code).join(', ') || ''} readOnly /></div>
                <div className="space-y-1"><Label>Message</Label><Input value={paymentToken.messages?.message?.map((m: any) => m.text).join(' | ') || ''} readOnly /></div>
              </div>
              <div className="space-y-1"><Label>Data Descriptor</Label><Input value={paymentToken.opaqueData.dataDescriptor} readOnly className="font-mono text-sm" /></div>
              <div className="space-y-1"><Label>Data Value (nonce)</Label><textarea className="w-full font-mono text-xs p-2 bg-muted rounded border resize-none" rows={3} value={paymentToken.opaqueData.dataValue} readOnly /></div>
              <Button onClick={processPayment} disabled={isProcessing} className="w-full shadow-button bg-gradient-primary" size="lg">
                {isProcessing ? 'Processing Payment…' : 'Process Payment'}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Payment response */}
        {paymentResponse && showResponseDetails && (
          <PaymentResponseDisplay
            response={{
              ...paymentResponse,
              rawResponse: debugInfo?.apiResponseRaw || debugInfo?.rawResponse || paymentResponse?.rawResponse,
              parsedGateway: debugInfo?.apiResponseParsed || paymentResponse?.parsedGateway,
            }}
            onDismiss={() => { setPaymentResponse(null); setShowResponseDetails(false); setResponseType(null); }}
            debugInfo={debugInfo}
          />
        )}

        {/* Test cards — sandbox only */}
        {environmentName === 'sandbox' && <TestInfoCard />}
      </div>
    </div>
  );
};

export default AcceptJSFormV1;

import React, { useState, useEffect } from 'react';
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
import {
  ShieldAlert, CreditCard, User, MapPin, ArrowLeft,
  Landmark, Code, FileText, BookOpen, Sparkles, GitBranch, Monitor,
} from 'lucide-react';
import { acceptjsv1Method } from '@/data/methods/acceptjsv1';
import { useToast } from '@/hooks/use-toast';
import { useFlavor } from '@/hooks/use-flavor';
import { postJSON, getAuthConfig } from '@/lib/api';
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

const AcceptJSFormV1 = ({ onBack, onOverview, onApi, onGuides, onAI, onDiagram, onDemo, activeTab, hideHero }: AcceptJSFormV1Props) => {
  const method = acceptjsv1Method;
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

  // Load AcceptJS v1
  useEffect(() => {
    const load = async () => {
      try {
        const config = await getAuthConfig(gatewayFlavor, environmentName);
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
      } catch (err) {
        setAcceptJSError(err instanceof Error ? err.message : 'Failed to initialize');
        setIsAcceptJSLoaded(false);
      }
    };
    load();
    return () => {
      const script = document.querySelector('script[src*="Accept.js"]');
      if (script) script.remove();
      setIsAcceptJSLoaded(false);
      setAcceptJSError(null);
    };
  }, [environmentName, gatewayFlavor]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAcceptJSLoaded || !(window as any).Accept) {
      toast({ title: 'Error', description: 'Payment library not loaded.', variant: 'destructive' });
      return;
    }
    if (!authConfig) {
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
      if (response.messages.resultCode === 'Error') {
        let msg = '';
        for (let i = 0; i < response.messages.message.length; i++) {
          msg += response.messages.message[i].code + ': ' + response.messages.message[i].text;
        }
        toast({ title: 'Tokenization Error', description: msg, variant: 'destructive' });
      } else {
        setPaymentToken({ opaqueData: response.opaqueData, messages: response.messages });
        toast({ title: 'Token Generated', description: 'Review opaqueData before processing.' });
      }
    });
  };

  const processPayment = async () => {
    if (!paymentToken) return;
    setIsProcessing(true);
    try {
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
      const base = `/process-payment?gatewayFlavor=${encodeURIComponent(gatewayFlavor)}&environmentName=${encodeURIComponent(environmentName)}`;
      const data = await postJSON(base, requestBody);
      if (data?.success) {
        setPaymentResponse({ ...data, rawResponse: data.gatewayResponse || data });
        setResponseType('success');
        setShowResponseDetails(true);
        toast({ title: 'Payment Processed', description: `Transaction ID: ${data.transactionId}` });
        setPaymentToken(null);
      } else {
        setPaymentResponse({ ...data, rawResponse: data.gatewayResponse || data });
        setResponseType('failure');
        setShowResponseDetails(true);
        toast({ title: 'Payment Failed', description: data?.error || 'Payment could not be processed', variant: 'destructive' });
      }
    } catch (err: any) {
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

        {/* v1 minimal notice */}
        <Alert className="border-primary/30 bg-primary/5">
          <AlertDescription className="text-sm">
            <strong>v1 minimal example</strong> — uses <code className="font-mono text-xs bg-muted px-1 rounded">/v1/Accept.js</code> and calls <code className="font-mono text-xs bg-muted px-1 rounded">Accept.dispatchData()</code> directly. No AcceptUI modal, no real-time validation. See <strong>AcceptJS v2</strong> for the enhanced demo.
          </AlertDescription>
        </Alert>

        {/* Environment banner */}
        <DemoEnvironmentBanner
          gatewaySelection={gatewaySelection}
          gatewaySelectionLabel={gatewaySelectionLabel}
          environmentName={environmentName}
          setGatewaySelection={setGatewaySelection}
          debugMode={false}
          onDebugModeChange={() => {}}
        />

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
                  <Label htmlFor="v1-firstName">First Name</Label>
                  <Input id="v1-firstName" placeholder="John" value={customerInfo.firstName} onChange={e => setCustomerInfo(p => ({ ...p, firstName: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="v1-lastName">Last Name</Label>
                  <Input id="v1-lastName" placeholder="Doe" value={customerInfo.lastName} onChange={e => setCustomerInfo(p => ({ ...p, lastName: e.target.value }))} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="v1-email">Email</Label>
                <Input id="v1-email" type="email" value={customerInfo.email} onChange={e => setCustomerInfo(p => ({ ...p, email: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="v1-phone">Phone</Label>
                <Input id="v1-phone" value={customerInfo.phone} onChange={e => setCustomerInfo(p => ({ ...p, phone: e.target.value }))} />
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
                <Label htmlFor="v1-amount">Payment Amount</Label>
                <Input id="v1-amount" type="number" step="0.01" placeholder="99.99" value={customerInfo.amount} onChange={e => setCustomerInfo(p => ({ ...p, amount: e.target.value }))} />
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
              <CardDescription>Tokenize via Accept.js v1 — <code className="font-mono text-xs">/v1/Accept.js</code></CardDescription>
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
                      <Label htmlFor="v1f-fullName">Full Name</Label>
                      <Input
                        id="v1f-fullName"
                        placeholder="John Doe"
                        value={cardFields.fullName}
                        onChange={e => setCardFields(p => ({ ...p, fullName: e.target.value }))}
                        autoComplete="cc-name"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="v1f-cardNumber">Card Number</Label>
                      <Input
                        id="v1f-cardNumber"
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
                        <Label htmlFor="v1f-expMonth">Month</Label>
                        <Input
                          id="v1f-expMonth"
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
                        <Label htmlFor="v1f-expYear">Year</Label>
                        <Input
                          id="v1f-expYear"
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
                        <Label htmlFor="v1f-cvv">Card Code</Label>
                        <Input
                          id="v1f-cvv"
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
                      <Label htmlFor="v1f-zip">ZIP / Postal Code</Label>
                      <Input
                        id="v1f-zip"
                        placeholder="12345"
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
                      <Label htmlFor="v1f-accountType">Account Type</Label>
                      <Select value={bankFields.accountType} onValueChange={v => setBankFields(p => ({ ...p, accountType: v }))}>
                        <SelectTrigger id="v1f-accountType">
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
                        <Label htmlFor="v1f-routingNumber">Routing Number</Label>
                        <Input
                          id="v1f-routingNumber"
                          placeholder="111000025"
                          value={bankFields.routingNumber}
                          onChange={e => setBankFields(p => ({ ...p, routingNumber: e.target.value.replace(/\D/g, '').slice(0, 9) }))}
                          maxLength={9}
                          inputMode="numeric"
                          className="font-mono"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="v1f-accountNumber">Account Number</Label>
                        <Input
                          id="v1f-accountNumber"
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
                      <Label htmlFor="v1f-nameOnAccount">Name on Account</Label>
                      <Input
                        id="v1f-nameOnAccount"
                        placeholder="John Doe"
                        value={bankFields.nameOnAccount}
                        onChange={e => setBankFields(p => ({ ...p, nameOnAccount: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="v1f-bankName">Bank Name <span className="text-muted-foreground">(optional)</span></Label>
                      <Input
                        id="v1f-bankName"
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
            response={paymentResponse}
            onDismiss={() => { setPaymentResponse(null); setShowResponseDetails(false); setResponseType(null); }}
          />
        )}

        {/* Test cards — sandbox only */}
        {environmentName === 'sandbox' && <TestInfoCard />}
      </div>
    </div>
  );
};

export default AcceptJSFormV1;

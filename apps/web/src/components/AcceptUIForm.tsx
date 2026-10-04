import React, { useState, useEffect, useRef } from 'react';
import TestInfoCard from './TestInfoCard';
import DemoEnvironmentBanner from './DemoEnvironmentBanner';
import { AUTHORIZE_NET_TEST_CARDS, AUTHORIZE_NET_TEST_ACH, AUTHORIZE_NET_SCENARIO_NOTES } from './testInfoData';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useToast } from '@/hooks/use-toast';
import { useFlavor, type GatewaySelection } from '@/hooks/use-flavor';
import { ArrowLeft, ShieldCheck, CreditCard, User, Eye, EyeOff, Code, ChevronDown, BookOpen, Sparkles, GitBranch, FileText, Monitor } from 'lucide-react';
import { postJSON, getAuthConfig } from '@/lib/api';
import PaymentResponseDisplay from './PaymentResponseDisplay';

interface CustomerInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  amount: string;
  invoice: string;
  description: string;
}

// Props for AcceptUIForm component
interface AcceptUIFormProps {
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

function createCorrelationId(prefix = 'acceptui') {
  try {
    return `${prefix}_${crypto.randomUUID()}`;
  } catch {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

const redactOpaqueData = (opaqueData: any) => opaqueData
  ? { ...opaqueData, dataValue: opaqueData.dataValue ? REDACTED : opaqueData.dataValue }
  : opaqueData;

const buildProcessDebugInfo = (data: any, requestBody: any, tokenizationInfo: any) => {
  const workerDebug = data?.debugInfo || data?.details?.debugInfo || {};
  const gatewayResponse = data?.gatewayResponse || data?.details?.gatewayResponse || workerDebug.apiResponseParsed;

  return {
    tokenization: tokenizationInfo,
    requestBody,
    workerDebug,
    apiPayload: workerDebug.apiPayload,
    apiResponseRaw: workerDebug.apiResponseRaw,
    apiResponseParsed: workerDebug.apiResponseParsed || gatewayResponse,
    gatewayMessages: workerDebug.gatewayMessages || gatewayResponse?.messages?.message,
    step: workerDebug.step,
    error: data?.error || workerDebug.error,
  };
};

import { acceptuiMethod } from '@/data/methods/acceptui';
const AcceptUIForm = ({ onBack, onOverview, onApi, onGuides, onAI, onDiagram, onDemo, activeTab, hideHero }: AcceptUIFormProps) => {
  const method = acceptuiMethod;
  const isSaqA = method.badge.type === 'saq-a';
  const { toast } = useToast();
  const { gatewaySelection, gatewaySelectionLabel, gatewayFlavor, environmentName, setGatewaySelection } = useFlavor();
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    phone: '555-123-4567',
    address: '123 Main Street',
    city: 'Bellevue',
    state: 'WA',
    zip: '98001',
    amount: '29.99',
    invoice: 'INV-' + Date.now(),
    description: 'AcceptUI v3 Test Transaction'
  });
  const [isAcceptLoaded, setIsAcceptLoaded] = useState(false);
  const [acceptError, setAcceptError] = useState<string | null>(null);
  const [authConfig, setAuthConfig] = useState<any>(null);
  const [paymentToken, setPaymentToken] = useState<any>(null);
  const [showTokenDetails, setShowTokenDetails] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentResponse, setPaymentResponse] = useState<any>(null);
  const [showResponseDetails, setShowResponseDetails] = useState(true);
  const buttonContainerRef = useRef<HTMLDivElement>(null);
  const acceptUIButtonRef = useRef<HTMLButtonElement>(null);
  
  // Debug mode
  const [debugMode, setDebugMode] = useState(false);
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [showDebug, setShowDebug] = useState(false);
  const [flowCorrelationId, setFlowCorrelationId] = useState<string | null>(null);
  // Extracted error message for main error area
  const [mainErrorMessage, setMainErrorMessage] = useState<string | null>(null);
  useEffect(() => {
    const loadAuthConfigAndAcceptUI = async () => {
      try {
        const config = await getAuthConfig(gatewayFlavor, environmentName);
        
        if (!config.success) {
          throw new Error(config.errorEnvelope?.message || config.error || 'Failed to load authentication configuration');
        }
        
        setAuthConfig(config);

        // Remove existing script
        const existingScript = document.querySelector('script[src*="AcceptUI.js"]');
        if (existingScript) {
          existingScript.remove();
        }

        // Load AcceptUI v3
        const script = document.createElement('script');
        script.src = `${config.environment.jsUrl}/v3/AcceptUI.js`;
        script.charset = 'utf-8';
        
        script.onload = () => {
          setIsAcceptLoaded(true);
          setAcceptError(null);
        };
        
        script.onerror = (error) => {
          console.error('Failed to load AcceptUI v3:', error);
          setAcceptError('Failed to load AcceptUI v3 library');
          setIsAcceptLoaded(false);
        };

        document.head.appendChild(script);
      } catch (error) {
        console.error('Error loading AcceptUI v3:', error);
        setAcceptError(error instanceof Error ? error.message : 'Failed to initialize AcceptUI v3 system');
      }
    };

    loadAuthConfigAndAcceptUI();

    return () => {
      // Clean up script
      const script = document.querySelector('script[src*="AcceptUI.js"]');
      if (script) {
        script.remove();
      }
      
      setIsAcceptLoaded(false);
      setAcceptError(null);
    };
  }, [environmentName, gatewayFlavor]);

  // Derive a compact user-facing diagnostic message from the debug payload.
  useEffect(() => {
    if (debugInfo && paymentResponse && paymentResponse.success === false) {
      // Extract the most relevant error message
      let errorMsg = null;
      // Try parsed gateway response first
      const parsed = debugInfo.apiResponseParsed || debugInfo.apiResponseRaw;
      if (parsed && typeof parsed === 'object' && parsed.messages && Array.isArray(parsed.messages.message)) {
        errorMsg = parsed.messages.message.map((m: any) => m.text || m.description || JSON.stringify(m)).join(' | ');
      } else if (debugInfo.gatewayMessages && Array.isArray(debugInfo.gatewayMessages) && debugInfo.gatewayMessages.length > 0) {
        errorMsg = debugInfo.gatewayMessages.map((m: any) => m.text).join(' | ');
      } else if (typeof debugInfo.apiResponseRaw === 'string') {
        errorMsg = debugInfo.apiResponseRaw;
      } else if (debugInfo.parseError) {
        errorMsg = debugInfo.parseError;
      }
      setMainErrorMessage(errorMsg || null);
    } else {
      setMainErrorMessage(null);
    }
  }, [debugInfo, paymentResponse]);

  const createAcceptUIButton = (config: any) => {
    if (!buttonContainerRef.current || !config) return;
    
    // Clear existing button
    buttonContainerRef.current.innerHTML = '';
    
    // Create button element
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'AcceptUI w-full h-12 bg-gradient-primary text-primary-foreground rounded-lg font-medium shadow-button hover:opacity-90 transition-opacity';
    button.textContent = 'Open AcceptUI v3 Lightbox Payment';
    
    // Set AcceptUI data attributes
    button.setAttribute('data-billingAddressOptions', '{"show":true, "required":false}');
    button.setAttribute('data-apiLoginID', config.apiLoginId);
    button.setAttribute('data-clientKey', config.clientKey);
    button.setAttribute('data-acceptUIFormBtnTxt', 'Complete Payment');
    button.setAttribute('data-acceptUIFormHeaderTxt', 'Payment Information');
    button.setAttribute('data-paymentOptions', '{"showCreditCard": true, "showBankAccount": true}');
    button.setAttribute('data-responseHandler', 'acceptUIResponseHandler');
    
    buttonContainerRef.current.appendChild(button);
  };

  // Update button when config changes and AcceptUI is loaded
  useEffect(() => {
    if (authConfig && isAcceptLoaded && acceptUIButtonRef.current) {
      const btn = acceptUIButtonRef.current;
      btn.setAttribute('data-billingAddressOptions', '{"show":true, "required":false}');
      btn.setAttribute('data-apiLoginID', authConfig.apiLoginId);
      btn.setAttribute('data-clientKey', authConfig.clientKey);
      btn.setAttribute('data-acceptUIFormBtnTxt', 'Complete Payment');
      btn.setAttribute('data-acceptUIFormHeaderTxt', 'Payment Information');
      btn.setAttribute('data-paymentOptions', '{"showCreditCard": true, "showBankAccount": true}');
      btn.setAttribute('data-responseHandler', 'acceptUIResponseHandler');
      
    }
  }, [authConfig, isAcceptLoaded]);

  const handleCustomerInfoChange = (field: keyof CustomerInfo, value: string) => {
    setCustomerInfo(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // AcceptUI v3 Response Handler - Global function for AcceptUI lightbox
  useEffect(() => {
    // Define global response handler for AcceptUI v3
    (window as any).acceptUIResponseHandler = (response: any) => {
      const correlationId = flowCorrelationId || createCorrelationId();
      if (!flowCorrelationId) setFlowCorrelationId(correlationId);
      const tokenizationInfo = {
        correlationId,
        uiFlow: 'acceptui-v3',
        stage: 'tokenized',
        environment: {
          gatewayFlavor,
          environmentName,
          jsUrl: authConfig?.environment?.jsUrl,
        },
        responseBody: {
          messages: response.messages,
          opaqueData: redactOpaqueData(response.opaqueData),
        },
      };
      if (debugMode) {
        setDebugInfo({
          correlationId,
          uiFlow: 'acceptui-v3',
          tokenization: tokenizationInfo,
        });
        setShowDebug(true);
      }
      
      if (response.messages && response.messages.resultCode === "Error") {
        const errors = response.messages.message.map((msg: any) => `${msg.code}: ${msg.text}`).join(', ');
        toast({
          title: "AcceptUI v3 Payment Error",
          description: errors,
          variant: "destructive",
        });
      } else if (response.opaqueData) {
        // Set hidden form values
        const dataValueInput = document.getElementById('dataValue') as HTMLInputElement;
        const dataDescriptorInput = document.getElementById('dataDescriptor') as HTMLInputElement;
        
        if (dataValueInput && dataDescriptorInput) {
          dataValueInput.value = response.opaqueData.dataValue;
          dataDescriptorInput.value = response.opaqueData.dataDescriptor;
        }
        
        setPaymentToken({ opaqueData: response.opaqueData, messages: response.messages });
        toast({
          title: "AcceptUI v3 Payment Ready",
          description: "Payment information captured securely via lightbox",
        });
      } else {
        if (debugMode) {
          setDebugInfo((prev: any) => ({
            ...prev,
            error: 'Unexpected response format from AcceptUI v3 lightbox',
          }));
          setShowDebug(true);
        }
        toast({
          title: "AcceptUI v3 Response Error",
          description: "Unexpected response format from AcceptUI v3 lightbox",
          variant: "destructive",
        });
      }
    };

    // Cleanup
    return () => {
      delete (window as any).acceptUIResponseHandler;
    };
  }, [authConfig, debugMode, environmentName, flowCorrelationId, gatewayFlavor, toast]);

  const paymentAttempt = useRef(false);
  const [reviewRequired, setReviewRequired] = useState(false);
  const processPayment = async () => {
    // One attempt per token: block double clicks and any retry after an unknown/held outcome.
    if (paymentAttempt.current || reviewRequired) return;
    if (!paymentToken) {
      toast({
        title: "Error",
        description: "No payment token available. Please submit payment information first.",
        variant: "destructive"
      });
      return;
    }
    paymentAttempt.current = true;
    setPaymentToken(null);
    // Clear the consumed token from the hidden Accept UI response fields.
    for (const id of ['dataValue', 'dataDescriptor']) {
      const field = document.getElementById(id) as HTMLInputElement | null;
      if (field) field.value = '';
    }

    setIsProcessing(true);
    
    try {
      const correlationId = flowCorrelationId || createCorrelationId();
      if (!flowCorrelationId) setFlowCorrelationId(correlationId);
      // Send debugMode as query param if enabled
      const processPaymentBase = `/process-payment?gatewayFlavor=${encodeURIComponent(gatewayFlavor)}&environmentName=${encodeURIComponent(environmentName)}`;
      const processPaymentUrl = debugMode ? `${processPaymentBase}&debugMode=true` : processPaymentBase;
      const requestBody = {
        opaqueData: paymentToken.opaqueData,
        customerInfo: {
          firstName: customerInfo.firstName,
          lastName: customerInfo.lastName,
          email: customerInfo.email,
          phone: customerInfo.phone,
          address: customerInfo.address,
          city: customerInfo.city,
          state: customerInfo.state,
          zipCode: customerInfo.zip,
          country: 'US',
          amount: parseFloat(customerInfo.amount)
        }
      };
      const safeRequestBody = {
        ...requestBody,
        opaqueData: redactOpaqueData(requestBody.opaqueData),
      };
      const data = await postJSON(processPaymentUrl, requestBody, {
        headers: {
          'x-debug-correlation-id': correlationId,
          'x-ui-flow': 'acceptui-v3',
        },
      });

      if (['unknown','held'].includes(data?.details?.paymentStatus)) setReviewRequired(true);
      const shouldShowDebug = debugMode || !data?.success;
      if (shouldShowDebug) {
        setDebugInfo((prev: any) => ({
          ...buildProcessDebugInfo(data, safeRequestBody, prev?.tokenization),
          correlationId: data?.correlationId || data?.details?.correlationId || correlationId,
          uiFlow: 'acceptui-v3',
          stage: 'processed',
          processUrl: processPaymentUrl,
        }));
        setShowDebug(debugMode);
      } else {
        setDebugInfo(null);
      }
      if (data?.success && data.paymentStatus === 'approved') {
        const tx = data.gatewayResponse?.transactionResponse || {};
        const mappedResponse = {
          ...data,
          transactionId: tx.transId,
          authCode: tx.authCode,
          responseCode: tx.responseCode,
          avsResultCode: tx.avsResultCode,
          cvvResultCode: tx.cvvResultCode,
          accountNumber: tx.accountNumber,
          accountType: tx.accountType,
          parsedGateway: data.gatewayResponse,
          rawResponse: data.gatewayResponse,
        };
        setPaymentResponse(mappedResponse);
        setFlowCorrelationId(null);
        setShowResponseDetails(true);
        toast({
          title: "AcceptUI v3 Payment Success",
          description: `Transaction ID: ${mappedResponse.transactionId}`,
        });
        // Reset form
        setPaymentToken(null);
        setCustomerInfo({
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@example.com',
          phone: '555-123-4567',
          address: '123 Main Street',
          city: 'Bellevue',
          state: 'WA',
          zip: '98001',
          amount: '29.99',
          invoice: 'INV-' + Date.now(),
          description: 'AcceptUI v3 Test Transaction'
        });
      } else {
        setPaymentResponse({
          ...data,
          rawResponse: data.gatewayResponse || data.details?.gatewayResponse || data,
          parsedGateway: data.gatewayResponse || data.details?.gatewayResponse || data,
        });
        setShowResponseDetails(true);
        toast({
          title: "AcceptUI v3 Payment Failed",
          description: data.error || "Payment could not be processed",
          variant: "destructive"
        });
      }
      
    } catch (error: any) {
      if (debugMode) {
        setDebugInfo((prev: any) => ({
          ...prev,
          error: error.message || "There was an error processing your payment.",
        }));
        setShowDebug(true);
      }
      const errorResponse = {
        success: false,
        error: error.message || "There was an error processing your payment. Please try again.",
        requestId: `acceptui_v3_error_${Date.now()}`,
        processing: {
          startTime: Date.now(),
          endTime: Date.now(),
          duration: 0,
          timestamp: new Date().toISOString()
        }
      };
      
      setPaymentResponse(errorResponse);
      setShowResponseDetails(true);
      
      toast({
        title: "AcceptUI v3 Processing Error",
        description: error.message || "There was an error processing your payment.",
        variant: "destructive"
      });
    } finally {
      paymentAttempt.current = false;
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {reviewRequired && (
          <Alert className="border-warning/30 bg-warning/10">
            <AlertTitle>Outcome requires review</AlertTitle>
            <AlertDescription className="text-sm">
              The gateway result is unknown or held for review. Check the transaction status in the merchant
              interface before starting another payment. Retrying is disabled until you reload the page.
            </AlertDescription>
          </Alert>
        )}
        {/* Header (optional) */}
        {!hideHero && (
          <div className="flex flex-col md:flex-row items-start justify-between gap-4">
            <div className="space-y-2">
              <Button variant="ghost" size="sm" onClick={onBack} className="gap-1 -ml-2 mb-2">
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
              <div className="space-y-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-3xl font-bold">{method.name} Demo</h1>
                  <Badge
                    variant="outline"
                    className={`gap-1 bg-muted text-muted-foreground border-muted-foreground/30`}
                  >
                    <ShieldCheck className="h-3 w-3" />
                    {method.badge.text}
                  </Badge>
                </div>
                <p className="text-muted-foreground max-w-2xl">{method.description}</p>
                {method.tags && (
                  <div className="flex gap-2 pt-2">
                    {method.tags.map(tag => (
                      <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
            {/* Tab Navigation */}
            <div className="flex bg-muted rounded-lg p-1 shrink-0">
              <Button
                variant={activeTab === 'overview' ? 'outline' : 'ghost'}
                size="sm"
                onClick={onOverview}
                className="rounded-md gap-1"
              >
                <FileText className="h-3 w-3" />Overview
              </Button>
              <Button
                variant={activeTab === 'guides' ? 'outline' : 'ghost'}
                size="sm"
                onClick={onGuides}
                className="rounded-md gap-1"
              >
                <BookOpen className="h-3 w-3" />Guides
              </Button>
              <Button
                variant={activeTab === 'api' ? 'outline' : 'ghost'}
                size="sm"
                onClick={onApi}
                className="rounded-md gap-1"
              >
                <Code className="h-3 w-3" />API Examples
              </Button>
              <Button
                variant={activeTab === 'ai' ? 'outline' : 'ghost'}
                size="sm"
                onClick={onAI}
                className="rounded-md gap-1"
              >
                <Sparkles className="h-3 w-3" />AI Starter
              </Button>
              <Button
                variant={activeTab === 'diagram' ? 'outline' : 'ghost'}
                size="sm"
                onClick={onDiagram}
                className="rounded-md gap-1"
              >
                <GitBranch className="h-3 w-3" />Diagrams
              </Button>
              <Button
                variant={activeTab === 'demo' ? 'outline' : 'ghost'}
                size="sm"
                onClick={onDemo}
                className="rounded-md gap-1"
              >
                <Monitor className="h-3 w-3" />Demo
              </Button>
            </div>
          </div>
        )}

        {/* AcceptUI.js Library Load Banner */}
        {isAcceptLoaded && !acceptError && (
          <div className="w-full mb-4">
            <div className="flex items-center gap-2 rounded-lg bg-success/10 border border-success/30 px-4 py-2 text-success text-sm">
              <svg className="h-4 w-4 text-success" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
              AcceptUI v3 library loaded successfully.
            </div>
          </div>
        )}
        {/* Environment banner — sandbox/production selector + debug toggle */}
        <DemoEnvironmentBanner
          gatewaySelection={gatewaySelection}
          gatewaySelectionLabel={gatewaySelectionLabel}
          environmentName={environmentName}
          setGatewaySelection={setGatewaySelection}
          debugMode={debugMode}
          onDebugModeChange={setDebugMode}
        />

        {/* Debug Info Panel */}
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
                  <CardDescription className="text-primary">API request and response details for troubleshooting</CardDescription>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="space-y-4">
                  {Object.entries(debugInfo).map(([key, value]) => (
                    <div className="space-y-2" key={key}>
                      <Label className={`text-sm font-semibold${key.toLowerCase().includes('error') ? ' text-destructive' : ''}`}>
                        {key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}
                      </Label>
                      <pre className={`bg-muted p-4 rounded-lg text-xs overflow-x-auto border max-h-48${key.toLowerCase().includes('error') ? ' text-destructive' : ''}`}>
                        {typeof value === 'string' ? value : JSON.stringify(value, null, 2)}
                      </pre>
                    </div>
                  ))}
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Customer Information */}
          <Card className="shadow-card bg-gradient-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Customer Information
              </CardTitle>
              <CardDescription>
                Customer details for AcceptUI v3 transaction processing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={customerInfo.firstName}
                    onChange={(e) => handleCustomerInfoChange('firstName', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={customerInfo.lastName}
                    onChange={(e) => handleCustomerInfoChange('lastName', e.target.value)}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email" 
                  type="email"
                  value={customerInfo.email}
                  onChange={(e) => handleCustomerInfoChange('email', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={customerInfo.phone}
                    onChange={(e) => handleCustomerInfoChange('phone', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount ($)</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    value={customerInfo.amount}
                    onChange={(e) => handleCustomerInfoChange('amount', e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={customerInfo.address}
                  onChange={(e) => handleCustomerInfoChange('address', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={customerInfo.city}
                    onChange={(e) => handleCustomerInfoChange('city', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    value={customerInfo.state}
                    onChange={(e) => handleCustomerInfoChange('state', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="zip">ZIP Code</Label>
                  <Input
                    id="zip"
                    value={customerInfo.zip}
                    onChange={(e) => handleCustomerInfoChange('zip', e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AcceptUI v3 Lightbox Payment */}
          <Card className="shadow-card bg-gradient-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                AcceptUI v3 Lightbox Payment
              </CardTitle>
              <CardDescription>
                Click button to open AcceptUI v3 lightbox for secure payment entry
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form id="acceptUIPaymentForm" className="space-y-4">
                <input type="hidden" name="dataValue" id="dataValue" />
                <input type="hidden" name="dataDescriptor" id="dataDescriptor" />
                
                <div className="p-4 border border-muted rounded-lg bg-muted/10">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Payment Amount</h4>
                      <p className="text-2xl font-bold text-primary">${customerInfo.amount}</p>
                    </div>
                    <Badge variant="outline" className="gap-2">
                      <ShieldCheck className="h-4 w-4" />
                      Secure Lightbox
                    </Badge>
                  </div>
                </div>

                 <div className="w-full">
                   {!authConfig ? (
                     <Alert>
                       <AlertDescription>
                         {acceptError || 'Loading AcceptUI v3 configuration...'}
                       </AlertDescription>
                     </Alert>
                   ) : (
                     <button
                       ref={acceptUIButtonRef}
                       type="button"
                       className="AcceptUI w-full h-12 bg-gradient-primary text-primary-foreground rounded-lg font-medium shadow-button hover:opacity-90 transition-opacity"
                       data-billingaddressoptions='{"show":true, "required":false}'
                       data-apiloginid={authConfig.apiLoginId}
                       data-clientkey={authConfig.clientKey}
                       data-acceptuiformbtntxt="Complete Payment"
                       data-acceptuiformheadertxt="Payment Information"
                       data-paymentoptions='{"showCreditCard": true, "showBankAccount": true}'
                       data-responsehandler="acceptUIResponseHandler"
                     >
                       Open AcceptUI v3 Lightbox Payment
                     </button>
                   )}
                 </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Token Display & Processing */}
        {paymentToken && (
          <Card className="shadow-card bg-gradient-card">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Eye className="h-5 w-5 text-muted-foreground" />
                  AcceptUI v3 Payment Token
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowTokenDetails(!showTokenDetails)}
                >
                  {showTokenDetails ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  {showTokenDetails ? 'Hide' : 'Show'} Details
                </Button>
              </CardTitle>
              <CardDescription>
                Payment token generated using v3 AcceptUI library
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {showTokenDetails && (
                <div className="space-y-4">
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <Label>Result Code</Label>
                      <Input
                        value={paymentToken.messages?.resultCode || ''}
                        readOnly
                        className="font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Message Code</Label>
                      <Input
                        value={(paymentToken.messages?.message?.map((m: any) => m.code).join(', ')) || ''}
                        readOnly
                        className="font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Message</Label>
                      <Input
                        value={(paymentToken.messages?.message?.map((m: any) => m.text).join(' | ')) || ''}
                        readOnly
                        className="font-mono"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Data Type (Data Descriptor)</Label>
                    <Input
                      value={paymentToken.opaqueData?.dataDescriptor || ''}
                      readOnly
                      className="font-mono"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Payment Nonce (Data Value)</Label>
                    <textarea
                      value={paymentToken.opaqueData?.dataValue || ''}
                      readOnly
                      className="w-full h-20 p-2 text-xs font-mono bg-muted border rounded-md resize-none"
                    />
                  </div>
                </div>
              )}
              
              <Alert>
                <ShieldCheck className="h-4 w-4" />
                <AlertDescription>
                  AcceptUI v3 payment token generated successfully.
                </AlertDescription>
              </Alert>

              <Button
                onClick={processPayment}
                disabled={isProcessing || reviewRequired}
                className="w-full shadow-button bg-gradient-primary"
                size="lg"
              >
                {isProcessing ? 'Processing AcceptUI v3 Payment...' : 'Process AcceptUI v3 Payment'}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Payment Response Display */}
        {paymentResponse && showResponseDetails && (
          <div>
            {/* Main error message area for failures */}
            {!paymentResponse.success && mainErrorMessage && (
              <Alert variant="destructive" className="mb-4">
                <span className="font-semibold">{mainErrorMessage}</span>
              </Alert>
            )}
            <PaymentResponseDisplay 
              response={{
                ...paymentResponse,
                // Always pass raw gateway response for technical details
                rawResponse: debugInfo?.apiResponseRaw || debugInfo?.apiResponseParsed || null,
                // Optionally pass parsed response for easier UI rendering
                parsedGateway: debugInfo?.apiResponseParsed || null,
              }}
              onDismiss={() => {
                setPaymentResponse(null);
                setShowResponseDetails(false);
              }}
              debugInfo={debugInfo}
            />
          </div>
        )}

        {/* Testing Information */}
        {/* Test data — sandbox only */}
        {environmentName === 'sandbox' && (
          <div className="mt-8">
            <TestInfoCard />
          </div>
        )}
      </div>
    </div>
  );
};

export default AcceptUIForm;

import React, { useState, useEffect, useRef, useCallback } from "react";
import TestInfoCard from './TestInfoCard';
import DemoEnvironmentBanner from './DemoEnvironmentBanner';
import { AUTHORIZE_NET_TEST_CARDS, AUTHORIZE_NET_TEST_ACH, AUTHORIZE_NET_SCENARIO_NOTES } from './testInfoData';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from "@/components/ui/separator";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useFlavor } from '@/hooks/use-flavor';
import { ArrowLeft, ShieldCheck, CreditCard, User, MapPin, ExternalLink, UserCheck, ChevronDown, Code, Globe, Monitor, X, BookOpen, Sparkles, GitBranch, FileText, Palette, Mail, Receipt, Lock, Settings2 } from "lucide-react";
import { postJSON } from "@/lib/api";
import { getIframeCommunicatorUrl } from "@/lib/utils";
import { isFromHostedFrame, parseHostedMessage } from "@/lib/anetHostedMessages";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import AcceptHeader from "./AcceptHeader";

type DisplayMode = 'redirect' | 'lightbox' | 'iframe';

// Schema for new customers (requires all fields)
const newCustomerSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(50),
  lastName: z.string().min(1, "Last name is required").max(50),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  address: z.string().min(1, "Address is required").max(100),
  city: z.string().min(1, "City is required").max(50),
  state: z.string().min(1, "State is required").max(20),
  zipCode: z.string().min(1, "ZIP code is required").max(10),
  country: z.string().default("US"),
  amount: z.number().min(0.01, "Amount must be at least $0.01").max(99999.99),
});

// Schema for returning customers (only need amount, email is separate field)
const returningCustomerSchema = z.object({
  amount: z.number().min(0.01, "Amount must be at least $0.01").max(99999.99),
});

interface CustomerInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  amount: string;
}

// Props for AcceptHostedForm component
interface AcceptHostedFormProps {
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

const AcceptHostedForm = ({ onBack, onOverview, onApi, onGuides, onAI, onDiagram, onDemo, activeTab, hideHero }: AcceptHostedFormProps) => {
  const { toast } = useToast();
  const { gatewaySelection, gatewaySelectionLabel, gatewayFlavor, environmentName, setGatewaySelection } = useFlavor();
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@example.com",
    phone: "555-123-4567",
    address: "123 Main Street",
    city: "Bellevue",
    state: "WA",
    zipCode: "98001",
    country: "US",
    amount: "29.99",
  });
  // Display mode state
  const [displayMode, setDisplayMode] = useState<DisplayMode>('redirect');
  // Debug info state
  const [debugInfo, setDebugInfo] = useState<any>({});
  // Payment token state
  const [generatedToken, setGeneratedToken] = useState<string | null>(null);
  // Gateway URL to POST the token to — environment-matched (CAS vs PROD) per the worker's response
  const [gatewayUrl, setGatewayUrl] = useState<string>('');
  // Customer type state
  const [isReturningCustomer, setIsReturningCustomer] = useState(false);
  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string }>({});
  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  // Iframe display state
  const [showIframe, setShowIframe] = useState(false);
  // Lightbox display state
  const [showLightbox, setShowLightbox] = useState(false);
  // Existing customer email state
  const [existingCustomerEmail, setExistingCustomerEmail] = useState('');
  // Save new payment method state
  const [saveNewPaymentMethod, setSaveNewPaymentMethod] = useState(false);
  // Create profile state
  const [createProfile, setCreateProfile] = useState(false);
  // Debug panel state
  const [showDebug, setShowDebug] = useState(false);
  // Ref for lightbox iframe
  const lightboxIframeRef = useRef<HTMLIFrameElement>(null);
  // Ref for embedded iframe
  const iframeRef = useRef<HTMLIFrameElement>(null);
  // Reference ID the Worker stored for this hosted payment; lets the result page poll status.
  const [hostedReferenceId, setHostedReferenceId] = useState<string | null>(null);
  // Height requested by the hosted form (resizeWindow), applied to the embedded iframe.
  const [embeddedFrameHeight, setEmbeddedFrameHeight] = useState<number | null>(null);
  // A transactResponse is acted on once per opened form.
  const completionHandled = useRef(false);
  // Processing step state
  const [processingStep, setProcessingStep] = useState<string | null>(null);

  // Debug mode toggle
  const [debugMode, setDebugMode] = useState(false);

  // Hosted Payment Page customization — demonstrates every hostedPaymentSettings
  // option Authorize.net's getHostedPaymentPageRequest supports.
  const [showHostedSettings, setShowHostedSettings] = useState(false);
  const [hostedSettings, setHostedSettings] = useState({
    // hostedPaymentButtonOptions
    buttonText: 'Complete Payment',
    // hostedPaymentStyleOptions
    bgColor: '',
    // hostedPaymentReturnOptions (urlText/cancelUrlText only — url/cancelUrl come from returnUrl/cancelUrl)
    continueButtonText: 'Continue',
    cancelButtonText: 'Cancel',
    // hostedPaymentPaymentOptions
    cardCodeRequired: false,
    showCreditCard: true,
    showBankAccount: true,
    // hostedPaymentSecurityOptions
    captcha: false,
    // hostedPaymentShippingAddressOptions
    showShippingAddress: false,
    requireShippingAddress: false,
    // hostedPaymentBillingAddressOptions
    showBillingAddress: true,
    requireBillingAddress: false,
    // hostedPaymentCustomerOptions
    showEmail: false,
    requireEmail: false,
    addPaymentProfile: true,
    // hostedPaymentOrderOptions (redirect/receipt mode only)
    showMerchantNameOnReceipt: true,
    merchantName: 'Applied Practical Thinking',
  });

  const updateHostedSetting = <K extends keyof typeof hostedSettings>(key: K, value: (typeof hostedSettings)[K]) => {
    setHostedSettings((prev) => ({ ...prev, [key]: value }));
  };

  // Customer fields were wired to this handler but it was never defined, so typing threw
  // a ReferenceError and the inputs could not change. Clears the field's error as the user edits.
  const handleCustomerInfoChange = (field: keyof CustomerInfo, value: string) => {
    setCustomerInfo((prev) => ({ ...prev, [field]: value }));
    setValidationErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const navigate = useNavigate();

  // Listen for hosted-form messages relayed by /iFrameCommunicator.html while an
  // iframe or lightbox payment form is open. Redirect mode does not use messages.
  useEffect(() => {
    if (!showIframe && !showLightbox) return;
    completionHandled.current = false;

    const closeHostedForm = () => {
      setShowIframe(false);
      setShowLightbox(false);
      setGeneratedToken(null);
      setEmbeddedFrameHeight(null);
    };

    const handleMessage = (event: MessageEvent) => {
      if (!isFromHostedFrame(event, [iframeRef.current, lightboxIframeRef.current])) return;
      const message = parseHostedMessage(event.data);
      if (!message) return;

      if (message.action === 'resizeWindow') {
        if (message.height) setEmbeddedFrameHeight(Math.min(Math.max(message.height, 400), 1400));
      } else if (message.action === 'cancel') {
        closeHostedForm();
        toast({ title: "Payment cancelled", description: "The hosted payment form was closed without paying." });
      } else if (message.action === 'transactResponse') {
        if (completionHandled.current) return;
        completionHandled.current = true;
        closeHostedForm();
        // The browser response is only a claim: the result page starts as pending and
        // confirms the outcome with the Worker before showing it.
        if (!message.transId && !hostedReferenceId) {
          toast({
            title: "Outcome requires review",
            description: "The payment form finished but returned no transaction ID. Check the merchant interface before trying again.",
            variant: "destructive",
          });
          return;
        }
        const params = new URLSearchParams({ source: 'accept-hosted' });
        if (message.transId) params.set('transId', message.transId);
        if (hostedReferenceId) params.set('referenceId', hostedReferenceId);
        navigate(`/payment-result?${params.toString()}`);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [showIframe, showLightbox, hostedReferenceId, navigate, toast]);

  const validateForm = (): boolean => {
    try {
      if (isReturningCustomer) {
        // For returning customers, only validate amount and email lookup
        if (!existingCustomerEmail || !existingCustomerEmail.includes('@')) {
          setValidationErrors({ existingEmail: "Valid email is required to look up profile" });
          return false;
        }
        returningCustomerSchema.parse({
          amount: parseFloat(customerInfo.amount),
        });
      } else {
        // For new customers, validate all fields
        newCustomerSchema.parse({
          ...customerInfo,
          amount: parseFloat(customerInfo.amount),
        });
      }
      setValidationErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors: { [key: string]: string } = {};
        error.issues.forEach((issue) => {
          if (issue.path[0]) {
            errors[issue.path[0] as string] = issue.message;
          }
        });
        setValidationErrors(errors);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: "Please correct the errors in the form",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    setProcessingStep("Validating payment details...");

    try {
      // For returning customers, only send amount (profile has the rest)
      // For new customers, send all customer info
      const basePayload = {
        returnUrl: `${window.location.origin}/payment-result`,
        cancelUrl: `${window.location.origin}/policies/cancel-policy`,
        debug: debugMode,
        displayMode,
        iframeCommunicatorUrl: displayMode !== 'redirect' ? getIframeCommunicatorUrl() : undefined,
        hostedConfig: {
          buttonText: hostedSettings.buttonText,
          headingBgColor: hostedSettings.bgColor || undefined,
          returnOptions: {
            urlText: hostedSettings.continueButtonText,
            cancelUrlText: hostedSettings.cancelButtonText,
          },
          paymentOptions: {
            cardCodeRequired: hostedSettings.cardCodeRequired,
            showCreditCard: hostedSettings.showCreditCard,
            showBankAccount: hostedSettings.showBankAccount,
          },
          securityOptions: {
            captcha: hostedSettings.captcha,
          },
          shippingAddressOptions: {
            show: hostedSettings.showShippingAddress,
            required: hostedSettings.requireShippingAddress,
          },
          billingAddressOptions: {
            show: hostedSettings.showBillingAddress,
            required: hostedSettings.requireBillingAddress,
          },
          customerOptions: {
            showEmail: hostedSettings.showEmail,
            requiredEmail: hostedSettings.requireEmail,
            addPaymentProfile: hostedSettings.addPaymentProfile,
          },
          orderOptions: {
            show: hostedSettings.showMerchantNameOnReceipt,
            merchantName: hostedSettings.merchantName || undefined,
          },
        },
      };

      const requestPayload = isReturningCustomer ? {
        ...basePayload,
        existingCustomerEmail: existingCustomerEmail,
        amount: parseFloat(customerInfo.amount),
        // For returning customers, optionally add new payment methods to their existing profile
        addPaymentToProfile: saveNewPaymentMethod,
        gatewayFlavor,
        environmentName,
      } : {
        ...basePayload,
        customerInfo: {
          firstName: customerInfo.firstName,
          lastName: customerInfo.lastName,
          email: customerInfo.email,
          phone: customerInfo.phone,
          address: customerInfo.address,
          city: customerInfo.city,
          state: customerInfo.state,
          zipCode: customerInfo.zipCode,
          country: customerInfo.country,
          amount: parseFloat(customerInfo.amount),
        },
        createProfile: createProfile,
        gatewayFlavor,
        environmentName,
      };

      // Store request for debugging
      setDebugInfo((prev) => ({ ...prev, requestPayload }));

      const data = await postJSON('/accept-hosted-token', requestPayload);

      setProcessingStep("Generating secure payment token...");

      // Store response for debugging
      setDebugInfo((prev) => ({
        ...prev,
        responseData: data,
        authorizeNetRequest: data?.debug?.request,
        authorizeNetResponse: data?.debug?.response,
      }));

      if (!data) {
        throw new Error("No response data received from payment service");
      }

      if (data.success) {
        setProcessingStep("Token generated successfully!");

        setGeneratedToken(data.token);
        setGatewayUrl(data.gatewayUrl);
        setHostedReferenceId(typeof data.referenceId === "string" ? data.referenceId : null);
        setShowDebug(true);

        // If debug mode, stop here and don't redirect
        if (debugMode) {
          setIsProcessing(false);
          toast({
            title: "Debug Mode: Token Generated",
            description: "Review the debug panel below. Click 'Continue to Payment' when ready.",
          });
          return;
        }

        setProcessingStep("Launching payment form...");
        toast({
          title: "Payment Ready",
          description: displayMode === 'redirect' 
            ? "Opening Authorize.net hosted payment page..."
            : "Opening payment form...",
        });

        if (displayMode === 'redirect') {
          // Full page redirect - create a form to POST the token
          const form = document.createElement("form");
          form.method = "POST";
          form.action = data.gatewayUrl;
          form.style.display = "none";

          const tokenInput = document.createElement("input");
          tokenInput.type = "hidden";
          tokenInput.name = "token";
          tokenInput.value = data.token;

          form.appendChild(tokenInput);
          document.body.appendChild(form);

          // Submit the form after a small delay to show processing state
          setTimeout(() => {
            form.submit();
          }, 1000);
        } else if (displayMode === 'lightbox') {
          // Lightbox mode - show modal with iframe
          setGeneratedToken(data.token);
          setShowLightbox(true);
          setIsProcessing(false);
        } else if (displayMode === 'iframe') {
          // Embedded iframe mode - show inline iframe
          setGeneratedToken(data.token);
          setShowIframe(true);
          setIsProcessing(false);
        }
      } else {
        console.error("Payment token generation failed:", data);
        toast({
          title: "Payment Token Generation Failed",
          description: data.error || "Failed to generate payment token. Please check your information and try again.",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("Accept Hosted token error:", error);

      // Store error for debugging
      setDebugInfo((prev) => ({ ...prev, error }));

      let errorMessage = "Failed to initialize payment. Please try again.";
      let errorTitle = "Payment Initialization Error";

      // Try to extract error message from FunctionsHttpError response
      try {
        if (error?.context && typeof error.context.json === 'function') {
          const errorBody = await error.context.json();
          setDebugInfo((prev) => ({ ...prev, errorBody }));
          if (errorBody?.error) {
            errorMessage = errorBody.error;
            if (errorBody.error.includes("No customer profile found")) {
              errorTitle = "Customer Not Found";
            }
          }
        }
      } catch (jsonError) {
        console.error("Failed to parse error response:", jsonError);
      }

      // Fallback to enhanced error message handling
      if (errorMessage === "Failed to initialize payment. Please try again." && error.message) {
        if (error.message.includes("Edge Function returned a non-2xx status code")) {
          errorMessage = "Payment service error. Check debug panel for details.";
        } else if (error.message.includes("Failed to fetch")) {
          errorMessage = "Network error. Please check your connection and try again.";
        } else {
          errorMessage = error.message;
        }
      }

      toast({
        title: errorTitle,
        description: errorMessage,
        variant: "destructive",
      });

      setIsProcessing(false);
    }
  };

  const handleContinueToPayment = () => {
    if (!generatedToken) {
      toast({
        title: "No Token",
        description: "Please generate a payment token first",
        variant: "destructive",
      });
      return;
    }

    const form = document.createElement("form");
    form.method = "POST";
    form.action = gatewayUrl;
    form.style.display = "none";

    const tokenInput = document.createElement("input");
    tokenInput.type = "hidden";
    tokenInput.name = "token";
    tokenInput.value = generatedToken;

    form.appendChild(tokenInput);
    document.body.appendChild(form);
    form.submit();
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: `${label} copied to clipboard`,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-accent/5 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header and Tab Navigation */}
        { !hideHero && (
          <div className="flex flex-col md:flex-row items-start justify-between gap-4">
            <div className="flex-1">
              <Button variant="ghost" size="sm" onClick={onBack} className="gap-1 -ml-2 mb-2">
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
              <AcceptHeader
                icon={<ShieldCheck className="h-6 w-6 text-primary shrink-0" />}
                title="Accept Hosted Payment"
                badgeText="SAQ A"
                badgeClass="bg-warning/10 text-warning border-warning/30 gap-1"
                headline="Authorize.net Accept Hosted (redirect, lightbox, iframe)"
              />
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

        {/* Environment banner — sandbox/production selector + debug toggle */}
        <DemoEnvironmentBanner
          gatewaySelection={gatewaySelection}
          gatewaySelectionLabel={gatewaySelectionLabel}
          environmentName={environmentName}
          setGatewaySelection={setGatewaySelection}
          debugMode={debugMode}
          onDebugModeChange={setDebugMode}
        />

        {/* Display Method Selector */}
        <Card className="border-primary/20 bg-gradient-card shadow-card">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Monitor className="h-4 w-4 text-primary" />
              Display Method
            </CardTitle>
            <CardDescription>Choose how the payment form is displayed</CardDescription>
          </CardHeader>
          <CardContent>
            <RadioGroup value={displayMode} onValueChange={(v) => setDisplayMode(v as DisplayMode)} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <RadioGroupItem value="redirect" id="redirect" className="peer sr-only" />
                <Label 
                  htmlFor="redirect" 
                  className="flex flex-col gap-2 p-4 border rounded-lg cursor-pointer hover:bg-primary/5 transition-colors peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5"
                >
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    <span className="font-medium">Full Page Redirect</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Customer leaves your site and completes payment on Authorize.net's hosted page.
                  </p>
                  <Badge variant="outline" className="w-fit text-xs">Simplest</Badge>
                </Label>
              </div>
              
              <div className="relative">
                <RadioGroupItem value="lightbox" id="lightbox" className="peer sr-only" />
                <Label 
                  htmlFor="lightbox" 
                  className="flex flex-col gap-2 p-4 border rounded-lg cursor-pointer hover:bg-primary/5 transition-colors peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5"
                >
                  <div className="flex items-center gap-2">
                    <ExternalLink className="h-4 w-4" />
                    <span className="font-medium">Lightbox (Popup)</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Payment form appears as a modal overlay. Customer stays on your site.
                  </p>
                  <Badge variant="outline" className="w-fit text-xs">Seamless UX</Badge>
                </Label>
              </div>
              
              <div className="relative">
                <RadioGroupItem value="iframe" id="iframe" className="peer sr-only" />
                <Label 
                  htmlFor="iframe" 
                  className="flex flex-col gap-2 p-4 border rounded-lg cursor-pointer hover:bg-primary/5 transition-colors peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5"
                >
                  <div className="flex items-center gap-2">
                    <Code className="h-4 w-4" />
                    <span className="font-medium">Embedded iFrame</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Payment form embedded directly within your page layout.
                  </p>
                  <Badge variant="outline" className="w-fit text-xs">Custom Integration</Badge>
                </Label>
              </div>
            </RadioGroup>
            
            {displayMode !== 'redirect' && (
              <Alert className="mt-4 bg-primary/10 dark:bg-primary/10 border-primary/20 dark:border-primary/30">
                <Code className="h-4 w-4 text-primary dark:text-primary" />
                <AlertDescription className="text-xs">
                  <strong>iFrameCommunicator:</strong> Uses <code className="bg-muted px-1 rounded">/iFrameCommunicator.html</code> for cross-origin messaging between your page and the hosted form.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Hosted Payment Page Customization — every hostedPaymentSettings option */}
        <Card className="border-primary/20 bg-gradient-card shadow-card">
          <Collapsible open={showHostedSettings} onOpenChange={setShowHostedSettings}>
            <CollapsibleTrigger asChild>
              <CardHeader className="cursor-pointer hover:bg-primary/5 transition-colors">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Settings2 className="h-4 w-4 text-primary" />
                    Hosted Payment Page Customization
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {hostedSettings.captcha ? 'CAPTCHA enabled' : 'Non-CAPTCHA'}
                    </Badge>
                    <ChevronDown className={`h-5 w-5 transition-transform ${showHostedSettings ? "rotate-180" : ""}`} />
                  </div>
                </div>
                <CardDescription>
                  Every hostedPaymentSettings option Authorize.net's getHostedPaymentPageRequest supports —
                  adjust and inspect the resulting request in the Debug Information panel below.
                </CardDescription>
              </CardHeader>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <CardContent className="space-y-6">
                {/* hostedPaymentButtonOptions + hostedPaymentStyleOptions */}
                <div className="space-y-3">
                  <h4 className="font-medium flex items-center gap-2">
                    <Palette className="h-4 w-4 text-primary" />
                    Button &amp; Style
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="hp-button-text">Button Text (hostedPaymentButtonOptions.text)</Label>
                      <Input
                        id="hp-button-text"
                        value={hostedSettings.buttonText}
                        onChange={(e) => updateHostedSetting('buttonText', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hp-bg-color">Accent Color (hostedPaymentStyleOptions.bgColor)</Label>
                      <Input
                        id="hp-bg-color"
                        placeholder="#3F8FCD (default)" /* design-check-ignore: gateway colour value, not styling */
                        value={hostedSettings.bgColor}
                        onChange={(e) => updateHostedSetting('bgColor', e.target.value)}
                        className="mono"
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                {/* hostedPaymentReturnOptions button labels */}
                <div className="space-y-3">
                  <h4 className="font-medium flex items-center gap-2">
                    <ExternalLink className="h-4 w-4 text-primary" />
                    Return &amp; Cancel Buttons (hostedPaymentReturnOptions)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="hp-continue-text">Continue Button Text (urlText)</Label>
                      <Input
                        id="hp-continue-text"
                        value={hostedSettings.continueButtonText}
                        onChange={(e) => updateHostedSetting('continueButtonText', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hp-cancel-text">Cancel Button Text (cancelUrlText)</Label>
                      <Input
                        id="hp-cancel-text"
                        value={hostedSettings.cancelButtonText}
                        onChange={(e) => updateHostedSetting('cancelButtonText', e.target.value)}
                      />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    The destination URLs themselves (<code>url</code> / <code>cancelUrl</code>) are set automatically
                    to <code>/payment-result</code> and the{' '}
                    <a href="/policies/cancel-policy" className="text-primary underline underline-offset-2">Cancel Policy</a> page.
                  </p>
                </div>

                <Separator />

                {/* hostedPaymentPaymentOptions */}
                <div className="space-y-3">
                  <h4 className="font-medium flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-primary" />
                    Payment Options (hostedPaymentPaymentOptions)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="hp-show-cc"
                        checked={hostedSettings.showCreditCard}
                        onCheckedChange={(v) => updateHostedSetting('showCreditCard', v)}
                      />
                      <Label htmlFor="hp-show-cc">Show Credit Card</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="hp-show-bank"
                        checked={hostedSettings.showBankAccount}
                        onCheckedChange={(v) => updateHostedSetting('showBankAccount', v)}
                      />
                      <Label htmlFor="hp-show-bank">Show Bank Account (eCheck.Net)</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="hp-card-code-required"
                        checked={hostedSettings.cardCodeRequired}
                        onCheckedChange={(v) => updateHostedSetting('cardCodeRequired', v)}
                      />
                      <Label htmlFor="hp-card-code-required">Require Card Code (CVV)</Label>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* hostedPaymentBillingAddressOptions + hostedPaymentShippingAddressOptions */}
                <div className="space-y-3">
                  <h4 className="font-medium flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    Address Options
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 rounded-lg border p-3">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                        Billing (hostedPaymentBillingAddressOptions)
                      </p>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="hp-show-billing"
                          checked={hostedSettings.showBillingAddress}
                          onCheckedChange={(v) => updateHostedSetting('showBillingAddress', v)}
                        />
                        <Label htmlFor="hp-show-billing">Show</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="hp-require-billing"
                          checked={hostedSettings.requireBillingAddress}
                          onCheckedChange={(v) => updateHostedSetting('requireBillingAddress', v)}
                        />
                        <Label htmlFor="hp-require-billing">Required</Label>
                      </div>
                    </div>
                    <div className="space-y-2 rounded-lg border p-3">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                        Shipping (hostedPaymentShippingAddressOptions)
                      </p>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="hp-show-shipping"
                          checked={hostedSettings.showShippingAddress}
                          onCheckedChange={(v) => updateHostedSetting('showShippingAddress', v)}
                        />
                        <Label htmlFor="hp-show-shipping">Show</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="hp-require-shipping"
                          checked={hostedSettings.requireShippingAddress}
                          onCheckedChange={(v) => updateHostedSetting('requireShippingAddress', v)}
                        />
                        <Label htmlFor="hp-require-shipping">Required</Label>
                      </div>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* hostedPaymentCustomerOptions */}
                <div className="space-y-3">
                  <h4 className="font-medium flex items-center gap-2">
                    <Mail className="h-4 w-4 text-primary" />
                    Customer Options (hostedPaymentCustomerOptions)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="hp-show-email"
                        checked={hostedSettings.showEmail}
                        onCheckedChange={(v) => updateHostedSetting('showEmail', v)}
                      />
                      <Label htmlFor="hp-show-email">Show Email</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="hp-require-email"
                        checked={hostedSettings.requireEmail}
                        onCheckedChange={(v) => updateHostedSetting('requireEmail', v)}
                      />
                      <Label htmlFor="hp-require-email">Require Email</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="hp-add-payment-profile"
                        checked={hostedSettings.addPaymentProfile}
                        onCheckedChange={(v) => updateHostedSetting('addPaymentProfile', v)}
                      />
                      <Label htmlFor="hp-add-payment-profile">Allow Add Payment Profile</Label>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* hostedPaymentSecurityOptions */}
                <div className="space-y-3">
                  <h4 className="font-medium flex items-center gap-2">
                    <Lock className="h-4 w-4 text-primary" />
                    Security (hostedPaymentSecurityOptions)
                  </h4>
                  <div className="space-y-2">
                    <Label htmlFor="hp-security-variant">CAPTCHA setting</Label>
                    <Select
                      value={hostedSettings.captcha ? 'captcha-enabled' : 'non-captcha'}
                      onValueChange={(variant) =>
                        updateHostedSetting('captcha', variant === 'captcha-enabled')
                      }
                    >
                      <SelectTrigger id="hp-security-variant" className="w-full md:w-64">
                        <SelectValue placeholder="Select CAPTCHA setting" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="captcha-enabled">CAPTCHA enabled</SelectItem>
                        <SelectItem value="non-captcha">Non-CAPTCHA</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      Controls <code>hostedPaymentSecurityOptions.captcha</code> for this token request.
                    </p>
                  </div>
                </div>

                <Separator />

                {/* hostedPaymentOrderOptions */}
                <div className="space-y-3">
                  <h4 className="font-medium flex items-center gap-2">
                    <Receipt className="h-4 w-4 text-primary" />
                    Receipt Page (hostedPaymentOrderOptions)
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Only applies in Full Page Redirect mode, where Authorize.net shows its own receipt page after payment.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="hp-show-merchant-name"
                        checked={hostedSettings.showMerchantNameOnReceipt}
                        onCheckedChange={(v) => updateHostedSetting('showMerchantNameOnReceipt', v)}
                        disabled={displayMode !== 'redirect'}
                      />
                      <Label htmlFor="hp-show-merchant-name">Show Merchant Name</Label>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hp-merchant-name">Merchant Name</Label>
                      <Input
                        id="hp-merchant-name"
                        value={hostedSettings.merchantName}
                        onChange={(e) => updateHostedSetting('merchantName', e.target.value)}
                        disabled={displayMode !== 'redirect' || !hostedSettings.showMerchantNameOnReceipt}
                      />
                    </div>
                  </div>
                </div>

                <Alert className="bg-primary/10 dark:bg-primary/10 border-primary/20 dark:border-primary/30">
                  <Settings2 className="h-4 w-4 text-primary" />
                  <AlertDescription className="text-xs">
                    <strong>hostedPaymentIFrameCommunicatorUrl</strong> is set automatically to{' '}
                    <code>/iFrameCommunicator.html</code> whenever Lightbox or Embedded iFrame mode is selected above —
                    it isn't configurable here since it must match the display mode.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </CollapsibleContent>
          </Collapsible>
        </Card>

        {/* Debug Panel */}
        {(debugInfo.requestPayload || debugInfo.responseData || debugInfo.error || generatedToken) && (
          <Card className="shadow-card bg-gradient-card border-primary/20">
            <Collapsible open={showDebug} onOpenChange={setShowDebug}>
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover:bg-primary/5 transition-colors">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Code className="h-5 w-5 text-primary" />
                      Debug Information
                    </CardTitle>
                    <ChevronDown className={`h-5 w-5 transition-transform ${showDebug ? "rotate-180" : ""}`} />
                  </div>
                  <CardDescription>API request payload and response details for troubleshooting</CardDescription>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="space-y-4">
                  {debugInfo.requestPayload && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-semibold">Request Payload</Label>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            copyToClipboard(JSON.stringify(debugInfo.requestPayload, null, 2), "Request payload")
                          }
                        >
                          Copy
                        </Button>
                      </div>
                      <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto border">
                        {JSON.stringify(debugInfo.requestPayload, null, 2)}
                      </pre>
                    </div>
                  )}

                  {debugInfo.authorizeNetRequest && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-semibold">Authorize.net API Request (sanitized)</Label>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            copyToClipboard(
                              JSON.stringify(debugInfo.authorizeNetRequest, null, 2),
                              "Authorize.net request",
                            )
                          }
                        >
                          Copy
                        </Button>
                      </div>
                      <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto border">
                        {JSON.stringify(debugInfo.authorizeNetRequest, null, 2)}
                      </pre>
                    </div>
                  )}

                  {debugInfo.authorizeNetResponse && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-semibold">Authorize.net API Response</Label>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            copyToClipboard(
                              JSON.stringify(debugInfo.authorizeNetResponse, null, 2),
                              "Authorize.net response",
                            )
                          }
                        >
                          Copy
                        </Button>
                      </div>
                      <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto border">
                        {JSON.stringify(debugInfo.authorizeNetResponse, null, 2)}
                      </pre>
                    </div>
                  )}

                  {debugInfo.responseData && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-semibold text-success dark:text-success">Raw Response</Label>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            copyToClipboard(JSON.stringify(debugInfo.responseData, null, 2), "Response data")
                          }
                        >
                          Copy
                        </Button>
                      </div>
                      <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto border border-success/20">
                        {JSON.stringify(debugInfo.responseData, null, 2)}
                      </pre>
                      {debugInfo.responseData.token && (
                        <Alert className="bg-success/10 dark:bg-success/10 border-success/20 dark:border-success/30">
                          <ShieldCheck className="h-4 w-4 text-success dark:text-success" />
                          <AlertDescription className="text-xs">
                            ✅ Token generated successfully (length: {debugInfo.responseData.token.length} characters)
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                  )}

                  {generatedToken && (
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold">Generated Token</Label>
                      <div className="bg-muted p-4 rounded-lg text-xs overflow-x-auto border border-primary/20">
                        <code className="break-all">{generatedToken}</code>
                      </div>
                      <Alert>
                        <AlertDescription className="text-xs">
                          This token will be POSTed to: <code>{gatewayUrl}</code>
                        </AlertDescription>
                      </Alert>
                    </div>
                  )}

                  <Alert className="bg-primary/10 dark:bg-primary/10 border-primary/20 dark:border-primary/30">
                    <AlertDescription className="text-xs">
                      💡 <strong>Tip:</strong> Check the edge function logs for the full Authorize.net API
                      request/response. The logs contain sanitized versions showing the exact structure sent to
                      Authorize.net.
                    </AlertDescription>
                  </Alert>

                  {debugInfo.error && (
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-destructive">Error Details</Label>
                      <pre className="bg-destructive/10 border border-destructive/20 p-4 rounded-lg text-xs overflow-x-auto">
                        {JSON.stringify(debugInfo.error, null, 2)}
                      </pre>
                    </div>
                  )}

                  {generatedToken && debugMode && (
                    <div className="pt-4 border-t">
                      <Button onClick={handleContinueToPayment} className="w-full">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Continue to Payment Page
                      </Button>
                      <p className="text-xs text-muted-foreground text-center mt-2">
                        Click to proceed to Authorize.net with the generated token
                      </p>
                    </div>
                  )}
                </CardContent>
              </CollapsibleContent>
            </Collapsible>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Customer Information */}
          <Card className="shadow-card bg-gradient-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Customer Information
              </CardTitle>
              <CardDescription>Customer details for hosted payment processing</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Customer Type Selection */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="returning-customer"
                    checked={isReturningCustomer}
                    onCheckedChange={setIsReturningCustomer}
                  />
                  <Label htmlFor="returning-customer" className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4" />
                    Returning Customer
                  </Label>
                </div>

                {isReturningCustomer && (
                  <div className="space-y-2">
                    <Label htmlFor="existingEmail">Existing Customer Email</Label>
                    <Input
                      id="existingEmail"
                      type="email"
                      placeholder="Enter your email to load saved payment methods"
                      value={existingCustomerEmail}
                      onChange={(e) => setExistingCustomerEmail(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      If you have saved payment methods, they will be available for selection
                    </p>
                  </div>
                )}
              </div>

              <Separator />

              <form onSubmit={handleSubmit} className="space-y-4">
                {isReturningCustomer ? (
                  // Simplified form for returning customers - only show amount
                  <div className="space-y-4">
                    <Alert className="bg-success/10 dark:bg-success/10 border-success/20 dark:border-success/30">
                      <UserCheck className="h-4 w-4 text-success dark:text-success" />
                      <AlertDescription className="text-sm">
                        <strong>Profile Lookup:</strong> Customer information will be loaded from your saved profile. 
                        Your saved payment methods will be available on the payment page.
                      </AlertDescription>
                    </Alert>
                    
                    <div className="space-y-2">
                      <Label htmlFor="amount">Amount ($) *</Label>
                      <Input
                        id="amount"
                        type="number"
                        step="0.01"
                        value={customerInfo.amount}
                        onChange={(e) => handleCustomerInfoChange("amount", e.target.value)}
                        className={validationErrors.amount ? "border-destructive" : ""}
                      />
                      {validationErrors.amount && <p className="text-xs text-destructive">{validationErrors.amount}</p>}
                    </div>

                    <Separator />

                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="save-new-payment"
                          checked={saveNewPaymentMethod}
                          onCheckedChange={setSaveNewPaymentMethod}
                        />
                        <Label htmlFor="save-new-payment" className="cursor-pointer">
                          Save new payment method to profile
                        </Label>
                      </div>
                      
                      {saveNewPaymentMethod ? (
                        <Alert className="bg-primary/10 dark:bg-primary/10 border-primary/20 dark:border-primary/30">
                          <CreditCard className="h-4 w-4 text-primary dark:text-primary" />
                          <AlertDescription className="text-sm">
                            If you enter a new payment method, it will be saved to your profile for future use.
                          </AlertDescription>
                        </Alert>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          Use an existing saved payment method, or enter a new one for this transaction only.
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  // Full form for new customers
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">First Name *</Label>
                        <Input
                          id="firstName"
                          value={customerInfo.firstName}
                          onChange={(e) => handleCustomerInfoChange("firstName", e.target.value)}
                          className={validationErrors.firstName ? "border-destructive" : ""}
                        />
                        {validationErrors.firstName && (
                          <p className="text-xs text-destructive">{validationErrors.firstName}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last Name *</Label>
                        <Input
                          id="lastName"
                          value={customerInfo.lastName}
                          onChange={(e) => handleCustomerInfoChange("lastName", e.target.value)}
                          className={validationErrors.lastName ? "border-destructive" : ""}
                        />
                        {validationErrors.lastName && (
                          <p className="text-xs text-destructive">{validationErrors.lastName}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={customerInfo.email}
                        onChange={(e) => handleCustomerInfoChange("email", e.target.value)}
                        className={validationErrors.email ? "border-destructive" : ""}
                      />
                      {validationErrors.email && <p className="text-xs text-destructive">{validationErrors.email}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          value={customerInfo.phone}
                          onChange={(e) => handleCustomerInfoChange("phone", e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="amount">Amount ($) *</Label>
                        <Input
                          id="amount"
                          type="number"
                          step="0.01"
                          value={customerInfo.amount}
                          onChange={(e) => handleCustomerInfoChange("amount", e.target.value)}
                          className={validationErrors.amount ? "border-destructive" : ""}
                        />
                        {validationErrors.amount && <p className="text-xs text-destructive">{validationErrors.amount}</p>}
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <Label className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        Billing Address
                      </Label>

                      <div className="space-y-2">
                        <Input
                          placeholder="Street Address *"
                          value={customerInfo.address}
                          onChange={(e) => handleCustomerInfoChange("address", e.target.value)}
                          className={validationErrors.address ? "border-destructive" : ""}
                        />
                        {validationErrors.address && <p className="text-xs text-destructive">{validationErrors.address}</p>}
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div className="space-y-2">
                          <Input
                            placeholder="City *"
                            value={customerInfo.city}
                            onChange={(e) => handleCustomerInfoChange("city", e.target.value)}
                            className={validationErrors.city ? "border-destructive" : ""}
                          />
                          {validationErrors.city && <p className="text-xs text-destructive">{validationErrors.city}</p>}
                        </div>
                        <div className="space-y-2">
                          <Input
                            placeholder="State *"
                            value={customerInfo.state}
                            onChange={(e) => handleCustomerInfoChange("state", e.target.value)}
                            className={validationErrors.state ? "border-destructive" : ""}
                          />
                          {validationErrors.state && <p className="text-xs text-destructive">{validationErrors.state}</p>}
                        </div>
                        <div className="space-y-2">
                          <Input
                            placeholder="ZIP *"
                            value={customerInfo.zipCode}
                            onChange={(e) => handleCustomerInfoChange("zipCode", e.target.value)}
                            className={validationErrors.zipCode ? "border-destructive" : ""}
                          />
                          {validationErrors.zipCode && (
                            <p className="text-xs text-destructive">{validationErrors.zipCode}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </form>
            </CardContent>
          </Card>

          {/* Payment Options */}
          <Card className="shadow-card bg-gradient-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                Payment Options
              </CardTitle>
              <CardDescription>
                {isReturningCustomer 
                  ? "Available payment methods for this transaction"
                  : "One-time payment processing"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">

              <div className="space-y-3">
                <h4 className="font-medium">Payment Options Available</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2 p-3 border rounded-lg">
                    <CreditCard className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Credit Cards</p>
                      <p className="text-xs text-muted-foreground">Visa, MC, Amex, Discover</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-3 border rounded-lg">
                    <div className="h-5 w-5 bg-primary rounded flex items-center justify-center">
                      <span className="text-xs text-primary-foreground">eC</span>
                    </div>
                    <div>
                      <p className="font-medium">eCheck</p>
                      <p className="text-xs text-muted-foreground">Bank account payment</p>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <h4 className="font-medium">Security Features</h4>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4" />
                    <span>PCI DSS Level 1 compliant hosting</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4" />
                    <span>SSL encrypted payment processing</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4" />
                    <span>CVV and address verification</span>
                  </div>
                </div>
              </div>

              <Separator />

              <Button type="submit" className="w-full" disabled={isProcessing} onClick={handleSubmit}>
                {isProcessing ? (
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 border-2 border-background border-t-transparent rounded-full animate-spin" />
                    {processingStep || "Processing..."}
                  </div>
                ) : (
                  <>
                    {displayMode === 'redirect' && <Globe className="h-4 w-4 mr-2" />}
                    {displayMode === 'lightbox' && <ExternalLink className="h-4 w-4 mr-2" />}
                    {displayMode === 'iframe' && <Code className="h-4 w-4 mr-2" />}
                    {displayMode === 'redirect' && "Proceed to Hosted Payment"}
                    {displayMode === 'lightbox' && "Open Payment Lightbox"}
                    {displayMode === 'iframe' && "Show Payment Form"}
                  </>
                )}
              </Button>

              <p className="text-xs text-muted-foreground text-center">
                {displayMode === 'redirect' && "You will be redirected to Authorize.net's secure payment page"}
                {displayMode === 'lightbox' && "Payment form will open in a modal overlay on this page"}
                {displayMode === 'iframe' && "Payment form will be displayed below"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Test data — sandbox only */}
        {environmentName === 'sandbox' && <TestInfoCard />}

        {/* Embedded iFrame Display */}
        {showIframe && generatedToken && (
          <Card className="shadow-card border-primary/20">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Code className="h-5 w-5 text-primary" />
                  Embedded Payment Form
                </CardTitle>
                <CardDescription>Complete your payment below</CardDescription>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  setShowIframe(false);
                  setGeneratedToken(null);
                }}
              >
                <X className="h-4 w-4 mr-1" />
                Close
              </Button>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg overflow-hidden bg-background">
                <iframe
                  ref={iframeRef}
                  name="embedded_payment_iframe"
                  className="w-full min-h-[600px] border-0"
                  style={embeddedFrameHeight ? { height: embeddedFrameHeight } : undefined}
                  src="about:blank"
                />
                {/* Hidden form to POST token to iframe */}
                <form
                  id="embeddedPaymentForm"
                  method="POST"
                  action={gatewayUrl}
                  target="embedded_payment_iframe"
                  ref={(form) => {
                    if (form && generatedToken && showIframe) {
                      // Clear any existing inputs
                      form.innerHTML = '';
                      const input = document.createElement('input');
                      input.type = 'hidden';
                      input.name = 'token';
                      input.value = generatedToken;
                      form.appendChild(input);
                      // Submit on mount
                      setTimeout(() => form.submit(), 100);
                    }
                  }}
                />
              </div>
              <Alert className="mt-4">
                <ShieldCheck className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  Payment form is loaded in a secure iFrame from Authorize.net. Your card data never touches this site.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Lightbox Modal */}
      <Dialog open={showLightbox} onOpenChange={(open) => {
        if (!open) {
          setShowLightbox(false);
          setGeneratedToken(null);
        }
      }}>
        <DialogContent className="max-w-3xl h-[80vh] p-0 gap-0">
          <DialogHeader className="p-4 border-b">
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              Secure Payment
            </DialogTitle>
            <DialogDescription>
              Complete your payment on Authorize.net's secure form
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-hidden">
            <iframe
              ref={lightboxIframeRef}
              name="lightbox_payment_iframe"
              className="w-full h-full border-0"
              style={{ minHeight: 'calc(80vh - 80px)' }}
              src="about:blank"
            />
            {/* Hidden form to POST token to lightbox iframe */}
            <form
              id="lightboxPaymentForm"
              method="POST"
              action={gatewayUrl}
              target="lightbox_payment_iframe"
              ref={(form) => {
                if (form && generatedToken && showLightbox) {
                  // Clear any existing inputs
                  form.innerHTML = '';
                  const input = document.createElement('input');
                  input.type = 'hidden';
                  input.name = 'token';
                  input.value = generatedToken;
                  form.appendChild(input);
                  // Submit on mount
                  setTimeout(() => form.submit(), 100);
                }
              }}
              style={{ display: 'none' }}
            />
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}

export default AcceptHostedForm;

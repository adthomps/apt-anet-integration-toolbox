import React, { useState, useEffect, useRef, useCallback } from 'react';
import TestInfoCard from './TestInfoCard';
import DemoEnvironmentBanner from './DemoEnvironmentBanner';
import { getIframeCommunicatorUrl } from "@/lib/utils";
import { isFromHostedFrame, parseHostedMessage } from "@/lib/anetHostedMessages";
import { AUTHORIZE_NET_TEST_CARDS, AUTHORIZE_NET_TEST_ACH, AUTHORIZE_NET_SCENARIO_NOTES } from './testInfoData';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { useFlavor, type GatewaySelection } from '@/hooks/use-flavor';
import { ArrowLeft, User, CreditCard, ShieldCheck, AlertCircle, CheckCircle, Loader2, Copy, Eye, RefreshCw, Code, ChevronDown, Globe, ExternalLink, Monitor, X, BookOpen, Sparkles, GitBranch, FileText } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { getAuthConfig, getJSON, postJSON } from '@/lib/api';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

type DisplayMode = 'redirect' | 'lightbox' | 'iframe';

// Props for AcceptCustomerForm component
interface AcceptCustomerFormProps {
  onBack: () => void;
  onOverview: () => void;
  onApi: () => void;
  onGuides?: () => void;
  onAI?: () => void;
  onDiagram?: () => void;
  onDemo?: () => void;
}

interface CustomerProfile {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  authorize_net_customer_profile_id: string;
  created_at: string;
  last_used_at?: string;
}

interface PaymentProfile {
  customerPaymentProfileId: string;
  cardNumber: string;
  cardType: string;
  expirationDate: string;
  billTo: any;
}

interface ShippingAddress {
  customerAddressId: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phoneNumber?: string;
}

interface FetchedProfile {
  customerProfileId: string;
  merchantCustomerId: string;
  description: string;
  email: string;
  paymentProfiles: PaymentProfile[];
  shippingAddresses: ShippingAddress[];
}

const AcceptCustomerForm: React.FC<AcceptCustomerFormProps> = ({ onBack, onOverview, onApi, onGuides, onAI, onDiagram, onDemo }) => {
  const { toast } = useToast();
  const { gatewaySelection, gatewaySelectionLabel, gatewayFlavor, environmentName, setGatewaySelection } = useFlavor();
  const [loading, setLoading] = useState(false);
  const [debugMode, setDebugMode] = useState(false);
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [customerProfiles, setCustomerProfiles] = useState<CustomerProfile[]>([]);
  const [selectedTab, setSelectedTab] = useState('create');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('redirect');
  const [activeTab, setActiveTab] = useState('overview');
  
  // Lightbox/iFrame states
  const [showLightbox, setShowLightbox] = useState(false);
  const [showIframe, setShowIframe] = useState(false);
  const [generatedToken, setGeneratedToken] = useState<string | null>(null);
  const [gatewayUrl, setGatewayUrl] = useState<string>('');
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const lightboxIframeRef = useRef<HTMLIFrameElement>(null);
  
  // Get Profile states
  const [fetchedProfile, setFetchedProfile] = useState<FetchedProfile | null>(null);
  const [fetchProfileId, setFetchProfileId] = useState('');
  
  // Hosted Profile Page states (editPayment/editShipping map to 'manage' internally)
  const [pageType, setPageType] = useState<'manage' | 'addPayment' | 'addShipping' | 'editPayment' | 'editShipping'>('manage');
  const [paymentProfileId, setPaymentProfileId] = useState('');
  const [shippingAddressId, setShippingAddressId] = useState('');
  const [chargePaymentProfileId, setChargePaymentProfileId] = useState('');

  // Form states
  const [customerInfo, setCustomerInfo] = useState({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    phone: '555-123-4567',
    address: '123 Main Street',
    city: 'Bellevue',
    state: 'WA',
    zipCode: '98001',
    country: 'US'
  });

  const [paymentAmount, setPaymentAmount] = useState('29.99');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const selectedCustomerProfileStorageKey = `selectedCustomerProfileId:${environmentName}:${gatewayFlavor}`;

  const captureDiagnostics = ({
    request,
    response,
    error,
  }: {
    request?: any;
    response?: any;
    error?: any;
  }) => {
    if (debugMode && response?.debug) {
      setDebugInfo(response.debug);
      return;
    }

    const isFailure = Boolean(error) || response?.success === false;
    if (!isFailure) {
      return;
    }

    const fallbackError = error
      ? {
          name: error.name,
          message: error.message,
          stack: error.stack,
        }
      : (response?.success === false
        ? {
            message: response?.error || 'Request failed',
            details: response?.details,
          }
        : undefined);

    setDebugInfo({
      request,
      response,
      error: fallbackError,
    });
  };

  const saveSelectedCustomerProfileId = (profileId: string) => {
    setSelectedCustomerId(profileId);
    localStorage.setItem(selectedCustomerProfileStorageKey, profileId);
  };


  // Latest handleGetProfile (defined below); the message listener calls it without re-subscribing.
  const handleGetProfileRef = useRef<(() => Promise<void>) | null>(null);

  // Handle messages from the iFrameCommunicator
  const handleIframeMessage = useCallback((event: MessageEvent) => {
    if (!isFromHostedFrame(event, [lightboxIframeRef.current, iframeRef.current])) return;

    // Authorize.net sends query-string text ("action=successfulSave"), not JSON.
    const messageData = parseHostedMessage(event.data);
    if (!messageData) return;
    if (messageData.action === 'cancel') {
      console.log('🚫 Profile action cancelled by user');
      setShowLightbox(false);
      setShowIframe(false);
      toast({
        title: "Cancelled",
        description: "Profile action was cancelled.",
      });
    } else if (messageData.action === 'resizeWindow') {
      // Fixed-size demo frames do not accept remote resize instructions.
    } else if (messageData.action === 'successfulSave') {
      console.log('✅ Profile saved successfully');
      setShowLightbox(false);
      setShowIframe(false);
      toast({
        title: "Success",
        description: "Hosted form completed. Refresh the profile to verify changes.",
      });
      loadCustomerProfiles();
      if (fetchProfileId || selectedCustomerId) void handleGetProfileRef.current?.();
    }
  }, [toast, fetchProfileId, selectedCustomerId]);

  // Set up message listener for iframe communication
  useEffect(() => {
    window.addEventListener('message', handleIframeMessage);
    return () => window.removeEventListener('message', handleIframeMessage);
  }, [handleIframeMessage]);

  useEffect(() => {
    loadCustomerProfiles();
  }, []);

  useEffect(() => {
    const loadDefaultCustomerProfileId = async () => {
      const savedProfileId = localStorage.getItem(selectedCustomerProfileStorageKey);
      if (savedProfileId) {
        setSelectedCustomerId(savedProfileId);
        return;
      }

      const config = await getAuthConfig(gatewayFlavor, environmentName);
      if (config?.success && config.defaultCustomerProfileId) {
        setSelectedCustomerId(config.defaultCustomerProfileId);
        return;
      }

      setSelectedCustomerId('');
    };

    loadDefaultCustomerProfileId();
  }, [environmentName, gatewayFlavor, selectedCustomerProfileStorageKey]);

  const loadCustomerProfiles = async () => {
    try {
      const data = await getJSON('/customer-profiles');
      setCustomerProfiles(Array.isArray(data?.profiles) ? data.profiles : []);
    } catch (error) {
      console.error('Error loading customer profiles:', error);
      setCustomerProfiles([]);
    }
  };

  const handleCreateProfile = async () => {
    setLoading(true);
    setDebugInfo(null);

    const requestPayload = {
      customerInfo,
      debug: debugMode,
      gatewayFlavor,
      environmentName,
    };

    try {
      const data = await postJSON('/create-customer-profile', requestPayload);
      captureDiagnostics({ request: requestPayload, response: data });

      if (data?.success) {
        const newProfileId = data.customerProfileId;
        toast({
          title: "Customer Profile Created",
          description: `Profile ID: ${newProfileId}`,
        });
        await loadCustomerProfiles();
        // Auto-select and persist the new profile
        saveSelectedCustomerProfileId(newProfileId);
        setSelectedTab('manage');
        setPageType('addPayment');
      } else {
        throw new Error(data.error || 'Failed to create customer profile');
      }
    } catch (error: any) {
      captureDiagnostics({ request: requestPayload, error });
      console.error('Error creating customer profile:', error);
      toast({
        title: "Error",
        description: error.message || 'Failed to create customer profile',
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Removed handleAddPaymentMethod - now using handleManageProfile with pageType='addPayment'

  const handleGetProfile = async () => {
    const profileId = fetchProfileId || selectedCustomerId;
    
    if (!profileId) {
      toast({
        title: "Error",
        description: "Please enter or select a customer profile ID",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    setDebugInfo(null);

    const requestPayload = {
      customerProfileId: profileId,
      debug: debugMode,
      gatewayFlavor,
      environmentName,
    };

    try {
      const data = await postJSON('/get-customer-profile', requestPayload);
      captureDiagnostics({ request: requestPayload, response: data });

      if (data?.success && data.profile) {
        setFetchedProfile(data.profile);
        toast({
          title: "Profile Fetched",
          description: `Found ${data.profile.paymentProfiles.length} payment(s) and ${data.profile.shippingAddresses.length} shipping address(es)`,
        });
      } else {
        throw new Error(data.error || 'Failed to fetch profile');
      }
    } catch (error: any) {
      captureDiagnostics({ request: requestPayload, error });
      console.error('Error fetching profile:', error);
      const msg = (error?.name === 'FunctionsHttpError')
        ? `Profile not found in Authorize.net. Verify the ID${profileId ? ` (${profileId})` : ''} or create a new profile.`
        : (error.message || 'Failed to fetch profile');
      toast({
        title: "Error",
        description: msg,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };
  handleGetProfileRef.current = handleGetProfile;


  const handleManageProfile = async () => {
    // For editPayment/editShipping, we need the payment/shipping ID and customer profile ID
    if (pageType === 'editPayment') {
      if (!paymentProfileId) {
        toast({ title: "Missing Payment Profile ID", description: "Enter the Payment Profile ID to edit.", variant: "destructive" });
        return;
      }
      if (!selectedCustomerId) {
        toast({ title: "Missing Customer Profile ID", description: "Enter the Customer Profile ID that owns this payment method.", variant: "destructive" });
        return;
      }
    } else if (pageType === 'editShipping') {
      if (!shippingAddressId) {
        toast({ title: "Missing Shipping Address ID", description: "Enter the Shipping Address ID to edit.", variant: "destructive" });
        return;
      }
      if (!selectedCustomerId) {
        toast({ title: "Missing Customer Profile ID", description: "Enter the Customer Profile ID that owns this shipping address.", variant: "destructive" });
        return;
      }
    } else {
      // For all other page types, just need customer profile ID
      if (!selectedCustomerId) {
        toast({ title: "Error", description: "Please select a customer profile", variant: "destructive" });
        return;
      }
    }

    setLoading(true);
    setDebugInfo(null);

    try {
      const requestBody: any = {
        customerProfileId: selectedCustomerId,
        pageType: pageType,
        paymentProfileId: paymentProfileId || undefined,
        shippingAddressId: shippingAddressId || undefined,
        displayMode: displayMode,
        debug: debugMode,
        gatewayFlavor,
        environmentName,
      };

      // Add return URL only for redirect mode
      if (displayMode === 'redirect') {
        requestBody.returnUrl = window.location.href;
      }

      // Add iframeCommunicator URL for iframe/lightbox modes
      if (displayMode === 'iframe' || displayMode === 'lightbox') {
        requestBody.iframeCommunicatorUrl = getIframeCommunicatorUrl();
      }

      const data = await postJSON('/get-hosted-profile-token', requestBody);
      captureDiagnostics({ request: requestBody, response: data });

      if (data?.success && data.token) {
        setGeneratedToken(data.token);
        setGatewayUrl(data.gatewayUrl);

        if (displayMode === 'redirect') {
          // Full page redirect
          const form = document.createElement('form');
          form.method = 'POST';
          form.action = data.gatewayUrl;
          
          const tokenInput = document.createElement('input');
          tokenInput.type = 'hidden';
          tokenInput.name = 'token';
          tokenInput.value = data.token;
          form.appendChild(tokenInput);
          
          document.body.appendChild(form);
          form.submit();
        } else if (displayMode === 'lightbox') {
          // Show lightbox modal
          setShowLightbox(true);
          setLoading(false);
          toast({
            title: "Opening Profile Manager",
            description: "Loading hosted profile page...",
          });
        } else if (displayMode === 'iframe') {
          // Show embedded iframe
          setShowIframe(true);
          setLoading(false);
          toast({
            title: "Opening Profile Manager",
            description: "Loading hosted profile page...",
          });
        }
      } else {
        throw new Error(data.error || 'Failed to get hosted page token');
      }
    } catch (error: any) {
      const failedRequestBody: any = {
        customerProfileId: selectedCustomerId,
        pageType: pageType,
        paymentProfileId: paymentProfileId || undefined,
        shippingAddressId: shippingAddressId || undefined,
        displayMode: displayMode,
        debug: debugMode,
        gatewayFlavor,
        environmentName,
      };

      if (displayMode === 'redirect') {
        failedRequestBody.returnUrl = window.location.href;
      }

      if (displayMode === 'iframe' || displayMode === 'lightbox') {
        failedRequestBody.iframeCommunicatorUrl = getIframeCommunicatorUrl();
      }

      captureDiagnostics({ request: failedRequestBody, error });
      console.error('Error opening hosted page:', error);
      const msg = (error?.name === 'FunctionsHttpError')
        ? `Profile not found in Authorize.net. Verify the ID${selectedCustomerId ? ` (${selectedCustomerId})` : ''} or create a new profile.`
        : (error.message || 'Failed to open hosted page');
      toast({
        title: "Error",
        description: msg,
        variant: "destructive"
      });
    } finally {
      if (displayMode === 'redirect') {
        setLoading(false);
      }
    }
  };

  const handleChargeProfile = async () => {
    if (!selectedCustomerId) {
      toast({
        title: "Error",
        description: "Please select a customer profile",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    setDebugInfo(null);

    const requestPayload = {
      customerProfileId: selectedCustomerId,
      customerPaymentProfileId: chargePaymentProfileId || undefined,
      amount: parseFloat(paymentAmount),
      debug: debugMode,
      gatewayFlavor,
      environmentName,
    };

    try {
      const data = await postJSON('/charge-customer-profile', requestPayload);
      captureDiagnostics({ request: requestPayload, response: data });

      if (data?.success) {
        toast({
          title: 'Payment Successful',
          description: `Transaction ID: ${data.transactionId}`,
        });
      } else {
        throw new Error(data?.error || 'Payment failed');
      }
    } catch (error: any) {
      captureDiagnostics({ request: requestPayload, error });
      console.error('Error charging customer profile:', error);
      toast({
        title: "Error",
        description: error.message || 'Failed to charge customer profile',
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Text copied to clipboard",
    });
  };

  useEffect(() => {
    const header = document.querySelector('.flex.items-center.gap-3.flex-wrap');
    console.log('AcceptCustomerForm Header DOM:', header);
    if (header) {
      console.log('Header children:', header.children);
      const styles = window.getComputedStyle(header);
      console.log('Header computed styles:', styles);
    }
    const parent = header?.parentElement;
    console.log('Header parent DOM:', parent);
    if (parent) {
      const parentStyles = window.getComputedStyle(parent);
      console.log('Header parent computed styles:', parentStyles);
    }
  }, []);

  return (

    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background p-6">
      <div className="max-w-5xl mx-auto space-y-6">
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
        <div className="mt-6" />
        <Card className="border-primary/20 bg-gradient-card shadow-card">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Monitor className="h-4 w-4 text-primary" />
              Display Method
            </CardTitle>
            <CardDescription>Choose how the hosted profile page is displayed</CardDescription>
          </CardHeader>
          <CardContent>
            <RadioGroup value={displayMode} onValueChange={(v) => setDisplayMode(v as DisplayMode)} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <RadioGroupItem value="redirect" id="cim-redirect" className="peer sr-only" />
                <Label 
                  htmlFor="cim-redirect" 
                  className="flex flex-col gap-2 p-4 border rounded-lg cursor-pointer hover:bg-primary/5 transition-colors peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5"
                >
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    <span className="font-medium">Full Page Redirect</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Navigate to Authorize.net's hosted profile page.
                  </p>
                  <Badge variant="outline" className="w-fit text-xs">Simplest</Badge>
                </Label>
              </div>
              
              <div className="relative">
                <RadioGroupItem value="lightbox" id="cim-lightbox" className="peer sr-only" />
                <Label 
                  htmlFor="cim-lightbox" 
                  className="flex flex-col gap-2 p-4 border rounded-lg cursor-pointer hover:bg-primary/5 transition-colors peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5"
                >
                  <div className="flex items-center gap-2">
                    <ExternalLink className="h-4 w-4" />
                    <span className="font-medium">Lightbox (Popup)</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Profile manager appears as a modal overlay.
                  </p>
                  <Badge variant="outline" className="w-fit text-xs">Seamless UX</Badge>
                </Label>
              </div>
              
              <div className="relative">
                <RadioGroupItem value="iframe" id="cim-iframe" className="peer sr-only" />
                <Label 
                  htmlFor="cim-iframe" 
                  className="flex flex-col gap-2 p-4 border rounded-lg cursor-pointer hover:bg-primary/5 transition-colors peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5"
                >
                  <div className="flex items-center gap-2">
                    <Code className="h-4 w-4" />
                    <span className="font-medium">Embedded iFrame</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Profile manager embedded within your page.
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

        {/* Embedded iFrame Display */}
        {showIframe && generatedToken && (
          <Card className="shadow-card border-primary/20">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Code className="h-5 w-5 text-primary" />
                  Embedded Profile Manager
                </CardTitle>
                <CardDescription>Manage payment profiles below</CardDescription>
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
                  name="embedded_profile_iframe"
                  className="w-full min-h-[700px] border-0"
                  src="about:blank"
                />
                {/* Hidden form to POST token to iframe */}
                <form
                  id="embeddedProfileForm"
                  method="POST"
                  action={gatewayUrl}
                  target="embedded_profile_iframe"
                  ref={(form) => {
                    if (form && generatedToken && showIframe) {
                      form.innerHTML = '';
                      const input = document.createElement('input');
                      input.type = 'hidden';
                      input.name = 'token';
                      input.value = generatedToken;
                      form.appendChild(input);
                      setTimeout(() => form.submit(), 100);
                    }
                  }}
                />
              </div>
              <Alert className="mt-4">
                <ShieldCheck className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  Profile form is loaded in a secure iFrame from Authorize.net. Card data never touches this site.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        )}

        {/* Debug Info Panel */}
        {debugInfo && (
          <Collapsible defaultOpen>
            <Card className="border-warning/50 bg-warning/5">
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover:bg-primary/5 transition-colors">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Code className="h-4 w-4" />
                      Debug Information
                    </CardTitle>
                    <ChevronDown className="h-4 w-4" />
                  </div>
                  <CardDescription>API request and response details for troubleshooting</CardDescription>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="space-y-4">
                  {debugInfo.request && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-semibold">API Request</Label>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(JSON.stringify(debugInfo.request, null, 2))}
                        >
                          Copy
                        </Button>
                      </div>
                      <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto border max-h-48">
                        {JSON.stringify(debugInfo.request, null, 2)}
                      </pre>
                    </div>
                  )}
                  {debugInfo.response && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-semibold">API Response</Label>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(JSON.stringify(debugInfo.response, null, 2))}
                        >
                          Copy
                        </Button>
                      </div>
                      <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto border max-h-48">
                        {JSON.stringify(debugInfo.response, null, 2)}
                      </pre>
                    </div>
                  )}
                  {debugInfo.error && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-semibold">Error Details</Label>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(JSON.stringify(debugInfo.error, null, 2))}
                        >
                          Copy
                        </Button>
                      </div>
                      <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto border max-h-48">
                        {JSON.stringify(debugInfo.error, null, 2)}
                      </pre>
                    </div>
                  )}
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        )}

        {/* Main Content Tabs */}
        <div className="mt-6" />
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid h-auto w-full grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-4">
            <TabsTrigger value="create" className="flex h-auto min-h-14 flex-col gap-1 px-2 py-2 text-xs md:py-3 md:text-sm">
              <span>Create Profile</span>
              <Badge variant="outline" className="w-fit whitespace-nowrap text-[8px] px-1 py-0 md:text-[10px] md:px-1.5">Direct API</Badge>
            </TabsTrigger>
            <TabsTrigger value="get-profile" className="flex h-auto min-h-14 flex-col gap-1 px-2 py-2 text-xs md:py-3 md:text-sm">
              <span>Get Profile</span>
              <Badge variant="outline" className="w-fit whitespace-nowrap text-[8px] px-1 py-0 md:text-[10px] md:px-1.5">Direct API</Badge>
            </TabsTrigger>
            <TabsTrigger value="manage" className="flex h-auto min-h-14 flex-col gap-1 px-2 py-2 text-xs md:py-3 md:text-sm">
              <span>Hosted Page</span>
              <Badge variant="default" className="w-fit whitespace-nowrap text-[8px] px-1 py-0 md:text-[10px] md:px-1.5">Hosted Form</Badge>
            </TabsTrigger>
            <TabsTrigger value="charge" className="flex h-auto min-h-14 flex-col gap-1 px-2 py-2 text-xs md:py-3 md:text-sm">
              <span>Charge Profile</span>
              <Badge variant="outline" className="w-fit whitespace-nowrap text-[8px] px-1 py-0 md:text-[10px] md:px-1.5">Direct API</Badge>
            </TabsTrigger>
          </TabsList>

          {/* Create Profile Tab */}
          <TabsContent value="create" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Create Customer Profile
                  <Badge variant="outline">Direct CIM API</Badge>
                </CardTitle>
                <CardDescription>
                  Uses <code className="bg-muted px-1 py-0.5 rounded text-xs">createCustomerProfileRequest</code> to create a customer profile via direct API call. 
                  No payment information is collected at this stage.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      value={customerInfo.firstName}
                      onChange={(e) => setCustomerInfo({ ...customerInfo, firstName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      value={customerInfo.lastName}
                      onChange={(e) => setCustomerInfo({ ...customerInfo, lastName: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={customerInfo.email}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={customerInfo.phone}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    value={customerInfo.address}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, address: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={customerInfo.city}
                      onChange={(e) => setCustomerInfo({ ...customerInfo, city: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      value={customerInfo.state}
                      onChange={(e) => setCustomerInfo({ ...customerInfo, state: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="zipCode">ZIP Code</Label>
                    <Input
                      id="zipCode"
                      value={customerInfo.zipCode}
                      onChange={(e) => setCustomerInfo({ ...customerInfo, zipCode: e.target.value })}
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  onClick={handleCreateProfile}
                  disabled={loading}
                  className="w-full"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating Profile...
                    </>
                  ) : (
                    <>
                      <User className="mr-2 h-4 w-4" />
                      Create Customer Profile
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* Get Profile Tab */}
          <TabsContent value="get-profile" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Get Customer Profile Details
                  <Badge variant="outline">Direct CIM API</Badge>
                </CardTitle>
                <CardDescription>
                  Uses <code className="bg-muted px-1 py-0.5 rounded text-xs">getCustomerProfileRequest</code> to fetch profile details including payment methods and shipping addresses. 
                  This retrieves the IDs needed to edit specific payment or shipping profiles.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <Eye className="h-4 w-4" />
                  <AlertDescription>
                    Fetch profile details to see payment and shipping profile IDs. You can then use these IDs to edit specific payment methods or shipping addresses.
                  </AlertDescription>
                </Alert>
                
                <div className="space-y-2">
                  <Label htmlFor="fetchProfileId">Customer Profile ID</Label>
                  <div className="flex gap-2">
                    <Input
                      id="fetchProfileId"
                      placeholder="Enter profile ID or select from list below"
                      value={fetchProfileId}
                      onChange={(e) => setFetchProfileId(e.target.value)}
                    />
                    <Button
                      onClick={handleGetProfile}
                      disabled={loading || (!fetchProfileId && !selectedCustomerId)}
                    >
                      {loading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Fetching...
                        </>
                      ) : (
                        <>
                          <RefreshCw className="mr-2 h-4 w-4" />
                          Fetch
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                <div className="space-y-4">
                  {customerProfiles.length === 0 ? (
                    <div className="text-center py-4 text-muted-foreground text-sm">
                      No customer profiles found. Create one first.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">Or select from existing profiles:</Label>
                      {customerProfiles.map((profile) => (
                        <Card
                          key={profile.id}
                          className={`cursor-pointer transition-colors ${
                            fetchProfileId === profile.authorize_net_customer_profile_id
                              ? 'border-primary'
                              : 'hover:border-primary/50'
                          }`}
                          onClick={() => setFetchProfileId(profile.authorize_net_customer_profile_id)}
                        >
                          <CardContent className="pt-4 pb-3">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-medium text-sm">
                                  {profile.first_name} {profile.last_name}
                                </p>
                                <p className="text-xs text-muted-foreground">{profile.email}</p>
                                <p className="text-xs text-muted-foreground mt-1">
                                  ID: {profile.authorize_net_customer_profile_id}
                                </p>
                              </div>
                              {fetchProfileId === profile.authorize_net_customer_profile_id && (
                                <CheckCircle className="h-4 w-4 text-primary" />
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>

                {/* Display fetched profile details */}
                {fetchedProfile && (
                  <Card className="border-primary/50 bg-primary/5">
                    <CardHeader>
                      <CardTitle className="text-base">Profile Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2 flex items-center gap-2">
                          <User className="h-4 w-4" />
                          Customer Information
                        </h4>
                        <div className="text-sm space-y-1">
                          <p><strong>Email:</strong> {fetchedProfile.email}</p>
                          <p><strong>Profile ID:</strong> {fetchedProfile.customerProfileId}</p>
                          {fetchedProfile.merchantCustomerId && (
                            <p><strong>Merchant Customer ID:</strong> {fetchedProfile.merchantCustomerId}</p>
                          )}
                        </div>
                      </div>

                      {fetchedProfile.paymentProfiles.length > 0 && (
                        <div>
                          <h4 className="font-medium mb-2 flex items-center gap-2">
                            <CreditCard className="h-4 w-4" />
                            Payment Methods ({fetchedProfile.paymentProfiles.length})
                          </h4>
                          <div className="space-y-2">
                            {fetchedProfile.paymentProfiles.map((pp) => (
                              <Card key={pp.customerPaymentProfileId}>
                                <CardContent className="pt-3 pb-3">
                                  <div className="flex items-center justify-between">
                                    <div className="text-sm">
                                      <p className="font-medium">{pp.cardType} {pp.cardNumber}</p>
                                      <p className="text-xs text-muted-foreground">
                                        Payment Profile ID: {pp.customerPaymentProfileId}
                                      </p>
                                      <p className="text-xs text-muted-foreground">
                                        Expires: {pp.expirationDate}
                                      </p>
                                    </div>
                                     <Button
                                       size="sm"
                                       variant="outline"
                                       onClick={() => {
                                         saveSelectedCustomerProfileId(fetchedProfile.customerProfileId);
                                         setPaymentProfileId(pp.customerPaymentProfileId);
                                         setPageType('editPayment');
                                         setSelectedTab('manage');
                                         toast({
                                           title: "Ready to Edit",
                                           description: "Switched to Hosted Page (editPayment) with IDs filled",
                                         });
                                       }}
                                     >
                                       Edit
                                     </Button>
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        </div>
                      )}

                      {fetchedProfile.shippingAddresses.length > 0 && (
                        <div>
                          <h4 className="font-medium mb-2 flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4" />
                            Shipping Addresses ({fetchedProfile.shippingAddresses.length})
                          </h4>
                          <div className="space-y-2">
                            {fetchedProfile.shippingAddresses.map((addr) => (
                              <Card key={addr.customerAddressId}>
                                <CardContent className="pt-3 pb-3">
                                  <div className="flex items-center justify-between">
                                    <div className="text-sm">
                                      <p className="font-medium">
                                        {addr.firstName} {addr.lastName}
                                      </p>
                                      <p className="text-xs text-muted-foreground">
                                        {addr.address}, {addr.city}, {addr.state} {addr.zip}
                                      </p>
                                      <p className="text-xs text-muted-foreground">
                                        Shipping ID: {addr.customerAddressId}
                                      </p>
                                    </div>
                                     <Button
                                       size="sm"
                                       variant="outline"
                                       onClick={() => {
                                         saveSelectedCustomerProfileId(fetchedProfile.customerProfileId);
                                         setShippingAddressId(addr.customerAddressId);
                                         setPageType('editShipping');
                                         setSelectedTab('manage');
                                         toast({
                                           title: "Ready to Edit",
                                           description: "Switched to Hosted Page (editShipping) with IDs filled",
                                         });
                                       }}
                                     >
                                       Edit
                                     </Button>
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        </div>
                      )}

                      {fetchedProfile.paymentProfiles.length === 0 && fetchedProfile.shippingAddresses.length === 0 && (
                        <Alert>
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription>
                            This profile has no payment methods or shipping addresses yet.
                          </AlertDescription>
                        </Alert>
                      )}
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          </TabsContent>


          {/* Manage Profile Tab / Hosted Profile Page */}
          <TabsContent value="manage" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Hosted Profile Page
                  <Badge variant="default">Accept Customer Hosted Form</Badge>
                </CardTitle>
                <CardDescription>
                  Uses <code className="bg-muted px-1 py-0.5 rounded text-xs">getHostedProfilePageRequest</code> to open Authorize.net's hosted page for various actions: 
                  manage all payment methods, add a new payment, edit a specific payment, add shipping, or edit shipping.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    {pageType === 'editPayment' && 'Enter the Payment Profile ID you want to edit, plus the Customer Profile ID that owns it.'}
                    {pageType === 'editShipping' && 'Enter the Shipping Address ID you want to edit, plus the Customer Profile ID that owns it.'}
                    {!['editPayment', 'editShipping'].includes(pageType) && 'Select a customer profile to manage, add payment methods, or add shipping addresses.'}
                  </AlertDescription>
                </Alert>
                
                {/* Page Type Selector */}
                <div className="space-y-2">
                  <Label htmlFor="pageType">Page Type</Label>
                  <Select value={pageType} onValueChange={(value: any) => setPageType(value)}>
                    <SelectTrigger id="pageType">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manage">
                        <div className="flex items-center gap-2">
                          <span>Manage</span>
                          <span className="text-xs text-muted-foreground">- View/Edit All</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="addPayment">
                        <div className="flex items-center gap-2">
                          <span>Add Payment</span>
                          <span className="text-xs text-muted-foreground">- New Payment Method</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="addShipping">
                        <div className="flex items-center gap-2">
                          <span>Add Shipping</span>
                          <span className="text-xs text-muted-foreground">- New Shipping Address</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="editPayment">
                        <div className="flex items-center gap-2">
                          <span>Edit Payment</span>
                          <span className="text-xs text-muted-foreground">- Opens Manage to edit</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="editShipping">
                        <div className="flex items-center gap-2">
                          <span>Edit Shipping</span>
                          <span className="text-xs text-muted-foreground">- Opens Manage to edit</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Note: To edit payment methods or shipping addresses, use "Manage" which allows editing any saved item.
                  </p>
                </div>

                {/* For editPayment/editShipping: show payment/shipping ID first */}
                {pageType === 'editPayment' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="paymentProfileIdEdit" className="text-base font-semibold">Payment Profile ID</Label>
                      <Input
                        id="paymentProfileIdEdit"
                        placeholder="e.g., 536896667"
                        value={paymentProfileId}
                        onChange={(e) => setPaymentProfileId(e.target.value)}
                        className="text-base"
                      />
                      <p className="text-xs text-muted-foreground">
                        Enter the Payment Profile ID you want to edit (from Get Profile tab)
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="ownerProfileIdEdit" className="text-sm">Customer Profile ID (Owner)</Label>
                      <Input
                        id="ownerProfileIdEdit"
                        placeholder="e.g., 524732491"
                        value={selectedCustomerId || ''}
                        onChange={(e) => saveSelectedCustomerProfileId(e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">
                        The customer profile that owns this payment method
                      </p>
                    </div>
                  </div>
                )}

                {pageType === 'editShipping' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="shippingAddressIdEdit" className="text-base font-semibold">Shipping Address ID</Label>
                      <Input
                        id="shippingAddressIdEdit"
                        placeholder="e.g., 524355496"
                        value={shippingAddressId}
                        onChange={(e) => setShippingAddressId(e.target.value)}
                        className="text-base"
                      />
                      <p className="text-xs text-muted-foreground">
                        Enter the Shipping Address ID you want to edit (from Get Profile tab)
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="ownerProfileIdShipEdit" className="text-sm">Customer Profile ID (Owner)</Label>
                      <Input
                        id="ownerProfileIdShipEdit"
                        placeholder="e.g., 524732491"
                        value={selectedCustomerId || ''}
                        onChange={(e) => saveSelectedCustomerProfileId(e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">
                        The customer profile that owns this shipping address
                      </p>
                    </div>
                  </div>
                )}

                {/* For other page types: show customer profile selection as before */}
                {!['editPayment', 'editShipping'].includes(pageType) && (
                  <div className="space-y-4">
                    <Label>Select or Enter Customer Profile</Label>
                    
                    {/* Manual Profile ID Input */}
                    <div className="space-y-2">
                      <Label htmlFor="manualProfileId">Customer Profile ID</Label>
                      <Input
                        id="manualProfileId"
                        placeholder="Enter profile ID manually..."
                        value={selectedCustomerId || ''}
                        onChange={(e) => {
                          saveSelectedCustomerProfileId(e.target.value);
                        }}
                      />
                      <p className="text-xs text-muted-foreground">
                        You can type a profile ID directly or select from the list below
                      </p>
                    </div>

                    {/* Existing Profile List */}
                    {customerProfiles.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        No customer profiles found. Create one first or enter a profile ID above.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Label className="text-sm text-muted-foreground">Or select from existing profiles:</Label>
                        {customerProfiles.map((profile) => (
                          <Card
                            key={profile.id}
                            className={`cursor-pointer transition-colors ${
                              selectedCustomerId === profile.authorize_net_customer_profile_id
                                ? 'border-primary'
                                : 'hover:border-primary/50'
                            }`}
                            onClick={() => {
                              saveSelectedCustomerProfileId(profile.authorize_net_customer_profile_id);
                            }}
                          >
                            <CardContent className="pt-6">
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="font-medium">
                                    {profile.first_name} {profile.last_name}
                                  </p>
                                  <p className="text-sm text-muted-foreground">{profile.email}</p>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    Profile ID: {profile.authorize_net_customer_profile_id}
                                  </p>
                                </div>
                                {selectedCustomerId === profile.authorize_net_customer_profile_id && (
                                  <CheckCircle className="h-5 w-5 text-primary" />
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
              <CardFooter>
                <Button
                  onClick={handleManageProfile}
                  disabled={loading || !selectedCustomerId}
                  className="w-full"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Opening Hosted Page...
                    </>
                  ) : (
                    <>
                      <CreditCard className="mr-2 h-4 w-4" />
                      Open Hosted Page
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* Charge Profile Tab */}
          <TabsContent value="charge" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Charge Customer Profile
                  <Badge variant="outline">Direct CIM API</Badge>
                </CardTitle>
                <CardDescription>
                  Uses <code className="bg-muted px-1 py-0.5 rounded text-xs">createTransactionRequest</code> with <code className="bg-muted px-1 py-0.5 rounded text-xs">profileTransAuthOnly</code> transaction type. 
                  Processes charges against saved payment methods via direct API call (not part of Accept Customer hosted solution).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Enter a customer profile ID and optionally a specific payment profile ID to charge
                  </AlertDescription>
                </Alert>
                
                {/* Customer Profile ID */}
                <div className="space-y-2">
                  <Label htmlFor="chargeCustomerProfileId">Customer Profile ID</Label>
                  <Input
                    id="chargeCustomerProfileId"
                    placeholder="e.g., 524732491"
                    value={selectedCustomerId || ''}
                    onChange={(e) => {
                      saveSelectedCustomerProfileId(e.target.value);
                    }}
                  />
                  <p className="text-xs text-muted-foreground">
                    The customer profile to charge (required)
                  </p>
                </div>

                {/* Payment Profile ID */}
                <div className="space-y-2">
                  <Label htmlFor="chargePaymentProfileId">Payment Profile ID</Label>
                  <Input
                    id="chargePaymentProfileId"
                    placeholder="e.g., 536896667 (optional - uses first if blank)"
                    value={chargePaymentProfileId}
                    onChange={(e) => setChargePaymentProfileId(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Specific payment method to charge (optional - if blank, charges the first/default payment profile)
                  </p>
                </div>

                {/* Existing Profile List */}
                {customerProfiles.length > 0 && (
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Or select from existing profiles:</Label>
                    {customerProfiles.map((profile) => (
                      <Card
                        key={profile.id}
                        className={`cursor-pointer transition-colors ${
                          selectedCustomerId === profile.authorize_net_customer_profile_id
                            ? 'border-primary'
                            : 'hover:border-primary/50'
                        }`}
                        onClick={() => {
                          saveSelectedCustomerProfileId(profile.authorize_net_customer_profile_id);
                        }}
                      >
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">
                                {profile.first_name} {profile.last_name}
                              </p>
                              <p className="text-sm text-muted-foreground">{profile.email}</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                Profile ID: {profile.authorize_net_customer_profile_id}
                              </p>
                            </div>
                            {selectedCustomerId === profile.authorize_net_customer_profile_id && (
                              <CheckCircle className="h-5 w-5 text-primary" />
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="amount">Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  onClick={handleChargeProfile}
                  disabled={loading || !selectedCustomerId}
                  className="w-full"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing Payment...
                    </>
                  ) : (
                    <>
                      <CreditCard className="mr-2 h-4 w-4" />
                      Charge ${paymentAmount}
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Test data — sandbox only */}
        {environmentName === 'sandbox' && (
          <>
            <div className="mt-6" />
            <TestInfoCard />
          </>
        )}
      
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
              Profile Manager
            </DialogTitle>
            <DialogDescription>
              Manage your payment profiles on Authorize.net's secure form
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-hidden">
            <iframe
              ref={lightboxIframeRef}
              name="lightbox_profile_iframe"
              className="w-full h-full border-0"
              style={{ minHeight: 'calc(80vh - 80px)' }}
              src="about:blank"
            />
            <form
              id="lightboxProfileForm"
              method="POST"
              action={gatewayUrl}
              target="lightbox_profile_iframe"
              ref={(form) => {
                if (form && generatedToken && showLightbox) {
                  form.innerHTML = '';
                  const input = document.createElement('input');
                  input.type = 'hidden';
                  input.name = 'token';
                  input.value = generatedToken;
                  form.appendChild(input);
                  setTimeout(() => form.submit(), 100);
                }
              }}
              style={{ display: 'none' }}
            />
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
};
export default AcceptCustomerForm;

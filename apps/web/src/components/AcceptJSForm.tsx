import React, { useState, useEffect, useRef } from 'react';
import TestInfoCard from './TestInfoCard';
import DemoEnvironmentBanner from './DemoEnvironmentBanner';
import { AUTHORIZE_NET_TEST_CARDS, AUTHORIZE_NET_TEST_ACH, AUTHORIZE_NET_SCENARIO_NOTES } from './testInfoData';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
	ShieldCheck, CreditCard, User, MapPin, Eye, EyeOff, ArrowLeft,
	Landmark, Code, ChevronDown, ShieldAlert, BookOpen, Sparkles,
	GitBranch, FileText, Monitor, CheckCircle2, Circle, AlertCircle,
} from 'lucide-react';
import { acceptjsMethod } from '@/data/methods/acceptjs';
import { useToast } from '@/hooks/use-toast';
import { useFlavor, type GatewaySelection } from '@/hooks/use-flavor';
import { postJSON, getAuthConfig } from '@/lib/api';
import PaymentResponseDisplay from './PaymentResponseDisplay';


interface AcceptJSFormProps {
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

// ── Card helpers ──────────────────────────────────────────────────────────────

type CardType = 'visa' | 'mastercard' | 'amex' | 'discover' | null;

const detectCardType = (raw: string): CardType => {
	const d = raw.replace(/\D/g, '');
	if (/^4/.test(d)) return 'visa';
	if (/^5[1-5]/.test(d) || /^2[2-7]/.test(d)) return 'mastercard';
	if (/^3[47]/.test(d)) return 'amex';
	if (/^6(?:011|5)/.test(d)) return 'discover';
	return null;
};

const CARD_TYPE_LABELS: Record<NonNullable<CardType>, string> = {
	visa: 'Visa',
	mastercard: 'Mastercard',
	amex: 'Amex',
	discover: 'Discover',
};

const formatCardNumber = (raw: string, type: CardType): string => {
	const d = raw.replace(/\D/g, '');
	if (type === 'amex') {
		// 4-6-5
		const p1 = d.slice(0, 4);
		const p2 = d.slice(4, 10);
		const p3 = d.slice(10, 15);
		return [p1, p2, p3].filter(Boolean).join(' ');
	}
	// 4-4-4-4
	const chunks = d.match(/.{1,4}/g) || [];
	return chunks.join(' ').slice(0, 19);
};

const cardMaxLength = (type: CardType) => (type === 'amex' ? 17 : 19); // formatted length

// ── Debug helpers ─────────────────────────────────────────────────────────────

const REDACTED = '[REDACTED]';

const redactOpaqueData = (opaqueData: any) => opaqueData
	? { ...opaqueData, dataValue: opaqueData.dataValue ? REDACTED : opaqueData.dataValue }
	: opaqueData;

const last4 = (value: FormDataEntryValue | null) => String(value || '').replace(/\D/g, '').slice(-4);

const buildTokenizationDebugSummary = (secureData: any, paymentType: 'card' | 'bank') => ({
	authData: {
		apiLoginID: secureData.authData?.apiLoginID ? REDACTED : undefined,
		clientKey: secureData.authData?.clientKey ? REDACTED : undefined,
	},
	paymentType,
	cardData: secureData.cardData
		? {
			cardNumberLast4: secureData.cardData.cardNumber?.slice(-4),
			month: secureData.cardData.month,
			year: secureData.cardData.year,
			cardCode: secureData.cardData.cardCode ? REDACTED : undefined,
			zip: secureData.cardData.zip,
			fullName: secureData.cardData.fullName,
		}
		: undefined,
	bankData: secureData.bankData
		? {
			accountType: secureData.bankData.accountType,
			routingNumber: secureData.bankData.routingNumber ? REDACTED : undefined,
			accountNumberLast4: String(secureData.bankData.accountNumber || '').slice(-4),
			nameOnAccount: secureData.bankData.nameOnAccount,
			bankName: secureData.bankData.bankName,
		}
		: undefined,
});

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

const renderDebugLabel = (key: string) => key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase());

// ── Checklist item ────────────────────────────────────────────────────────────

const FieldCheck: React.FC<{ label: string; valid: boolean; touched: boolean }> = ({ label, valid, touched }) => (
	<div className={`flex items-center gap-1.5 text-xs transition-colors ${valid ? 'text-success' : touched ? 'text-destructive' : 'text-muted-foreground'}`}>
		{valid
			? <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
			: touched
				? <AlertCircle className="h-3.5 w-3.5 shrink-0" />
				: <Circle className="h-3.5 w-3.5 shrink-0" />
		}
		<span>{label}</span>
	</div>
);

// ── Main component ────────────────────────────────────────────────────────────

const AcceptJSForm = ({ onBack, onOverview, onApi, onGuides, onAI, onDiagram, onDemo, activeTab, hideHero }: AcceptJSFormProps) => {
	const method = acceptjsMethod;
	const isSaqA = method.badge.type === 'saq-aep';
	const { toast } = useToast();
	const { gatewaySelection, gatewaySelectionLabel, gatewayFlavor, environmentName, setGatewaySelection } = useFlavor();

	// Customer info
	const [customerInfo, setCustomerInfo] = useState({
		firstName: 'John', lastName: 'Doe',
		email: 'john.doe@example.com', phone: '(555) 123-4567',
		address: '123 Main Street', city: 'Sample City', state: 'CA', zip: '12345',
		amount: '99.99',
	});

	// ── Controlled card fields ──
	const [cardFields, setCardFields] = useState({ cardNumber: '', expMonth: '', expYear: '', cvv: '', zip: '', fullName: '' });
	const [cardTouched, setCardTouched] = useState({ cardNumber: false, expMonth: false, expYear: false, cvv: false });
	const cardType = detectCardType(cardFields.cardNumber);
	const isAmex = cardType === 'amex';
	const cvvLength = isAmex ? 4 : 3;
	const currentYear = new Date().getFullYear();

	const cardValid = {
		cardNumber: cardFields.cardNumber.replace(/\D/g, '').length >= (isAmex ? 15 : 16),
		expMonth: /^(0[1-9]|1[0-2])$/.test(cardFields.expMonth),
		expYear: /^\d{4}$/.test(cardFields.expYear) && parseInt(cardFields.expYear) >= currentYear,
		cvv: /^\d{3,4}$/.test(cardFields.cvv) && cardFields.cvv.length === cvvLength,
	};
	const allCardValid = Object.values(cardValid).every(Boolean);

	// ── Controlled bank fields ──
	const [bankFields, setBankFields] = useState({ accountType: '', routingNumber: '', accountNumber: '', nameOnAccount: '', bankName: '' });
	const [bankTouched, setBankTouched] = useState({ accountType: false, routingNumber: false, accountNumber: false, nameOnAccount: false });

	const bankValid = {
		accountType: !!bankFields.accountType,
		routingNumber: /^\d{9}$/.test(bankFields.routingNumber),
		accountNumber: bankFields.accountNumber.replace(/\D/g, '').length >= 4,
		nameOnAccount: bankFields.nameOnAccount.trim().length >= 2,
	};
	const allBankValid = Object.values(bankValid).every(Boolean);

	// Refs for auto-advance
	const expYearRef = useRef<HTMLInputElement>(null);
	const cvvRef = useRef<HTMLInputElement>(null);

	// ── Payment / system state ──
	const [paymentToken, setPaymentToken] = useState<any>(null);
	const [showTokenDetails, setShowTokenDetails] = useState(false);
	const [isProcessing, setIsProcessing] = useState(false);
	const [isAcceptJSLoaded, setIsAcceptJSLoaded] = useState(false);
	const [acceptJSError, setAcceptJSError] = useState<string | null>(null);
	const [authConfig, setAuthConfig] = useState<any>(null);
	const [paymentType, setPaymentType] = useState<'card' | 'bank'>('card');
	const [paymentResponse, setPaymentResponse] = useState<any>(null);
	const [showResponseDetails, setShowResponseDetails] = useState(true);
	const [responseType, setResponseType] = useState<'success' | 'failure' | null>(null);
	const [debugMode, setDebugMode] = useState(false);
	const [debugInfo, setDebugInfo] = useState<any>(null);
	const [showDebug, setShowDebug] = useState(false);
	const [version, setVersion] = useState<'v1' | 'v2'>('v2');

	// Load AcceptJS
	useEffect(() => {
		const loadAuthConfigAndAcceptJS = async () => {
			try {
				const config = await getAuthConfig(gatewayFlavor, environmentName);
				if (!config.success) throw new Error(config.errorEnvelope?.message || config.error || 'Failed to load authentication configuration');
				if (!config.environment?.jsUrl) {
					setAcceptJSError('Payment system configuration is missing Accept.js URL.');
					setIsAcceptJSLoaded(false);
					return;
				}
				setAuthConfig(config);
				const existingScript = document.querySelector('script[src*="Accept.js"]');
				if (existingScript) existingScript.remove();
				const script = document.createElement('script');
				script.src = `${config.environment.jsUrl}/${version === 'v2' ? 'v2' : 'v1'}/Accept.js`;
				script.charset = 'utf-8';
				script.onload = () => { setIsAcceptJSLoaded(true); setAcceptJSError(null); };
				script.onerror = () => { setAcceptJSError('Failed to load payment library'); setIsAcceptJSLoaded(false); };
				document.head.appendChild(script);
			} catch (error) {
				setAcceptJSError(error instanceof Error ? error.message : 'Failed to initialize payment system');
				setIsAcceptJSLoaded(false);
			}
		};
		loadAuthConfigAndAcceptJS();
		return () => {
			const script = document.querySelector('script[src*="Accept.js"]');
			if (script) script.remove();
			setIsAcceptJSLoaded(false);
			setAcceptJSError(null);
		};
	}, [environmentName, gatewayFlavor, version]);

	// Reset payment state when version changes
	useEffect(() => {
		setPaymentToken(null);
		setPaymentResponse(null);
		setResponseType(null);
		setCardFields({ cardNumber: '', expMonth: '', expYear: '', cvv: '', zip: '', fullName: '' });
		setCardTouched({ cardNumber: false, expMonth: false, expYear: false, cvv: false });
	}, [version]);

	// ── Card field handlers ──

	const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const type = detectCardType(e.target.value);
		const formatted = formatCardNumber(e.target.value, type);
		setCardFields(prev => ({ ...prev, cardNumber: formatted }));
	};

	const handleExpMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const raw = e.target.value.replace(/\D/g, '').slice(0, 2);
		// Auto-complete single digit month: "3" → "03", "1" → keep typing
		let val = raw;
		if (raw.length === 1 && parseInt(raw) > 1) {
			val = '0' + raw; // e.g. "3" → "03"
		}
		setCardFields(prev => ({ ...prev, expMonth: val }));
		// Auto-advance to year when month is complete
		if (val.length === 2 && /^(0[1-9]|1[0-2])$/.test(val)) {
			expYearRef.current?.focus();
		}
	};

	const handleExpYearChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const raw = e.target.value.replace(/\D/g, '').slice(0, 4);
		setCardFields(prev => ({ ...prev, expYear: raw }));
		if (raw.length === 4) cvvRef.current?.focus();
	};

	const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const raw = e.target.value.replace(/\D/g, '').slice(0, cvvLength);
		setCardFields(prev => ({ ...prev, cvv: raw }));
	};

	const touchCard = (field: keyof typeof cardTouched) =>
		setCardTouched(prev => ({ ...prev, [field]: true }));

	// ── Bank field handlers ──

	const handleBankFieldChange = (field: keyof typeof bankFields, value: string) => {
		setBankFields(prev => ({ ...prev, [field]: value }));
	};

	const touchBank = (field: keyof typeof bankTouched) =>
		setBankTouched(prev => ({ ...prev, [field]: true }));

	// ── Helpers ──

	const handleCustomerInfoChange = (field: string, value: string) => {
		setCustomerInfo(prev => ({ ...prev, [field]: value }));
	};

	// ── Submit ──

	const handlePaymentSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!isAcceptJSLoaded || !(window as any).Accept) {
			toast({ title: 'Error', description: 'Payment system not loaded. Please try again.', variant: 'destructive' });
			return;
		}
		if (!authConfig) {
			toast({ title: 'Error', description: 'Payment system not properly configured.', variant: 'destructive' });
			return;
		}
		const authData = { clientKey: authConfig.clientKey, apiLoginID: authConfig.apiLoginId };
		try {
			const secureData: any = { authData };
			if (paymentType === 'card') {
				secureData.cardData = {
					cardNumber: cardFields.cardNumber.replace(/\s/g, ''),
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
			const tokenizationInfo = {
				requestBody: buildTokenizationDebugSummary(secureData, paymentType),
				environment: { gatewayFlavor, environmentName, jsUrl: authConfig.environment?.jsUrl },
			};
			if (debugMode) { setDebugInfo({ tokenization: tokenizationInfo }); setShowDebug(true); }

			(window as any).Accept.dispatchData(secureData, (response: any) => {
				const tokenizationResponse = {
					messages: response.messages,
					opaqueData: redactOpaqueData(response.opaqueData),
				};
				if (debugMode) {
					setDebugInfo((prev: any) => ({
						...prev,
						tokenization: { ...tokenizationInfo, responseBody: tokenizationResponse },
					}));
					setShowDebug(true);
				}
				if (response.messages.resultCode === 'Error') {
					let errorMsg = '';
					for (let i = 0; i < response.messages.message.length; i++) {
						errorMsg += response.messages.message[i].code + ': ' + response.messages.message[i].text;
					}
					toast({ title: 'Payment Error', description: errorMsg, variant: 'destructive' });
				} else {
					setPaymentToken({ opaqueData: response.opaqueData, messages: response.messages });
					toast({ title: 'Payment Token Generated', description: 'Token created. Review before processing.', variant: 'default' });
				}
			});
		} catch (error) {
			if (debugMode) {
				setDebugInfo((prev: any) => ({
					...prev,
					error: error instanceof Error ? error.message : String(error),
				}));
				setShowDebug(true);
			}
			toast({ title: 'Payment Error', description: 'Failed to process payment information', variant: 'destructive' });
		}
	};

	const processPayment = async () => {
		if (!paymentToken) {
			toast({ title: 'Error', description: 'No payment token available.', variant: 'destructive' });
			return;
		}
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
			const safeRequestBody = { ...requestBody, opaqueData: redactOpaqueData(requestBody.opaqueData) };
			const base = `/process-payment?gatewayFlavor=${encodeURIComponent(gatewayFlavor)}&environmentName=${encodeURIComponent(environmentName)}`;
			const url = debugMode ? `${base}&debugMode=true` : base;
			const data = await postJSON(url, requestBody);
			if (debugMode) {
				setDebugInfo((prev: any) => buildProcessDebugInfo(data, safeRequestBody, prev?.tokenization));
				setShowDebug(true);
			}
			if (data?.success) {
				setPaymentResponse({ ...data, rawResponse: data.gatewayResponse || data, parsedGateway: data.gatewayResponse || data });
				setResponseType('success');
				setShowResponseDetails(true);
				toast({ title: 'Payment Processed', description: `Transaction ID: ${data.transactionId}` });
				setPaymentToken(null);
				setCustomerInfo({ firstName: '', lastName: '', email: '', phone: '', address: '', city: '', state: '', zip: '', amount: '' });
			} else {
				if (debugMode) {
					setDebugInfo((prev: any) => buildProcessDebugInfo(data, safeRequestBody, prev?.tokenization));
					setShowDebug(true);
				}
				setPaymentResponse({ ...data, rawResponse: data.gatewayResponse || data.details?.gatewayResponse || data, parsedGateway: data.gatewayResponse || data.details?.gatewayResponse || data });
				setResponseType('failure');
				setShowResponseDetails(true);
				toast({ title: 'Payment Failed', description: data?.error || 'Payment could not be processed', variant: 'destructive' });
			}
		} catch (error: any) {
			if (debugMode) {
				setDebugInfo((prev: any) => ({ ...prev, error: error.message || 'Unknown error' }));
				setShowDebug(true);
			}
			const errorResponse = {
				success: false, error: error.message || 'Error processing payment.',
				requestId: `error_${Date.now()}`,
				processing: { startTime: Date.now(), endTime: Date.now(), duration: 0, timestamp: new Date().toISOString() },
			};
			setPaymentResponse(errorResponse);
			setResponseType('failure');
			setShowResponseDetails(true);
			toast({ title: 'Payment Error', description: error.message || 'Error processing payment.', variant: 'destructive' });
		} finally {
			setIsProcessing(false);
		}
	};

	// ── Readiness summary ──

	const readyToSubmit = version === 'v1' || (paymentType === 'card' ? allCardValid : allBankValid);
	const completedCount = paymentType === 'card'
		? Object.values(cardValid).filter(Boolean).length
		: Object.values(bankValid).filter(Boolean).length;
	const totalCount = paymentType === 'card' ? 4 : 4;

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
										{isSaqA ? <ShieldAlert className="h-3 w-3" /> : <ShieldCheck className="h-3 w-3" />}
										{method.badge.text}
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

				{/* Environment banner */}
				<DemoEnvironmentBanner
					gatewaySelection={gatewaySelection}
					gatewaySelectionLabel={gatewaySelectionLabel}
					environmentName={environmentName}
					setGatewaySelection={setGatewaySelection}
					debugMode={debugMode}
					onDebugModeChange={setDebugMode}
				/>

				{/* Debug panel */}
				{debugMode && debugInfo && (
					<Collapsible open={showDebug} onOpenChange={setShowDebug}>
						<Card className="border-warning/50 bg-warning/5">
							<CollapsibleTrigger asChild>
								<CardHeader className="cursor-pointer hover:bg-muted/10 transition-colors">
									<div className="flex items-center justify-between">
										<CardTitle className="text-sm flex items-center gap-2"><Code className="h-4 w-4" />Debug Information</CardTitle>
										<ChevronDown className={`h-4 w-4 transition-transform ${showDebug ? 'rotate-180' : ''}`} />
									</div>
									<CardDescription>API request and response details</CardDescription>
								</CardHeader>
							</CollapsibleTrigger>
							<CollapsibleContent>
								<CardContent className="space-y-4">
									{Object.entries(debugInfo).map(([key, value]) => (
										<div className="space-y-2" key={key}>
											<Label className={`text-sm font-semibold${key.toLowerCase().includes('error') ? ' text-destructive' : ''}`}>
												{renderDebugLabel(key)}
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
									<Label htmlFor="firstName">First Name</Label>
									<Input id="firstName" placeholder="John" value={customerInfo.firstName} onChange={e => handleCustomerInfoChange('firstName', e.target.value)} />
								</div>
								<div className="space-y-2">
									<Label htmlFor="lastName">Last Name</Label>
									<Input id="lastName" placeholder="Doe" value={customerInfo.lastName} onChange={e => handleCustomerInfoChange('lastName', e.target.value)} />
								</div>
							</div>
							<div className="space-y-2">
								<Label htmlFor="email">Email</Label>
								<Input id="email" type="email" placeholder="john.doe@example.com" value={customerInfo.email} onChange={e => handleCustomerInfoChange('email', e.target.value)} />
							</div>
							<div className="space-y-2">
								<Label htmlFor="phone">Phone</Label>
								<Input id="phone" placeholder="(555) 123-4567" value={customerInfo.phone} onChange={e => handleCustomerInfoChange('phone', e.target.value)} />
							</div>
							<Separator />
							<div className="space-y-4">
								<Label className="flex items-center gap-2"><MapPin className="h-4 w-4" />Billing Address</Label>
								<Input placeholder="123 Main Street" value={customerInfo.address} onChange={e => handleCustomerInfoChange('address', e.target.value)} />
								<div className="grid grid-cols-3 gap-2">
									<Input placeholder="City" value={customerInfo.city} onChange={e => handleCustomerInfoChange('city', e.target.value)} />
									<Input placeholder="State" value={customerInfo.state} onChange={e => handleCustomerInfoChange('state', e.target.value)} />
									<Input placeholder="ZIP" value={customerInfo.zip} onChange={e => handleCustomerInfoChange('zip', e.target.value)} />
								</div>
							</div>
							<Separator />
							<div className="space-y-2">
								<Label htmlFor="amount">Payment Amount</Label>
								<Input id="amount" type="number" step="0.01" placeholder="99.99" value={customerInfo.amount} onChange={e => handleCustomerInfoChange('amount', e.target.value)} />
							</div>
						</CardContent>
					</Card>

					{/* Payment Information */}
					<Card className="shadow-card bg-gradient-card">
						<CardHeader>
							<div className="flex items-center justify-between flex-wrap gap-2">
								<CardTitle className="flex items-center gap-2">
									<CreditCard className="h-5 w-5 text-primary" />
									Payment Information
								</CardTitle>
								<div className="flex items-center gap-2">
									<span className="text-xs text-muted-foreground">AcceptJS</span>
									<div className="flex rounded-md border border-border overflow-hidden">
										<Button type="button" variant={version === 'v1' ? 'default' : 'ghost'} size="sm" className="rounded-none h-7 px-3 text-xs" onClick={() => setVersion('v1')}>v1</Button>
										<Button type="button" variant={version === 'v2' ? 'default' : 'ghost'} size="sm" className="rounded-none h-7 px-3 text-xs" onClick={() => setVersion('v2')}>v2</Button>
									</div>
								</div>
							</div>
							<CardDescription>
								{version === 'v1'
									? 'Minimal integration — Accept.dispatchData() only, no UX enhancements (CDN: /v1/Accept.js)'
									: 'Enhanced integration with card formatting, type detection, and real-time validation (CDN: /v2/Accept.js)'}
							</CardDescription>
						</CardHeader>
						<CardContent>
							<form onSubmit={handlePaymentSubmit} className="space-y-6">

								{/* ── v1: complete minimal example (all cardData fields + bank) ── */}
								{version === 'v1' && (
									<div className="space-y-5">
										<Alert className="border-border bg-muted/30">
											<AlertDescription className="text-xs text-muted-foreground">
												v1 loads <code className="font-mono text-xs bg-muted px-1 rounded">/v1/Accept.js</code> and calls <code className="font-mono text-xs bg-muted px-1 rounded">Accept.dispatchData()</code> directly. No AcceptUI modal — use <strong>v2</strong> if you need <code className="font-mono text-xs bg-muted px-1 rounded">Accept.showForm()</code>.
											</AlertDescription>
										</Alert>

										<Tabs value={paymentType} onValueChange={v => setPaymentType(v as 'card' | 'bank')}>
											<TabsList className="grid w-full grid-cols-2">
												<TabsTrigger value="card" className="flex items-center gap-2"><CreditCard className="h-4 w-4" />Credit Card</TabsTrigger>
												<TabsTrigger value="bank" className="flex items-center gap-2"><Landmark className="h-4 w-4" />Bank Account</TabsTrigger>
											</TabsList>

											{/* v1 card fields */}
											<TabsContent value="card" className="space-y-4 mt-5">
												<div className="space-y-1.5">
													<Label htmlFor="v1-fullName">Full Name</Label>
													<Input
														id="v1-fullName"
														placeholder="John Doe"
														value={cardFields.fullName}
														onChange={e => setCardFields(prev => ({ ...prev, fullName: e.target.value }))}
														autoComplete="cc-name"
													/>
												</div>
												<div className="space-y-1.5">
													<Label htmlFor="v1-cardNumber">Card Number</Label>
													<Input
														id="v1-cardNumber"
														placeholder="4111111111111111"
														value={cardFields.cardNumber}
														onChange={e => setCardFields(prev => ({ ...prev, cardNumber: e.target.value.replace(/\D/g, '').slice(0, 16) }))}
														inputMode="numeric"
														maxLength={16}
														className="font-mono"
														autoComplete="cc-number"
													/>
												</div>
												<div className="grid grid-cols-3 gap-3">
													<div className="space-y-1.5">
														<Label htmlFor="v1-expMonth">Month</Label>
														<Input
															id="v1-expMonth"
															placeholder="MM"
															value={cardFields.expMonth}
															onChange={e => setCardFields(prev => ({ ...prev, expMonth: e.target.value.replace(/\D/g, '').slice(0, 2) }))}
															maxLength={2}
															inputMode="numeric"
															className="text-center font-mono"
															autoComplete="cc-exp-month"
														/>
													</div>
													<div className="space-y-1.5">
														<Label htmlFor="v1-expYear">Year</Label>
														<Input
															id="v1-expYear"
															placeholder="YYYY"
															value={cardFields.expYear}
															onChange={e => setCardFields(prev => ({ ...prev, expYear: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
															maxLength={4}
															inputMode="numeric"
															className="text-center font-mono"
															autoComplete="cc-exp-year"
														/>
													</div>
													<div className="space-y-1.5">
														<Label htmlFor="v1-cvv">Card Code</Label>
														<Input
															id="v1-cvv"
															type="password"
															placeholder="000"
															value={cardFields.cvv}
															onChange={e => setCardFields(prev => ({ ...prev, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
															maxLength={4}
															inputMode="numeric"
															className="text-center font-mono"
															autoComplete="cc-csc"
														/>
													</div>
												</div>
												<div className="space-y-1.5">
													<Label htmlFor="v1-zip">ZIP / Postal Code</Label>
													<Input
														id="v1-zip"
														placeholder="12345"
														value={cardFields.zip}
														onChange={e => setCardFields(prev => ({ ...prev, zip: e.target.value.slice(0, 10) }))}
														maxLength={10}
														className="font-mono w-36"
														autoComplete="postal-code"
													/>
												</div>
											</TabsContent>

											{/* v1 bank fields */}
											<TabsContent value="bank" className="space-y-4 mt-5">
												<div className="space-y-1.5">
													<Label htmlFor="v1-accountType">Account Type</Label>
													<Select value={bankFields.accountType} onValueChange={v => handleBankFieldChange('accountType', v)}>
														<SelectTrigger id="v1-accountType">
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
														<Label htmlFor="v1-routingNumber">Routing Number</Label>
														<Input
															id="v1-routingNumber"
															placeholder="111000025"
															value={bankFields.routingNumber}
															onChange={e => handleBankFieldChange('routingNumber', e.target.value.replace(/\D/g, '').slice(0, 9))}
															maxLength={9}
															inputMode="numeric"
															className="font-mono"
														/>
													</div>
													<div className="space-y-1.5">
														<Label htmlFor="v1-accountNumber">Account Number</Label>
														<Input
															id="v1-accountNumber"
															placeholder="123456789"
															value={bankFields.accountNumber}
															onChange={e => handleBankFieldChange('accountNumber', e.target.value.replace(/\D/g, '').slice(0, 17))}
															maxLength={17}
															inputMode="numeric"
															className="font-mono"
														/>
													</div>
												</div>
												<div className="space-y-1.5">
													<Label htmlFor="v1-nameOnAccount">Name on Account</Label>
													<Input
														id="v1-nameOnAccount"
														placeholder="John Doe"
														value={bankFields.nameOnAccount}
														onChange={e => handleBankFieldChange('nameOnAccount', e.target.value)}
													/>
												</div>
												<div className="space-y-1.5">
													<Label htmlFor="v1-bankName">Bank Name <span className="text-muted-foreground">(optional)</span></Label>
													<Input
														id="v1-bankName"
														placeholder="First National Bank"
														value={bankFields.bankName}
														onChange={e => handleBankFieldChange('bankName', e.target.value)}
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
												{!isAcceptJSLoaded ? 'Loading payment library…' : `Generate ${paymentType === 'card' ? 'Card' : 'Bank'} Payment Token`}
											</Button>
											{!isAcceptJSLoaded && (
												<Alert>
													<AlertDescription>{acceptJSError || 'Loading Authorize.net Accept.js v1 library…'}</AlertDescription>
												</Alert>
											)}
										</div>
									</div>
								)}

								{/* ── v2: enhanced form with tabs, formatting, and validation ── */}
								{version === 'v2' && <Tabs value={paymentType} onValueChange={v => setPaymentType(v as 'card' | 'bank')}>
									<TabsList className="grid w-full grid-cols-2">
										<TabsTrigger value="card" className="flex items-center gap-2"><CreditCard className="h-4 w-4" />Credit Card</TabsTrigger>
										<TabsTrigger value="bank" className="flex items-center gap-2"><Landmark className="h-4 w-4" />Bank Account</TabsTrigger>
									</TabsList>

									{/* ── Card tab ── */}
									<TabsContent value="card" className="space-y-5 mt-6">
										{/* Card Number */}
										<div className="space-y-1.5">
											<Label htmlFor="cardNumber" className="flex items-center justify-between">
												<span>Card Number</span>
												{cardType && (
													<Badge variant="outline" className="text-xs font-medium">
														{CARD_TYPE_LABELS[cardType]}
													</Badge>
												)}
											</Label>
											<div className="relative">
												<Input
													id="cardNumber"
													name="cardNumber"
													placeholder="4111 1111 1111 1111"
													value={cardFields.cardNumber}
													onChange={handleCardNumberChange}
													onBlur={() => touchCard('cardNumber')}
													maxLength={cardMaxLength(cardType)}
													inputMode="numeric"
													autoComplete="cc-number"
													className={`font-mono tracking-wider pr-10 ${
														cardTouched.cardNumber
															? cardValid.cardNumber
																? 'border-success focus-visible:ring-success/30'
																: 'border-destructive focus-visible:ring-destructive/30'
															: ''
													}`}
												/>
												<div className="absolute right-3 top-1/2 -translate-y-1/2">
													{cardTouched.cardNumber && (
														cardValid.cardNumber
															? <CheckCircle2 className="h-4 w-4 text-success" />
															: <AlertCircle className="h-4 w-4 text-destructive" />
													)}
												</div>
											</div>
										</div>

										{/* Expiry + CVV */}
										<div className="grid grid-cols-3 gap-4">
											<div className="space-y-1.5">
												<Label htmlFor="expMonth">Month</Label>
												<div className="relative">
													<Input
														id="expMonth"
														name="expMonth"
														placeholder="MM"
														value={cardFields.expMonth}
														onChange={handleExpMonthChange}
														onBlur={() => touchCard('expMonth')}
														maxLength={2}
														inputMode="numeric"
														autoComplete="cc-exp-month"
														className={`text-center ${
															cardTouched.expMonth
																? cardValid.expMonth
																	? 'border-success'
																	: 'border-destructive'
																: ''
														}`}
													/>
												</div>
											</div>
											<div className="space-y-1.5">
												<Label htmlFor="expYear">Year</Label>
												<Input
													id="expYear"
													name="expYear"
													ref={expYearRef}
													placeholder="YYYY"
													value={cardFields.expYear}
													onChange={handleExpYearChange}
													onBlur={() => touchCard('expYear')}
													maxLength={4}
													inputMode="numeric"
													autoComplete="cc-exp-year"
													className={`text-center ${
														cardTouched.expYear
															? cardValid.expYear
																? 'border-success'
																: 'border-destructive'
															: ''
													}`}
												/>
											</div>
											<div className="space-y-1.5">
												<Label htmlFor="cvv">{isAmex ? 'CID (4 digits)' : 'CVV'}</Label>
												<div className="relative">
													<Input
														id="cvv"
														name="cvv"
														ref={cvvRef}
														type="password"
														placeholder={isAmex ? '0000' : '000'}
														value={cardFields.cvv}
														onChange={handleCvvChange}
														onBlur={() => touchCard('cvv')}
														maxLength={cvvLength}
														inputMode="numeric"
														autoComplete="cc-csc"
														className={`text-center ${
															cardTouched.cvv
																? cardValid.cvv
																	? 'border-success'
																	: 'border-destructive'
																: ''
														}`}
													/>
												</div>
											</div>
										</div>

										{/* Field readiness checklist */}
										<div className="rounded-lg border border-border bg-muted/30 p-3 space-y-2">
											<div className="flex items-center justify-between mb-1">
												<p className="text-xs font-medium text-muted-foreground">Required fields</p>
												<span className={`text-xs font-semibold ${allCardValid ? 'text-success' : 'text-muted-foreground'}`}>
													{completedCount}/{totalCount} complete
												</span>
											</div>
											<div className="grid grid-cols-2 gap-1.5">
												<FieldCheck label="Card number" valid={cardValid.cardNumber} touched={cardTouched.cardNumber} />
												<FieldCheck label="Expiry month" valid={cardValid.expMonth} touched={cardTouched.expMonth} />
												<FieldCheck label="Expiry year" valid={cardValid.expYear} touched={cardTouched.expYear} />
												<FieldCheck label={`CVV (${cvvLength} digits)`} valid={cardValid.cvv} touched={cardTouched.cvv} />
											</div>
										</div>
									</TabsContent>

									{/* ── Bank tab ── */}
									<TabsContent value="bank" className="space-y-5 mt-6">
										<div className="space-y-1.5">
											<Label htmlFor="bankName">Bank Name (Optional)</Label>
											<Input
												id="bankName"
												placeholder="First National Bank"
												value={bankFields.bankName}
												onChange={e => handleBankFieldChange('bankName', e.target.value)}
											/>
										</div>
										<div className="space-y-1.5">
											<Label htmlFor="accountType">Account Type</Label>
											<Select
												value={bankFields.accountType}
												onValueChange={v => { handleBankFieldChange('accountType', v); touchBank('accountType'); }}
											>
												<SelectTrigger className={bankTouched.accountType && !bankValid.accountType ? 'border-destructive' : bankValid.accountType ? 'border-success' : ''}>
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
												<Label htmlFor="routingNumber">Routing Number</Label>
												<div className="relative">
													<Input
														id="routingNumber"
														placeholder="111000025"
														value={bankFields.routingNumber}
														onChange={e => handleBankFieldChange('routingNumber', e.target.value.replace(/\D/g, '').slice(0, 9))}
														onBlur={() => touchBank('routingNumber')}
														maxLength={9}
														inputMode="numeric"
														className={`font-mono ${
															bankTouched.routingNumber
																? bankValid.routingNumber ? 'border-success' : 'border-destructive'
																: ''
														}`}
													/>
													<div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
														{bankFields.routingNumber.length}/9
													</div>
												</div>
											</div>
											<div className="space-y-1.5">
												<Label htmlFor="accountNumber">Account Number</Label>
												<Input
													id="accountNumber"
													placeholder="123456789"
													value={bankFields.accountNumber}
													onChange={e => handleBankFieldChange('accountNumber', e.target.value.replace(/\D/g, '').slice(0, 17))}
													onBlur={() => touchBank('accountNumber')}
													maxLength={17}
													inputMode="numeric"
													className={`font-mono ${
														bankTouched.accountNumber
															? bankValid.accountNumber ? 'border-success' : 'border-destructive'
															: ''
													}`}
												/>
											</div>
										</div>
										<div className="space-y-1.5">
											<Label htmlFor="nameOnAccount">Name on Account</Label>
											<div className="relative">
												<Input
													id="nameOnAccount"
													placeholder="John Doe"
													value={bankFields.nameOnAccount}
													onChange={e => handleBankFieldChange('nameOnAccount', e.target.value)}
													onBlur={() => touchBank('nameOnAccount')}
													className={`pr-10 ${
														bankTouched.nameOnAccount
															? bankValid.nameOnAccount ? 'border-success' : 'border-destructive'
															: ''
													}`}
												/>
												<div className="absolute right-3 top-1/2 -translate-y-1/2">
													{bankTouched.nameOnAccount && (
														bankValid.nameOnAccount
															? <CheckCircle2 className="h-4 w-4 text-success" />
															: <AlertCircle className="h-4 w-4 text-destructive" />
													)}
												</div>
											</div>
										</div>

										{/* Bank field checklist */}
										<div className="rounded-lg border border-border bg-muted/30 p-3 space-y-2">
											<div className="flex items-center justify-between mb-1">
												<p className="text-xs font-medium text-muted-foreground">Required fields</p>
												<span className={`text-xs font-semibold ${allBankValid ? 'text-success' : 'text-muted-foreground'}`}>
													{Object.values(bankValid).filter(Boolean).length}/{Object.values(bankValid).length} complete
												</span>
											</div>
											<div className="grid grid-cols-2 gap-1.5">
												<FieldCheck label="Account type" valid={bankValid.accountType} touched={bankTouched.accountType} />
												<FieldCheck label="Routing number (9 digits)" valid={bankValid.routingNumber} touched={bankTouched.routingNumber} />
												<FieldCheck label="Account number" valid={bankValid.accountNumber} touched={bankTouched.accountNumber} />
												<FieldCheck label="Name on account" valid={bankValid.nameOnAccount} touched={bankTouched.nameOnAccount} />
											</div>
										</div>

										<Alert>
											<Landmark className="h-4 w-4" />
											<AlertDescription>ACH payments take 1-3 business days. Use test routing number <strong>111000025</strong> in sandbox.</AlertDescription>
										</Alert>
									</TabsContent>
								</Tabs>}

								{/* v2 submit button */}
								{version === 'v2' && (
									<div className="space-y-2">
										<Button
											type="submit"
											className="w-full shadow-button"
											disabled={!isAcceptJSLoaded || !readyToSubmit}
										>
											{!isAcceptJSLoaded
												? 'Loading payment library…'
												: !readyToSubmit
													? `Complete all fields to generate token (${completedCount}/${totalCount})`
													: `Generate ${paymentType === 'card' ? 'Card' : 'Bank'} Payment Token`
											}
										</Button>
										{!isAcceptJSLoaded && (
											<Alert>
												<AlertDescription>{acceptJSError || 'Loading Authorize.net AcceptJS library…'}</AlertDescription>
											</Alert>
										)}
									</div>
								)}
							</form>
						</CardContent>
					</Card>
				</div>

				{/* Token display & processing */}
				{paymentToken && (
					<Card className="shadow-card bg-gradient-card">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								<span className="flex items-center gap-2">
									<Eye className="h-5 w-5 text-muted-foreground" />Payment Token (Testing View)
								</span>
								<Button variant="outline" size="sm" onClick={() => setShowTokenDetails(!showTokenDetails)}>
									{showTokenDetails ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
									{showTokenDetails ? 'Hide' : 'Show'} Details
								</Button>
							</CardTitle>
							<CardDescription>Review the payment token before processing the transaction</CardDescription>
						</CardHeader>
						<CardContent className="space-y-6">
							{showTokenDetails && (
								<div className="space-y-4">
									<div className="grid sm:grid-cols-3 gap-4">
										<div className="space-y-1"><Label>Result Code</Label><Input value={paymentToken.messages?.resultCode || ''} readOnly /></div>
										<div className="space-y-1"><Label>Message Code</Label><Input value={paymentToken.messages?.message?.map((m: any) => m.code).join(', ') || ''} readOnly /></div>
										<div className="space-y-1"><Label>Message</Label><Input value={paymentToken.messages?.message?.map((m: any) => m.text).join(' | ') || ''} readOnly /></div>
									</div>
									<div className="space-y-2"><Label>Data Descriptor</Label><Textarea value={paymentToken.opaqueData.dataDescriptor} readOnly className="font-mono text-sm" /></div>
									<div className="space-y-2"><Label>Payment Nonce (Data Value)</Label><Textarea value={paymentToken.opaqueData.dataValue} readOnly className="font-mono text-sm" rows={4} /></div>
								</div>
							)}
							<Alert>
								<ShieldCheck className="h-4 w-4" />
								<AlertDescription>Payment token generated. This nonce represents the card data securely — your server never sees the raw card number.</AlertDescription>
							</Alert>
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

export default AcceptJSForm;

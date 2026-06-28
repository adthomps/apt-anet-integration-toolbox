import { Server, Code, Database, Shield, Package, CheckCircle } from 'lucide-react';
import type { MethodData } from '../types';

export const medusaMethod: MethodData & { id?: string; displayMethods?: string[]; keyFeatures?: string[]; pciScope?: string } = {
  id: 'medusa',
  name: 'Medusa Commerce',
  category: 'isv',
  badge: { type: 'api-protocol', text: 'Headless' },
  description: 'Authorize.net payment provider plugin for Medusa v2. Handles authorize, capture, refund, and cancel through Medusa\'s payment module using the XML/JSON API with Accept.js tokenization on the client.',
  hasDemo: false,
  tags: ['Medusa', 'Headless', 'Next.js', 'Plugin', 'ISV'],
  displayMethods: [],
  keyFeatures: [
    'payment-authorizenet-medusa plugin for Medusa v2',
    'authorizenet-react for browser-side Accept.js tokenization',
    'authorize, capture, refund, cancel lifecycle',
    'XML/JSON API (createTransactionRequest) on the server',
    'opaqueData nonce flow — card data never touches your server',
    'Sandbox and production environment config',
  ],
  pciScope: 'SAQ A-EP — storefront hosts card inputs, Accept.js tokenizes before submission',
  howItWorks: {
    steps: [
      { icon: Code, label: 'Customer enters card in <Card> component' },
      { icon: Shield, label: 'Accept.js tokenizes → opaqueData nonce' },
      { icon: Server, label: 'createToken() → initiatePaymentSession' },
      { icon: Package, label: 'Medusa plugin receives nonce' },
      { icon: Database, label: 'createTransactionRequest to Authorize.net' },
      { icon: CheckCircle, label: 'transactionResponse → order confirmed' },
    ],
  },
  integrationDetails: [
    'Install payment-authorizenet-medusa on the Medusa backend.',
    'Set AUTHORIZE_NET_API_LOGIN_ID and AUTHORIZE_NET_TRANSACTION_KEY in backend .env.',
    'Register the provider in medusa-config.ts under the payment module.',
    'Install authorizenet-react in the Next.js storefront.',
    'Wrap the card form in <AuthorizeNetProvider> with apiLoginId and clientKey.',
    'Call createToken() in the checkout submit handler to get an opaqueData nonce.',
    'Pass the nonce via initiatePaymentSession to the Medusa backend.',
    'Set environment: "production" and swap credentials before going live.',
  ],
  integrationArchitecture: {
    flow: 'Browser → Accept.js → opaqueData → Medusa Backend → payment-authorizenet-medusa → Authorize.net API',
    components: [
      { name: 'authorizenet-react', icon: Code, description: 'React wrapper for Accept.js. <AuthorizeNetProvider> + <Card> component tokenize card data in the browser.' },
      { name: 'payment-authorizenet-medusa', icon: Package, description: 'Medusa payment provider plugin. Receives opaqueData and calls createTransactionRequest.' },
      { name: 'Authorize.net XML/JSON API', icon: Database, description: 'Processes the transaction and returns transId, responseCode.' },
    ],
    dataFlow: 'Card data is tokenized in the browser by Accept.js. The server receives only an opaqueData nonce — card numbers never touch your backend.',
    supports: ['Credit / Debit Cards', 'Authorize + Capture', 'Authorize Only', 'Refund', 'Cancel'],
  },
  availableOptions: [
    'capture: true — Auth + Capture in one step (most common)',
    'capture: false — Authorize only, capture separately',
    'environment: "sandbox" | "production"',
    'Full Medusa payment lifecycle: authorize, capture, refund, cancel',
  ],
  bestUseCases: [
    'Headless commerce storefronts built on Medusa v2',
    'Teams using Medusa\'s modular payment system',
    'Next.js storefronts needing Authorize.net as a payment provider',
    'ISVs building Authorize.net-powered ecommerce platforms on Medusa',
  ],
  securityCompliance: [
    'Never expose AUTHORIZE_NET_TRANSACTION_KEY in the browser or client-side env vars',
    'NEXT_PUBLIC_AUTHORIZENET_PUBLIC_CLIENT_KEY is safe for browser use — it is not the Transaction Key',
    'Accept.js tokenizes card data before it reaches your server — SAQ A-EP scope',
    'Use HTTPS for all storefront and backend endpoints',
    'Store credentials in environment variables, never in source control',
  ],
  warnings: [
    'Never commit .env files containing API Login ID or Transaction Key to version control',
    'Do not use sandbox credentials in production — set environment: "production" and swap keys',
    'Ensure <Card> is always a child of <AuthorizeNetProvider> or tokenization will fail',
    'Always pass cart data in initiatePaymentSession — the plugin requires it to process the payment',
  ],
  apiSupport: {
    nvp: null,
    xmlJson: 'Used by payment-authorizenet-medusa — createTransactionRequest is the primary payment call',
    soap: null,
    rest: 'Webhooks available for authoritative transaction event delivery',
  },
};

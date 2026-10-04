import { Code, CreditCard, ArrowRight, ShieldCheck, Globe, Monitor, Server, Lock } from 'lucide-react';
import type { MethodData, ApiExamples, ComparisonCard, AIStarterContent } from '../types';

export const acceptjsMethod: MethodData & { displayMethods?: string[]; keyFeatures?: string[]; pciScope?: string } = {
  name: 'AcceptJS',
  category: 'hosted',
  vasCounterparts: [
    { id: 'microform', role: 'primary', note: 'Keeps a custom checkout layout with hosted card fields.' },
    { id: 'unifiedCheckout', role: 'alternate', note: 'Token-return mode plus a backend sale, when the custom form need not be kept.' },
  ],
  featureMatrix: { group: 'hosted-modern', label: 'Accept.js' },
  badge: { type: 'saq-aep', text: 'SAQ A-EP' },
  description: 'Client-side tokenization for custom payment form integration. Card data enters your page before tokenization.',
  tags: ['Custom Forms', 'Tokenization'],
  displayMethods: [
    'Custom Form (your design)'
  ],
  keyFeatures: [
    'Client-side tokenization (opaqueData nonce)',
    'Full design control',
    'Credit card & eCheck',
    'Real-time validation',
  ],
  pciScope: 'Card data enters your page (higher PCI scope)',
  howItWorks: {
    steps: [
      { icon: Code, label: 'Load Accept.js' },
      { icon: CreditCard, label: 'Collect Card Data' },
      { icon: ArrowRight, label: '' },
      { icon: ShieldCheck, label: 'Tokenize (Browser)' },
      { icon: ArrowRight, label: '' },
      { icon: Globe, label: 'Process Payment (API)' },
    ]
  },
  integrationDetails: [
    'Load Accept.js library from Authorize.net CDN',
    'Create custom payment form with your design',
    'Collect card/bank data in browser',
    'Call Accept.dispatchData() to tokenize',
    'Send payment nonce to your server',
    'Process transaction via Authorize.net API',
    'Handle duplicate transactions (E00039) gracefully',
    'Log request IDs for support/debugging',
  ],
  integrationArchitecture: {
    flow: 'Browser → Accept.js → Payment Token → Your Server → Authorize.net',
    components: [
      { name: 'Client (Browser)', icon: Monitor, description: 'Loads Accept.js library and collects card data' },
      { name: 'Accept.js Library', icon: Code, description: 'Tokenizes payment data client-side' },
      { name: 'Your Server', icon: Server, description: 'Receives nonce, processes transaction' },
      { name: 'Authorize.net API', icon: Lock, description: 'Validates and settles payment' },
    ],
    dataFlow: 'Card data enters your page temporarily before tokenization. Only the secure nonce travels to your server.',
    supports: ['Credit Cards', 'Debit Cards', 'eCheck/ACH'],
  },
  availableOptions: [
    'Credit/Debit card payments',
    'eCheck/ACH bank transfers',
    'Custom form styling',
    'Real-time validation',
    'Mobile-optimized forms',
  ],
  bestUseCases: [
    'Custom branded checkout',
    'E-commerce platforms',
    'Single-page applications',
    'Mobile web payments',
    'Design flexibility required',
  ],
  securityCompliance: [
    'SAQ A-EP compliant tokenization',
    'Card data enters your page (higher scope)',
    'TLS encrypted transmission',
    'One-time use payment nonces',
    'PCI DSS compliance assistance',
    'Do not persist opaqueData; use immediately',
  ],
  warnings: [
    'Card data enters your page before tokenization',
    'Requires SAQ A-EP self-assessment (22+ questions)',
    'Do not log full PAN/CVV anywhere',
    'Ensure clock sync to avoid auth issues',
  ],
  apiSupport: {
    nvp: null,
    xmlJson: 'Required — createTransactionRequest with opaqueData nonce; createCustomerProfileRequest for CIM storage',
    soap: 'CIM SOAP available (legacy only; use XML/JSON for all new code)',
    rest: 'REST Webhooks — subscribe to payment events (authcapture, fraud, void, refund)',
  },
};

export const acceptjsApiExamples: ApiExamples = {
  flow: 'Load Accept.js → Collect Card Data → Tokenize (Browser) → Send Token → Process Payment (API)',
  examples: [
    {
      title: 'Load Accept.js Library',
      description: 'Include the Accept.js script in your HTML page.',
      language: 'html',
      code: `<script type="text/javascript" 
  src="https://jstest.authorize.net/v1/Accept.js" 
  charset="utf-8">
</script>`
    },
    {
      title: 'Dispatch Payment Data',
      description: 'Collect card data and request a payment nonce from Authorize.net.',
      language: 'javascript',
      code: `const secureData = {
  authData: {
    clientKey: "YOUR_PUBLIC_CLIENT_KEY",
    apiLoginID: "YOUR_API_LOGIN_ID"
  },
  cardData: {
    cardNumber: "4111111111111111",
    month: "12",
    year: "2025",
    cardCode: "123"
  }
};

Accept.dispatchData(secureData, responseHandler);

function responseHandler(response) {
  if (response.messages.resultCode === "Error") {
    console.error(response.messages.message);
  } else {
    // Send to your server
    const nonce = response.opaqueData.dataValue;
    const descriptor = response.opaqueData.dataDescriptor;
  }
}`
    },
    {
      title: 'Process Payment (Server-Side)',
      description: 'Use the payment nonce to create a transaction via Authorize.net API.',
      language: 'json',
      code: `{
  "createTransactionRequest": {
    "merchantAuthentication": {
      "name": "API_LOGIN_ID",
      "transactionKey": "TRANSACTION_KEY"
    },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "29.99",
      "payment": {
        "opaqueData": {
          "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT",
          "dataValue": "PAYMENT_NONCE_FROM_ACCEPT_JS"
        }
      }
    }
  }
}`
    }
  ]
};


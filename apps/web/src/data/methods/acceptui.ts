import { Users, ArrowRight, ShieldCheck, CreditCard, Globe, MousePointer, LayoutGrid, Code, Server } from 'lucide-react';
import type { MethodData, ApiExamples, ComparisonCard, AIStarterContent } from '../types';

export const acceptuiMethod: MethodData & { displayMethods?: string[]; keyFeatures?: string[]; pciScope?: string } = {
  name: 'AcceptUI',
  category: 'hosted',
  vasCounterparts: [
    { id: 'unifiedCheckout', role: 'primary' },
  ],
  featureMatrix: { group: 'hosted-modern', label: 'Accept UI' },
  badge: { type: 'saq-a', text: 'SAQ A' },
  description: 'Hosted modal lightbox for quick and secure payment integration. No card data touches your page.',
  tags: ['Lightbox', 'Hosted UI'],
  displayMethods: [
    'Hosted Modal (Lightbox)'
  ],
  keyFeatures: [
    'No card data on your page',
    'Hosted secure UI (modal popup)',
    'Quick integration via button attribute',
    'Minimal PCI scope (SAQ A)',
  ],
  pciScope: 'No card data on your page (lowest PCI scope)',
  howItWorks: {
    steps: [
      { icon: Users, label: 'Click Button' },
      { icon: ArrowRight, label: '' },
      { icon: ShieldCheck, label: 'Hosted Lightbox' },
      { icon: ArrowRight, label: '' },
      { icon: CreditCard, label: 'Payment Token' },
      { icon: ArrowRight, label: '' },
      { icon: Globe, label: 'Process (API)' },
    ]
  },
  integrationDetails: [
    'Load AcceptUI.js library from Authorize.net',
    'Add button with AcceptUI class',
    'Configure data attributes on button',
    'User clicks to open lightbox modal',
    'Handle response in callback function',
    'Process payment nonce on server',
    'Provide fallback messaging if lightbox fails to load',
    'Localize button/header text for user locale',
  ],
  integrationArchitecture: {
    flow: 'Button Click → Hosted Lightbox → Payment Token → Your Server → Authorize.net',
    components: [
      { name: 'Payment Button', icon: MousePointer, description: 'Triggers hosted lightbox modal' },
      { name: 'Hosted Lightbox', icon: LayoutGrid, description: 'Authorize.net iframe collects card data' },
      { name: 'Callback Handler', icon: Code, description: 'Receives tokenized payment nonce' },
      { name: 'Your Server', icon: Server, description: 'Processes transaction with nonce' },
    ],
    dataFlow: 'Card data never touches your page. All sensitive data is collected within the secure hosted iframe.',
    supports: ['Credit Cards', 'Debit Cards', 'eCheck/ACH'],
  },
  availableOptions: [
    'Credit/Debit card payments',
    'eCheck/ACH bank transfers',
    'Billing address collection',
    'Customizable button text',
    'Response handler callbacks',
  ],
  bestUseCases: [
    'Quick integration needed',
    'Minimal PCI scope required',
    'Standard payment forms',
    'Low development resources',
    'Hosted UI acceptable',
  ],
  securityCompliance: [
    'SAQ A compliant hosted collection',
    'No card data on your servers',
    'Iframe-based secure modal',
    'Authorize.net hosted UI',
    'Automatic PCI compliance',
    'Token must be processed server-side only',
  ],
  warnings: [
    'Do not try to intercept or access card data from the lightbox iframe',
    'Do not store or log the payment nonce after it has been used',
    'Do not use in environments where popups are blocked without fallback',
    'Ensure global responseHandler is defined before opening',
  ],
  apiSupport: {
    nvp: null,
    xmlJson: 'Required — createTransactionRequest with opaqueData nonce returned by AcceptUI callback',
    soap: 'CIM SOAP available (legacy only; use XML/JSON for all new code)',
    rest: 'REST Webhooks — subscribe to payment events (authcapture, fraud, void, refund)',
  },
};

export const acceptuiApiExamples: ApiExamples = {
  flow: 'Add Button → User Clicks → Hosted Lightbox → Token Callback → Process Payment (API)',
  examples: [
    {
      title: 'Add AcceptUI Button',
      description: 'Add a payment button with AcceptUI data attributes.',
      language: 'html',
      code: `<button type="button"
  class="AcceptUI"
      data-billingAddressOptions='{"show":true, "required":false}'
  data-apiLoginID="YOUR_API_LOGIN_ID"
  data-clientKey="YOUR_PUBLIC_CLIENT_KEY"
  data-acceptUIFormBtnTxt="Pay Now"
  data-acceptUIFormHeaderTxt="Card Information"
  data-responseHandler="responseHandler">
  Pay Now
</button>

<script type="text/javascript"
  src="https://jstest.authorize.net/v3/AcceptUI.js"
  charset="utf-8">
</script>`
    },
    {
      title: 'Handle Response',
      description: 'Define the callback function to receive the payment nonce.',
      language: 'javascript',
      code: `function responseHandler(response) {
  if (response.messages.resultCode === "Error") {
    let errors = response.messages.message;
    errors.forEach(error => {
      console.error(error.code + ": " + error.text);
    });
  } else {
    // Payment nonce received
    const nonce = response.opaqueData.dataValue;
    const descriptor = response.opaqueData.dataDescriptor;
    
    // Send to your server for processing
    processPayment(nonce, descriptor);
  }
}`
    },
    {
      title: 'Process Payment (Server-Side)',
      description: 'Use the payment nonce to create a transaction.',
      language: 'json',
      code: `{
  "createTransactionRequest": {
    "merchantAuthentication": {
      "name": "API_LOGIN_ID",
      "transactionKey": "TRANSACTION_KEY"
    },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "49.99",
      "payment": {
        "opaqueData": {
          "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT",
          "dataValue": "PAYMENT_NONCE_FROM_ACCEPT_UI"
        }
      }
    }
  }
}`
    }
  ]
};

// AI starter content for this method is provided by the module export `acceptuiAIStarter` (preferred canonical source)


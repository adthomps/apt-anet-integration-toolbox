import type { MethodData } from '../types';

import { User, Server, CreditCard, Lock, AlertTriangle } from 'lucide-react';

const dpmMethod: MethodData & { id?: string; displayMethods?: string[]; keyFeatures?: string[]; pciScope?: string } = {
  displayMethods: ['Merchant-hosted form, direct POST'],
  keyFeatures: [
    'Full UI control (merchant renders form)',
    'Card data POSTs directly to Authorize.net',
    'Higher PCI requirements (SAQ A-EP)',
    'Legacy method — migrate to Accept.js',
  ],
  id: 'dpm',
  name: 'Direct Post Method (DPM)',
  category: 'hosted',
  vasCounterparts: [
    { id: 'microform', role: 'primary', note: 'Modern replacement for a merchant-hosted form.' },
    { id: 'unifiedCheckout', role: 'alternate', note: 'Use Unified Checkout when the existing custom form need not be kept; Microform is the primary target.' },
  ],
  featureMatrix: { group: 'hosted-legacy', label: 'DPM' },
  badge: { type: 'saq-aep', text: 'SAQ A-EP' },
  description: 'Merchant-hosted payment form that posts directly to Authorize.net. Offers more control over UI but increases PCI scope and complexity.',
  tags: ['merchant-hosted', 'legacy', 'PCI-increased'],
  howItWorks: {
    steps: [
      { icon: User, label: 'Customer enters payment details on merchant site' },
      { icon: Server, label: 'Merchant server posts data to Authorize.net' },
      { icon: CreditCard, label: 'Authorize.net processes payment and returns result' }
    ]
  },
  integrationDetails: [
    'Build a payment form on your site.',
    'Collect payment data and post directly to Authorize.net.',
    'Handle relay response from Authorize.net to display result.'
  ],
  integrationArchitecture: {
    flow: 'Customer → Merchant site (form) → Authorize.net → Merchant site (relay response)',
    components: [
      { name: 'Merchant Server', icon: Server, description: 'Hosts payment form and posts data to Authorize.net.' },
      { name: 'Authorize.net', icon: Lock, description: 'Processes payment and returns result.' },
      { name: 'Customer', icon: User, description: 'Enters payment details.' }
    ],
    dataFlow: 'Payment data passes through merchant server, increasing PCI scope.',
    supports: ['Credit Card', 'eCheck']
  },
  availableOptions: [
    'Relay response URL',
    'Custom receipt page',
    'Full UI control',
    'Email receipts'
  ],
  bestUseCases: [
    'Merchants needing custom UI with legacy integration',
    'Existing DPM implementations'
  ],
  securityCompliance: [
    'Merchant server handles card data',
    'SAQ A-EP required',
    'Higher PCI DSS requirements'
  ],
  warnings: [
    'Not recommended for new integrations',
    'Merchant is responsible for PCI compliance',
    'Legacy method, consider modern alternatives'
  ],
  apiSupport: {
    nvp: 'Required — HMAC-SHA512 signed form POST; your page renders card fields, form POSTs directly to Authorize.net',
    xmlJson: 'Optional — getTransactionDetailsRequest for post-payment reporting; migrate to Accept.js + createTransactionRequest',
    soap: null,
    rest: 'REST Webhooks — authoritative fulfillment signal; recommended over relay response (browser-mediated)',
  },
};

export { dpmMethod };

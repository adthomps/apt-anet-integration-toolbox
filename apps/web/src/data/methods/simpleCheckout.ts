import type { MethodData } from '../types';

import { User, Lock, CreditCard } from 'lucide-react';

const simpleCheckoutMethod: MethodData & { id?: string; displayMethods?: string[]; keyFeatures?: string[]; pciScope?: string } = {
  displayMethods: ['Buy Now/Donate button'],
  keyFeatures: [
    'No coding required — MI-generated button HTML',
    'Hosted checkout (Authorize.net page)',
    'Fixed amounts only — set in dashboard',
    'Deprecated — migrate to Accept Hosted',
  ],
  id: 'simpleCheckout',
  name: 'Simple Checkout',
  category: 'hosted',
  vasCounterparts: [
    { id: 'payByLink', role: 'primary' },
  ],
  featureMatrix: { group: 'hosted-legacy', label: 'Simple Checkout' },
  badge: { type: 'saq-a', text: 'SAQ A' },
  description: 'Add Buy Now or Donate buttons to your site for quick, simple payments. Authorize.net hosts the checkout and processes the payment.',
  tags: ['hosted', 'no-code', 'simple'],
  howItWorks: {
    steps: [
      { icon: User, label: 'Customer clicks Buy Now/Donate button' },
      { icon: Lock, label: 'Redirected to Authorize.net hosted checkout' },
      { icon: CreditCard, label: 'Payment processed and confirmation displayed' }
    ]
  },
  integrationDetails: [
    'Create Buy Now or Donate button in the merchant portal.',
    'Embed button on your website.',
    'Customer is redirected to Authorize.net for payment.',
    'Confirmation is displayed after payment.'
  ],
  integrationArchitecture: {
    flow: 'Website button → Authorize.net hosted checkout → Confirmation',
    components: [
      { name: 'Website', icon: User, description: 'Displays Buy Now/Donate button.' },
      { name: 'Authorize.net Hosted Checkout', icon: Lock, description: 'Handles payment securely.' }
    ],
    dataFlow: 'No payment data on merchant server. All handled by Authorize.net.',
    supports: ['Credit Card']
  },
  availableOptions: [
    'Button customization',
    'Email receipts',
    'Simple reporting'
  ],
  bestUseCases: [
    'Nonprofits and small businesses',
    'Quick, one-time payments'
  ],
  securityCompliance: [
    'No card data on merchant server',
    'SAQ A eligible',
    'PCI DSS compliant'
  ],
  warnings: [
    'Limited to simple sales/donations',
    'No recurring billing or advanced features'
  ],
  apiSupport: {
    nvp: 'Yes — MI generates button HTML with x_login + x_amount; customer browser POSTs to Authorize.net (no fingerprint required)',
    xmlJson: 'Optional — getTransactionDetailsRequest for post-payment reporting; no API to create or manage buttons',
    soap: null,
    rest: 'REST Webhooks — only programmatic payment notification available for this method',
  },
};

export { simpleCheckoutMethod };

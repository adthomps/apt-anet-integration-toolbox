import type { MethodData } from '../types';


import { User, Server, CreditCard, Lock, AlertTriangle } from 'lucide-react';

const simMethod: MethodData & { id?: string; displayMethods?: string[]; keyFeatures?: string[]; pciScope?: string } = {
  displayMethods: ['Hosted payment form'],
  keyFeatures: [
    'No payment data on merchant server',
    'Authorize.net hosts the payment form',
    'HMAC-SHA512 fingerprint required per transaction',
    'Relay response for UX; webhooks for fulfillment',
  ],
  id: 'sim',
  name: 'Server Integration Method (SIM)',
  category: 'hosted',
  vasCounterparts: [
    { id: 'unifiedCheckout', role: 'primary', note: 'Owner-provided SMB target; migration applicability to verify.' },
  ],
  featureMatrix: { group: 'hosted-legacy', label: 'SIM' },
  badge: { type: 'saq-a', text: 'SAQ A' },
  description: 'Legacy hosted payment form. Authorize.net hosts the payment page and handles all payment data, reducing PCI scope. Simple to implement but limited in customization.',
  tags: ['hosted', 'legacy', 'PCI-minimized'],
  howItWorks: {
    steps: [
      { icon: User, label: 'Customer enters payment details on hosted form' },
      { icon: Server, label: 'Authorize.net processes payment' },
      { icon: CreditCard, label: 'Transaction result displayed to customer' }
    ]
  },
  integrationDetails: [
    'Generate a payment form with required fields and signature.',
    'Redirect customer to Authorize.net hosted payment page.',
    'Customer enters payment details; payment is processed by Authorize.net.',
    'Customer is redirected back to your site with transaction result.'
  ],
  integrationArchitecture: {
    flow: 'Merchant site → Authorize.net hosted payment form → Authorize.net payment processing → Merchant site (relay response)',
    components: [
      { name: 'Merchant Server', icon: Server, description: 'Initiates transaction and handles relay response.' },
      { name: 'Authorize.net Hosted Form', icon: Lock, description: 'Displays payment form and processes payment securely.' },
      { name: 'Customer', icon: User, description: 'Enters payment details and receives result.' }
    ],
    dataFlow: 'No payment data passes through merchant server. All sensitive data handled by Authorize.net.',
    supports: ['Credit Card', 'eCheck']
  },
  availableOptions: [
    'Relay response URL',
    'Custom receipt page',
    'Limited UI customization (logo, colors)',
    'Email receipts'
  ],
  bestUseCases: [
    'Merchants needing simple, PCI-minimized integration',
    'Legacy integrations still in use'
  ],
  securityCompliance: [
    'No card data on merchant server',
    'SAQ A eligible',
    'PCI DSS compliant (when implemented as specified)'
  ],
  warnings: [
    'Not recommended for new integrations',
    'Limited customization and branding',
    'Deprecated in favor of newer hosted solutions'
  ],
  apiSupport: {
    nvp: 'Required — HMAC-SHA512 signed form POST to transact.dll; Authorize.net serves the hosted payment page',
    xmlJson: 'Optional — getTransactionDetailsRequest for post-payment reporting and reconciliation',
    soap: null,
    rest: 'REST Webhooks — authoritative fulfillment signal; recommended over relay response (browser-mediated)',
  },
};

export { simMethod };

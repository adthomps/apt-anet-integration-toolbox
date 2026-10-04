import type { MethodData } from '../types';

import { User, Lock, CreditCard, Mail } from 'lucide-react';

const invoicingMethod: MethodData & { id?: string; displayMethods?: string[]; keyFeatures?: string[]; pciScope?: string } = {
  id: 'invoicing',
  name: 'Invoicing',
  category: 'hosted',
  vasCounterparts: [
    { id: 'invoicing', role: 'primary' },
  ],
  featureMatrix: { group: 'hosted-legacy', label: 'Invoicing' },
  badge: { type: 'saq-a', text: 'SAQ A' },
  description: 'Send invoices and accept payments online. Authorize.net handles the invoice delivery, payment collection, and notifications.',
  displayMethods: ['Merchant portal, email invoice, hosted payment page'],
  keyFeatures: [
    'No-code invoicing via Merchant Interface',
    'Customer pays via secure hosted page',
    'Automated email notifications and reminders',
    'No payment data on merchant server',
  ],
  tags: ['hosted', 'no-code', 'invoicing'],
  howItWorks: {
    steps: [
      { icon: Mail, label: 'Merchant sends invoice via email' },
      { icon: User, label: 'Customer receives invoice and clicks payment link' },
      { icon: Lock, label: 'Authorize.net hosts secure payment page' },
      { icon: CreditCard, label: 'Customer pays online' }
    ]
  },
  integrationDetails: [
    'Create and send invoice from merchant portal.',
    'Customer receives invoice email with payment link.',
    'Customer pays via Authorize.net hosted page.',
    'Payment confirmation and notifications sent.'
  ],
  integrationArchitecture: {
    flow: 'Merchant portal → Email invoice → Customer → Authorize.net hosted payment page → Confirmation',
    components: [
      { name: 'Merchant Portal', icon: Mail, description: 'Creates and sends invoices.' },
      { name: 'Customer', icon: User, description: 'Receives invoice and pays online.' },
      { name: 'Authorize.net Hosted Payment Page', icon: Lock, description: 'Handles payment securely.' }
    ],
    dataFlow: 'No payment data on merchant server. All handled by Authorize.net.',
    supports: ['Credit Card', 'eCheck']
  },
  availableOptions: [
    'Custom invoice branding',
    'Automated reminders',
    'Email receipts',
    'Reporting'
  ],
  bestUseCases: [
    'Service businesses',
    'Remote billing and payment collection'
  ],
  securityCompliance: [
    'No card data on merchant server',
    'SAQ A eligible',
    'PCI DSS compliant'
  ],
  warnings: [
    'Limited to invoice-based payments',
    'No in-person payment support'
  ],
  apiSupport: {
    nvp: null,
    xmlJson: 'Optional — getTransactionDetailsRequest for post-payment reporting; no API to create or send invoices',
    soap: null,
    rest: 'REST Webhooks — only programmatic payment notification available for this method',
  },
};

export { invoicingMethod };

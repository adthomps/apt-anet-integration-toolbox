import type { MethodData, ApiExamples } from '../types';
import { Monitor, FlaskConical } from 'lucide-react';
import { ArrowRight, ShieldCheck, Code } from 'lucide-react';
export const DemoProductMethod: MethodData & { displayMethods?: string[]; keyFeatures?: string[]; pciScope?: string } = {
  id: 'demoproduct',
  name: 'Demo Product Example',
   badge: { type: 'demo', text: 'Demo' },
  description: 'Demo Product is a sample payment method provided for demonstration, testing, and development purposes. It simulates a real payment flow without processing actual transactions, making it ideal for learning and sandbox environments.',
  displayMethods: [
    'Demo Integration'
  ],
  keyFeatures: [
    'No real funds are moved',
    'Safe for testing and demos',
    'Mimics real payment flow for UI/UX validation',
    'Instant approval or failure responses',
    'No PCI compliance required (no real card data)'
  ],
  pciScope: 'No PCI scope. No real card data is processed or stored.',
  bestUseCases: [
    'Developers building or testing payment UIs',
    'Demoing payment flows to stakeholders',
    'Automated test environments',
    'Training and onboarding new team members'
  ],
  tags: ['demo', 'test', 'sandbox', 'sample'],
  howItWorks: {
    steps: [
       { icon: Monitor, label: 'User enters sample payment details' },
       { icon: ArrowRight, label: '' },
       { icon: FlaskConical, label: 'Demo Product simulates payment request' },
       { icon: ArrowRight, label: '' },
       { icon: Code, label: 'UI displays simulated result (success/failure)' },
       { icon: ShieldCheck, label: 'No real transaction occurs' }
    ]
  },
  integrationDetails: [
    'No API keys or credentials required.',
    'Integrate by importing the DemoProductMethod and using the provided UI components.',
    'Responses are instant and predictable for automated testing.'
  ],
  integrationArchitecture: {
    flow: 'Direct (no external API calls)',
    components: [
      {
        name: 'Merchant Site',
        icon: Monitor,
        description: 'Your local or test web application.'
      },
      {
        name: 'Demo Product Module',
        icon: FlaskConical,
        description: 'Simulates payment processing for demo and test purposes.'
      }
    ],
    dataFlow: 'User → Demo Product → UI',
    supports: ['Web', 'Local development']
  },
   availableOptions: [
     'Simulate payment success/failure',
     'Customizable mock responses',
     'UI-only mode (no backend)',
     'Integration with test automation',
     'Custom test data scenarios',
     'Demo mode for stakeholder presentations'
   ],
  securityCompliance: [
    'No sensitive data handled',
    'No PCI requirements',
    'Safe for public demos'
  ],
  warnings: [
    'Not for production use.',
    'Does not process real payments.',
    'Should not be used with real customer data.'
  ],
};

export const demoproductApiExamples: ApiExamples = {
  flow: 'Demo Product payment flow',
  examples: [
    {
      title: 'Basic Demo Product',
      request: '{ /* Demo Product request example */ }',
      response: '{ /* Demo Product response example */ }',
    },
  ],
};

import { Code, CreditCard, ArrowRight, ShieldCheck, Globe, Monitor, Server, Lock } from 'lucide-react';
import type { MethodData } from '../types';

export const acceptjsv2Method: MethodData & { displayMethods?: string[]; keyFeatures?: string[]; pciScope?: string } = {
  name: 'AcceptJS v2 (Legacy)',
  category: 'hosted',
  badge: { type: 'saq-aep', text: 'SAQ A-EP' },
  description: 'Legacy AcceptJS v2 reference. Active toolbox support is limited to AcceptJS v1 and AcceptUI v3.',
  tags: ['v2 CDN', 'Enhanced Form', 'showForm', 'AcceptUI'],
  hasDemo: true,
  displayMethods: ['Custom Form (minimal)'],
  keyFeatures: [
    'Accept.dispatchData() only',
    'No AcceptUI modal',
    'Full cardData fields (zip, fullName)',
    'Credit card & eCheck',
  ],
  pciScope: 'Card data enters your page (higher PCI scope)',
  howItWorks: {
    steps: [
      { icon: Code, label: 'Load /v1/Accept.js' },
      { icon: CreditCard, label: 'Collect Card Data' },
      { icon: ArrowRight, label: '' },
      { icon: ShieldCheck, label: 'dispatchData()' },
      { icon: ArrowRight, label: '' },
      { icon: Globe, label: 'Process Payment (API)' },
    ],
  },
  integrationDetails: [
    'Load Accept.js v1 from /v1/Accept.js CDN path',
    'Build your own payment form with all cardData fields',
    'Call Accept.dispatchData() to tokenize (no UI modal)',
    'v1 does not support Accept.showForm() — use AcceptUI v3 for hosted modal flows',
    'Supports zip (AVS) and fullName in cardData',
    'Send opaqueData nonce to your server for processing',
  ],
  integrationArchitecture: {
    flow: 'Browser → /v1/Accept.js → Accept.dispatchData() → opaqueData → Your Server → Authorize.net',
    components: [
      { name: 'Client (Browser)', icon: Monitor, description: 'Loads v1 Accept.js and collects full cardData' },
      { name: 'Accept.js v1', icon: Code, description: 'Tokenizes via dispatchData() only — no modal support' },
      { name: 'Your Server', icon: Server, description: 'Receives opaqueData nonce and processes transaction' },
      { name: 'Authorize.net API', icon: Lock, description: 'Validates and settles payment' },
    ],
    dataFlow: 'Card data enters your page, is tokenized client-side via dispatchData(), and only the nonce travels to your server.',
    supports: ['Credit Cards', 'Debit Cards', 'eCheck/ACH'],
  },
  availableOptions: [
    'Credit/Debit card payments with full cardData',
    'eCheck/ACH bank transfers',
    'AVS (zip code) field',
    'Cardholder name field',
    'Custom form styling',
  ],
  bestUseCases: [
    'Minimal integration reference',
    'Learning Accept.dispatchData() flow',
    'Custom forms that do not need AcceptUI modal',
    'v1 → v2 migration baseline',
  ],
  securityCompliance: [
    'SAQ A-EP applies — card data enters your page',
    'Card data is tokenized client-side before leaving the browser',
    'Only opaqueData nonce is sent to your server',
    'TLS required for all payment pages',
  ],
  warnings: [
    'This is a legacy reference only; active support is AcceptJS v1 + AcceptUI v3',
    'v1 CDN (/v1/Accept.js) does not support Accept.showForm()',
    'Use /v3/AcceptUI.js if you need the hosted AcceptUI modal',
    'SAQ A-EP compliance required — your page touches card data',
  ],
};

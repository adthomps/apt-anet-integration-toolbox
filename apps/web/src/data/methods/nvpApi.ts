import { Landmark, Server, Code, ArrowRight, AlertTriangle } from 'lucide-react';
import type { MethodData } from '../types';

export const nvpApiMethod: MethodData & { id?: string; displayMethods?: string[]; keyFeatures?: string[]; pciScope?: string } = {
  id: 'nvpApi',
  name: 'AIM / NVP API',
  category: 'direct-api',
  vasCounterparts: [
    { id: 'restPayments', role: 'primary' },
    { id: 'simpleOrderApi', role: 'legacy', note: 'Legacy toolkit; not recommended for new builds.' },
  ],
  featureMatrix: { group: 'direct-legacy', label: 'AIM / NVP API' },
  badge: { type: 'legacy', text: 'Legacy NVP' },
  description: 'Legacy Name-Value Pair (NVP) API for direct server-to-server payment processing. AIM (Advanced Integration Method) sends raw card data and transaction fields as a key=value POST directly from your server to Authorize.net. Predecessor to the XML/JSON API.',
  hasDemo: false,
  tags: ['AIM', 'NVP', 'Server-Side', 'Legacy'],
  displayMethods: [
    'NVP POST to secure.authorize.net/gateway/transact.dll',
  ],
  keyFeatures: [
    'Direct server-to-server NVP key=value POST',
    'AUTH_CAPTURE, AUTH_ONLY, CAPTURE_ONLY, CREDIT, VOID transaction types',
    'eCheck / ACH support via x_method=ECHECK',
    'Migrate to XML/JSON API (createTransactionRequest) for all new code',
  ],
  pciScope: 'SAQ D — raw card data passes through your server',
  howItWorks: {
    steps: [
      { icon: Code, label: 'Build NVP key=value POST body' },
      { icon: ArrowRight, label: '' },
      { icon: Server, label: 'POST to secure.authorize.net/gateway/transact.dll' },
      { icon: ArrowRight, label: '' },
      { icon: Landmark, label: 'Parse pipe-delimited NVP response' },
    ],
  },
  integrationDetails: [
    'POST required fields: x_login, x_tran_key, x_card_num, x_exp_date, x_amount, x_type.',
    'Response is a pipe-delimited string: position 1 = response code (1=Approved, 2=Declined, 3=Error).',
    'Use x_version=3.1 and x_delim_data=TRUE, x_delim_char=| in every request.',
    'Store x_login and x_tran_key as server-side secrets — never expose to the client.',
    'Use getTransactionDetailsRequest (XML/JSON API) for post-payment reporting and reconciliation.',
    'All AIM operations have direct equivalents in the XML/JSON API — plan migration to createTransactionRequest.',
  ],
  integrationArchitecture: {
    flow: 'Merchant Server → NVP POST → secure.authorize.net/gateway/transact.dll → pipe-delimited NVP response',
    components: [
      { name: 'Merchant Server', icon: Server, description: 'Builds the NVP request with card data and transaction parameters.' },
      { name: 'transact.dll Endpoint', icon: Landmark, description: 'Receives and processes the NVP POST; returns pipe-delimited response.' },
      { name: 'Response Handler', icon: Code, description: 'Parses the pipe-delimited response; logs transaction ID and result code.' },
    ],
    dataFlow: 'Raw card data passes through your server to Authorize.net — requires SAQ D PCI compliance.',
    supports: ['Credit / Debit Cards', 'eCheck / ACH', 'AUTH_CAPTURE', 'AUTH_ONLY', 'CREDIT', 'VOID'],
  },
  availableOptions: [
    'x_type: AUTH_CAPTURE, AUTH_ONLY, CAPTURE_ONLY, CREDIT, VOID, PRIOR_AUTH_CAPTURE',
    'x_method: CC (credit card) or ECHECK (eCheck / ACH)',
    'x_recurring_billing: TRUE for subscription-like recurring charges',
    'x_duplicate_window: seconds window for duplicate transaction suppression',
    'x_email_customer: TRUE to send customer receipt email',
  ],
  bestUseCases: [
    'Maintaining existing AIM server-to-server integrations',
    'Understanding legacy NVP flow before migrating to XML/JSON API',
  ],
  securityCompliance: [
    'AIM passes raw card data through your server — requires SAQ D PCI self-assessment',
    'Store x_login and x_tran_key as encrypted server-side secrets',
    'Never log or cache raw card numbers — PCI DSS requirement',
    'Plan migration: AIM → XML/JSON API createTransactionRequest + Accept.js for tokenization',
  ],
  warnings: [
    'AIM passes raw card data through your server — highest PCI scope (SAQ D)',
    'No new Authorize.net features will be added to the NVP API — migrate to XML/JSON API',
    'SIM and DPM are separate hosted integration patterns — see the Hosted Solutions tab',
  ],
  apiSupport: {
    nvp: 'IS this API — NVP POST to secure.authorize.net/gateway/transact.dll',
    xmlJson: 'Replacement — all AIM operations have XML/JSON API equivalents; use createTransactionRequest',
    soap: null,
    rest: 'Complementary — REST Webhooks provide authoritative event notification to replace polling',
  },
};

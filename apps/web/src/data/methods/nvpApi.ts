import { Landmark, Server, Code, ArrowRight, AlertTriangle } from 'lucide-react';
import type { MethodData } from '../types';

export const nvpApiMethod: MethodData & { id?: string; displayMethods?: string[]; keyFeatures?: string[]; pciScope?: string } = {
  id: 'nvpApi',
  name: 'AIM / NVP API',
  badge: { type: 'legacy', text: 'Legacy NVP' },
  description: 'Legacy Name-Value Pair API covering AIM (direct server-to-server POST), SIM (hosted form with HMAC-SHA512 fingerprint), and DPM (merchant-hosted direct post). Predecessor to the XML/JSON API and Accept.js.',
  hasDemo: false,
  tags: ['AIM', 'SIM', 'DPM', 'NVP', 'Legacy'],
  displayMethods: [
    'AIM: NVP POST to secure.authorize.net/gateway/transact.dll',
    'SIM: Signed HTML form → Authorize.net hosted page',
    'DPM: Merchant-hosted form with direct card POST',
  ],
  keyFeatures: [
    'AIM: direct server-to-server NVP key=value POST',
    'SIM: HMAC-SHA512 signed redirect to hosted payment page',
    'DPM: merchant-hosted form posting card data directly to Authorize.net',
    'Migrate to XML/JSON API + Accept.js or Accept Hosted',
  ],
  pciScope: 'SAQ D (AIM — card data on server) · SAQ A-EP (DPM) · SAQ A (SIM)',
  howItWorks: {
    steps: [
      { icon: Code, label: 'Build NVP key=value POST (AIM) or signed form (SIM/DPM)' },
      { icon: ArrowRight, label: '' },
      { icon: Server, label: 'POST to secure.authorize.net/gateway/transact.dll' },
      { icon: ArrowRight, label: '' },
      { icon: Landmark, label: 'Parse NVP response or relay response' },
    ],
  },
  integrationDetails: [
    'AIM: POST x_login, x_tran_key, x_card_num, x_exp_date, x_amount (and others) as NVP to transact.dll.',
    'SIM: compute HMAC-SHA512(x_login^sequence^timestamp^amount, signature_key) → include as x_fp_hash in hidden form.',
    'DPM: same as SIM fingerprint but merchant page renders card fields; Authorize.net relays response back.',
    'Parse the pipe-delimited response string (position 1 = response code: 1=Approved, 2=Declined, 3=Error).',
    'For SIM/DPM: handle relay response URL (x_relay_url) or receipt link (x_receipt_link_method).',
    'Use getTransactionDetailsRequest (XML/JSON API) for post-payment reporting.',
  ],
  integrationArchitecture: {
    flow: 'Merchant → NVP POST (AIM) or signed form (SIM/DPM) → transact.dll → NVP response / relay response',
    components: [
      { name: 'Merchant Server / Page', icon: Server, description: 'Builds the NVP request or generates the HMAC-SHA512 signed form.' },
      { name: 'transact.dll Endpoint', icon: Landmark, description: 'Receives and processes the NVP POST or form submission.' },
      { name: 'Response Handler', icon: Code, description: 'Parses the pipe-delimited response or relay response URL.' },
    ],
    dataFlow: 'AIM: raw card data passes through your server (SAQ D). SIM: Authorize.net hosts card fields (SAQ A). DPM: card fields on merchant page (SAQ A-EP).',
    supports: ['Credit / Debit Cards', 'eCheck / ACH', 'AIM direct API', 'SIM hosted form', 'DPM direct post'],
  },
  availableOptions: [
    'x_type: AUTH_CAPTURE, AUTH_ONLY, CAPTURE_ONLY, CREDIT, VOID, PRIOR_AUTH_CAPTURE',
    'x_recurring_billing: TRUE for subscription-like charges',
    'x_show_form: PAYMENT_FORM (SIM/DPM hosted page option)',
    'x_relay_response: TRUE + x_relay_url for relay response flow',
    'x_receipt_link_method: GET/POST/LINK for receipt page',
  ],
  bestUseCases: [
    'Maintaining existing AIM, SIM, or DPM integrations',
    'Understanding legacy Authorize.net NVP flows before migration',
  ],
  securityCompliance: [
    'AIM: card data on server — requires SAQ D PCI self-assessment',
    'SIM/DPM: use HMAC-SHA512 with Signature Key for fingerprint (not HMAC-MD5 — deprecated)',
    'Never expose the Transaction Key or Signature Key in client-side code',
    'Plan migration to XML/JSON API + Accept.js to reduce scope and complexity',
  ],
  warnings: [
    'AIM passes raw card data through your server — highest PCI scope (SAQ D)',
    'HMAC-MD5 fingerprints are deprecated — use HMAC-SHA512 with Signature Key',
    'No new Authorize.net features will be added to NVP — migrate to XML/JSON API',
    'SIM → Accept Hosted · DPM → Accept.js · AIM → XML/JSON API + Accept.js',
  ],
  apiSupport: {
    nvp: 'IS this API — NVP POST to secure.authorize.net/gateway/transact.dll',
    xmlJson: 'Replacement — all NVP operations have XML/JSON API equivalents; use createTransactionRequest',
    soap: null,
    rest: 'Complementary — REST Webhooks provide authoritative fulfillment signal; replaces relay response',
  },
};

import type { MethodData } from '../types';

import { Server, FileText, Radio, ShieldAlert, Activity } from 'lucide-react';

// Silent Post — legacy server-to-server transaction notification used by
// SIM and DPM. Not an integration method in its own right (it has no UI of
// its own); it rides along with whichever of SIM/DPM initiated the
// transaction. Modeled as its own card here (same pattern as REST/Webhooks)
// purely so it has a home on the comparison grid that links straight to its
// live activity dashboard instead of an interactive demo — see
// apps/worker/src/silent.js for the receiver implementation and
// apps/web/src/pages/SilentPostActivityPage.tsx for the dashboard.
export const silentPostMethod: MethodData & { id?: string; displayMethods?: string[]; keyFeatures?: string[]; pciScope?: string } = {
  id: 'silentPost',
  name: 'Silent Post',
  category: 'hosted',
  vasCounterparts: [
    { id: 'saMerchantPost', role: 'primary', note: 'For Secure Acceptance flows.' },
    { id: 'webhooks', role: 'alternate', note: 'For other flows.' },
  ],
  demoRoute: '/reference/silent-post/activity',
  badge: { type: 'legacy', text: 'Legacy Notification' },
  description: 'Legacy server-to-server transaction notification for SIM and DPM. Authorize.net POSTs a form-encoded result to a configured URL after processing — no signature header, so environment and authenticity can only be inferred, not cryptographically verified.',
  hasDemo: false,
  tags: ['SIM', 'DPM', 'Legacy', 'Notification'],
  displayMethods: ['Form-encoded POST to a configured Silent Post URL'],
  keyFeatures: [
    'Server-to-server result notification for SIM/DPM transactions',
    'No signature header — environment (Sandbox/CAS vs Production) is inferred by matching x_login, not verified cryptographically',
    'One shared Worker URL for both Sandbox/CAS and Production configurations',
    'Always acknowledges HTTP 200 regardless of persistence outcome, so Authorize.net does not retry indefinitely',
  ],
  pciScope: 'N/A — no card data captured; notification-only layer for SIM/DPM',
  howItWorks: {
    steps: [
      { icon: Server, label: 'Customer completes a SIM or DPM transaction' },
      { icon: FileText, label: 'Authorize.net POSTs a form-encoded result to the configured Silent Post URL' },
      { icon: Activity, label: 'Worker upserts pending_payments and logs a summary activity row' },
      { icon: Radio, label: 'Merchant checks status via payment-status lookup or the activity dashboard' },
    ],
  },
  integrationDetails: [
    'Configure the Silent Post URL under Account > Settings in the Authorize.net Merchant Interface (same URL for both Sandbox/CAS and Production accounts).',
    'Authorize.net POSTs classic x_-prefixed form fields (x_trans_id, x_response_code, x_invoice_num, x_login, etc.) after processing a SIM/DPM transaction.',
    'The receiver correlates the delivery to a pending_payments row by reference_id, then by gateway_transaction_id, inserting an orphan record if neither matches.',
    'Credential set (Sandbox/CAS vs Production) is inferred by comparing the delivery\'s x_login field against configured API login IDs — there is no signature to verify authenticity the way Webhooks has.',
  ],
  integrationArchitecture: {
    flow: 'Authorize.net SIM/DPM Transaction → Silent Post (form-encoded, no signature) → Worker Receiver → pending_payments upsert + activity log',
    components: [
      { name: 'Authorize.net', icon: Server, description: 'POSTs the transaction result to the configured Silent Post URL after processing.' },
      { name: 'Worker Receiver', icon: FileText, description: 'Parses form fields, upserts pending_payments, and always returns HTTP 200.' },
      { name: 'Activity Log', icon: Activity, description: 'Lightweight summary row (date, transaction ID, response, credential set) per delivery, separate from the pending_payments record.' },
    ],
    dataFlow: 'No card data in the payload — only transaction result fields (response code, auth code, masked account info, invoice number).',
    supports: ['SIM', 'DPM'],
  },
  availableOptions: [
    'GET /api/silent-post/events — recent activity summary (date, transaction ID, response code, credential set)',
    'GET /api/payment-status — authoritative status lookup by referenceId or transId',
  ],
  bestUseCases: [
    'Status confirmation for existing SIM/DPM integrations that have not yet migrated to Accept Hosted + Webhooks',
    'Reference implementation for merchants maintaining legacy Silent Post receivers',
  ],
  securityCompliance: [
    'No cryptographic signature — treat Silent Post as a hint, not proof; confirm sensitive state changes with a direct status lookup',
    'Environment is inferred (x_login match), not verified — do not rely on it for access control decisions',
    'No card data in the payload',
  ],
  warnings: [
    'Legacy mechanism tied to SIM/DPM — new integrations should use Accept Hosted or Accept.js with the Authorize.net Webhooks event notification service instead (see the REST / Webhooks card)',
    'Because there is no signature, a forged POST to this URL cannot be distinguished from a real one by this field alone',
    'SIM and DPM are both deprecated by Authorize.net in favor of Accept Suite methods',
  ],
  apiSupport: {
    nvp: 'IS this mechanism — classic x_-prefixed form-POST fields, same style as legacy AIM/SIM',
    xmlJson: 'Optional — getTransactionDetailsRequest for authoritative post-payment reporting',
    soap: null,
    rest: 'Complementary — REST Webhooks is the modern, signed replacement for this notification role',
  },
};

import { Globe, Shield, Server, Zap, CheckCircle } from 'lucide-react';
import type { MethodData } from '../types';

export const restApiMethod: MethodData & { id?: string; displayMethods?: string[]; keyFeatures?: string[]; pciScope?: string } = {
  id: 'restApi',
  name: 'REST / Webhooks',
  category: 'direct-api',
  vasCounterparts: [
    { id: 'webhooks', role: 'primary' },
  ],
  featureMatrix: { group: 'direct-modern', label: 'REST / Webhooks' },
  demoRoute: '/reference/webhooks/activity',
  badge: { type: 'api-protocol', text: 'Event-Driven' },
  description: 'Event-driven webhooks for authoritative payment notifications and OAuth 2.0 for ISV/partner authorization and merchant boarding.',
  hasDemo: false,
  tags: ['REST', 'Webhooks', 'OAuth', 'Event-Driven'],
  displayMethods: ['/rest/v1/webhooks · /oauth/v1/token · /rest/v1/transactions'],
  keyFeatures: [
    'Webhook subscriptions for authcapture, fraud, void, refund events',
    'HMAC-SHA512 payload signature verification',
    'OAuth 2.0 for ISV/partner integrations (Solution ID)',
    'Merchant boarding and closure',
  ],
  pciScope: 'N/A — no card data; notification and authorization layer only',
  howItWorks: {
    steps: [
      { icon: Zap, label: 'Authorize.net fires event (e.g. net.authorize.payment.authcapture.created)' },
      { icon: Globe, label: 'POST to your registered webhook URL (HMAC-SHA512 signed)' },
      { icon: Shield, label: 'Verify X-ANET-Signature header' },
      { icon: Server, label: 'Merchant endpoint processes event payload' },
      { icon: CheckCircle, label: 'Return HTTP 200 to acknowledge' },
    ],
  },
  integrationDetails: [
    'Create a webhook subscription via POST /rest/v1/webhooks with your endpoint URL and event types.',
    'Receive webhook POSTs from Authorize.net when events fire.',
    'Verify each POST by computing HMAC-SHA512 of the raw body using your Signature Key and comparing to the X-ANET-Signature header.',
    'Return HTTP 200 promptly — process fulfillment asynchronously if needed.',
    'For OAuth: redirect merchants to Authorize.net authorization URL; exchange code for access token at /oauth/v1/token.',
  ],
  integrationArchitecture: {
    flow: 'Authorize.net Event → Webhook POST (HMAC-SHA512 signed) → Merchant Endpoint → 200 OK',
    components: [
      { name: 'Authorize.net', icon: Zap, description: 'Fires signed webhook POST when a payment event occurs.' },
      { name: 'Merchant Endpoint', icon: Server, description: 'Receives, verifies, and processes the event payload.' },
      { name: 'Signature Verifier', icon: Shield, description: 'Validates X-ANET-Signature using HMAC-SHA512 + Signature Key.' },
    ],
    dataFlow: 'No card data in webhook payloads — only event metadata and transId. Fetch full details with getTransactionDetailsRequest if needed.',
    supports: ['Payment Events', 'Fraud Events', 'Customer Profile Events', 'OAuth 2.0', 'Merchant Boarding'],
  },
  availableOptions: [
    'net.authorize.payment.authcapture.created, fraud.held, void.created, refund.created',
    'net.authorize.customer.created, customer.paymentProfile.created/updated/deleted',
    'GET /rest/v1/webhooks — list subscriptions',
    'DELETE /rest/v1/webhooks/{webhookId} — remove subscription',
    'POST /oauth/v1/token — OAuth token exchange',
  ],
  bestUseCases: [
    'Authoritative payment fulfillment signal (replaces relay response / iFrame postMessage)',
    'ISV/partner OAuth authorization and Solution ID attribution',
    'Customer profile lifecycle event tracking',
    'Fraud hold detection and automated response',
  ],
  securityCompliance: [
    'Always verify X-ANET-Signature — HMAC-SHA512 using your Signature Key',
    'Signature Key is separate from Transaction Key — rotate independently',
    'Return 200 immediately; do not block on fulfillment in the webhook handler',
    'No card data in webhook payloads — fetch details with getTransactionDetailsRequest if needed',
  ],
  warnings: [
    'Do not trust webhook payload without verifying HMAC-SHA512 signature',
    'Replay attacks: check event timestamp is recent before processing',
    'Webhook delivery is best-effort — implement idempotent fulfillment handlers',
    'OAuth access tokens expire — implement token refresh logic',
  ],
  apiSupport: {
    nvp: null,
    xmlJson: 'Complementary — use getTransactionDetailsRequest to fetch full transaction data after receiving a webhook event',
    soap: null,
    rest: 'IS this API — /rest/v1/webhooks for subscriptions; /oauth/v1/token for partner authorization',
  },
};

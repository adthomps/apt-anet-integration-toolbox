import { Server, Code, Database, Shield, CheckCircle } from 'lucide-react';
import type { MethodData } from '../types';

export const xmlJsonApiMethod: MethodData & { id?: string; displayMethods?: string[]; keyFeatures?: string[]; pciScope?: string } = {
  id: 'xmlJsonApi',
  name: 'XML / JSON API',
  category: 'direct-api',
  vasCounterparts: [
    { id: 'restPayments', role: 'primary' },
    { id: 'apiAuth', role: 'alternate', note: 'Credential model change for every server API call.' },
  ],
  featureMatrix: { group: 'direct-modern', label: 'XML / JSON API' },
  badge: { type: 'api-protocol', text: 'Server API' },
  description: 'The core Authorize.net server API for programmatic payments, CIM profile management, ARB subscriptions, reporting, and fraud management.',
  hasDemo: false,
  tags: ['XML', 'JSON', 'Server-Side', 'CIM', 'ARB'],
  displayMethods: ['JSON POST to api2.authorize.net/xml/v1/request.api'],
  keyFeatures: [
    'createTransactionRequest for all payment types',
    'CIM: stored customer profiles and payment methods',
    'ARB: recurring billing subscriptions',
    'Reporting, fraud filters, and advanced management',
  ],
  pciScope: 'SAQ A-EP minimum — use nonces (Accept.js/UI) to reduce scope',
  howItWorks: {
    steps: [
      { icon: Code, label: 'Build JSON request' },
      { icon: Shield, label: 'Authenticate (API Login + Transaction Key)' },
      { icon: Server, label: 'POST to request.api endpoint' },
      { icon: Database, label: 'Authorize.net processes and responds' },
      { icon: CheckCircle, label: 'Parse JSON response' },
    ],
  },
  integrationDetails: [
    'Authenticate with API Login ID and Transaction Key in every request.',
    'Wrap request in the appropriate request type (e.g. createTransactionRequest).',
    'POST JSON or XML to https://api2.authorize.net/xml/v1/request.api.',
    'Parse the response: check resultCode "Ok" or "Error".',
    'Log transId and authCode for reconciliation.',
    'Subscribe to REST Webhooks for authoritative event delivery.',
  ],
  integrationArchitecture: {
    flow: 'Merchant Server → JSON POST → api2.authorize.net/xml/v1/request.api → JSON Response',
    components: [
      { name: 'Merchant Server', icon: Server, description: 'Builds and signs the API request.' },
      { name: 'Authorize.net API', icon: Database, description: 'Processes the request and returns a structured response.' },
      { name: 'Response Handler', icon: CheckCircle, description: 'Parses resultCode, transId, authCode, and errors.' },
    ],
    dataFlow: 'All calls are server-to-server. Use opaqueData nonces (from Accept.js/UI) to avoid card data on your server.',
    supports: ['Credit / Debit Cards', 'eCheck / ACH', 'CIM Customer Profiles', 'ARB Subscriptions', 'Reporting & Fraud'],
  },
  availableOptions: [
    'authCaptureTransaction, authOnlyTransaction, captureOnlyTransaction',
    'createCustomerProfileRequest / createCustomerPaymentProfileRequest',
    'createSubscriptionRequest (ARB recurring billing)',
    'getTransactionDetailsRequest, getSettledBatchListRequest',
    'updateHeldTransactionRequest (fraud management)',
  ],
  bestUseCases: [
    'All modern Authorize.net server integrations',
    'Charging stored CIM customer profiles',
    'Programmatic recurring billing via ARB',
    'Transaction reporting and reconciliation',
  ],
  securityCompliance: [
    'Authenticate every request with API Login ID + Transaction Key',
    'Use HTTPS/TLS — never send credentials over plain HTTP',
    'Use opaqueData nonces (Accept.js/UI) to keep card data off your server',
    'Rotate Transaction Key if compromised; use Signature Key for webhooks',
    'Log transId and authCode — never log full PAN or CVV',
  ],
  warnings: [
    'Never log or store Transaction Key in client-side code or version control',
    'Without nonces, card data passes through your server — SAQ A-EP or higher required',
    'Always verify the response resultCode before fulfilling orders',
    'Duplicate transaction detection (E00039) — implement idempotency keys',
  ],
  apiSupport: {
    nvp: null,
    xmlJson: 'IS this API — all operations are JSON/XML POST to the request.api endpoint',
    soap: null,
    rest: 'Complementary — subscribe to webhooks for authoritative transaction event delivery',
  },
};

import { Network, Server, Database, AlertTriangle, CheckCircle } from 'lucide-react';
import type { MethodData } from '../types';

export const soapApiMethod: MethodData & { id?: string; displayMethods?: string[]; keyFeatures?: string[]; pciScope?: string } = {
  id: 'soapApi',
  name: 'SOAP API',
  category: 'direct-api',
  vasCounterparts: [
    { id: 'restPayments', role: 'primary' },
    { id: 'simpleOrderApi', role: 'legacy', note: 'Legacy toolkit; not recommended for new builds.' },
  ],
  featureMatrix: { group: 'direct-legacy', label: 'SOAP API' },
  badge: { type: 'legacy', text: 'Legacy' },
  description: 'Legacy WSDL-based API for CIM profile management, ARB subscriptions, and reporting. Supported but receives no new features — use XML/JSON API for all new development.',
  hasDemo: false,
  tags: ['SOAP', 'WSDL', 'Legacy', 'CIM', 'ARB'],
  displayMethods: ['SOAP envelope to https://api2.authorize.net/soap/v1/Service.asmx'],
  keyFeatures: [
    'CreateCustomerProfile / GetCustomerProfile / UpdateCustomerProfile',
    'ARB subscription creation and management',
    'Legacy transaction and settlement reporting',
    'Migrate new work to the XML/JSON API',
  ],
  pciScope: 'SAQ D — card data submitted directly in SOAP envelope',
  howItWorks: {
    steps: [
      { icon: Network, label: 'Build SOAP envelope (WSDL-typed)' },
      { icon: Server, label: 'POST to Service.asmx endpoint' },
      { icon: Database, label: 'Authorize.net processes via legacy SOAP layer' },
      { icon: CheckCircle, label: 'Parse SOAP response' },
    ],
  },
  integrationDetails: [
    'Generate a client from the WSDL at Service.asmx?WSDL.',
    'Wrap credentials in the MerchantAuthenticationType element.',
    'Call the appropriate operation (e.g. CreateCustomerProfile).',
    'Parse the SOAP response — check ResultCode for "Ok" or "Error".',
    'Consider migrating to the equivalent XML/JSON API operation.',
  ],
  integrationArchitecture: {
    flow: 'Merchant Server → SOAP Envelope → api2.authorize.net/soap/v1/Service.asmx → SOAP Response',
    components: [
      { name: 'Merchant Server', icon: Server, description: 'Builds and sends the SOAP envelope via a generated client.' },
      { name: 'Service.asmx', icon: Network, description: 'Legacy SOAP endpoint — receives and processes WSDL-typed requests.' },
      { name: 'Response Parser', icon: CheckCircle, description: 'Deserializes SOAP response into typed objects.' },
    ],
    dataFlow: 'Card data may appear directly in the SOAP envelope (SAQ D). Prefer the XML/JSON API with opaqueData nonces for new integrations.',
    supports: ['CIM Customer Profiles', 'CIM Payment Profiles', 'ARB Subscriptions', 'Legacy Reporting'],
  },
  availableOptions: [
    'CreateCustomerProfile / GetCustomerProfile / UpdateCustomerProfile / DeleteCustomerProfile',
    'CreateCustomerPaymentProfile / GetCustomerPaymentProfile',
    'CreateSubscription / GetSubscription / UpdateSubscription / CancelSubscription',
    'GetTransactionDetails, GetSettledBatchList (legacy reporting)',
  ],
  bestUseCases: [
    'Maintaining existing SOAP integrations without refactoring',
    'Legacy CIM profile or ARB workflows not yet migrated',
  ],
  securityCompliance: [
    'Card data can appear directly in SOAP envelope — SAQ D if so',
    'Use HTTPS/TLS for all SOAP calls',
    'Migrate to XML/JSON API + Accept.js to reduce PCI scope',
    'No new Authorize.net features will be added to the SOAP API',
  ],
  warnings: [
    'No new features are being added to the SOAP API — use XML/JSON API for new development',
    'Direct card data in SOAP envelope requires SAQ D compliance',
    'WSDL client generation adds build complexity vs. simple JSON POST',
    'Migrate to XML/JSON API equivalents when possible',
  ],
  apiSupport: {
    nvp: null,
    xmlJson: 'Equivalent XML/JSON API operations exist for all SOAP operations — prefer these for new code',
    soap: 'IS this API — WSDL at api2.authorize.net/soap/v1/Service.asmx?WSDL',
    rest: 'Complementary — subscribe to REST Webhooks for event delivery alongside SOAP integrations',
  },
};

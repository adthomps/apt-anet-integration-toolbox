import { Users, ArrowRight, CreditCard, Repeat, Database, ShieldCheck, Vault } from 'lucide-react';
import type { MethodData, ApiExamples, ComparisonCard, AIStarterContent } from '../types';

export const acceptcustomerMethod: MethodData & { displayMethods?: string[]; keyFeatures?: string[]; pciScope?: string } = {
  name: 'Accept Customer (CIM)',
  category: 'hosted',
  vasCounterparts: [
    { id: 'tms', role: 'primary', note: 'Stores profiles; the hosted profile-management UI has no direct equivalent.' },
    { id: 'unifiedCheckout', role: 'alternate', note: 'Card capture only; profiles move to TMS.' },
  ],
  featureMatrix: { group: 'hosted-modern', label: 'Accept Customer' },
  badge: { type: 'saq-a', text: 'SAQ A' },
  description: 'Secure stored payment profiles with hosted forms (SAQ A) + Direct API for charging. No card data touches your servers.',
  tags: ['CIM', 'Profiles'],
  displayMethods: [
    'Hosted Profile Form',
    'Direct API (Profile Mgmt)'
  ],
  keyFeatures: [
    'No card data on your servers',
    'Stored payment profiles (CIM)',
    'Hosted iFrame for card entry',
    'Direct API for charging stored profiles',
  ],
  pciScope: 'No card data on your servers (lowest PCI scope)',
  howItWorks: {
    steps: [
      { icon: Users, label: 'Create Profile (API)' },
      { icon: ArrowRight, label: '' },
      { icon: CreditCard, label: 'Add/Edit Payment (Hosted Form)' },
      { icon: ArrowRight, label: '' },
      { icon: Repeat, label: 'Charge Profile (API)' },
    ]
  },
  integrationDetails: [
    'Create customer profile via API',
    'Generate hosted form token',
    'Display iframe/lightbox/redirect form',
    'Store tokenized payment profile',
    'Charge stored profile via API',
    'Support recurring billing & returns',
    'Record customerProfileId locally (securely)',
    'Surface paymentProfileId selection UX for multi-profile customers',
  ],
  integrationArchitecture: {
    flow: 'Create Profile (API) -> Add Payment (Hosted) -> Charge Profile (API)',
    components: [
      { name: 'CIM API', icon: Database, description: 'Creates and manages customer profiles' },
      { name: 'Hosted Profile Form', icon: ShieldCheck, description: 'Securely collects payment methods (SAQ A)' },
      { name: 'Token Vault', icon: Vault, description: 'Stores encrypted payment profiles' },
      { name: 'Transaction API', icon: CreditCard, description: 'Charges stored profiles on demand' },
    ],
    dataFlow: 'Hybrid approach: Direct API for profile management, hosted forms for card collection. No card data on your servers.',
    supports: ['Stored Cards', 'Recurring', 'ACH'],
  },
  availableOptions: [
    'Create Profile (API)',
    'Get Profile (API)',
    'Manage Profile (Hosted Form)',
    'Add/Edit Payment Methods (Hosted)',
    'Charge Profile (API)',
  ],
  bestUseCases: [
    'Subscriptions & memberships',
    'Customer payment portals',
    'Save card for next time checkout',
    'ACH recurring payments',
    'Returning customer experiences',
  ],
  securityCompliance: [
    'SAQ A compliant hosted collection',
    'No card data on your servers',
    'Tokenized vault storage',
    'Secure recurring billing',
    'Supports PCI Level 1 environment',
    'Profile IDs must be treated as sensitive references',
  ],
  warnings: [
    'Do not store raw card data - always use hosted forms for collection',
    'Do not expose customerProfileId or paymentProfileId in client-side code',
    'Do not charge profiles without proper user authorization',
    'Do not use editPayment/editShipping without the specific profile ID',
    'Do not assume first payment profile; allow explicit selection',
  ],
  apiSupport: {
    nvp: null,
    xmlJson: 'Required — getHostedProfilePageRequest for token; CIM calls: createCustomerProfileRequest, createTransactionRequest (profile)',
    soap: 'CIM SOAP available (legacy only — CreateCustomerProfile, CreateCustomerProfileTransaction; use XML/JSON)',
    rest: 'REST Webhooks — payment events + customer profile events (created, updated, deleted)',
  },
};

export const acceptcustomerApiExamples: ApiExamples = {
  flow: 'Create Customer Profile (API) → Generate Hosted Token → Display Hosted Form → Store Tokenized Payment Profile → Charge Profile (API)',
  examples: [
    {
      title: 'Create Customer Profile',
      description: 'Create a customer profile in CIM and store the returned customerProfileId in your database.',
      language: 'json',
      code: `{
  "createCustomerProfileRequest": {
    "merchantAuthentication": {
      "name": "API_LOGIN_ID",
      "transactionKey": "TRANSACTION_KEY"
    },
    "profile": {
      "merchantCustomerId": "local-customer-123",
      "email": "customer@example.com",
      "description": "Customer portal account"
    },
    "validationMode": "none"
  }
}`
    },
    {
      title: 'Generate Hosted Form Token',
      description: 'Use the customerProfileId to request a short-lived token for the Accept Customer hosted form.',
      language: 'json',
      code: `{
  "getHostedProfilePageRequest": {
    "merchantAuthentication": {
      "name": "API_LOGIN_ID",
      "transactionKey": "TRANSACTION_KEY"
    },
    "customerProfileId": "123456789",
    "hostedProfileSettings": {
      "setting": [
        {
          "settingName": "hostedProfileReturnUrl",
          "settingValue": "https://example.com/account"
        },
        {
          "settingName": "hostedProfilePageBorderVisible",
          "settingValue": "false"
        },
        {
          "settingName": "hostedProfileIFrameCommunicatorUrl",
          "settingValue": "https://example.com/anet-iframe-communicator.html"
        }
      ]
    }
  }
}`
    },
    {
      title: 'Charge Customer Profile',
      description: 'Process a payment using stored customer and payment profile IDs.',
      language: 'json',
      code: `{
  "createTransactionRequest": {
    "merchantAuthentication": {
      "name": "API_LOGIN_ID",
      "transactionKey": "TRANSACTION_KEY"
    },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "29.99",
      "profile": {
        "customerProfileId": "123456789",
        "paymentProfile": {
          "paymentProfileId": "987654321"
        }
      }
    }
  }
}`
    }
  ]
};


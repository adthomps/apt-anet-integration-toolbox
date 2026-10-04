import { Globe, Shield, Server, KeyRound, CheckCircle } from 'lucide-react';
import type { MethodData } from '../types';

export const oauthMethod: MethodData & { id?: string; displayMethods?: string[]; keyFeatures?: string[]; pciScope?: string } = {
  id: 'oauth',
  name: 'OAuth 2.0 Authorization',
  category: 'isv',

  vasCounterparts: [],

  vasCounterpartNote: 'No VAS SMB method mapped yet. VAS portfolio "meta keys" are a candidate for partner access.',
  badge: { type: 'api-protocol', text: 'Partner Authorization' },
  description: 'Authorize merchants through OAuth 2.0 for partner and ISV flows using Solution ID attribution and token exchange.',
  hasDemo: true,
  tags: ['OAuth', 'ISV', 'Partner', 'REST'],
  displayMethods: ['/oauth/v1/authorize · /oauth/v1/token · /oauth/v1/revoke'],
  keyFeatures: [
    'Authorization code redirect flow',
    'Merchant authorization and consent',
    'Token exchange and token lifecycle',
    'Sandbox and production endpoint support',
  ],
  pciScope: 'N/A - no cardholder data in OAuth flow',
  howItWorks: {
    steps: [
      { icon: Globe, label: 'Merchant starts authorization from partner app' },
      { icon: Shield, label: 'Authorize.net login + consent flow' },
      { icon: KeyRound, label: 'Redirect back with authorization code' },
      { icon: Server, label: 'Server exchanges code for token' },
      { icon: CheckCircle, label: 'Token used for onboarding/API actions' },
    ],
  },
  integrationDetails: [
    'Build an authorization URL with response_type=code, client_id, and redirect_uri.',
    'Send merchants to Authorize.net OAuth authorize endpoint.',
    'Receive authorization code on your callback endpoint.',
    'Exchange code for access token from your server only.',
    'Store and rotate tokens based on your partner integration lifecycle.',
  ],
  integrationArchitecture: {
    flow: 'Partner App -> Authorize.net OAuth -> Redirect Callback -> Token Exchange -> Partner Backend',
    components: [
      { name: 'Partner App', icon: Globe, description: 'Launches merchant authorization journey.' },
      { name: 'Authorize.net OAuth', icon: Shield, description: 'Authenticates and captures merchant consent.' },
      { name: 'Partner Backend', icon: Server, description: 'Exchanges code for token and manages access.' },
    ],
    dataFlow: 'No card data in this flow. Tokens and authorization context only.',
    supports: ['Merchant Authorization', 'Partner Integrations', 'Token Exchange'],
  },
  availableOptions: [
    'Sandbox and production OAuth endpoints',
    'Authorization code grants',
    'Token revocation endpoint support',
    'Authorize with Solution ID attribution',
  ],
  bestUseCases: [
    'ISV platforms onboarding merchant accounts',
    'Partner-managed account linking',
    'Delegated authorization for API access',
    'Centralized merchant enablement workflows',
  ],
  securityCompliance: [
    'Perform token exchange on the server only.',
    'Use exact redirect URI matching.',
    'Protect client credentials and tokens in secure storage.',
    'Do not place confidential secrets in browser code.',
  ],
  warnings: [
    'Do not exchange OAuth codes from client-side JavaScript.',
    'Do not trust callback parameters without state/CSRF checks.',
    'Do not log raw tokens to client consoles or analytics.',
  ],
  apiSupport: {
    nvp: null,
    xmlJson: 'Optional companion for payment/customer operations after authorization.',
    soap: null,
    rest: 'Primary protocol - OAuth endpoints and partner authorization lifecycle.',
  },
};

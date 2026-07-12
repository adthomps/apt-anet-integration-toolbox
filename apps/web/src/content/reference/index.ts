import anetOverview from './anet-api/01-overview.md?raw';
import anetAuthentication from './anet-api/02-authentication.md?raw';
import anetImplementation from './anet-api/03-implementation.md?raw';
import anetExamples from './anet-api/04-examples.md?raw';
import anetTroubleshooting from './anet-api/05-troubleshooting.md?raw';

import soapOverview from './soap-api/01-overview.md?raw';
import soapAuthentication from './soap-api/02-authentication.md?raw';
import soapImplementation from './soap-api/03-implementation.md?raw';
import soapExamples from './soap-api/04-examples.md?raw';
import soapTroubleshooting from './soap-api/05-troubleshooting.md?raw';

import nvpOverview from './nvp-api/01-overview.md?raw';
import nvpAuthentication from './nvp-api/02-authentication.md?raw';
import nvpImplementation from './nvp-api/03-implementation.md?raw';
import nvpExamples from './nvp-api/04-examples.md?raw';
import nvpTroubleshooting from './nvp-api/05-troubleshooting.md?raw';

import restOverview from './rest-api/01-overview.md?raw';
import restAuthentication from './rest-api/02-authentication.md?raw';
import restImplementation from './rest-api/03-implementation.md?raw';
import restExamples from './rest-api/04-examples.md?raw';
import restTroubleshooting from './rest-api/05-troubleshooting.md?raw';

import workerEndpointsOverview from './worker-endpoints/01-overview.md?raw';
import workerEndpointsRoutes from './worker-endpoints/02-routes.md?raw';
import workerEndpointsContract from './worker-endpoints/03-contract.md?raw';
import workerEndpointsExamples from './worker-endpoints/04-examples.md?raw';
import workerEndpointsTroubleshooting from './worker-endpoints/05-troubleshooting.md?raw';

import authAuthentication from './auth/02-authentication.md?raw';
import authImplementation from './auth/03-implementation.md?raw';
import authExamples from './auth/04-examples.md?raw';
import authTroubleshooting from './auth/05-troubleshooting.md?raw';

export type ReferenceFamilyId = 'anet-api' | 'soap-api' | 'nvp-api' | 'rest-api' | 'worker-endpoints' | 'auth';

export interface ReferenceFamily {
  id: ReferenceFamilyId;
  title: string;
  shortTitle: string;
  description: string;
  tags: string[];
  relatedMethods: string[];
  guides: string[];
}

export const referenceFamilies: ReferenceFamily[] = [
  {
    id: 'anet-api',
    title: 'ANET API (XML/JSON)',
    shortTitle: 'ANET API',
    description: 'Modernized XML/JSON payment action guidance for direct Authorize.net server integrations.',
    tags: ['XML', 'JSON', 'Payments', 'Solution attribution'],
    relatedMethods: ['acceptjs', 'acceptui', 'accepthosted', 'acceptcustomer', 'invoicing'],
    guides: [anetOverview, anetAuthentication, anetImplementation, anetExamples, anetTroubleshooting],
  },
  {
    id: 'soap-api',
    title: 'SOAP API (CIM, ARB, Reporting)',
    shortTitle: 'SOAP API',
    description: 'Profile, subscription, and reporting concepts used by CIM, ARB, and related workflows.',
    tags: ['CIM', 'ARB', 'Reporting', 'Profiles'],
    relatedMethods: ['acceptcustomer'],
    guides: [soapOverview, soapAuthentication, soapImplementation, soapExamples, soapTroubleshooting],
  },
  {
    id: 'nvp-api',
    title: 'Name Value Pair API (AIM, SIM, DPM)',
    shortTitle: 'NVP API',
    description: 'Legacy AIM, SIM, and DPM implementation guidance with server-side signing boundaries.',
    tags: ['AIM', 'SIM', 'DPM', 'Solution attribution'],
    relatedMethods: ['sim', 'dpm'],
    guides: [nvpOverview, nvpAuthentication, nvpImplementation, nvpExamples, nvpTroubleshooting],
  },
  {
    id: 'rest-api',
    title: 'REST API (Merchant Operations)',
    shortTitle: 'REST API',
    description: 'Merchant boarding, merchant closure, and webhook management reference guidance.',
    tags: ['Boarding', 'Closure', 'Webhooks', 'OAuth'],
    relatedMethods: [],
    guides: [restOverview, restAuthentication, restImplementation, restExamples, restTroubleshooting],
  },
  {
    id: 'worker-endpoints',
    title: 'Worker Endpoints',
    shortTitle: 'Worker Endpoints',
    description: 'Current Cloudflare Worker route inventory with callback, receipt, status, and OAuth endpoint guidance.',
    tags: ['Worker', 'Routes', 'Callbacks', 'Receipts', 'OAuth'],
    relatedMethods: ['acceptjs', 'acceptui', 'accepthosted', 'acceptcustomer', 'sim', 'dpm', 'simplecheckout', 'invoicing', 'oauth'],
    guides: [
      workerEndpointsOverview,
      workerEndpointsRoutes,
      workerEndpointsContract,
      workerEndpointsExamples,
      workerEndpointsTroubleshooting,
    ],
  },
  {
    id: 'auth',
    title: 'Authentication Options',
    shortTitle: 'Auth',
    description: 'Server-side credential, OAuth, public client key, and debug redaction guidance.',
    tags: ['Transaction Key', 'OAuth', 'Client Key', 'Secrets'],
    relatedMethods: ['acceptjs', 'acceptui', 'accepthosted', 'acceptcustomer', 'sim', 'dpm', 'invoicing', 'oauth'],
    guides: [authAuthentication, authImplementation, authExamples, authTroubleshooting],
  },
];

export const referenceFamilyById = Object.fromEntries(
  referenceFamilies.map((family) => [family.id, family])
) as Record<ReferenceFamilyId, ReferenceFamily>;

export const methodReferenceFamilyIds: Record<string, ReferenceFamilyId[]> = {
  acceptjs: ['anet-api', 'auth'],
  acceptui: ['anet-api', 'auth'],
  accepthosted: ['anet-api', 'auth'],
  acceptcustomer: ['soap-api', 'anet-api', 'auth'],
  sim: ['nvp-api', 'auth'],
  dpm: ['nvp-api', 'auth'],
  oauth: ['rest-api', 'auth'],
  invoicing: ['anet-api', 'auth'],
};


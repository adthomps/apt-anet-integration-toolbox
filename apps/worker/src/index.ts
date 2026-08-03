import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { registerWebhookEventRoutes } from './routes/webhookEvents.js';
import { registerSilentPostEventRoutes } from './routes/silentPostEvents.js';
import { registerPaymentStatusRoutes } from './routes/paymentStatus.js';
import { registerAcceptHostedRoutes } from './routes/acceptHosted.js';
import { registerAcceptJSRoutes } from './routes/acceptJS.js';
import { registerAcceptUIRoutes } from './routes/acceptUI.js';
import { registerAcceptCustomerRoutes } from './routes/acceptCustomer.js';
import { registerProcessPaymentRoute } from './routes/processPayment.js';
import { registerTestAuthRoute } from './routes/testAuth.js';
import { registerLegacyFormSignatureRoute } from './routes/legacyFormSignature.js';
import { registerAcceptJSSandboxBasicRoutes } from './routes/acceptjsSandboxBasic.js';
import { handleRequest as handleSilent } from './silent.js';
import { handleRequest as handleOauthCallback } from './oauth-callback.js';
import {
  getAuthorizeNetJsUrl,
  getLegacyCredentialErrorDetails,
  resolveAuthorizeNetCredentials,
  resolveOAuthDemoConfig,
} from './utils/authorizeNetCredentials.js';
import { fail } from './utils/httpResponse.js';

type Bindings = {
  ALLOWED_ORIGIN?: string;
  CORS_ORIGINS?: string;
  AUTHORIZE_NET_ENVIRONMENT?: string;
  AUTHORIZE_NET_API_LOGIN_ID?: string;
  AUTHORIZE_NET_CLIENT_KEY?: string;
  WEBHOOK_SIGNATURE_KEY?: string;
};

const app = new Hono<{ Bindings: Bindings }>();
const api = new Hono<{ Bindings: Bindings }>();
const DEFAULT_CORS_ORIGINS = [
  'http://localhost:8081',
  'https://preview.apt-anet-integration-toolbox.pages.dev',
  'https://apt-anet-integration-toolbox.pages.dev',
  'https://anet.appliedpracticalthinking.com',
];

app.use('*', logger());
app.use(
  '/api/*',
  cors({
    origin: (origin, c) => {
      const configured = (
        c.env.CORS_ORIGINS ||
        c.env.ALLOWED_ORIGIN ||
        DEFAULT_CORS_ORIGINS.join(',')
      )
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean);

      if (!origin) return configured[0] || '';
      return configured.includes(origin) ? origin : '';
    },
    allowMethods: ['GET', 'POST', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization', 'x-debug-correlation-id', 'x-ui-flow'],
  })
);

// Authorize.net Webhooks (event notification service) — receiver, activity
// feed, health summary. Independent of every other integration method below;
// see src/routes/webhookEvents.js for the full implementation notes.
registerWebhookEventRoutes(api);
// Silent Post (SIM/DPM) activity summary — see src/routes/silentPostEvents.js.
registerSilentPostEventRoutes(api);
registerPaymentStatusRoutes(api);
registerAcceptHostedRoutes(api);
registerAcceptJSRoutes(api);
registerAcceptUIRoutes(api);
registerAcceptCustomerRoutes(api);
registerProcessPaymentRoute(api);
registerTestAuthRoute(api);
registerLegacyFormSignatureRoute(api);
registerAcceptJSSandboxBasicRoutes(api);

api.post('/silent-post', (c) => handleSilent(c.req.raw, c.env));
api.all('/oauth-callback', (c) => handleOauthCallback(c.req.raw));

api.get('/get-auth-config', async (c) => {
  const legacyDetails = getLegacyCredentialErrorDetails(c.env || {});
  if (legacyDetails.legacyKeysDetected.length > 0) {
    return fail(
      c,
      'LEGACY_CREDENTIAL_KEYS_DETECTED',
      'Legacy Authorize.net secret names are configured. Rename them to canonical ANET_*_CAS/PROD names before retrying.',
      500,
      legacyDetails
    );
  }

  const flavor = c.req.query('gatewayFlavor') || 'general';
  const includeCredentialDiagnostics = c.req.query('includeCredentialDiagnostics') === 'true';
  const requestedEnvironment = c.req.query('environmentName') || c.env.AUTHORIZE_NET_ENVIRONMENT;
  const creds = resolveAuthorizeNetCredentials(c.env, {
    environmentName: requestedEnvironment,
    gatewayFlavor: flavor,
  });
  const missingCredentials = [
    !creds.apiLoginId ? 'apiLoginId' : undefined,
    !creds.clientKey ? 'clientKey' : undefined,
  ].filter(Boolean);

  if (missingCredentials.length > 0) {
    return fail(c, 'MISSING_CREDENTIALS', 'Authorize.net browser credentials are not configured for the selected environment.', 500, {
      credentialSet: creds.credentialSet,
      environmentName: creds.environmentName,
      gatewayFlavor: creds.gatewayFlavor,
      missing: missingCredentials,
      selectedKeys: creds.selectedKeys,
    });
  }

  return c.json({
    success: true,
    data: {
      apiLoginId: creds.apiLoginId,
      clientKey: creds.clientKey,
      publicKey: creds.publicKey || null,
      defaultCustomerProfileId: creds.defaultCustomerProfileId,
      credentialSet: creds.credentialSet,
      environment: {
        name: creds.credentialSet === 'PROD' ? 'production' : creds.environmentName,
        jsUrl: getAuthorizeNetJsUrl(creds.credentialSet),
      },
      ...(includeCredentialDiagnostics
        ? {
          credentialDiagnostics: {
            requestedEnvironment: requestedEnvironment || null,
            resolvedEnvironment: creds.environmentName,
            credentialSet: creds.credentialSet,
            selectedKeys: creds.selectedKeys,
          },
        }
        : {}),
    },
  });
});

api.get('/oauth-demo-config', async (c) => {
  const config = resolveOAuthDemoConfig(c.env || {});
  return c.json({
    success: true,
    data: config,
  });
});

app.route('/api', api);

app.get('/health', (c) => c.json({ success: true, data: { status: 'ok' } }));
app.get('/', (c) => c.text('APT ANet Integration Toolbox Worker is running.'));

app.notFound((c) =>
  c.json(
    {
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: `Route ${c.req.path} not found`,
      },
    },
    404
  )
);

app.onError((err, c) => {
  console.error('Unhandled worker error', err);
  return c.json(
    {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred',
      },
    },
    500
  );
});

export default app;

import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { registerAcceptWebhookRoutes } from './routes/acceptWebhook.js';
import { registerPaymentStatusRoutes } from './routes/paymentStatus.js';
import { registerAcceptHostedRoutes } from './routes/acceptHosted.js';
import { registerAcceptJSRoutes } from './routes/acceptJS.js';
import { registerAcceptUIRoutes } from './routes/acceptUI.js';
import { registerAcceptCustomerRoutes } from './routes/acceptCustomer.js';
import { registerProcessPaymentRoute } from './routes/processPayment.js';
import { registerTestAuthRoute } from './routes/testAuth.js';
import { registerLegacyFormSignatureRoute } from './routes/legacyFormSignature.js';
import { handleRequest as handleReceiptGet } from './receipt-get.js';
import { handleRequest as handleReceiptPost } from './receipt-post.js';
import { handleRequest as handleRelay } from './relay.js';
import { handleRequest as handleSilent } from './silent.js';
import { handleRequest as handleOauthCallback } from './oauth-callback.js';
import { getAuthorizeNetJsUrl, resolveAuthorizeNetCredentials } from './utils/authorizeNetCredentials.js';
import { fail } from './utils/httpResponse.js';

type Bindings = {
  ALLOWED_ORIGIN?: string;
  CORS_ORIGINS?: string;
  AUTHORIZE_NET_ENVIRONMENT?: string;
  AUTHORIZE_NET_API_LOGIN_ID?: string;
  AUTHORIZE_NET_CLIENT_KEY?: string;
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
    allowHeaders: ['Content-Type', 'Authorization'],
  })
);

registerAcceptWebhookRoutes(api);
registerPaymentStatusRoutes(api);
registerAcceptHostedRoutes(api);
registerAcceptJSRoutes(api);
registerAcceptUIRoutes(api);
registerAcceptCustomerRoutes(api);
registerProcessPaymentRoute(api);
registerTestAuthRoute(api);
registerLegacyFormSignatureRoute(api);

api.get('/receipt-get', (c) => handleReceiptGet(c.req.raw));
api.post('/receipt-post', (c) => handleReceiptPost(c.req.raw));
api.post('/relay', (c) => handleRelay(c.req.raw));
api.post('/silent-post', (c) => handleSilent(c.req.raw, c.env));
api.all('/oauth-callback', (c) => handleOauthCallback(c.req.raw));

api.get('/get-auth-config', async (c) => {
  const flavor = c.req.query('gatewayFlavor') || 'general';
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
      defaultCustomerProfileId: creds.defaultCustomerProfileId,
      credentialSet: creds.credentialSet,
      environment: {
        name: creds.credentialSet === 'PROD' ? 'production' : creds.environmentName,
        jsUrl: getAuthorizeNetJsUrl(creds.credentialSet),
      },
    },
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

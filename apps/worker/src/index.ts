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
import { handleRequest as handleReceiptGet } from './receipt-get.js';
import { handleRequest as handleReceiptPost } from './receipt-post.js';
import { handleRequest as handleRelay } from './relay.js';
import { handleRequest as handleSilent } from './silent.js';

type Bindings = {
  ALLOWED_ORIGIN?: string;
  CORS_ORIGINS?: string;
  AUTHORIZE_NET_ENVIRONMENT?: string;
  AUTHORIZE_NET_API_LOGIN_ID?: string;
  AUTHORIZE_NET_CLIENT_KEY?: string;
};

const app = new Hono<{ Bindings: Bindings }>();
const api = new Hono<{ Bindings: Bindings }>();

app.use('*', logger());
app.use(
  '/api/*',
  cors({
    origin: (origin, c) => {
      const configured = (
        c.env.CORS_ORIGINS ||
        c.env.ALLOWED_ORIGIN ||
        'http://localhost:8081,https://preview.apt-anet-integration-toolbox.pages.dev,https://apt-anet-integration-toolbox.pages.dev'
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

api.get('/receipt-get', (c) => handleReceiptGet(c.req.raw));
api.post('/receipt-post', (c) => handleReceiptPost(c.req.raw));
api.post('/relay', (c) => handleRelay(c.req.raw));
api.post('/silent-post', (c) => handleSilent(c.req.raw));

api.get('/get-auth-config', async (c) => {
  const env = c.env.AUTHORIZE_NET_ENVIRONMENT || 'sandbox';
  const isProduction = env === 'production' || env === 'prod';

  return c.json({
    success: true,
    data: {
      apiLoginId: c.env.AUTHORIZE_NET_API_LOGIN_ID || 'demo',
      clientKey: c.env.AUTHORIZE_NET_CLIENT_KEY || 'demo',
      environment: {
        name: isProduction ? 'production' : env,
        jsUrl: isProduction ? 'https://js.authorize.net' : 'https://jstest.authorize.net',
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

import { Hono } from 'hono';
import { registerAcceptWebhookRoutes } from '../src/routes/acceptWebhook.js';

const app = new Hono();
registerAcceptWebhookRoutes(app);

async function testFetch(path, options) {
  const req = new Request('http://localhost' + path, options);
  return app.request(req);
}

describe('Accept Webhook Routes', () => {
  it('POST /accept-webhook returns stub', async () => {
    const res = await testFetch('/accept-webhook', { method: 'POST' });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.message).toMatch(/Accept webhook endpoint/);
  });
});

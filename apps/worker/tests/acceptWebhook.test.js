import { Hono } from 'hono';
import { registerAcceptWebhookRoutes } from '../src/routes/acceptWebhook.js';

const app = new Hono();
registerAcceptWebhookRoutes(app);

async function testFetch(path, options) {
  const req = new Request('http://localhost' + path, options);
  return app.request(req);
}

describe('Accept Webhook Routes', () => {
  it('POST /accept-webhook accepts form payload and returns normalized status', async () => {
    const payload = new URLSearchParams({
      x_invoice_num: 'ref_123',
      x_trans_id: 'txn_abc',
      x_response_code: '1',
    });

    const res = await testFetch('/accept-webhook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: payload.toString(),
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.accepted).toBe(true);
    expect(json.data.referenceId).toBe('ref_123');
    expect(json.data.transId).toBe('txn_abc');
    expect(json.data.status).toBe('approved');
  });
});

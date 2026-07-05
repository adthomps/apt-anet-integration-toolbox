import { Hono } from 'hono';
import { registerPaymentStatusRoutes } from '../src/routes/paymentStatus.js';

const app = new Hono();
registerPaymentStatusRoutes(app);

async function testFetch(path, options) {
  const req = new Request('http://localhost' + path, options);
  return app.request(req, undefined, {});
}

describe('PaymentStatus Routes', () => {
  it('GET /payment-status returns 400 when referenceId and transId are both missing', async () => {
    const res = await testFetch('/payment-status', { method: 'GET' });

    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error.message).toMatch(/invalid request query/i);
    expect(json.error.details?.formErrors).toBeDefined();
  });

  it('POST /save-gateway-response returns 400 when payload is missing required fields', async () => {
    const res = await testFetch('/save-gateway-response', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ referenceId: 'ref_123' }),
    });

    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error.message).toMatch(/invalid request payload/i);
    expect(json.error.details?.fieldErrors?.gatewayResponse).toBeDefined();
  });

  it('POST /save-gateway-response returns 400 when gatewayResponse is not an object', async () => {
    const res = await testFetch('/save-gateway-response', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        referenceId: 'ref_456',
        gatewayResponse: 'not-an-object',
      }),
    });

    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error.message).toMatch(/invalid request payload/i);
    expect(json.error.details?.fieldErrors?.gatewayResponse).toBeDefined();
  });

  it('GET /transaction-details returns 400 when transId is missing', async () => {
    const res = await testFetch('/transaction-details', { method: 'GET' });

    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error.message).toMatch(/invalid request query/i);
  });

  it('GET /transaction-details returns 500 when credentials are missing', async () => {
    const res = await testFetch('/transaction-details?transId=12345', { method: 'GET' }, {});

    expect(res.status).toBe(500);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error.code).toBe('MISSING_CREDENTIALS');
  });
});

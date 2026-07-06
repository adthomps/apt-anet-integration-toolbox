import { Hono } from 'hono';
import { registerPaymentStatusRoutes } from '../src/routes/paymentStatus.js';

const app = new Hono();
registerPaymentStatusRoutes(app);

async function testFetch(path, options, env = {}) {
  const req = new Request('http://localhost' + path, options);
  return app.request(req, undefined, env);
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

  it('GET /payment-status falls back to KV when D1 lookup throws', async () => {
    const env = {
      APT_ANET_INTEGRATION_D1: {
        prepare() {
          return {
            bind() {
              return {
                async all() {
                  throw new Error('Simulated D1 failure');
                },
              };
            },
          };
        },
      },
      APT_ANET_INTEGRATION_KV: {
        async get(key) {
          if (key === 'pending:ref_123') {
            return JSON.stringify({
              reference_id: 'ref_123',
              status: 'pending',
              gateway_response_code: '1',
              gateway_transaction_id: 'txn_123',
            });
          }
          return null;
        },
      },
    };

    const res = await testFetch('/payment-status?referenceId=ref_123', { method: 'GET' }, env);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.status).toBe('approved');
    expect(json.data.transId).toBe('txn_123');
  });

  it('GET /payment-status includes diagnostics when D1 fails and KV fallback fails', async () => {
    const env = {
      APT_ANET_INTEGRATION_D1: {
        prepare() {
          return {
            bind() {
              return {
                async all() {
                  throw new Error('Simulated D1 failure');
                },
              };
            },
          };
        },
      },
      APT_ANET_INTEGRATION_KV: {
        async get() {
          throw new Error('Simulated KV failure');
        },
      },
    };

    const res = await testFetch('/payment-status?referenceId=ref_123', { method: 'GET' }, env);
    expect(res.status).toBe(500);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error.code).toBe('KV_ERROR');
    expect(json.error.details?.diagnostics?.d1Failed).toBe(true);
    expect(json.error.details?.diagnostics?.kvFallbackAttempted).toBe(true);
    expect(json.error.details?.diagnostics?.kvFailed).toBe(true);
  });
});

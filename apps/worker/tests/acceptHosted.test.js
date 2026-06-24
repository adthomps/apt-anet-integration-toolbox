import { Hono } from 'hono';
import { afterEach, vi } from 'vitest';
import { registerAcceptHostedRoutes } from '../src/routes/acceptHosted.js';

const app = new Hono();
registerAcceptHostedRoutes(app);

async function testFetch(path, options, env = {}) {
  const req = new Request('http://localhost' + path, options);
  return app.request(req, undefined, env);
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Accept Hosted Routes', () => {
  it('POST /accept-hosted-token returns success with mocked gateway token', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          getHostedPaymentPageResponse: {
            messages: { resultCode: 'Ok', message: [{ code: 'I00001', text: 'Successful.' }] },
            token: 'mock-hosted-token',
          },
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }
      )
    );
    vi.stubGlobal('fetch', fetchMock);

    const res = await testFetch(
      '/accept-hosted-token',
      {
        method: 'POST',
        body: JSON.stringify({
          customerInfo: {
            email: 'buyer@example.com',
            firstName: 'Test',
            lastName: 'Buyer',
            address: '123 Main St',
            city: 'Seattle',
            state: 'WA',
            zipCode: '98101',
            country: 'US',
            amount: '10.00',
          },
        }),
        headers: { 'Content-Type': 'application/json' },
      },
      {
        AUTHORIZE_NET_API_LOGIN_ID_CAS: 'login-id',
        AUTHORIZE_NET_TRANSACTION_KEY_CAS: 'transaction-key',
      }
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.token).toBe('mock-hosted-token');
  });

  it('POST /accept-hosted-token returns 400 when payload is invalid', async () => {
    const res = await testFetch('/accept-hosted-token', { method: 'POST', body: JSON.stringify({}), headers: { 'Content-Type': 'application/json' } });
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error.message).toMatch(/invalid request payload/i);
  });
});

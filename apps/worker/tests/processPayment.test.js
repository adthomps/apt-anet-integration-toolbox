import { Hono } from 'hono';
import { afterEach, vi } from 'vitest';
import { registerProcessPaymentRoute } from '../src/routes/processPayment.js';

const app = new Hono();
registerProcessPaymentRoute(app);

async function testFetch(path, options) {
  const req = new Request('http://localhost' + path, options);
  return app.request(req, undefined, {
    AUTHORIZE_NET_ENVIRONMENT: 'sandbox',
    AUTHORIZE_NET_API_LOGIN_ID_CAS: 'test-login',
    AUTHORIZE_NET_TRANSACTION_KEY_CAS: 'test-transaction-key',
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ProcessPayment Route', () => {
  it('POST /process-payment returns success when gateway responds with Ok', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          messages: { resultCode: 'Ok', message: [{ code: 'I00001', text: 'Successful.' }] },
          transactionResponse: { responseCode: '1', transId: '123456' },
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }
      )
    );
    vi.stubGlobal('fetch', fetchMock);

    const res = await testFetch('/process-payment', {
      method: 'POST',
      body: JSON.stringify({
        amount: '10.00',
        opaqueData: { dataDescriptor: 'COMMON.ACCEPT.INAPP.PAYMENT', dataValue: 'opaque-token' },
      }),
      headers: { 'Content-Type': 'application/json' },
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.gatewayResponse?.messages?.resultCode).toBe('Ok');
  });

  it('POST /process-payment returns 400 when opaqueData is missing', async () => {
    const res = await testFetch('/process-payment', {
      method: 'POST',
      body: JSON.stringify({}),
      headers: { 'Content-Type': 'application/json' },
    });

    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error.message).toMatch(/invalid request payload/i);
    expect(json.error.details?.fieldErrors?.opaqueData).toBeDefined();
  });
});

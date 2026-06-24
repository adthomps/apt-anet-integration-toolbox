import { Hono } from 'hono';
import { afterEach, vi } from 'vitest';
import { registerProcessPaymentRoute } from '../src/routes/processPayment.js';

const app = new Hono();
registerProcessPaymentRoute(app);

async function testFetch(path, options, envOverrides = {}) {
  const req = new Request('http://localhost' + path, options);
  return app.request(req, undefined, {
    AUTHORIZE_NET_ENVIRONMENT: 'sandbox',
    AUTHORIZE_NET_API_LOGIN_ID_CAS: 'test-login',
    AUTHORIZE_NET_TRANSACTION_KEY_CAS: 'test-transaction-key',
    AUTHORIZE_NET_API_LOGIN_ID_PROD: 'prod-login',
    AUTHORIZE_NET_TRANSACTION_KEY_PROD: 'prod-transaction-key',
    ...envOverrides,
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
    expect(json.data.debugInfo).toEqual({});
  });

  it('POST /process-payment returns redacted debug details in sandbox debug mode', async () => {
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

    const res = await testFetch('/process-payment?debugMode=true&environmentName=sandbox', {
      method: 'POST',
      body: JSON.stringify({
        amount: '10.00',
        opaqueData: { dataDescriptor: 'COMMON.ACCEPT.INAPP.PAYMENT', dataValue: 'opaque-token' },
      }),
      headers: { 'Content-Type': 'application/json' },
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    const debugInfo = json.data.debugInfo;

    expect(debugInfo.requestBody.opaqueData.dataValue).toBe('[REDACTED]');
    expect(debugInfo.apiPayload.createTransactionRequest.merchantAuthentication).toEqual({
      name: '[REDACTED]',
      transactionKey: '[REDACTED]',
    });
    expect(
      debugInfo.apiPayload.createTransactionRequest.transactionRequest.payment.opaqueData.dataValue
    ).toBe('[REDACTED]');
    expect(JSON.stringify(debugInfo)).not.toContain('opaque-token');
    expect(JSON.stringify(debugInfo)).not.toContain('test-transaction-key');
  });

  it('POST /process-payment suppresses sandbox debug details in production', async () => {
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

    const res = await testFetch('/process-payment?debugMode=true&environmentName=production', {
      method: 'POST',
      body: JSON.stringify({
        amount: '10.00',
        opaqueData: { dataDescriptor: 'COMMON.ACCEPT.INAPP.PAYMENT', dataValue: 'opaque-token' },
      }),
      headers: { 'Content-Type': 'application/json' },
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.debugInfo).toEqual({});
    expect(JSON.stringify(json.data.debugInfo)).not.toContain('opaque-token');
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

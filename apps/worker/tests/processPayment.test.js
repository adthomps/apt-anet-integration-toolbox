import { Hono } from 'hono';
import { afterEach, vi } from 'vitest';
import { registerProcessPaymentRoute } from '../src/routes/processPayment.js';

const app = new Hono();
registerProcessPaymentRoute(app);

async function testFetch(path, options, envOverrides = {}) {
  const req = new Request('http://localhost' + path, options);
  return app.request(req, undefined, {
    AUTHORIZE_NET_ENVIRONMENT: 'sandbox',
    ANET_API_LOGIN_ID_CAS: 'test-login',
    ANET_TRANSACTION_KEY_CAS: 'test-transaction-key',
    ANET_API_LOGIN_ID_PROD: 'prod-login',
    ANET_TRANSACTION_KEY_PROD: 'prod-transaction-key',
    ...envOverrides,
  });
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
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
    expect(fetchMock.mock.calls[0][1].redirect).toBe('manual');
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.gatewayResponse?.messages?.resultCode).toBe('Ok');
    expect(json.data.debugInfo.correlationId).toBeTruthy();
    expect(json.data.debugInfo.requestBody).toBeUndefined();
    expect(json.data.debugInfo.apiPayload).toBeUndefined();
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
    expect(json.data.debugInfo.correlationId).toBeTruthy();
    expect(json.data.debugInfo.requestBody).toBeUndefined();
    expect(json.data.debugInfo.apiPayload).toBeUndefined();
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

describe('ProcessPayment outcome normalization', () => {
  const postPayment = (amount = '10.00') =>
    testFetch('/process-payment', {
      method: 'POST',
      body: JSON.stringify({ amount, opaqueData: { dataValue: 'nonce' } }),
    });

  it.each([
    ['2', 'declined'],
    ['3', 'rejected'],
    ['4', 'held'],
    ['9', 'unknown'],
  ])('normalizes business response code %s to %s', async (code, status) => {
    const gatewayBody = {
      messages: { resultCode: 'Ok' },
      transactionResponse: { responseCode: code, transId: '123', secret: 'must-not-echo' },
    };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(gatewayBody))));

    const data = await (await postPayment()).json();

    expect(data.success).toBe(false);
    expect(data.error.details.paymentStatus).toBe(status);
    expect(JSON.stringify(data)).not.toContain('must-not-echo');
  });

  it.each(['-1', '0', '1.234', '1e2', 'NaN'])('rejects invalid demo amount %s', async (amount) => {
    const gateway = vi.fn();
    vi.stubGlobal('fetch', gateway);

    const response = await postPayment(amount);

    expect(response.status).toBe(400);
    expect(gateway).not.toHaveBeenCalled();
  });

  it('treats malformed and transport failures as unknown', async () => {
    const gateways = [
      vi.fn().mockResolvedValue(new Response('<resultCode>Ok</resultCode>')),
      vi.fn().mockRejectedValue(Error('sensitive detail')),
    ];
    for (const gateway of gateways) {
      vi.stubGlobal('fetch', gateway);

      const data = await (await postPayment('1.00')).json();

      expect(data.error.details.paymentStatus).toBe('unknown');
      expect(JSON.stringify(data)).not.toContain('sensitive detail');
    }
  });

  it('does not follow gateway redirects or classify their bodies as approvals', async () => {
    const gateway = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      messages: { resultCode: 'Ok' },
      transactionResponse: { responseCode: '1', transId: '123' },
    }), { status: 307, headers: { Location: 'https://example.com/redirect' } }));
    vi.stubGlobal('fetch', gateway);

    const response = await postPayment();
    const data = await response.json();

    expect(response.status).toBe(502);
    expect(data.error.details.paymentStatus).toBe('unknown');
    expect(data.error.details.debugInfo.gatewayHttpStatus).toBe(307);
    expect(gateway).toHaveBeenCalledTimes(1);
    expect(gateway.mock.calls[0][1].redirect).toBe('manual');
    expect(data.error.details.transactionId).toBeUndefined();
  });
});

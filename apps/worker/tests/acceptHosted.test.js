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
  vi.unstubAllGlobals();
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
        ANET_API_LOGIN_ID_CAS: 'login-id',
        ANET_TRANSACTION_KEY_CAS: 'transaction-key',
      }
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.token).toBe('mock-hosted-token');
    expect(json.data.referenceId).toMatch(/^[A-Za-z0-9]+$/);
  });

  it('POST /accept-hosted-token sends the CAPTCHA-enabled hosted payment setting', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          getHostedPaymentPageResponse: {
            messages: { resultCode: 'Ok', message: [{ code: 'I00001', text: 'Successful.' }] },
            token: 'mock-captcha-hosted-token',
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
          hostedConfig: {
            securityOptions: { captcha: true },
          },
        }),
        headers: { 'Content-Type': 'application/json' },
      },
      {
        ANET_API_LOGIN_ID_CAS: 'login-id',
        ANET_TRANSACTION_KEY_CAS: 'transaction-key',
      }
    );

    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const gatewayRequest = JSON.parse(fetchMock.mock.calls[0][1].body);
    const securitySetting = gatewayRequest.getHostedPaymentPageRequest.hostedPaymentSettings.setting.find(
      (setting) => setting.settingName === 'hostedPaymentSecurityOptions'
    );

    expect(securitySetting).toBeDefined();
    expect(JSON.parse(securitySetting.settingValue)).toEqual({ captcha: true });
  });

  it('POST /accept-hosted-token returns 400 when payload is invalid', async () => {
    const res = await testFetch('/accept-hosted-token', { method: 'POST', body: JSON.stringify({}), headers: { 'Content-Type': 'application/json' } });
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error.message).toMatch(/invalid request payload/i);
  });

  it('POST /accept-hosted-token never returns credentials in debug output on gateway errors', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            getHostedPaymentPageResponse: {
              messages: { resultCode: 'Error', message: [{ code: 'E00007', text: 'Authentication failed.' }] },
            },
          })
        )
      )
    );
    const res = await testFetch(
      '/accept-hosted-token',
      {
        method: 'POST',
        body: JSON.stringify({ debug: true, customerInfo: { email: 'buyer@example.com', amount: '10.00' } }),
        headers: { 'Content-Type': 'application/json' },
      },
      { ANET_API_LOGIN_ID_CAS: 'login-id', ANET_TRANSACTION_KEY_CAS: 'fixture-secret' }
    );
    const text = await res.text();
    expect(res.status).toBe(400);
    expect(text).not.toContain('fixture-secret');
    expect(text).toContain('[REDACTED]');
  });
});

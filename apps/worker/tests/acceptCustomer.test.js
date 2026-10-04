import { Hono } from 'hono';
import { afterEach, vi } from 'vitest';
import { registerAcceptCustomerRoutes } from '../src/routes/acceptCustomer.js';

afterEach(() => vi.unstubAllGlobals());

const app = new Hono();
registerAcceptCustomerRoutes(app);

async function testFetch(path, options) {
  const req = new Request('http://localhost' + path, options);
  return app.request(req, undefined, {});
}

describe('AcceptCustomer Routes', () => {
  it('GET /customer-profiles returns an empty list without D1', async () => {
    const res = await testFetch('/customer-profiles', { method: 'GET' });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toEqual({ success: true, data: { profiles: [] } });
  });

  it('POST /create-customer-profile requires credentials', async () => {
    const res = await testFetch('/create-customer-profile', {
      method: 'POST',
      body: JSON.stringify({ customerInfo: { firstName: 'Test', lastName: 'User', email: 'test@example.com' } }),
      headers: { 'Content-Type': 'application/json' },
    });
    expect(res.status).toBe(500);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error.message).toMatch(/credentials/);
  });
});

it('creates a sandbox profile without returning credentials in debug output', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(new Response(JSON.stringify({ messages: { resultCode: 'Ok' }, customerProfileId: '123' })))
  );
  const response = await app.request(
    new Request('http://localhost/create-customer-profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        environmentName: 'sandbox',
        debug: true,
        customerInfo: { firstName: 'Test', lastName: 'User', email: 'fixture@example.com' },
      }),
    }),
    undefined,
    { ANET_API_LOGIN_ID_CAS: 'fixture-login', ANET_TRANSACTION_KEY_CAS: 'fixture-secret' }
  );
  const data = await response.json();

  expect(data.success).toBe(true);
  expect(data.data.customerProfileId).toBe('123');
  expect(JSON.stringify(data)).not.toContain('fixture-secret');
  expect(JSON.stringify(data)).not.toContain('fixture@example.com');
});

describe('AcceptCustomer debug output on gateway errors', () => {
  const env = { ANET_API_LOGIN_ID_CAS: 'fixture-login', ANET_TRANSACTION_KEY_CAS: 'fixture-secret' };
  const gatewayError = () =>
    vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ messages: { resultCode: 'Error', message: [{ code: 'E00040', text: 'Record not found.' }] } }))
    );

  it.each([
    ['/get-customer-profile', { customerProfileId: '999', debug: true }],
    ['/get-hosted-profile-token', { customerProfileId: '999', debug: true }],
  ])('POST %s never returns credentials when debug is on', async (path, body) => {
    vi.stubGlobal('fetch', gatewayError());
    const response = await app.request(
      new Request('http://localhost' + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
      undefined,
      env
    );
    const text = await response.text();
    expect(response.status).toBe(400);
    expect(text).not.toContain('fixture-secret');
    expect(text).not.toContain('merchantAuthentication');
    expect(JSON.parse(text).error.details).toMatchObject({ resultCode: 'Error', messageCode: 'E00040' });
  });
});

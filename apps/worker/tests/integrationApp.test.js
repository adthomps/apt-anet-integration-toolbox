import app from '../src/index.ts';
import { vi } from 'vitest';

const env = {
  CORS_ORIGINS: 'http://localhost:8081,https://apt-anet-integration-toolbox.pages.dev,https://anet.appliedpracticalthinking.com',
  AUTHORIZE_NET_API_LOGIN_ID_CAS: 'cas-general-login',
  AUTHORIZE_NET_CLIENT_KEY_CAS: 'cas-general-client',
  AUTHORIZE_NET_DEFAULT_CUSTOMER_PROFILE_ID_CAS: 'cas-general-profile',
  AUTHORIZE_NET_API_LOGIN_ID_CAS_VAP: 'cas-vap-login',
  AUTHORIZE_NET_CLIENT_KEY_CAS_VAP: 'cas-vap-client',
  AUTHORIZE_NET_DEFAULT_CUSTOMER_PROFILE_ID_CAS_VAP: 'cas-vap-profile',
  AUTHORIZE_NET_API_LOGIN_ID_PROD: 'prod-general-login',
  AUTHORIZE_NET_CLIENT_KEY_PROD: 'prod-general-client',
  AUTHORIZE_NET_DEFAULT_CUSTOMER_PROFILE_ID_PROD: 'prod-general-profile',
  AUTHORIZE_NET_API_LOGIN_ID_PROD_VAP: 'prod-vap-login',
  AUTHORIZE_NET_CLIENT_KEY_PROD_VAP: 'prod-vap-client',
  AUTHORIZE_NET_DEFAULT_CUSTOMER_PROFILE_ID_PROD_VAP: 'prod-vap-profile',
};

function request(path, options = {}, requestEnv = env) {
  return app.request(new Request(`http://localhost${path}`, options), {}, requestEnv);
}

describe('Integration toolbox Worker app', () => {
  it('GET /health returns the standard health envelope', async () => {
    const res = await request('/health');
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ success: true, data: { status: 'ok' } });
  });

  it('returns a structured not-found envelope', async () => {
    const res = await request('/api/missing-route');
    expect(res.status).toBe(404);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error.code).toBe('NOT_FOUND');
  });

  it('GET /api/get-auth-config returns configured sandbox credentials', async () => {
    const res = await request('/api/get-auth-config');
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.apiLoginId).toBe('cas-general-login');
    expect(json.data.clientKey).toBe('cas-general-client');
    expect(json.data.environment.jsUrl).toBe('https://jstest.authorize.net');
  });

  it('GET /api/get-auth-config supports all 4 environment selections', async () => {
    const selections = [
      {
        path: '/api/get-auth-config?environmentName=sandbox&gatewayFlavor=general',
        expected: {
          apiLoginId: 'cas-general-login',
          clientKey: 'cas-general-client',
          jsUrl: 'https://jstest.authorize.net',
          name: 'sandbox',
          credentialSet: 'CAS',
          defaultCustomerProfileId: 'cas-general-profile',
        },
      },
      {
        path: '/api/get-auth-config?environmentName=sandbox&gatewayFlavor=vap',
        expected: {
          apiLoginId: 'cas-vap-login',
          clientKey: 'cas-vap-client',
          jsUrl: 'https://jstest.authorize.net',
          name: 'sandbox',
          credentialSet: 'CAS',
          defaultCustomerProfileId: 'cas-vap-profile',
        },
      },
      {
        path: '/api/get-auth-config?environmentName=production&gatewayFlavor=general',
        expected: {
          apiLoginId: 'prod-general-login',
          clientKey: 'prod-general-client',
          jsUrl: 'https://js.authorize.net',
          name: 'production',
          credentialSet: 'PROD',
          defaultCustomerProfileId: 'prod-general-profile',
        },
      },
      {
        path: '/api/get-auth-config?environmentName=production&gatewayFlavor=vap',
        expected: {
          apiLoginId: 'prod-vap-login',
          clientKey: 'prod-vap-client',
          jsUrl: 'https://js.authorize.net',
          name: 'production',
          credentialSet: 'PROD',
          defaultCustomerProfileId: 'prod-vap-profile',
        },
      },
    ];

    for (const selection of selections) {
      const res = await request(selection.path);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(json.data.apiLoginId).toBe(selection.expected.apiLoginId);
      expect(json.data.clientKey).toBe(selection.expected.clientKey);
      expect(json.data.environment.jsUrl).toBe(selection.expected.jsUrl);
      expect(json.data.environment.name).toBe(selection.expected.name);
      expect(json.data.credentialSet).toBe(selection.expected.credentialSet);
      expect(json.data.defaultCustomerProfileId).toBe(selection.expected.defaultCustomerProfileId);
    }
  });

  it('applies CORS for configured web origins', async () => {
    const res = await request('/api/get-auth-config', {
      headers: { Origin: 'http://localhost:8081' },
    });
    expect(res.headers.get('access-control-allow-origin')).toBe('http://localhost:8081');
  });

  it('applies CORS for the custom production Pages domain', async () => {
    const res = await request('/api/get-auth-config', {
      headers: { Origin: 'https://anet.appliedpracticalthinking.com' },
    });
    expect(res.headers.get('access-control-allow-origin')).toBe('https://anet.appliedpracticalthinking.com');
  });

  it('handles OPTIONS preflight for the custom production Pages domain', async () => {
    const res = await request('/api/get-auth-config', {
      method: 'OPTIONS',
      headers: {
        Origin: 'https://anet.appliedpracticalthinking.com',
        'Access-Control-Request-Method': 'GET',
      },
    });
    expect(res.status).toBe(204);
    expect(res.headers.get('access-control-allow-origin')).toBe('https://anet.appliedpracticalthinking.com');
    expect(res.headers.get('access-control-allow-methods')).toContain('GET');
  });

  it('GET /api/get-auth-config returns MISSING_CREDENTIALS instead of demo values when sandbox credentials are absent', async () => {
    const res = await request('/api/get-auth-config?environmentName=sandbox&gatewayFlavor=general', {}, {});
    expect(res.status).toBe(500);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error.code).toBe('MISSING_CREDENTIALS');
    expect(json.error.message).toMatch(/credentials are not configured/i);
    expect(json.error.details.credentialSet).toBe('CAS');
    expect(json.error.details.missing).toEqual(['apiLoginId', 'clientKey']);
    expect(JSON.stringify(json)).not.toContain('demo');
  });

  it('GET /api/get-auth-config ignores unsuffixed legacy credential names', async () => {
    const res = await request(
      '/api/get-auth-config?environmentName=sandbox&gatewayFlavor=general',
      {},
      {
        AUTHORIZE_NET_API_LOGIN_ID: 'legacy-login',
        AUTHORIZE_NET_CLIENT_KEY: 'legacy-client',
        AUTHORIZE_NET_DEFAULT_CUSTOMER_PROFILE_ID: 'legacy-profile',
      }
    );
    expect(res.status).toBe(500);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error.code).toBe('MISSING_CREDENTIALS');
    expect(JSON.stringify(json)).not.toContain('legacy-login');
    expect(JSON.stringify(json)).not.toContain('legacy-client');
    expect(JSON.stringify(json)).not.toContain('legacy-profile');
  });

  it('serves the hosted receipt GET endpoint', async () => {
    const res = await request('/api/receipt-get?x_trans_id=abc123&x_amount=10.00');
    expect(res.status).toBe(302);
    const location = res.headers.get('location') || '';
    expect(location).toContain('/receipt/sim/get');
    expect(location).toContain('x_trans_id=abc123');
    expect(location).toContain('x_amount=10.00');
  });

  it('serves hosted receipt and relay POST endpoints', async () => {
    const body = new URLSearchParams({
      x_trans_id: 'abc123',
      x_response_code: '1',
      x_amount: '10.00',
    });

    const receipt = await request('/api/receipt-post', { method: 'POST', body });
    expect(receipt.status).toBe(303);
    const location = receipt.headers.get('location') || '';
    expect(location).toContain('/receipt/sim/post');
    expect(location).toContain('x_trans_id=abc123');
    expect(location).toContain('x_response_code=1');
    expect(location).toContain('x_amount=10.00');

    const relay = await request('/api/relay', { method: 'POST', body: new URLSearchParams(body) });
    expect(relay.status).toBe(200);
    await expect(relay.text()).resolves.toContain('Your payment was successful');
  });

  it('serves the hosted silent-post endpoint', async () => {
    const res = await request('/api/silent-post', {
      method: 'POST',
      body: new URLSearchParams({ x_trans_id: 'abc123' }),
    });
    expect(res.status).toBe(200);
    await expect(res.text()).resolves.toBe('Silent Post received');
  });

  it('serves OAuth callback diagnostic page for GET', async () => {
    const res = await request('/api/oauth-callback?code=oauth_code_123&state=state_abc');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/html');
    const body = await res.text();
    expect(body).toContain('OAuth Callback Result');
    expect(body).toContain('oauth_code_123');
    expect(body).toContain('state_abc');
  });

  it('returns 405 for non-GET OAuth callback methods', async () => {
    const res = await request('/api/oauth-callback', { method: 'POST' });
    expect(res.status).toBe(405);
    await expect(res.text()).resolves.toBe('Method Not Allowed');
  });

  it('persists silent-post updates to D1 when reference id is present', async () => {
    const run = vi.fn(async () => ({ success: true }));
    const bind = vi.fn(() => ({ run }));
    const prepare = vi.fn(() => ({ bind }));

    const res = await request(
      '/api/silent-post',
      {
        method: 'POST',
        body: new URLSearchParams({
          x_invoice_num: 'silent-ref-1',
          x_trans_id: 'silent-tx-1',
          x_response_code: '1',
        }),
      },
      {
        ...env,
        APT_ANET_INTEGRATION_D1: { prepare },
      }
    );

    expect(res.status).toBe(200);
    expect(prepare).toHaveBeenCalledTimes(1);
    expect(bind).toHaveBeenCalled();
    expect(run).toHaveBeenCalledTimes(1);
  });

  it('falls back to KV when silent-post D1 update fails', async () => {
    const put = vi.fn(async () => undefined);
    const get = vi.fn(async () => JSON.stringify({ reference_id: 'silent-ref-2', status: 'pending' }));

    const res = await request(
      '/api/silent-post',
      {
        method: 'POST',
        body: new URLSearchParams({
          x_invoice_num: 'silent-ref-2',
          x_trans_id: 'silent-tx-2',
          x_response_code: '2',
        }),
      },
      {
        ...env,
        APT_ANET_INTEGRATION_D1: {
          prepare() {
            return {
              bind() {
                return {
                  async run() {
                    throw new Error('D1 unavailable');
                  },
                };
              },
            };
          },
        },
        APT_ANET_INTEGRATION_KV: { get, put },
      }
    );

    expect(res.status).toBe(200);
    expect(get).toHaveBeenCalledWith('pending:silent-ref-2');
    expect(put).toHaveBeenCalledTimes(1);
  });

  it('resolves payment-status from KV when D1 returns no matching row', async () => {
    const store = new Map();
    const get = vi.fn(async (key) => store.get(key) ?? null);
    const put = vi.fn(async (key, value) => {
      store.set(key, value);
    });

    const d1 = {
      prepare(sql) {
        return {
          bind(...args) {
            return {
              async run() {
                return { success: true, meta: { changes: 0 } };
              },
              async all() {
                return { results: [] };
              },
            };
          },
        };
      },
    };

    const requestEnv = {
      ...env,
      APT_ANET_INTEGRATION_D1: d1,
      APT_ANET_INTEGRATION_KV: { get, put },
    };

    const postRes = await request(
      '/api/silent-post',
      {
        method: 'POST',
        body: new URLSearchParams({
          x_invoice_num: 'silent-kv-ref',
          x_trans_id: 'silent-kv-tx',
          x_response_code: '1',
        }),
      },
      requestEnv
    );

    expect(postRes.status).toBe(200);
    expect(put).toHaveBeenCalledTimes(1);

    const statusRes = await request('/api/payment-status?referenceId=silent-kv-ref', {}, requestEnv);
    expect(statusRes.status).toBe(200);
    const json = await statusRes.json();
    expect(json.success).toBe(true);
    expect(json.data.reference_id).toBe('silent-kv-ref');
    expect(json.data.gateway_transaction_id).toBe('silent-kv-tx');
    expect(json.data.status).toBe('approved');
  });
});

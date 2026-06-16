import app from '../src/index.ts';

const env = {
  CORS_ORIGINS: 'http://localhost:8081,https://apt-anet-integration-toolbox.pages.dev',
  AUTHORIZE_NET_API_LOGIN_ID: 'demo-login',
  AUTHORIZE_NET_CLIENT_KEY: 'demo-client',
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
    expect(json.data.apiLoginId).toBe('demo-login');
    expect(json.data.clientKey).toBe('demo-client');
    expect(json.data.environment.jsUrl).toBe('https://jstest.authorize.net');
  });

  it('applies CORS for configured web origins', async () => {
    const res = await request('/api/get-auth-config', {
      headers: { Origin: 'http://localhost:8081' },
    });
    expect(res.headers.get('access-control-allow-origin')).toBe('http://localhost:8081');
  });

  it('serves the hosted receipt GET endpoint', async () => {
    const res = await request('/api/receipt-get?x_trans_id=abc123&x_amount=10.00');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/html');
    await expect(res.text()).resolves.toContain('abc123');
  });

  it('serves hosted receipt and relay POST endpoints', async () => {
    const body = new URLSearchParams({
      x_trans_id: 'abc123',
      x_response_code: '1',
      x_amount: '10.00',
    });

    const receipt = await request('/api/receipt-post', { method: 'POST', body });
    expect(receipt.status).toBe(200);
    await expect(receipt.text()).resolves.toContain('abc123');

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
});

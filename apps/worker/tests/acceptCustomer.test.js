import { Hono } from 'hono';
import { registerAcceptCustomerRoutes } from '../src/routes/acceptCustomer.js';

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

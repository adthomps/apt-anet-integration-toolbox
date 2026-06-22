import { Hono } from 'hono';
import { registerAcceptUIRoutes } from '../src/routes/acceptUI.js';

const app = new Hono();
registerAcceptUIRoutes(app);

async function testFetch(path, options) {
  const req = new Request('http://localhost' + path, options);
  return app.request(req);
}

describe('AcceptUI Routes', () => {
  it('POST /acceptui returns stub', async () => {
    const res = await testFetch('/acceptui', { method: 'POST' });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.message).toMatch(/AcceptUI endpoint/);
  });
});

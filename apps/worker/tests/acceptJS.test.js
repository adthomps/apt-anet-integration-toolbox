import { Hono } from 'hono';
import { registerAcceptJSRoutes } from '../src/routes/acceptJS.js';

const app = new Hono();
registerAcceptJSRoutes(app);

async function testFetch(path, options) {
  const req = new Request('http://localhost' + path, options);
  return app.request(req);
}

describe('AcceptJS Routes', () => {
  it('POST /acceptjs returns stub', async () => {
    const res = await testFetch('/acceptjs', { method: 'POST' });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.message).toMatch(/AcceptJS endpoint/);
  });
});

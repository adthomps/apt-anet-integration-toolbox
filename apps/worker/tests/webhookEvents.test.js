// Tests for the Authorize.net Webhooks (event notification service) receiver
// and activity/health endpoints. See src/routes/webhookEvents.js for the
// implementation and src/utils/webhookSignature.js for signature
// verification. Covers: HMAC-SHA512 signature verification (valid, tampered,
// missing header, missing key), the receiver always returning HTTP 200 per
// Authorize.net's retry contract, the recent-activity feed, health-status
// derivation from real delivery activity, and multi-key (CAS/PROD) matching
// for the single shared Worker endpoint.
import { Hono } from 'hono';
import { registerWebhookEventRoutes } from '../src/routes/webhookEvents.js';
import { computeHmacSha512Hex, verifyWebhookSignature } from '../src/utils/webhookSignature.js';

const app = new Hono();
registerWebhookEventRoutes(app);

async function testFetch(path, options, env = {}) {
  const req = new Request('http://localhost' + path, options);
  return app.request(req, undefined, env);
}

function createMemoryKV() {
  const store = new Map();
  return {
    async get(key) {
      return store.has(key) ? store.get(key) : null;
    },
    async put(key, value) {
      store.set(key, value);
    },
    _store: store,
  };
}

describe('webhookSignature util', () => {
  it('verifies a correctly signed payload', async () => {
    const secret = 'test-signature-key';
    const rawBody = JSON.stringify({ notificationId: 'abc', eventType: 'payment.authorization.created' });
    const digest = await computeHmacSha512Hex(secret, rawBody);
    const result = await verifyWebhookSignature(`sha512=${digest}`, rawBody, secret);
    expect(result.present).toBe(true);
    expect(result.valid).toBe(true);
  });

  it('rejects a tampered payload', async () => {
    const secret = 'test-signature-key';
    const rawBody = JSON.stringify({ notificationId: 'abc' });
    const digest = await computeHmacSha512Hex(secret, rawBody);
    const result = await verifyWebhookSignature(`sha512=${digest}`, JSON.stringify({ notificationId: 'tampered' }), secret);
    expect(result.present).toBe(true);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('SIGNATURE_MISMATCH');
  });

  it('flags a missing signature header', async () => {
    const result = await verifyWebhookSignature(undefined, '{}', 'test-signature-key');
    expect(result.present).toBe(false);
    expect(result.reason).toBe('MISSING_SIGNATURE_HEADER');
  });

  it('flags a missing signature key configuration', async () => {
    const result = await verifyWebhookSignature('sha512=deadbeef', '{}', undefined);
    expect(result.present).toBe(true);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('MISSING_SIGNATURE_KEY');
  });
});

describe('Webhook Event Routes', () => {
  it('POST /webhooks/authorize-net accepts a validly signed event and logs it', async () => {
    const secret = 'test-signature-key';
    const rawBody = JSON.stringify({ notificationId: 'evt_1', eventType: 'payment.authorization.created', payload: {} });
    const digest = await computeHmacSha512Hex(secret, rawBody);
    const kv = createMemoryKV();

    const res = await testFetch(
      '/webhooks/authorize-net',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Anet-Signature': `sha512=${digest}` },
        body: rawBody,
      },
      { APT_ANET_INTEGRATION_KV: kv, ANET_SIGNATURE_KEY_CAS: secret }
    );

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.accepted).toBe(true);
    expect(json.data.signatureValid).toBe(true);
    expect(json.data.notificationId).toBe('evt_1');
  });

  it('POST /webhooks/authorize-net still returns 200 for an invalid signature but records the failure', async () => {
    const kv = createMemoryKV();
    const rawBody = JSON.stringify({ notificationId: 'evt_2', eventType: 'payment.authorization.created' });

    const res = await testFetch(
      '/webhooks/authorize-net',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Anet-Signature': 'sha512=notarealdigest' },
        body: rawBody,
      },
      { APT_ANET_INTEGRATION_KV: kv, ANET_SIGNATURE_KEY_CAS: 'test-signature-key' }
    );

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.data.accepted).toBe(true);
    expect(json.data.signatureValid).toBe(false);

    const stored = JSON.parse(await kv.get('webhook-events:recent'));
    expect(stored[0].notificationId).toBe('evt_2');
    expect(stored[0].signatureValid).toBe(false);
  });

  it('GET /webhooks/events lists recently logged events', async () => {
    const kv = createMemoryKV();
    await kv.put(
      'webhook-events:recent',
      JSON.stringify([
        { notificationId: 'evt_3', source: 'live', signatureValid: true, receivedAt: new Date().toISOString() },
      ])
    );

    const res = await testFetch('/webhooks/events', { method: 'GET' }, { APT_ANET_INTEGRATION_KV: kv });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.data.events).toHaveLength(1);
    expect(json.data.events[0].notificationId).toBe('evt_3');
  });

  it('GET /webhooks/health reports unknown status when no storage binding is configured', async () => {
    const res = await testFetch('/webhooks/health', { method: 'GET' }, {});
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.data.status).toBe('unknown');
    expect(json.data.reason).toBe('NO_STORAGE_CONFIGURED');
  });

  it('GET /webhooks/health reports healthy status derived from real delivery activity (no self-test involved)', async () => {
    const kv = createMemoryKV();
    await kv.put(
      'webhook-events:recent',
      JSON.stringify([
        { notificationId: 'evt_4', source: 'live', signatureValid: true, receivedAt: new Date().toISOString() },
      ])
    );

    const res = await testFetch('/webhooks/health', { method: 'GET' }, { APT_ANET_INTEGRATION_KV: kv });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.data.status).toBe('healthy');
  });

  it('POST /webhooks/authorize-net records which credential set matched a valid signature', async () => {
    const secret = 'cas-signature-key';
    const rawBody = JSON.stringify({ notificationId: 'evt_5', eventType: 'payment.authorization.created', payload: {} });
    const digest = await computeHmacSha512Hex(secret, rawBody);
    const kv = createMemoryKV();

    const res = await testFetch(
      '/webhooks/authorize-net',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Anet-Signature': `sha512=${digest}` },
        body: rawBody,
      },
      { APT_ANET_INTEGRATION_KV: kv, ANET_SIGNATURE_KEY_CAS: secret, ANET_SIGNATURE_KEY_PROD: 'prod-signature-key' }
    );

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.data.signatureValid).toBe(true);
    expect(json.data.matchedCredentialSet).toBe('CAS');
  });

  it('POST /webhooks/authorize-net rejects legacy webhook signature key env names during deprecation phase', async () => {
    const kv = createMemoryKV();
    const rawBody = JSON.stringify({ notificationId: 'evt_legacy', eventType: 'payment.authorization.created' });

    const res = await testFetch(
      '/webhooks/authorize-net',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Anet-Signature': 'sha512=deadbeef' },
        body: rawBody,
      },
      { APT_ANET_INTEGRATION_KV: kv, WEBHOOK_SIGNATURE_KEY: 'legacy-key-value' }
    );

    expect(res.status).toBe(500);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error.code).toBe('LEGACY_CREDENTIAL_KEYS_DETECTED');
    expect(json.error.details.legacyKeysDetected.map((entry) => entry.key)).toContain('WEBHOOK_SIGNATURE_KEY');
  });
});

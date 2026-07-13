# Webhook Receiver Setup

Reference-only example for deploying a standalone Authorize.net webhook receiver on Cloudflare Workers.

> **This pattern is now also integrated into the main toolbox Worker** at
> `POST /api/webhooks/authorize-net`, with a health/activity dashboard at
> `/reference/webhooks/activity`. One shared URL serves both sandbox and production
> traffic there; the receiver verifies against both signature keys and records
> which one matched per event. See `apps/worker/src/routes/webhookEvents.js`
> and `docs/worker-endpoints.md`. This standalone example remains as a minimal, dependency-free
> illustration of the same signature-verification pattern outside the main Worker.

## Files

- **worker.js** — Consolidated receiver for both sandbox and production environments
- **wrangler.toml** — Configuration with environment-specific KV namespace bindings
- **.dev.vars.example** — Environment variables template for local development

## Quick Start

### 1. Prepare Configuration

Copy the env file and customize:

```bash
cp .dev.vars.example .dev.vars
```

Edit `wrangler.toml` and replace the KV namespace ID placeholders.

### 2. Fill in KV Namespace IDs

```bash
# Get your KV namespace IDs
wrangler kv:namespace list
```

Then replace `YOUR_SANDBOX_KV_NAMESPACE_ID` and `YOUR_PRODUCTION_KV_NAMESPACE_ID` in `wrangler.toml`.

### 3. Fill in Webhook Signature Key

Edit `.dev.vars`:

```bash
# From Authorize.net dashboard:
# Account > API Credentials & Keys > Webhook Signature Key
WEBHOOK_SIGNATURE_KEY=your_actual_key_here
```

### 4. Deploy

**Sandbox:**
```bash
wrangler deploy --env sandbox
```

**Production:**
```bash
wrangler deploy --env production
```

## Configuration in Authorize.net

Once deployed, configure your webhook endpoint in the Authorize.net merchant dashboard:

1. **Sandbox Dashboard:**
   - Account → Webhooks
   - Add webhook endpoint: `https://<worker-url>.workers.dev`
   - Select event types (e.g., `payment.authorization.created`)

2. **Production Dashboard:**
   - Same steps, but for production merchant account
   - Use same worker URL (both environments share the domain)

## How It Works

### POST Webhook Events

Authorize.net sends a JSON payload with `X-Anet-Signature` header:

```
POST /
Content-Type: application/json
X-Anet-Signature: sha512=<base64-encoded-hmac-sha512>

{
  "notificationId": "...",
  "eventType": "payment.authorization.created",
  "payload": { ... }
}
```

The worker:
1. Verifies the signature using `WEBHOOK_SIGNATURE_KEY` (example pattern in code)
2. Extracts `notificationId` and `eventType`
3. Stores full payload in KV with `notificationId` as idempotent key
4. Returns HTTP 200 to acknowledge receipt

### GET Feed

View recent webhook events:

```
GET https://<worker-url>.workers.dev
```

Returns a dark-themed Bootstrap card displaying the most recent 100 webhook payloads.

## Verification Pattern

The code includes a reference implementation of the verification block:

```javascript
// VERIFY: Confirm the webhook originated from Authorize.net using HMAC-SHA512.
// Signature is: HMAC-SHA512(webhookSignatureKey, rawBody)
// Header is: X-Anet-Signature (base64-encoded in format "sha512=<hex>")
```

Uncomment and complete the verification logic in `worker.js` before deploying to production.

## Idempotency

The worker uses `notificationId` (from the webhook payload) as the KV key. If Authorize.net retries the same webhook:
- Same `notificationId` → overwrites the same KV record (no duplicates)
- Different payload data → latest attempt is stored

## KV Limits

- **List cap:** 100 most recent webhooks shown in feed (pagination needed for larger history)
- **Record TTL:** Not set (persistent until manually deleted)
- **Payload size:** Max 25 MB per KV record (Authorize.net webhooks typically < 10 KB)

## Local Development

Test locally with a preview KV namespace:

```bash
# Requires .dev.vars with WEBHOOK_SIGNATURE_KEY set
wrangler dev --env sandbox

# Send test webhook:
curl -X POST http://localhost:8787 \
  -H "Content-Type: application/json" \
  -H "X-Anet-Signature: sha512=<fake-signature>" \
  -d '{"notificationId":"test-123","eventType":"payment.authorization.created"}'

# View feed:
curl http://localhost:8787
```

## Security Notes

- **Do NOT commit** `.dev.vars` (contains secrets)
- **Do NOT log** full webhook payloads in production
- **Do verify** `X-Anet-Signature` header before processing
- **Do use** environment-specific namespaces for sandbox vs. production
- **Do rate-limit** if exposing feed endpoint to public

## References

- [Authorize.net Webhooks API](https://developer.authorize.net/api/reference/webhooks/)
- [Cloudflare Workers KV](https://developers.cloudflare.com/kv/)
- [Cloudflare Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/)

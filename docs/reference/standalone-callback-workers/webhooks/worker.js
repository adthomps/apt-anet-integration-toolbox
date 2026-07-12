// Reference-only webhook receiver example — works with both sandbox and production.
// This file is intentionally not imported by the active Hono worker routes.
//
// Authorize.net POSTs webhook events here asynchronously after transaction events.
// This endpoint must return HTTP 200 to acknowledge receipt; any other status
// causes Authorize.net to retry. Verify the X-Anet-Signature header before trusting the payload.
//
// Deployment: Use wrangler environments to bind WEBHOOK_KV to different KV namespaces:
//   wrangler deploy --env sandbox  (or --env production)
// Docs: https://developer.authorize.net/api/reference/webhooks/

export default {
  async fetch(request, env) {
    if (request.method === 'POST') {
      return handleWebhook(request, env);
    } else if (request.method === 'GET') {
      return showFeed(env);
    } else {
      return new Response('Method Not Allowed', { status: 405 });
    }
  }
};

async function handleWebhook(request, env) {
  try {
    const contentType = request.headers.get('Content-Type');
    if (contentType !== 'application/json') {
      return new Response('Invalid Content-Type', { status: 400 });
    }

    const rawBody = await request.text();
    const payload = JSON.parse(rawBody);

    // VERIFY: Confirm the webhook originated from Authorize.net using HMAC-SHA512.
    // Signature is: HMAC-SHA512(webhookSignatureKey, rawBody)
    // Header is: X-Anet-Signature (base64-encoded in format "sha512=<hex>")
    //
    // Example check (pseudocode — fill in your webhook signature key from dashboard):
    //   const signatureHeader = request.headers.get('X-Anet-Signature') || '';
    //   if (!signatureHeader.startsWith('sha512=')) {
    //     return new Response('Forbidden', { status: 403 });
    //   }
    //   const expectedSig = await computeHmacSha512(env.WEBHOOK_SIGNATURE_KEY, rawBody);
    //   if (expectedSig !== signatureHeader.substring(7)) {
    //     return new Response('Forbidden', { status: 403 });
    //   }

    // Extract known webhook fields
    const notificationId = payload.notificationId ?? '';
    const eventType = payload.eventType ?? '';
    const data = payload.payload ?? {};

    // Use notificationId as the idempotent key (same delivery = overwrite, not duplicate)
    const kvKey = notificationId || new Date().toISOString();

    // Store the full payload in KV
    await env.WEBHOOK_KV.put(kvKey, JSON.stringify(payload));

    console.log('Webhook received:', { notificationId, eventType });

    // Always return 200 to acknowledge receipt, regardless of business outcome.
    return new Response('OK', { status: 200 });
  } catch (error) {
    console.error('Error processing webhook:', error);
    return new Response('Error processing webhook', { status: 500 });
  }
}

async function showFeed(env) {
  try {
    // Retrieve webhook history from KV (capped at 100 entries).
    // In production, implement cursor-based pagination if needed.
    const LIMIT = 100;
    const listResult = await env.WEBHOOK_KV.list({ limit: LIMIT });

    // Retrieve values for all keys
    const values = await Promise.all(
      listResult.keys.map(key => env.WEBHOOK_KV.get(key.name))
    );

    // Parse and filter out null values (expired/deleted keys)
    const data = values
      .filter(value => value !== null)
      .map(value => JSON.parse(value));

    // Detect if list was capped
    const wasCapped = listResult.list_complete === false;
    const capMessage = wasCapped
      ? `<p class="text-warning mb-3"><small>Feed limited to most recent ${LIMIT} events. Use cursor-based pagination for older events.</small></p>`
      : '';

    const html = `<!doctype html>
<html lang="en" data-bs-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Webhook Feed</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH" crossorigin="anonymous">
</head>
<body>
  <main class="container py-5" style="max-width:100%">
    <h3 class="mb-4">Authorize.net Webhook Feed</h3>
    ${capMessage}
    <div class="card">
      <div class="card-body">
        <pre style="max-height:600px; overflow-y:auto; margin-bottom:0">${escapeHtml(JSON.stringify(data, null, 2))}</pre>
      </div>
    </div>
  </main>
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js" integrity="sha384-YvpcrYf0tY3lHB60NNkmXc5s9fDVZLESaAA55NDzOxhy9GkcIdslK1eN7N6jIeHz" crossorigin="anonymous"></script>
</body>
</html>`;

    return new Response(html, {
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  } catch (error) {
    console.error('Error displaying feed:', error);
    return new Response('Error displaying feed', { status: 500 });
  }
}

function escapeHtml(s) {
  if (!s) return '';
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

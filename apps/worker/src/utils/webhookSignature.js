// HMAC-SHA512 verification for Authorize.net webhook deliveries.
// Docs: https://developer.authorize.net/api/reference/webhooks/
//
// Authorize.net signs the raw request body with the merchant's Webhook
// Signature Key and sends it as `X-Anet-Signature: sha512=<HEX_DIGEST>`.
// This module recomputes the digest with Web Crypto (available in the
// Workers runtime) and compares it against the header value.

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i += 1) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

export async function computeHmacSha512Hex(secret, rawBody) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-512' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(rawBody));
  return toHex(signature);
}

// Returns { present, valid } — present tells us whether a signature header
// was sent at all (useful for distinguishing "misconfigured" from "forged").
export async function verifyWebhookSignature(signatureHeader, rawBody, secret) {
  if (!signatureHeader) {
    return { present: false, valid: false, reason: 'MISSING_SIGNATURE_HEADER' };
  }
  if (!secret) {
    return { present: true, valid: false, reason: 'MISSING_SIGNATURE_KEY' };
  }

  const match = /^sha512=(.+)$/i.exec(signatureHeader.trim());
  if (!match) {
    return { present: true, valid: false, reason: 'MALFORMED_SIGNATURE_HEADER' };
  }

  const provided = match[1].trim().toLowerCase();
  const expectedHex = (await computeHmacSha512Hex(secret, rawBody)).toLowerCase();

  const valid = timingSafeEqual(provided, expectedHex);
  return { present: true, valid, reason: valid ? null : 'SIGNATURE_MISMATCH' };
}

// Tries a signature against multiple candidate keys, e.g. when a single shared
// Worker endpoint receives webhook deliveries from both an Authorize.net sandbox
// account and a production account, each signed with its own signature key.
// Returns the result for the first key that validates, tagged with which key
// (by label) matched, or the last failure result if none matched.
export async function verifyWebhookSignatureAnyKey(signatureHeader, rawBody, candidates) {
  const list = (candidates || []).filter((c) => c && c.key);

  if (!signatureHeader) {
    return { present: false, valid: false, reason: 'MISSING_SIGNATURE_HEADER', matchedLabel: null };
  }
  if (list.length === 0) {
    return { present: true, valid: false, reason: 'MISSING_SIGNATURE_KEY', matchedLabel: null };
  }

  let lastResult = null;
  for (const candidate of list) {
    const result = await verifyWebhookSignature(signatureHeader, rawBody, candidate.key);
    if (result.valid) {
      return { ...result, matchedLabel: candidate.label };
    }
    lastResult = result;
  }

  return { ...(lastResult || { present: true, valid: false, reason: 'SIGNATURE_MISMATCH' }), matchedLabel: null };
}

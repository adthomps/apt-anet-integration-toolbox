import { resolveAuthorizeNetCredentials } from '../utils/authorizeNetCredentials.js';
import { fail, ok } from '../utils/httpResponse.js';

const VALID_METHODS = new Set(['sim', 'dpm']);
const PROD_SETS = new Set(['PROD']);

function normalizeAmount(value) {
  const amount = String(value ?? '').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(amount)) return null;
  if (Number(amount) <= 0) return null;
  return amount;
}

function normalizeCurrency(value) {
  const currency = String(value || 'USD').trim().toUpperCase();
  return /^[A-Z]{3}$/.test(currency) ? currency : null;
}

function normalizeMethod(value) {
  const method = String(value || 'sim').trim().toLowerCase();
  return VALID_METHODS.has(method) ? method : null;
}

function bytesFromKey(secret) {
  const normalized = String(secret || '').trim();
  const hex = normalized.replace(/\s+/g, '');
  if (hex.length > 0 && hex.length % 2 === 0 && /^[0-9a-fA-F]+$/.test(hex)) {
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < hex.length; i += 2) {
      bytes[i / 2] = Number.parseInt(hex.slice(i, i + 2), 16);
    }
    return bytes;
  }
  return new TextEncoder().encode(normalized);
}

function toHex(buffer) {
  return [...new Uint8Array(buffer)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

async function hmacSha512(secret, message) {
  const key = await crypto.subtle.importKey(
    'raw',
    bytesFromKey(secret),
    { name: 'HMAC', hash: 'SHA-512' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return toHex(signature);
}

function gatewayActionForCredentialSet(credentialSet) {
  return PROD_SETS.has(credentialSet)
    ? 'https://secure.authorize.net/gateway/transact.dll'
    : 'https://test.authorize.net/gateway/transact.dll';
}

export function registerLegacyFormSignatureRoute(api) {
  api.post('/legacy-form-signature', async (c) => {
    let payload;
    try {
      payload = await c.req.json();
    } catch {
      return fail(c, 'INVALID_JSON', 'Request body must be valid JSON.', 400);
    }

    const method = normalizeMethod(payload.method);
    const amount = normalizeAmount(payload.amount);
    const currency = normalizeCurrency(payload.currency);

    if (!method || !amount || !currency) {
      return fail(c, 'INVALID_INPUT', 'Legacy form signature request is invalid.', 400, {
        method: method ? undefined : 'Use sim or dpm.',
        amount: amount ? undefined : 'Use a positive decimal amount with up to two fractional digits.',
        currency: currency ? undefined : 'Use a three-letter currency code.',
      });
    }

    const creds = resolveAuthorizeNetCredentials(c.env, {
      environmentName: payload.environmentName,
      gatewayFlavor: payload.gatewayFlavor,
    });
    const signingKey = creds.signatureKey || creds.transactionKey;
    const missing = [
      !creds.apiLoginId ? 'apiLoginId' : undefined,
      !signingKey ? 'signatureKey' : undefined,
    ].filter(Boolean);

    if (missing.length > 0) {
      return fail(c, 'MISSING_CREDENTIALS', 'Authorize.net legacy form signing credentials are not configured.', 500, {
        credentialSet: creds.credentialSet,
        environmentName: creds.environmentName,
        gatewayFlavor: creds.gatewayFlavor,
        missing,
        selectedKeys: {
          apiLoginId: creds.selectedKeys.apiLoginId,
          signatureKey: creds.selectedKeys.signatureKey,
          transactionKey: creds.selectedKeys.transactionKey,
        },
      });
    }

    const timestamp = Math.floor(Date.now() / 1000).toString();
    const sequenceSeed = String(payload.referenceId || payload.invoiceNumber || crypto.randomUUID()).replace(/[^A-Za-z0-9_-]/g, '');
    const sequence = sequenceSeed.slice(0, 40) || timestamp;
    const signedPayload = `${creds.apiLoginId}^${sequence}^${timestamp}^${amount}^${currency}`;
    const hash = await hmacSha512(signingKey, signedPayload);

    return ok(c, {
      method,
      credentialSet: creds.credentialSet,
      environmentName: creds.credentialSet === 'PROD' ? 'production' : creds.environmentName,
      gatewayFlavor: creds.gatewayFlavor,
      gatewayAction: gatewayActionForCredentialSet(creds.credentialSet),
      fields: {
        x_login: creds.apiLoginId,
        x_fp_sequence: sequence,
        x_fp_timestamp: timestamp,
        x_fp_hash: hash,
      },
    });
  });
}

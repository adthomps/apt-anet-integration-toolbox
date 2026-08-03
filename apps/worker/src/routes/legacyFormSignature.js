import { getLegacyCredentialErrorDetails, resolveAuthorizeNetCredentials } from '../utils/authorizeNetCredentials.js';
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

function toHex(buffer) {
  return [...new Uint8Array(buffer)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function add32(a, b) {
  return (a + b) & 0xffffffff;
}

function rotateLeft(value, shift) {
  return (value << shift) | (value >>> (32 - shift));
}

function md5Cycle(state, block) {
  let [a, b, c, d] = state;

  function ff(q, x, s, t) {
    a = add32(b, rotateLeft(add32(add32(a, q), add32(x, t)), s));
    [a, b, c, d] = [d, a, b, c];
  }

  function roundF(x, s, t) {
    ff((b & c) | (~b & d), x, s, t);
  }

  function roundG(x, s, t) {
    ff((b & d) | (c & ~d), x, s, t);
  }

  function roundH(x, s, t) {
    ff(b ^ c ^ d, x, s, t);
  }

  function roundI(x, s, t) {
    ff(c ^ (b | ~d), x, s, t);
  }

  roundF(block[0], 7, -680876936);
  roundF(block[1], 12, -389564586);
  roundF(block[2], 17, 606105819);
  roundF(block[3], 22, -1044525330);
  roundF(block[4], 7, -176418897);
  roundF(block[5], 12, 1200080426);
  roundF(block[6], 17, -1473231341);
  roundF(block[7], 22, -45705983);
  roundF(block[8], 7, 1770035416);
  roundF(block[9], 12, -1958414417);
  roundF(block[10], 17, -42063);
  roundF(block[11], 22, -1990404162);
  roundF(block[12], 7, 1804603682);
  roundF(block[13], 12, -40341101);
  roundF(block[14], 17, -1502002290);
  roundF(block[15], 22, 1236535329);

  roundG(block[1], 5, -165796510);
  roundG(block[6], 9, -1069501632);
  roundG(block[11], 14, 643717713);
  roundG(block[0], 20, -373897302);
  roundG(block[5], 5, -701558691);
  roundG(block[10], 9, 38016083);
  roundG(block[15], 14, -660478335);
  roundG(block[4], 20, -405537848);
  roundG(block[9], 5, 568446438);
  roundG(block[14], 9, -1019803690);
  roundG(block[3], 14, -187363961);
  roundG(block[8], 20, 1163531501);
  roundG(block[13], 5, -1444681467);
  roundG(block[2], 9, -51403784);
  roundG(block[7], 14, 1735328473);
  roundG(block[12], 20, -1926607734);

  roundH(block[5], 4, -378558);
  roundH(block[8], 11, -2022574463);
  roundH(block[11], 16, 1839030562);
  roundH(block[14], 23, -35309556);
  roundH(block[1], 4, -1530992060);
  roundH(block[4], 11, 1272893353);
  roundH(block[7], 16, -155497632);
  roundH(block[10], 23, -1094730640);
  roundH(block[13], 4, 681279174);
  roundH(block[0], 11, -358537222);
  roundH(block[3], 16, -722521979);
  roundH(block[6], 23, 76029189);
  roundH(block[9], 4, -640364487);
  roundH(block[12], 11, -421815835);
  roundH(block[15], 16, 530742520);
  roundH(block[2], 23, -995338651);

  roundI(block[0], 6, -198630844);
  roundI(block[7], 10, 1126891415);
  roundI(block[14], 15, -1416354905);
  roundI(block[5], 21, -57434055);
  roundI(block[12], 6, 1700485571);
  roundI(block[3], 10, -1894986606);
  roundI(block[10], 15, -1051523);
  roundI(block[1], 21, -2054922799);
  roundI(block[8], 6, 1873313359);
  roundI(block[15], 10, -30611744);
  roundI(block[6], 15, -1560198380);
  roundI(block[13], 21, 1309151649);
  roundI(block[4], 6, -145523070);
  roundI(block[11], 10, -1120210379);
  roundI(block[2], 15, 718787259);
  roundI(block[9], 21, -343485551);

  state[0] = add32(state[0], a);
  state[1] = add32(state[1], b);
  state[2] = add32(state[2], c);
  state[3] = add32(state[3], d);
}

function md5Bytes(input) {
  const bytes = input instanceof Uint8Array ? [...input] : [...new TextEncoder().encode(String(input))];
  const bitLength = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 0; i < 8; i += 1) {
    bytes.push(Math.floor(bitLength / 2 ** (8 * i)) & 0xff);
  }

  const state = [1732584193, -271733879, -1732584194, 271733878];
  for (let offset = 0; offset < bytes.length; offset += 64) {
    const block = [];
    for (let i = 0; i < 64; i += 4) {
      block.push(bytes[offset + i] | (bytes[offset + i + 1] << 8) | (bytes[offset + i + 2] << 16) | (bytes[offset + i + 3] << 24));
    }
    md5Cycle(state, block);
  }

  const digest = new Uint8Array(16);
  state.forEach((word, index) => {
    digest[index * 4] = word & 0xff;
    digest[index * 4 + 1] = (word >>> 8) & 0xff;
    digest[index * 4 + 2] = (word >>> 16) & 0xff;
    digest[index * 4 + 3] = (word >>> 24) & 0xff;
  });
  return digest;
}

function hmacMd5(secret, message) {
  let key = new TextEncoder().encode(String(secret));
  if (key.length > 64) key = md5Bytes(key);

  const innerPad = new Uint8Array(64);
  const outerPad = new Uint8Array(64);
  innerPad.fill(0x36);
  outerPad.fill(0x5c);
  key.forEach((byte, index) => {
    innerPad[index] ^= byte;
    outerPad[index] ^= byte;
  });

  const messageBytes = new TextEncoder().encode(message);
  const inner = new Uint8Array(innerPad.length + messageBytes.length);
  inner.set(innerPad);
  inner.set(messageBytes, innerPad.length);
  const innerHash = md5Bytes(inner);

  const outer = new Uint8Array(outerPad.length + innerHash.length);
  outer.set(outerPad);
  outer.set(innerHash, outerPad.length);
  return toHex(md5Bytes(outer));
}

function gatewayActionForCredentialSet(credentialSet) {
  return PROD_SETS.has(credentialSet)
    ? 'https://secure.authorize.net/gateway/transact.dll'
    : 'https://test.authorize.net/gateway/transact.dll';
}

export function registerLegacyFormSignatureRoute(api) {
  api.post('/legacy-form-signature', async (c) => {
    const legacyDetails = getLegacyCredentialErrorDetails(c.env || {});
    if (legacyDetails.legacyKeysDetected.length > 0) {
      return fail(
        c,
        'LEGACY_CREDENTIAL_KEYS_DETECTED',
        'Legacy Authorize.net secret names are configured. Rename them to canonical ANET_*_CAS/PROD names before retrying.',
        500,
        legacyDetails
      );
    }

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
    const signingKey = creds.transactionKey;
    const missing = [
      !creds.apiLoginId ? 'apiLoginId' : undefined,
      !signingKey ? 'transactionKey' : undefined,
    ].filter(Boolean);

    if (missing.length > 0) {
      return fail(c, 'MISSING_CREDENTIALS', 'Authorize.net legacy form signing credentials are not configured.', 500, {
        credentialSet: creds.credentialSet,
        environmentName: creds.environmentName,
        gatewayFlavor: creds.gatewayFlavor,
        missing,
        expectedKeys: creds.credentialSet === 'PROD'
          ? ['ANET__API_LOGIN_ID_PROD', 'ANET__TRANSACTION_KEY_PROD']
          : ['ANET_API_LOGIN_ID_CAS or ANET__API_LOGIN_ID_CAS', 'ANET__TRANSACTION_KEY_CAS'],
        hint: 'If your web app points to one shared Worker URL, configure both CAS and PROD credential keys on that deployed Worker environment.',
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
    const hash = hmacMd5(signingKey, signedPayload);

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

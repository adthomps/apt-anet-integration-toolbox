// Credential diagnostics — direct, browser-free checks against Authorize.net's
// own API to isolate exactly which credential pairing is invalid, independent
// of the Accept.js/AcceptUI/Accept Hosted UI flows. Used by the /diagnostics
// page to answer "are my values actually wrong, or is something else broken?"
// without filling out a card form and digging through debug panels each time.
//
// This complements the existing POST /api/test-auth (see routes/testAuth.js),
// which validates apiLoginId + Transaction Key via authenticateTestRequest.
// That check alone isn't enough — Accept.js/AcceptUI authenticate with the
// Public Client Key instead, which Authorize.net validates independently of
// the Transaction Key even though both are tied to the same apiLoginId. This
// route fills that specific gap.
import { fail, ok } from '../utils/httpResponse.js';
import {
  getAuthorizeNetApiEndpoint,
  getLegacyCredentialErrorDetails,
  resolveAuthorizeNetCredentials,
} from '../utils/authorizeNetCredentials.js';

// Authorize.net's publicly documented test card. securePaymentContainerRequest
// only tokenizes card data — it never moves money — so this is safe to run
// against sandbox or production alike; it isolates credential pairing problems
// from everything else in the checkout flow.
const TEST_CARD = {
  cardNumber: '4111111111111111',
  expirationDate: '122030',
  cardCode: '123',
};

function createRequestId(prefix) {
  try {
    return `${prefix}_${crypto.randomUUID()}`;
  } catch {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

function parseAuthorizeNetResponse(raw) {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    const resultCodeMatch = raw.match(/<resultCode>([^<]+)<\/resultCode>/);
    const codeMatch = raw.match(/<code>([^<]+)<\/code>/);
    const textMatch = raw.match(/<text>([^<]+)<\/text>/);
    if (!resultCodeMatch) return null;
    return {
      messages: {
        resultCode: resultCodeMatch[1],
        message: [{ code: codeMatch ? codeMatch[1] : '', text: textMatch ? textMatch[1] : '' }],
      },
    };
  }
}

function extractResult(parsed) {
  const resultCode = parsed?.messages?.resultCode || null;
  const messages = parsed?.messages?.message || [];
  const first = messages[0] || null;
  return {
    passed: resultCode === 'Ok',
    resultCode,
    code: first?.code || null,
    text: first?.text || null,
  };
}

export function registerDiagnosticsRoutes(app) {
  // POST /diagnostics/client-key-test?environmentName=sandbox|production
  // Validates apiLoginId + Public Client Key directly against Authorize.net's
  // securePaymentContainerRequest — the same call Accept.js/AcceptUI make
  // client-side — using the published test card.
  app.post('/diagnostics/client-key-test', async (c) => {
    const requestId = createRequestId('clientkey');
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

    const environmentName = c.req.query('environmentName') || c.env.AUTHORIZE_NET_ENVIRONMENT;
    const creds = resolveAuthorizeNetCredentials(c.env, { environmentName });

    if (!creds.apiLoginId || !creds.clientKey) {
      return fail(c, 'MISSING_CREDENTIALS', 'apiLoginId/clientKey not configured for this environment.', 500, {
        requestId,
        credentialSet: creds.credentialSet,
        selectedKeys: creds.selectedKeys,
      });
    }

    const endpoint = getAuthorizeNetApiEndpoint(creds.credentialSet);
    const payload = {
      securePaymentContainerRequest: {
        merchantAuthentication: { name: creds.apiLoginId, clientKey: creds.clientKey },
        data: {
          type: 'TOKEN',
          id: requestId,
          token: {
            cardNumber: TEST_CARD.cardNumber,
            expirationDate: TEST_CARD.expirationDate,
            cardCode: TEST_CARD.cardCode,
          },
        },
      },
    };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/xml, application/xml' },
        body: JSON.stringify(payload),
      });
      const raw = await res.text();
      const parsed = parseAuthorizeNetResponse(raw);
      const result = extractResult(parsed);

      return ok(c, {
        requestId,
        credentialSet: creds.credentialSet,
        selectedKeys: creds.selectedKeys,
        endpoint,
        httpStatus: res.status,
        ...result,
        response: parsed,
      });
    } catch (error) {
      return fail(c, 'DIAGNOSTIC_REQUEST_ERROR', 'Client key test request failed.', 502, {
        requestId,
        error: String(error),
      });
    }
  });
}

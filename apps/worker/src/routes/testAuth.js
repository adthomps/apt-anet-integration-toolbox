// workers/src/routes/testAuth.js
// Temporary endpoint to test Authorize.net API credentials
import { fail, ok } from '../utils/httpResponse.js';
import {
  getAuthorizeNetApiEndpoint,
  getLegacyCredentialErrorDetails,
  resolveAuthorizeNetCredentials,
} from '../utils/authorizeNetCredentials.js';

export function registerTestAuthRoute(app) {
  app.post('/test-auth', async (c) => {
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

    const env = c.req.query('environmentName') || c.env.AUTHORIZE_NET_ENVIRONMENT || 'sandbox';
    const flavor = c.req.query('gatewayFlavor') || 'general';
    const creds = resolveAuthorizeNetCredentials(c.env, { environmentName: env, gatewayFlavor: flavor });
    const apiLoginId = creds.apiLoginId;
    const transactionKey = creds.transactionKey;
    const endpoint = getAuthorizeNetApiEndpoint(creds.credentialSet);

    if (!apiLoginId || !transactionKey) {
      return fail(c, 'MISSING_CREDENTIALS', 'Authorize.net credentials not configured', 500, {
        credentialSet: creds.credentialSet,
      });
    }

    const payload = {
      authenticateTestRequest: {
        merchantAuthentication: {
          name: apiLoginId,
          transactionKey,
        },
      },
    };

    let apiResponseRaw = null;
    let apiResponseParsed = null;
    let debugInfo = {};
    try {
      const apiRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json, text/xml, application/xml',
        },
        body: JSON.stringify(payload),
      });
      apiResponseRaw = await apiRes.text();
      try {
        apiResponseParsed = JSON.parse(apiResponseRaw);
      } catch (parseErr) {
        debugInfo.parseError = parseErr && parseErr.message ? parseErr.message : String(parseErr);
        // Try to extract resultCode and message from XML if present
        const resultCodeMatch = apiResponseRaw.match(/<resultCode>([^<]+)<\/resultCode>/);
        const codeMatch = apiResponseRaw.match(/<code>([^<]+)<\/code>/);
        const textMatch = apiResponseRaw.match(/<text>([^<]+)<\/text>/);
        if (resultCodeMatch) {
          apiResponseParsed = {
            messages: {
              resultCode: resultCodeMatch[1],
              message: [
                {
                  code: codeMatch ? codeMatch[1] : '',
                  text: textMatch ? textMatch[1] : '',
                },
              ],
            },
          };
        }
      }
      debugInfo.apiResponseRaw = apiResponseRaw;
      debugInfo.apiResponseParsed = apiResponseParsed;
      if (!apiRes.ok) {
        debugInfo.apiError = `Status: ${apiRes.status} ${apiRes.statusText}`;
      }
      if (!apiRes.ok) {
        return fail(c, 'AUTH_TEST_FAILED', 'Auth test failed', 502, {
          response: apiResponseParsed,
          debugInfo,
          credentialSet: creds.credentialSet,
        });
      }
      return ok(c, { response: apiResponseParsed, debugInfo, credentialSet: creds.credentialSet });
    } catch (err) {
      debugInfo.error = String(err);
      return fail(c, 'AUTH_TEST_FAILED', 'Auth test failed', 502, { debugInfo });
    }
  });
}

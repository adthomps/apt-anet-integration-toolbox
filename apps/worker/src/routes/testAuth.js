// workers/src/routes/testAuth.js
// Temporary endpoint to test Authorize.net API credentials
import { fail, ok } from '../utils/httpResponse.js';

export function registerTestAuthRoute(app) {
  app.post('/test-auth', async (c) => {
    const env = c.env.AUTHORIZE_NET_ENVIRONMENT || 'sandbox';
    const apiLoginId = c.env.AUTHORIZE_NET_API_LOGIN_ID;
    const transactionKey = c.env.AUTHORIZE_NET_TRANSACTION_KEY;
    const isSandbox = env !== 'production' && env !== 'prod';
    const endpoint = isSandbox
      ? 'https://apitest.authorize.net/xml/v1/request.api'
      : 'https://api2.authorize.net/xml/v1/request.api';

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
        return fail(c, 'AUTH_TEST_FAILED', 'Auth test failed', 502, { response: apiResponseParsed, debugInfo });
      }
      return ok(c, { response: apiResponseParsed, debugInfo });
    } catch (err) {
      debugInfo.error = String(err);
      return fail(c, 'AUTH_TEST_FAILED', 'Auth test failed', 502, { debugInfo });
    }
  });
}

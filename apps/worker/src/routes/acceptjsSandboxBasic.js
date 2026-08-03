import { z } from 'zod';
import { fail, ok, validationError } from '../utils/httpResponse.js';
import {
  getAuthorizeNetApiEndpoint,
  resolveAuthorizeNetCredentials,
} from '../utils/authorizeNetCredentials.js';

function createRequestId(prefix = 'acceptjs_sandbox') {
  try {
    return `${prefix}_${crypto.randomUUID()}`;
  } catch {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

const paymentSchema = z.object({
  opaqueData: z.object({
    dataDescriptor: z.string().optional(),
    dataValue: z.string().min(1),
  }),
  amount: z.union([z.string().min(1), z.number().positive()]),
});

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

export function registerAcceptJSSandboxBasicRoutes(app) {
  app.post('/acceptjs-sandbox/ui-event', async (c) => {
    const requestId = createRequestId('uievent');
    const body = await c.req.json().catch(() => ({}));
    const stage = typeof body?.stage === 'string' ? body.stage : 'unknown';
    const correlationId = typeof body?.correlationId === 'string' ? body.correlationId : null;
    const payload = body?.payload && typeof body.payload === 'object' ? body.payload : {};

    console.log('[acceptjs-sandbox-basic] ui-event', {
      requestId,
      stage,
      correlationId,
      payload,
    });

    return ok(c, { requestId, stage, correlationId });
  });

  app.get('/acceptjs-sandbox/auth-config', async (c) => {
    const requestId = createRequestId('auth');
    const creds = resolveAuthorizeNetCredentials(c.env, { environmentName: 'sandbox', gatewayFlavor: 'general' });

    if (!creds.apiLoginId || !creds.clientKey) {
      console.log('[acceptjs-sandbox-basic] missing credentials', {
        requestId,
        credentialSet: creds.credentialSet,
        selectedKeys: creds.selectedKeys,
      });
      return fail(c, 'MISSING_CREDENTIALS', 'Sandbox AcceptJS credentials are not configured.', 500, {
        requestId,
        credentialSet: creds.credentialSet,
        selectedKeys: creds.selectedKeys,
      });
    }

    console.log('[acceptjs-sandbox-basic] auth-config', {
      requestId,
      credentialSet: creds.credentialSet,
      environment: creds.environmentName,
      selectedKeys: creds.selectedKeys,
    });

    return ok(c, {
      requestId,
      apiLoginId: creds.apiLoginId,
      clientKey: creds.clientKey,
      environment: {
        name: 'sandbox',
        jsUrl: 'https://jstest.authorize.net',
      },
      credentialSet: creds.credentialSet,
      selectedKeys: creds.selectedKeys,
    });
  });

  app.post('/acceptjs-sandbox/test-auth', async (c) => {
    const requestId = createRequestId('testauth');
    const creds = resolveAuthorizeNetCredentials(c.env, { environmentName: 'sandbox', gatewayFlavor: 'general' });

    if (!creds.apiLoginId || !creds.transactionKey) {
      return fail(c, 'MISSING_CREDENTIALS', 'Sandbox transaction credentials are not configured.', 500, {
        requestId,
        credentialSet: creds.credentialSet,
      });
    }

    const endpoint = getAuthorizeNetApiEndpoint('CAS');
    const payload = {
      authenticateTestRequest: {
        merchantAuthentication: {
          name: creds.apiLoginId,
          transactionKey: creds.transactionKey,
        },
      },
    };

    console.log('[acceptjs-sandbox-basic] test-auth start', {
      requestId,
      endpoint,
      credentialSet: creds.credentialSet,
    });

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/xml, application/xml',
        },
        body: JSON.stringify(payload),
      });

      const raw = await res.text();
      const parsed = parseAuthorizeNetResponse(raw);
      const resultCode = parsed?.messages?.resultCode || null;

      console.log('[acceptjs-sandbox-basic] test-auth result', {
        requestId,
        httpStatus: res.status,
        resultCode,
      });

      if (res.ok && resultCode === 'Ok') {
        return ok(c, {
          requestId,
          credentialSet: 'CAS',
          response: parsed,
        });
      }

      return fail(c, 'AUTH_TEST_FAILED', 'Sandbox auth test failed.', 400, {
        requestId,
        credentialSet: 'CAS',
        httpStatus: res.status,
        response: parsed,
      });
    } catch (error) {
      return fail(c, 'AUTH_TEST_ERROR', 'Sandbox auth test request failed.', 502, {
        requestId,
        error: String(error),
      });
    }
  });

  app.post('/acceptjs-sandbox/process-payment', async (c) => {
    const requestId = createRequestId('pay');
    const rawBody = await c.req.json().catch(() => null);
    if (!rawBody) {
      return fail(c, 'INVALID_JSON', 'Invalid JSON body.', 400, { requestId });
    }

    const parsed = paymentSchema.safeParse(rawBody);
    if (!parsed.success) {
      return validationError(c, parsed.error.flatten());
    }

    const creds = resolveAuthorizeNetCredentials(c.env, { environmentName: 'sandbox', gatewayFlavor: 'general' });
    if (!creds.apiLoginId || !creds.transactionKey) {
      return fail(c, 'MISSING_CREDENTIALS', 'Sandbox transaction credentials are not configured.', 500, {
        requestId,
        credentialSet: creds.credentialSet,
      });
    }

    const endpoint = getAuthorizeNetApiEndpoint('CAS');
    const payload = {
      createTransactionRequest: {
        merchantAuthentication: {
          name: creds.apiLoginId,
          transactionKey: creds.transactionKey,
        },
        transactionRequest: {
          transactionType: 'authCaptureTransaction',
          amount: parsed.data.amount,
          payment: {
            opaqueData: parsed.data.opaqueData,
          },
        },
      },
    };

    console.log('[acceptjs-sandbox-basic] process-payment start', {
      requestId,
      endpoint,
      credentialSet: creds.credentialSet,
      hasOpaqueData: Boolean(parsed.data.opaqueData?.dataValue),
      amount: parsed.data.amount,
    });

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/xml, application/xml',
        },
        body: JSON.stringify(payload),
      });

      const raw = await res.text();
      const gatewayResponse = parseAuthorizeNetResponse(raw);
      const resultCode = gatewayResponse?.messages?.resultCode || null;

      console.log('[acceptjs-sandbox-basic] process-payment result', {
        requestId,
        httpStatus: res.status,
        resultCode,
      });

      if (res.ok && resultCode === 'Ok') {
        const tx = gatewayResponse?.transactionResponse || {};
        return ok(c, {
          requestId,
          credentialSet: 'CAS',
          transactionId: tx.transId || null,
          gatewayResponse,
        });
      }

      return fail(c, 'PAYMENT_FAILED', 'Sandbox payment was not approved.', 400, {
        requestId,
        credentialSet: 'CAS',
        httpStatus: res.status,
        gatewayResponse,
      });
    } catch (error) {
      return fail(c, 'PAYMENT_GATEWAY_ERROR', 'Sandbox payment request failed.', 502, {
        requestId,
        error: String(error),
      });
    }
  });
}

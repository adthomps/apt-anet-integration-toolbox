// workers/src/routes/processPayment.js
// Secure, PCI-compliant /process-payment endpoint for AcceptJS/AcceptUI
import { z } from 'zod';
import { logDebug, logError, logInfo } from '../utils/safeLogger.js';
import { fail, ok, validationError } from '../utils/httpResponse.js';
import {
  getAuthorizeNetApiEndpoint,
  getLegacyCredentialErrorDetails,
  resolveAuthorizeNetCredentials,
} from '../utils/authorizeNetCredentials.js';

const processPaymentSchema = z.object({
  opaqueData: z.object({
    dataDescriptor: z.string().optional(),
    dataValue: z.string().min(1),
  }),
  amount: z.union([z.string().min(1), z.number().positive()]).optional(),
  customerInfo: z
    .object({
      amount: z.union([z.string().min(1), z.number().positive()]).optional(),
    })
    .optional(),
});

const REDACTED = '[REDACTED]';

function redactOpaqueData(opaqueData) {
  if (!opaqueData) return opaqueData;
  return {
    ...opaqueData,
    dataValue: opaqueData.dataValue ? REDACTED : opaqueData.dataValue,
  };
}

function redactProcessPaymentBody(body) {
  return {
    ...body,
    opaqueData: redactOpaqueData(body.opaqueData),
  };
}

function redactAuthorizeNetPayload(payload) {
  const request = payload?.createTransactionRequest;
  const transactionRequest = request?.transactionRequest;

  return {
    ...payload,
    createTransactionRequest: {
      ...request,
      merchantAuthentication: {
        name: REDACTED,
        transactionKey: REDACTED,
      },
      transactionRequest: transactionRequest
        ? {
          ...transactionRequest,
          payment: transactionRequest.payment?.opaqueData
            ? {
              ...transactionRequest.payment,
              opaqueData: redactOpaqueData(transactionRequest.payment.opaqueData),
            }
            : transactionRequest.payment,
        }
        : transactionRequest,
    },
  };
}

function createCorrelationId(prefix = 'pp') {
  try {
    return `${prefix}_${crypto.randomUUID()}`;
  } catch {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

/**
 * Registers the /process-payment endpoint on the Hono app.
 * Handles both sandbox and production Authorize.net environments based on env.
 *
 * Expects body: {
 *   opaqueData: { dataDescriptor, dataValue },
 *   amount: string | number,
 *   ...
 * }
 */
export function registerProcessPaymentRoute(app) {
  app.post('/process-payment', async (c) => {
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

    // Enable debug mode if ?debugMode=true is present
    const url = new URL(c.req.url);
    const requestedDebugMode = url.searchParams.get('debugMode') === 'true';
    const env = c.req.query('environmentName') || c.env.AUTHORIZE_NET_ENVIRONMENT || 'sandbox';
    const flavor = c.req.query('gatewayFlavor') || 'general';
    const correlationId = c.req.header('x-debug-correlation-id') || createCorrelationId();
    const uiFlow = c.req.header('x-ui-flow') || 'unknown';
    const creds = resolveAuthorizeNetCredentials(c.env, { environmentName: env, gatewayFlavor: flavor });
    const apiLoginId = creds.apiLoginId;
    const transactionKey = creds.transactionKey;
    const debugMode = requestedDebugMode;
    const endpoint = getAuthorizeNetApiEndpoint(creds.credentialSet);
    const routingInfo = {
      requestedEnvironment: env,
      resolvedEnvironment: creds.environmentName,
      credentialSet: creds.credentialSet,
      endpoint,
      gatewayFlavor: flavor,
    };

    if (!apiLoginId || !transactionKey) {
      return fail(c, 'MISSING_CREDENTIALS', 'Authorize.net credentials not configured', 500, {
        credentialSet: creds.credentialSet,
        correlationId,
        routing: routingInfo,
      });
    }

    logInfo('process-payment', 'Handler invoked', {
      correlationId,
      uiFlow,
      env,
      credentialSet: creds.credentialSet,
      hasApiLoginId: Boolean(apiLoginId),
      endpoint,
      debugMode,
    });

    let body;
    let debugInfo = {
      correlationId,
      uiFlow,
      debugMode,
      routing: routingInfo,
    };
    try {
      const rawBody = await c.req.json();
      const parsed = processPaymentSchema.safeParse(rawBody);
      if (!parsed.success) {
        return validationError(c, parsed.error.flatten());
      }
      body = parsed.data;
      const safeBody = redactProcessPaymentBody(body);
      logDebug('process-payment', 'Request body received', safeBody, debugMode);
      if (debugMode) debugInfo.requestBody = safeBody;
    } catch {
      logInfo('process-payment', 'Invalid JSON body');
      return fail(c, 'INVALID_JSON', 'Invalid JSON body', 400);
    }
    if (!body || !body.opaqueData || !body.opaqueData.dataValue) {
      return fail(c, 'MISSING_PAYMENT_TOKEN', 'Missing or invalid payment token (opaqueData)', 400);
    }
    // Accept amount from either top-level or customerInfo.amount
    let amount = body.amount;
    if (!amount && body.customerInfo && body.customerInfo.amount) {
      amount = body.customerInfo.amount;
    }
    if (!amount) {
      return fail(c, 'MISSING_AMOUNT', 'Missing amount', 400);
    }
    // Build Authorize.net createTransactionRequest
    const payload = {
      createTransactionRequest: {
        merchantAuthentication: {
          name: apiLoginId,
          transactionKey,
        },
        transactionRequest: {
          transactionType: 'authCaptureTransaction',
          amount,
          payment: {
            opaqueData: body.opaqueData,
          },
        },
      },
    };

    // Log and store the payload being sent
    const redactedPayload = redactAuthorizeNetPayload(payload);
    logDebug('process-payment', 'Payload to Authorize.net prepared', redactedPayload, debugMode);
    if (debugMode) debugInfo.apiPayload = redactedPayload;

    let apiResponseRaw = null;
    let apiResponseParsed = null;
    try {
      // Log step: about to send request
      if (debugMode) debugInfo.step = 'Sending request to Authorize.net';
      const apiRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json, text/xml, application/xml',
        },
        body: JSON.stringify(payload)
      });
      apiResponseRaw = await apiRes.text();
      // Log the raw response
      logDebug('process-payment', 'Raw response from Authorize.net', { apiResponseRaw }, debugMode);
      // Strip BOM and invisible characters before parsing
      let cleanResponse = apiResponseRaw.replace(/^[\uFEFF\u200B\u200C\u200D\u200E\u200F]+/, '');
      // Try to parse as JSON
      try {
        apiResponseParsed = JSON.parse(cleanResponse);
      } catch (parseErr) {
        debugInfo.parseError = parseErr && parseErr.message ? parseErr.message : String(parseErr);
        // Try to extract resultCode and message from XML if present
        const resultCodeMatch = cleanResponse.match(/<resultCode>([^<]+)<\/resultCode>/);
        const codeMatch = cleanResponse.match(/<code>([^<]+)<\/code>/);
        const textMatch = cleanResponse.match(/<text>([^<]+)<\/text>/);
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
      debugInfo.gatewayHttpStatus = apiRes.status;
      debugInfo.gatewayHttpOk = apiRes.ok;
      if (!apiRes.ok) {
        debugInfo.apiError = `Status: ${apiRes.status} ${apiRes.statusText}`;
        debugInfo.apiErrorBody = apiResponseRaw;
      }
      if (!apiResponseRaw) {
        debugInfo.apiResponseRaw = 'No response received from Authorize.net';
      } else {
        debugInfo.apiResponseRaw = apiResponseRaw;
      }
      debugInfo.apiResponseParsed = apiResponseParsed;
      // Log the parsed response
      logDebug('process-payment', 'Parsed response', { apiResponseParsed }, debugMode);
      // Always return debugInfo, even on failure
      if (apiResponseParsed && apiResponseParsed.messages && apiResponseParsed.messages.resultCode === 'Ok') {
        return ok(c, {
          gatewayResponse: apiResponseParsed,
          correlationId,
          debugInfo: debugMode
            ? debugInfo
            : {
              correlationId,
              uiFlow,
              routing: routingInfo,
              gatewayHttpStatus: apiRes.status,
            },
        });
      } else {
        // Attach gateway error message if present
        if (apiResponseParsed && apiResponseParsed.messages && apiResponseParsed.messages.message) {
          debugInfo.gatewayMessages = apiResponseParsed.messages.message;
        }
        if (!Object.keys(debugInfo).length) {
          debugInfo.status = 'Payment failed, no additional error details returned.';
        }
        return fail(c, 'PAYMENT_FAILED', 'Payment gateway declined or did not approve the transaction', 400, {
          correlationId,
          uiFlow,
          routing: routingInfo,
          gatewayResponse: apiResponseParsed,
          debugInfo: debugMode
            ? debugInfo
            : {
              correlationId,
              uiFlow,
              routing: routingInfo,
              gatewayHttpStatus: debugInfo.gatewayHttpStatus,
              status: 'Payment failed. Enable debugMode=true for full diagnostics.',
            },
        });
      }
    } catch (err) {
      logError('process-payment', 'Error from payment gateway', { correlationId, uiFlow, error: String(err) });
      debugInfo.error = String(err);
      if (!Object.keys(debugInfo).length) {
        debugInfo.status = 'Payment failed, no additional error details returned.';
      }
      return fail(c, 'PAYMENT_GATEWAY_ERROR', 'Payment gateway error', 502, {
        correlationId,
        uiFlow,
        routing: routingInfo,
        cause: String(err),
        debugInfo: debugMode
          ? debugInfo
          : {
            correlationId,
            uiFlow,
            routing: routingInfo,
            status: 'Payment gateway error. Enable debugMode=true for full diagnostics.',
          },
      });
    }
  });
}

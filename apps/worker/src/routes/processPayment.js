// workers/src/routes/processPayment.js
// Secure, PCI-compliant /process-payment endpoint for AcceptJS/AcceptUI
import { z } from 'zod';
import { logDebug, logInfo } from '../utils/safeLogger.js';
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
    const candidate = c.req.header('x-debug-correlation-id');
    const correlationId = candidate && /^[A-Za-z0-9_-]{1,80}$/.test(candidate) ? candidate : createCorrelationId();
    const uiFlow = ['acceptjs-v1','acceptui-v3'].includes(c.req.header('x-ui-flow')) ? c.req.header('x-ui-flow') : 'unknown';
    const creds = resolveAuthorizeNetCredentials(c.env, { environmentName: env, gatewayFlavor: flavor });
    const apiLoginId = creds.apiLoginId;
    const transactionKey = creds.transactionKey;
    const debugMode = requestedDebugMode && creds.credentialSet === 'CAS';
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
    // Operator-entered demo amount, not server-owned order pricing.
    const AMOUNT_PATTERN = /^(?:0|[1-9]\d{0,8})(?:\.\d{1,2})?$/;
    if (!AMOUNT_PATTERN.test(String(amount)) || Number(amount) <= 0) {
      return fail(c, 'INVALID_AMOUNT', 'Enter a positive decimal amount with at most two decimal places', 400);
    }
    amount = Number(amount).toFixed(2);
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

    // Only approved payments succeed. Every other outcome is a failure envelope
    // that tells the caller to review status before trying again.
    const finish = (payment, httpStatus) => {
      const safeDebug = {
        correlationId,
        uiFlow,
        routing: routingInfo,
        ...(httpStatus ? { gatewayHttpStatus: httpStatus } : {}),
      };
      const data = {
        ...payment,
        correlationId,
        debugInfo: debugMode
          ? { ...safeDebug, requestBody: redactProcessPaymentBody(body), apiPayload: redactedPayload }
          : safeDebug,
      };
      if (payment.paymentStatus === 'approved') return ok(c, data);
      const status = payment.paymentStatus;
      return fail(
        c,
        `PAYMENT_${status.toUpperCase()}`,
        `Payment outcome: ${status}. Review status before another attempt.`,
        status === 'unknown' ? 502 : 400,
        data
      );
    };

    // Transport failures, oversized or non-JSON responses are 'unknown', never
    // 'declined': the gateway may still have processed the payment.
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(GATEWAY_TIMEOUT_MS),
        // Workers supports follow/manual only. Never forward payment credentials
        // through a redirect; non-2xx responses remain unknown below.
        redirect: 'manual',
      });
      const raw = await response.text();
      if (raw.length > MAX_GATEWAY_RESPONSE_CHARS || !response.ok) {
        return finish({ paymentStatus: 'unknown' }, response.status);
      }
      let result;
      try {
        result = JSON.parse(raw.replace(/^\uFEFF/, ''));
      } catch {
        return finish({ paymentStatus: 'unknown' }, response.status);
      }
      return finish(normalizePayment(result), response.status);
    } catch {
      return finish({ paymentStatus: 'unknown' });
    }
  });
}

const GATEWAY_TIMEOUT_MS = 25000;
const MAX_GATEWAY_RESPONSE_CHARS = 1_000_000;

function classifyPayment(code, transactionId, isDuplicate, resultCode) {
  // Duplicate-window errors mean an earlier attempt may have succeeded.
  if (isDuplicate) return 'unknown';
  if (code === '1' && transactionId) return 'approved';
  if (code === '2') return 'declined';
  if (code === '4') return 'held';
  if (code === '3' || resultCode === 'Error') return 'rejected';
  return 'unknown';
}

export function normalizePayment(result) {
  const tx = result?.transactionResponse;
  const code = String(tx?.responseCode || '');
  const transactionId =
    typeof tx?.transId === 'string' && /^[0-9]{1,30}$/.test(tx.transId) && tx.transId !== '0'
      ? tx.transId
      : undefined;
  const isDuplicate = Boolean(tx?.errors?.some((e) => String(e.errorCode) === '11'));
  const paymentStatus = classifyPayment(code, transactionId, isDuplicate, result?.messages?.resultCode);

  // Allowlist gateway fields: never echo raw gateway responses or provider message text.
  const transactionResponse = {
    ...(code ? { responseCode: code } : {}),
    ...(transactionId ? { transId: transactionId } : {}),
  };
  return {
    paymentStatus,
    ...(transactionId ? { transactionId } : {}),
    responseCode: code,
    gatewayResponse: {
      messages: { resultCode: result?.messages?.resultCode === 'Ok' ? 'Ok' : 'Error' },
      transactionResponse,
    },
  };
}

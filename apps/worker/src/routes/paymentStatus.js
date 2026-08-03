import { z } from 'zod';
import { logWarn, logError } from '../utils/safeLogger.js';
import { fail, ok, validationError } from '../utils/httpResponse.js';
import { safeParseResponse } from '../utils/safeParseResponse.js';
import {
  getAuthorizeNetApiEndpoint,
  getLegacyCredentialErrorDetails,
  resolveAuthorizeNetCredentials,
} from '../utils/authorizeNetCredentials.js';

const paymentStatusQuerySchema = z.object({
  referenceId: z.string().min(1).optional(),
  transId: z.string().min(1).optional(),
  transactionId: z.string().min(1).optional(),
}).refine((data) => Boolean(data.referenceId || data.transId || data.transactionId), {
  message: 'referenceId or transId is required',
});

const saveGatewayResponseSchema = z.object({
  referenceId: z.string().min(1),
  gatewayResponse: z.record(z.any()),
  status: z.string().min(1).optional(),
});

const transactionDetailsQuerySchema = z.object({
  transId: z.string().min(1),
  gatewayFlavor: z.string().optional(),
  environmentName: z.string().optional(),
});

function deriveStatusFromResponseCode(responseCode, currentStatus = 'pending') {
  const code = typeof responseCode === 'string' ? responseCode.trim() : responseCode;
  if (code === '1') return 'approved';
  if (code === '2') return 'declined';
  if (code === '3') return 'error';
  if (code === '4') return 'held';
  return currentStatus || 'pending';
}

function normalizeDbPayment(row) {
  if (!row || typeof row !== 'object') return row;
  const normalizedStatus = deriveStatusFromResponseCode(row.gateway_response_code, row.status);
  return {
    ...row,
    status: normalizedStatus,
    transId: row.gateway_transaction_id || undefined,
  };
}

function normalizeGatewayTransaction(transaction) {
  if (!transaction || typeof transaction !== 'object') return null;
  const responseCode = transaction.responseCode || null;
  const order = transaction.order || {};
  return {
    transId: transaction.transId || null,
    responseCode,
    status: deriveStatusFromResponseCode(responseCode, 'pending'),
    authCode: transaction.authCode || null,
    accountNumber: transaction.accountNumber || null,
    accountType: transaction.accountType || null,
    amount: transaction.authAmount || transaction.settleAmount || transaction.requestedAmount || null,
    transactionStatus: transaction.transactionStatus || null,
    referenceId: order.invoiceNumber || null,
    order: order || null,
    raw: transaction,
  };
}

// /payment-status and /save-gateway-response handlers
export function registerPaymentStatusRoutes(app) {
  // GET /payment-status
  app.get('/payment-status', async (c) => {
    try {
      const reqUrl = typeof c.req.url === 'string' ? c.req.url : c.req.raw.url;
      const u = new URL(reqUrl, 'https://example.com');
      const parsedQuery = paymentStatusQuerySchema.safeParse({
        referenceId: u.searchParams.get('referenceId') || undefined,
        transId: u.searchParams.get('transId') || undefined,
        transactionId: u.searchParams.get('transactionId') || undefined,
      });
      if (!parsedQuery.success) {
        return validationError(c, parsedQuery.error.flatten(), 'Invalid request query');
      }

      const referenceId = parsedQuery.data.referenceId;
      const transIdQuery = parsedQuery.data.transId || parsedQuery.data.transactionId;
      let d1LookupError = null;
      let kvFallbackAttempted = false;
      let kvLookupError = null;

      // If transIdQuery provided, prefer lookup by gateway_transaction_id
      if (transIdQuery && c.env.APT_ANET_INTEGRATION_D1) {
        try {
          const q = 'SELECT * FROM pending_payments WHERE gateway_transaction_id = ? LIMIT 1';
          const res = await c.env.APT_ANET_INTEGRATION_D1.prepare(q).bind(transIdQuery).all();
          const rows = res && res.results ? res.results : res;
          if (rows && rows.length > 0) return ok(c, normalizeDbPayment(rows[0]));
          if (!referenceId) return fail(c, 'NOT_FOUND', 'Payment status not found', 404);
        } catch (dbErr) {
          logWarn('payment-status', 'D1 lookup by transaction id failed', { error: String(dbErr) });
          d1LookupError = dbErr;
        }
      }

      // Try D1 lookup first by referenceId
      if (referenceId && c.env.APT_ANET_INTEGRATION_D1) {
        try {
          const q = 'SELECT * FROM pending_payments WHERE reference_id = ? LIMIT 1';
          const res = await c.env.APT_ANET_INTEGRATION_D1.prepare(q).bind(referenceId).all();
          const rows = res && res.results ? res.results : res;
          if (rows && rows.length > 0) return ok(c, normalizeDbPayment(rows[0]));
        } catch (dbErr) {
          logWarn('payment-status', 'D1 lookup by reference id failed', { error: String(dbErr) });
          d1LookupError = dbErr;
        }
      }

      // Fallback to KV
      if (referenceId && c.env.APT_ANET_INTEGRATION_KV) {
        kvFallbackAttempted = true;
        try {
          const key = `pending:${referenceId}`;
          const val = await c.env.APT_ANET_INTEGRATION_KV.get(key);
          if (val) return ok(c, normalizeDbPayment(JSON.parse(val)));
          return fail(c, 'NOT_FOUND', 'Payment status not found', 404);
        } catch (kvErr) {
          kvLookupError = kvErr;
          logWarn('payment-status', 'KV lookup failed', { error: String(kvErr) });
          return fail(c, 'KV_ERROR', 'KV lookup failed', 500, {
            diagnostics: {
              d1Failed: Boolean(d1LookupError),
              kvFallbackAttempted,
              kvFailed: true,
            },
          });
        }
      }

      if (d1LookupError) {
        return fail(c, 'DB_ERROR', 'D1 lookup failed', 500, {
          cause: String(d1LookupError),
          diagnostics: {
            d1Failed: true,
            kvFallbackAttempted,
            kvFailed: Boolean(kvLookupError),
          },
        });
      }

      return fail(c, 'NO_STORAGE', 'No payment status storage binding is configured', 500);
    } catch (err) {
      logError('payment-status', 'Unhandled payment-status error', { error: String(err) });
      return fail(c, 'INTERNAL_ERROR', 'Unhandled payment status error', 500, { cause: String(err) });
    }
  });

  // POST /save-gateway-response
  app.post('/save-gateway-response', async (c) => {
    try {
      const parsed = saveGatewayResponseSchema.safeParse(await c.req.json());
      if (!parsed.success) {
        return validationError(c, parsed.error.flatten());
      }

      const { referenceId, gatewayResponse, status } = parsed.data;

          if (c.env.APT_ANET_INTEGRATION_D1) {
        try {
          const tx = gatewayResponse.transactionResponse || gatewayResponse;
          const transId = tx.transId || tx.transactionId || null;
          const respCode = tx.responseCode || null;
          const authCode = tx.authCode || null;
          const accNum = tx.accountNumber || null;
          const accType = tx.accountType || null;
          const resolvedStatus = status || deriveStatusFromResponseCode(respCode, 'pending');
          const update = `UPDATE pending_payments SET status = ?, gateway_response = ?, gateway_transaction_id = ?, gateway_response_code = ?, gateway_auth_code = ?, gateway_account_number = ?, gateway_account_type = ?, updated_at = ? WHERE reference_id = ?`;
              await c.env.APT_ANET_INTEGRATION_D1.prepare(update).bind(resolvedStatus, JSON.stringify(gatewayResponse), transId, respCode, authCode, accNum, accType, new Date().toISOString(), referenceId).run();
          return ok(c, { referenceId, status: resolvedStatus, transId });
        } catch (dbErr) {
          logWarn('payment-status', 'D1 save gateway response failed', { error: String(dbErr) });
          return fail(c, 'DB_ERROR', 'D1 save failed', 500);
        }
      }

          if (c.env.APT_ANET_INTEGRATION_KV) {
        try {
          const key = `pending:${referenceId}`;
              const existing = await c.env.APT_ANET_INTEGRATION_KV.get(key);
          let parsed = existing ? JSON.parse(existing) : {};
          const tx = gatewayResponse.transactionResponse || gatewayResponse;
          const respCode = tx.responseCode || null;
          parsed.gateway_response = gatewayResponse;
          parsed.status = status || deriveStatusFromResponseCode(respCode, 'pending');
          parsed.gateway_response_code = respCode;
          parsed.gateway_transaction_id = tx.transId || tx.transactionId || null;
          parsed.updated_at = new Date().toISOString();
              await c.env.APT_ANET_INTEGRATION_KV.put(key, JSON.stringify(parsed));
          return ok(c, { referenceId, status: parsed.status });
        } catch (kvErr) {
          logWarn('payment-status', 'KV save gateway response failed', { error: String(kvErr) });
          return fail(c, 'KV_ERROR', 'KV save failed', 500);
        }
      }

      return fail(c, 'NO_STORAGE', 'No payment status storage binding is configured', 500);
    } catch (err) {
      logError('payment-status', 'Unhandled save-gateway-response error', { error: String(err) });
      return fail(c, 'INTERNAL_ERROR', 'Unhandled save gateway response error', 500, { cause: String(err) });
    }
  });

  // GET /transaction-details?transId=12345
  app.get('/transaction-details', async (c) => {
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

    try {
      const reqUrl = typeof c.req.url === 'string' ? c.req.url : c.req.raw.url;
      const u = new URL(reqUrl, 'https://example.com');
      const parsedQuery = transactionDetailsQuerySchema.safeParse({
        transId: u.searchParams.get('transId') || undefined,
        gatewayFlavor: u.searchParams.get('gatewayFlavor') || undefined,
        environmentName: u.searchParams.get('environmentName') || undefined,
      });
      if (!parsedQuery.success) {
        return validationError(c, parsedQuery.error.flatten(), 'Invalid request query');
      }

      const creds = resolveAuthorizeNetCredentials(c.env, {
        environmentName: parsedQuery.data.environmentName || c.env.AUTHORIZE_NET_ENVIRONMENT,
        gatewayFlavor: parsedQuery.data.gatewayFlavor || 'general',
      });
      if (!creds.apiLoginId || !creds.transactionKey) {
        return fail(c, 'MISSING_CREDENTIALS', 'Authorize.net credentials not configured', 500);
      }

      const requestBody = {
        getTransactionDetailsRequest: {
          merchantAuthentication: {
            name: creds.apiLoginId,
            transactionKey: creds.transactionKey,
          },
          transId: parsedQuery.data.transId,
        },
      };

      const endpoint = getAuthorizeNetApiEndpoint(creds.credentialSet);
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });
      const parsed = await safeParseResponse(response);
      const root = parsed?.getTransactionDetailsResponse ?? parsed?.transactionDetailsResponse ?? parsed;
      const messages = root?.messages;

      if (messages?.resultCode !== 'Ok') {
        const first = Array.isArray(messages?.message) ? messages.message[0] : null;
        const code = first?.code || 'TRANSACTION_LOOKUP_FAILED';
        const text = first?.text || 'Failed to fetch transaction details';
        return fail(c, 'AUTHORIZE_NET_ERROR', `${text}${code ? ` (Code: ${code})` : ''}`, 400, {
          transId: parsedQuery.data.transId,
        });
      }

      const transaction = root?.transaction;
      const normalized = normalizeGatewayTransaction(transaction);
      if (!normalized) {
        return fail(c, 'TRANSACTION_NOT_FOUND', 'Transaction details were not returned by gateway', 404, {
          transId: parsedQuery.data.transId,
        });
      }

      return ok(c, normalized);
    } catch (err) {
      logError('transaction-details', 'Unhandled transaction details error', { error: String(err) });
      return fail(c, 'INTERNAL_ERROR', 'Unhandled transaction details error', 500, { cause: String(err) });
    }
  });
}

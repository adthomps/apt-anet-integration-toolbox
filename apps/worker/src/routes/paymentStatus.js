import { z } from 'zod';
import { logWarn, logError } from '../utils/safeLogger.js';
import { fail, ok, validationError } from '../utils/httpResponse.js';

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

      // If transIdQuery provided, prefer lookup by gateway_transaction_id
        if (transIdQuery && c.env.APT_ANET_INTEGRATION_D1) {
        try {
          const q = 'SELECT * FROM pending_payments WHERE gateway_transaction_id = ? LIMIT 1';
              const res = await c.env.APT_ANET_INTEGRATION_D1.prepare(q).bind(transIdQuery).all();
          const rows = res && res.results ? res.results : res;
          if (rows && rows.length > 0) return ok(c, rows[0]);
          return fail(c, 'NOT_FOUND', 'Payment status not found', 404);
        } catch (dbErr) {
          logWarn('payment-status', 'D1 lookup by transaction id failed', { error: String(dbErr) });
          return fail(c, 'DB_ERROR', 'D1 lookup failed', 500);
        }
      }

      // Try D1 lookup first by referenceId
        if (c.env.APT_ANET_INTEGRATION_D1) {
        try {
          const q = 'SELECT * FROM pending_payments WHERE reference_id = ? LIMIT 1';
              const res = await c.env.APT_ANET_INTEGRATION_D1.prepare(q).bind(referenceId).all();
          const rows = res && res.results ? res.results : res;
          if (rows && rows.length > 0) return ok(c, rows[0]);
          return fail(c, 'NOT_FOUND', 'Payment status not found', 404);
        } catch (dbErr) {
          logWarn('payment-status', 'D1 lookup by reference id failed', { error: String(dbErr) });
          return fail(c, 'DB_ERROR', 'D1 lookup failed', 500);
        }
      }

      // Fallback to KV
        if (c.env.APT_ANET_INTEGRATION_KV) {
        try {
          const key = `pending:${referenceId}`;
              const val = await c.env.APT_ANET_INTEGRATION_KV.get(key);
          if (val) return ok(c, JSON.parse(val));
          return fail(c, 'NOT_FOUND', 'Payment status not found', 404);
        } catch (kvErr) {
          logWarn('payment-status', 'KV lookup failed', { error: String(kvErr) });
          return fail(c, 'KV_ERROR', 'KV lookup failed', 500);
        }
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
          const update = `UPDATE pending_payments SET status = ?, gateway_response = ?, gateway_transaction_id = ?, gateway_response_code = ?, gateway_auth_code = ?, gateway_account_number = ?, gateway_account_type = ?, updated_at = ? WHERE reference_id = ?`;
              await c.env.APT_ANET_INTEGRATION_D1.prepare(update).bind(status || 'pending', JSON.stringify(gatewayResponse), transId, respCode, authCode, accNum, accType, new Date().toISOString(), referenceId).run();
          return ok(c, { referenceId, status: status || 'pending' });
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
          parsed.gateway_response = gatewayResponse;
          parsed.status = status || 'pending';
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
}

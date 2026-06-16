import { z } from 'zod';
import { logWarn, logError } from '../utils/safeLogger.js';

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
        return c.json({ success: false, error: 'Invalid request query', details: parsedQuery.error.flatten() }, 400);
      }

      const referenceId = parsedQuery.data.referenceId;
      const transIdQuery = parsedQuery.data.transId || parsedQuery.data.transactionId;

      // If transIdQuery provided, prefer lookup by gateway_transaction_id
        if (transIdQuery && c.env.APT_ANET_INTEGRATION_D1) {
        try {
          const q = 'SELECT * FROM pending_payments WHERE gateway_transaction_id = ? LIMIT 1';
              const res = await c.env.APT_ANET_INTEGRATION_D1.prepare(q).bind(transIdQuery).all();
          const rows = res && res.results ? res.results : res;
          if (rows && rows.length > 0) return c.json({ success: true, ...rows[0] });
          return c.json({ success: false, error: 'not_found' }, 404);
        } catch (dbErr) {
          logWarn('payment-status', 'D1 lookup by transaction id failed', { error: String(dbErr) });
          return c.json({ success: false, error: 'db_error' }, 500);
        }
      }

      // Try D1 lookup first by referenceId
        if (c.env.APT_ANET_INTEGRATION_D1) {
        try {
          const q = 'SELECT * FROM pending_payments WHERE reference_id = ? LIMIT 1';
              const res = await c.env.APT_ANET_INTEGRATION_D1.prepare(q).bind(referenceId).all();
          const rows = res && res.results ? res.results : res;
          if (rows && rows.length > 0) return c.json({ success: true, ...rows[0] });
          return c.json({ success: false, error: 'not_found' }, 404);
        } catch (dbErr) {
          logWarn('payment-status', 'D1 lookup by reference id failed', { error: String(dbErr) });
          return c.json({ success: false, error: 'db_error' }, 500);
        }
      }

      // Fallback to KV
        if (c.env.APT_ANET_INTEGRATION_KV) {
        try {
          const key = `pending:${referenceId}`;
              const val = await c.env.APT_ANET_INTEGRATION_KV.get(key);
          if (val) return c.json({ success: true, ...JSON.parse(val) });
          return c.json({ success: false, error: 'not_found' }, 404);
        } catch (kvErr) {
          logWarn('payment-status', 'KV lookup failed', { error: String(kvErr) });
          return c.json({ success: false, error: 'kv_error' }, 500);
        }
      }

      return c.json({ success: false, error: 'no_storage' }, 500);
    } catch (err) {
      logError('payment-status', 'Unhandled payment-status error', { error: String(err) });
      return c.json({ success: false, error: String(err) }, 500);
    }
  });

  // POST /save-gateway-response
  app.post('/save-gateway-response', async (c) => {
    try {
      const parsed = saveGatewayResponseSchema.safeParse(await c.req.json());
      if (!parsed.success) {
        return c.json({ success: false, error: 'Invalid request payload', details: parsed.error.flatten() }, 400);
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
          return c.json({ success: true });
        } catch (dbErr) {
          logWarn('payment-status', 'D1 save gateway response failed', { error: String(dbErr) });
          return c.json({ success: false, error: 'db_error' }, 500);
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
          return c.json({ success: true });
        } catch (kvErr) {
          logWarn('payment-status', 'KV save gateway response failed', { error: String(kvErr) });
          return c.json({ success: false, error: 'kv_error' }, 500);
        }
      }

      return c.json({ success: false, error: 'no_storage' }, 500);
    } catch (err) {
      logError('payment-status', 'Unhandled save-gateway-response error', { error: String(err) });
      return c.json({ success: false, error: String(err) }, 500);
    }
  });
}

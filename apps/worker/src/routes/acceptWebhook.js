import { fail, ok } from '../utils/httpResponse.js';
import { logWarn } from '../utils/safeLogger.js';

function deriveStatusFromResponseCode(responseCode, currentStatus = 'pending') {
  const code = typeof responseCode === 'string' ? responseCode.trim() : responseCode;
  if (code === '1') return 'approved';
  if (code === '2') return 'declined';
  if (code === '3') return 'error';
  if (code === '4') return 'held';
  return currentStatus || 'pending';
}

function readCandidateReference(payload = {}) {
  return (
    payload.x_invoice_num ||
    payload.invoiceNumber ||
    payload.referenceId ||
    payload.refId ||
    payload.x_po_num ||
    null
  );
}

async function parseWebhookPayload(c) {
  const contentType = c.req.header('content-type') || '';
  if (contentType.includes('application/json')) {
    const body = await c.req.json();
    const payload = body?.payload || body || {};
    const transId = payload?.id || payload?.transId || payload?.transactionId || null;
    const responseCode = payload?.responseCode || payload?.x_response_code || null;
    return {
      referenceId: readCandidateReference(payload),
      transId,
      responseCode,
      authCode: payload?.authCode || null,
      accountNumber: payload?.accountNumber || null,
      accountType: payload?.accountType || null,
      rawPayload: body,
    };
  }

  const formData = await c.req.formData();
  const payload = Object.fromEntries(formData.entries());
  return {
    referenceId: readCandidateReference(payload),
    transId: payload.x_trans_id || payload.transId || payload.transactionId || null,
    responseCode: payload.x_response_code || payload.responseCode || null,
    authCode: payload.x_auth_code || payload.authCode || null,
    accountNumber: payload.x_account_number || payload.accountNumber || null,
    accountType: payload.x_account_type || payload.accountType || null,
    rawPayload: payload,
  };
}

// Accept (Authorize.net) webhook endpoints
export function registerAcceptWebhookRoutes(app) {
  app.post('/accept-webhook', async (c) => {
    const env = c.env || {};
    try {
      const parsed = await parseWebhookPayload(c);
      const { referenceId, transId, responseCode, authCode, accountNumber, accountType, rawPayload } = parsed;

      if (!referenceId && !transId) {
        return fail(c, 'WEBHOOK_REFERENCE_MISSING', 'Unable to correlate webhook payload to pending payment', 400);
      }

      const status = deriveStatusFromResponseCode(responseCode, 'pending');

      if (env.APT_ANET_INTEGRATION_D1) {
        try {
          if (referenceId) {
            const updateByReference = `UPDATE pending_payments SET status = ?, gateway_response = ?, gateway_transaction_id = COALESCE(?, gateway_transaction_id), gateway_response_code = COALESCE(?, gateway_response_code), gateway_auth_code = COALESCE(?, gateway_auth_code), gateway_account_number = COALESCE(?, gateway_account_number), gateway_account_type = COALESCE(?, gateway_account_type), updated_at = ? WHERE reference_id = ?`;
            await env.APT_ANET_INTEGRATION_D1
              .prepare(updateByReference)
              .bind(
                status,
                JSON.stringify(rawPayload),
                transId,
                responseCode,
                authCode,
                accountNumber,
                accountType,
                new Date().toISOString(),
                referenceId
              )
              .run();
          } else if (transId) {
            const updateByTransId = `UPDATE pending_payments SET status = ?, gateway_response = ?, gateway_response_code = COALESCE(?, gateway_response_code), gateway_auth_code = COALESCE(?, gateway_auth_code), gateway_account_number = COALESCE(?, gateway_account_number), gateway_account_type = COALESCE(?, gateway_account_type), updated_at = ? WHERE gateway_transaction_id = ?`;
            await env.APT_ANET_INTEGRATION_D1
              .prepare(updateByTransId)
              .bind(
                status,
                JSON.stringify(rawPayload),
                responseCode,
                authCode,
                accountNumber,
                accountType,
                new Date().toISOString(),
                transId
              )
              .run();
          }
        } catch (dbErr) {
          logWarn('accept-webhook', 'D1 update failed', { error: String(dbErr) });
          return fail(c, 'DB_ERROR', 'Failed to persist webhook data', 500);
        }
      } else if (env.APT_ANET_INTEGRATION_KV && referenceId) {
        try {
          const key = `pending:${referenceId}`;
          const existing = await env.APT_ANET_INTEGRATION_KV.get(key);
          const parsedExisting = existing ? JSON.parse(existing) : {};
          parsedExisting.status = status;
          parsedExisting.gateway_response = rawPayload;
          parsedExisting.gateway_transaction_id = transId || parsedExisting.gateway_transaction_id || null;
          parsedExisting.gateway_response_code = responseCode || parsedExisting.gateway_response_code || null;
          parsedExisting.gateway_auth_code = authCode || parsedExisting.gateway_auth_code || null;
          parsedExisting.gateway_account_number = accountNumber || parsedExisting.gateway_account_number || null;
          parsedExisting.gateway_account_type = accountType || parsedExisting.gateway_account_type || null;
          parsedExisting.updated_at = new Date().toISOString();
          await env.APT_ANET_INTEGRATION_KV.put(key, JSON.stringify(parsedExisting));
        } catch (kvErr) {
          logWarn('accept-webhook', 'KV update failed', { error: String(kvErr) });
          return fail(c, 'KV_ERROR', 'Failed to persist webhook data', 500);
        }
      }

      return ok(c, {
        accepted: true,
        referenceId,
        transId,
        status,
      });
    } catch (err) {
      logWarn('accept-webhook', 'Failed to parse webhook payload', { error: String(err) });
      return fail(c, 'WEBHOOK_PARSE_ERROR', 'Invalid webhook payload', 400);
    }
  });
}

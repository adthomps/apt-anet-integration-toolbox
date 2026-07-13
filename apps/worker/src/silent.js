import { logWarn } from './utils/safeLogger.js';
import { matchCredentialSetByApiLoginId } from './utils/authorizeNetCredentials.js';

const KV_SILENT_POST_EVENTS_KEY = 'silent-post-events:recent';
const KV_SILENT_POST_EVENTS_LIMIT = 100;

// Append-only summary log of Silent Post deliveries, separate from the
// pending_payments upsert above (that record is overwritten per
// reference_id/transId; this log keeps one row per delivery so a "recent
// activity" view can show history). Intentionally minimal — date,
// transaction id, response code, and matched credential set only, no full
// payload.
async function logSilentPostEvent(env, { referenceId, transId, responseCode, credentialSet, receivedAt }) {
  if (!env) return;

  if (env.APT_ANET_INTEGRATION_D1) {
    try {
      await env.APT_ANET_INTEGRATION_D1
        .prepare(
          `INSERT INTO silent_post_events (reference_id, trans_id, response_code, credential_set, received_at)
           VALUES (?, ?, ?, ?, ?)`
        )
        .bind(referenceId || null, transId || null, responseCode || null, credentialSet || null, receivedAt)
        .run();
      return;
    } catch (dbErr) {
      logWarn('silent-post', 'D1 event log insert failed', { error: String(dbErr), referenceId, transId });
    }
  }

  if (env.APT_ANET_INTEGRATION_KV) {
    try {
      const existingRaw = await env.APT_ANET_INTEGRATION_KV.get(KV_SILENT_POST_EVENTS_KEY);
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      existing.unshift({ referenceId: referenceId || null, transId: transId || null, responseCode: responseCode || null, credentialSet: credentialSet || null, receivedAt });
      await env.APT_ANET_INTEGRATION_KV.put(
        KV_SILENT_POST_EVENTS_KEY,
        JSON.stringify(existing.slice(0, KV_SILENT_POST_EVENTS_LIMIT))
      );
    } catch (kvErr) {
      logWarn('silent-post', 'KV event log insert failed', { error: String(kvErr), referenceId, transId });
    }
  }
}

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

async function persistSilentPost(env, payload, normalized) {
  const { referenceId, transId, responseCode, authCode, accountNumber, accountType, status } = normalized;
  if (!env) return;

  if (env.APT_ANET_INTEGRATION_D1) {
    try {
      let recordWasUpdated = false;

      if (referenceId) {
        const updateByReference = `UPDATE pending_payments SET status = ?, gateway_response = ?, gateway_transaction_id = COALESCE(?, gateway_transaction_id), gateway_response_code = COALESCE(?, gateway_response_code), gateway_auth_code = COALESCE(?, gateway_auth_code), gateway_account_number = COALESCE(?, gateway_account_number), gateway_account_type = COALESCE(?, gateway_account_type), updated_at = ? WHERE reference_id = ?`;
        const result = await env.APT_ANET_INTEGRATION_D1
          .prepare(updateByReference)
          .bind(
            status,
            JSON.stringify(payload),
            transId,
            responseCode,
            authCode,
            accountNumber,
            accountType,
            new Date().toISOString(),
            referenceId
          )
          .run();
        const changedRows = result && result.meta && typeof result.meta.changes === 'number'
          ? result.meta.changes
          : null;
        if (changedRows === null || changedRows > 0) {
          recordWasUpdated = true;
          return;
        }
      }

      if (transId && !recordWasUpdated) {
        const updateByTransId = `UPDATE pending_payments SET status = ?, gateway_response = ?, gateway_response_code = COALESCE(?, gateway_response_code), gateway_auth_code = COALESCE(?, gateway_auth_code), gateway_account_number = COALESCE(?, gateway_account_number), gateway_account_type = COALESCE(?, gateway_account_type), updated_at = ? WHERE gateway_transaction_id = ?`;
        const result = await env.APT_ANET_INTEGRATION_D1
          .prepare(updateByTransId)
          .bind(
            status,
            JSON.stringify(payload),
            responseCode,
            authCode,
            accountNumber,
            accountType,
            new Date().toISOString(),
            transId
          )
          .run();
        const changedRows = result && result.meta && typeof result.meta.changes === 'number'
          ? result.meta.changes
          : null;
        if (changedRows === null || changedRows > 0) {
          recordWasUpdated = true;
        }
      }

      // INSERT new record if no existing record was updated and we have a transId
      if (!recordWasUpdated && transId) {
        try {
          // Generate a reference_id for orphan transactions (silent post without invoice number)
          const generatedRefId = referenceId || `orphan_${transId}`;
          const insertSql = `INSERT INTO pending_payments (reference_id, gateway_transaction_id, status, gateway_response, gateway_response_code, gateway_auth_code, gateway_account_number, gateway_account_type, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
          await env.APT_ANET_INTEGRATION_D1
            .prepare(insertSql)
            .bind(
              generatedRefId,
              transId,
              status,
              JSON.stringify(payload),
              responseCode,
              authCode,
              accountNumber,
              accountType,
              new Date().toISOString(),
              new Date().toISOString()
            )
            .run();
          recordWasUpdated = true;
        } catch (insertErr) {
          logWarn('silent-post', 'D1 insert failed (may already exist by transId)', { error: String(insertErr), referenceId, transId });
        }
      }

      if (!recordWasUpdated && referenceId) {
        logWarn('silent-post', 'Silent post not persisted to D1; falling back to KV', { referenceId, transId });
      }
    } catch (dbErr) {
      logWarn('silent-post', 'D1 operation failed', { error: String(dbErr), referenceId, transId });
    }
  }

  if (env.APT_ANET_INTEGRATION_KV && referenceId) {
    try {
      const key = `pending:${referenceId}`;
      const existing = await env.APT_ANET_INTEGRATION_KV.get(key);
      const parsedExisting = existing ? JSON.parse(existing) : {};
      parsedExisting.reference_id = parsedExisting.reference_id || referenceId;
      parsedExisting.status = status;
      parsedExisting.gateway_response = payload;
      parsedExisting.gateway_transaction_id = transId || parsedExisting.gateway_transaction_id || null;
      parsedExisting.gateway_response_code = responseCode || parsedExisting.gateway_response_code || null;
      parsedExisting.gateway_auth_code = authCode || parsedExisting.gateway_auth_code || null;
      parsedExisting.gateway_account_number = accountNumber || parsedExisting.gateway_account_number || null;
      parsedExisting.gateway_account_type = accountType || parsedExisting.gateway_account_type || null;
      parsedExisting.updated_at = new Date().toISOString();
      await env.APT_ANET_INTEGRATION_KV.put(key, JSON.stringify(parsedExisting));
    } catch (kvErr) {
      logWarn('silent-post', 'KV update failed', { error: String(kvErr), referenceId, transId });
    }
  }
}

export async function handleRequest(request, env = {}) {
  if (request.method === "POST") {
    try {
      const formData = await request.formData();
      const payload = {};
      for (const entry of formData.entries()) {
        payload[entry[0]] = entry[1];
      }

      const referenceId = readCandidateReference(payload);
      const transId = payload.x_trans_id || payload.transId || payload.transactionId || null;
      const responseCode = payload.x_response_code || payload.responseCode || payload.x_response_reason_code || null;
      const authCode = payload.x_auth_code || payload.authCode || null;
      const accountNumber = payload.x_account_number || payload.accountNumber || null;
      const accountType = payload.x_account_type || payload.accountType || null;
      const status = deriveStatusFromResponseCode(responseCode, 'pending');
      const credentialSet = matchCredentialSetByApiLoginId(env, payload.x_login);

      await persistSilentPost(env, payload, {
        referenceId,
        transId,
        responseCode,
        authCode,
        accountNumber,
        accountType,
        status,
      });

      await logSilentPostEvent(env, {
        referenceId,
        transId,
        responseCode,
        credentialSet,
        receivedAt: new Date().toISOString(),
      });
    } catch (err) {
      logWarn('silent-post', 'Failed to process silent-post payload', { error: String(err) });
    }

    // Always acknowledge to Authorize.net after processing attempt.
    return new Response('Silent Post received', {
      status: 200,
      headers: { 'Content-Type': 'text/plain' }
    });
  } else {
    // For browser GET or other methods, show a minimal HTML page
    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Silent Post Endpoint</title>
  <link href="https://cdn.jsdelivr.net/npm/tailwindcss@3.4.1/dist/tailwind.min.css" rel="stylesheet">
</head>
<body class="bg-[hsl(210,20%,98%)] text-[hsl(215,25%,15%)] min-h-screen flex items-center justify-center">
  <div class="max-w-md w-full mx-auto p-6">
    <div class="rounded-lg border bg-white shadow-lg p-8 text-center">
      <h1 class="text-2xl font-bold mb-2 text-[hsl(210,100%,50%)]">Silent Post Endpoint</h1>
      <p class="mb-4">This endpoint is for receiving payment notifications from Authorize.net.<br>It does not display data in the browser.</p>
      <div class="mt-8 flex justify-end">
        <a href="/" class="inline-flex items-center px-4 py-2 bg-[hsl(210,100%,50%)] text-white rounded-md shadow hover:bg-[hsl(210,100%,45%)] transition">Back to Home</a>
      </div>
    </div>
  </div>
</body>
</html>
    `;
    return new Response(htmlContent, {
      status: 405,
      headers: { 'Content-Type': 'text/html' }
    });
  }
}
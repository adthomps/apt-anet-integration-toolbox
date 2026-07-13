// Silent Post — legacy SIM/DPM server-to-server payment notification.
//
// Authorize.net POSTs a form-encoded payload here after processing a
// SIM/DPM transaction (the same style of `x_`-prefixed fields as the classic
// AIM/SIM API). This is a different, older mechanism than the Authorize.net
// Webhooks event notification service (see src/routes/webhookEvents.js) —
// Silent Post is tied specifically to SIM/DPM, form-encoded rather than
// JSON, and carries no signature header, so it can't be cryptographically
// verified the way webhooks are.
//
// Two things happen on every delivery, independently of each other:
//   1. persistSilentPost() upserts the `pending_payments` row for this
//      transaction (by reference_id, then by gateway_transaction_id, then as
//      an orphan insert) — this is the record status/payment-status lookups
//      read from.
//   2. logSilentPostEvent() appends a lightweight summary row to
//      `silent_post_events` (see migration 007) purely for the "recent
//      activity" dashboard at /reference/silent-post/activity — it does not
//      affect payment status and failures here are non-fatal.
//
// Environment (CAS vs PROD) is inferred, not verified: matchCredentialSetByApiLoginId
// compares the delivery's `x_login` field against the configured
// ANET__API_LOGIN_ID_CAS / ANET__API_LOGIN_ID_PROD values, since Silent Post
// has no signature to check the way webhooks do (see
// utils/authorizeNetCredentials.js).
import { logWarn } from './utils/safeLogger.js';
import { matchCredentialSetByApiLoginId } from './utils/authorizeNetCredentials.js';

const KV_SILENT_POST_EVENTS_KEY = 'silent-post-events:recent';
const KV_SILENT_POST_EVENTS_LIMIT = 100;

// Appends one summary row per Silent Post delivery (D1 preferred, KV
// fallback) — separate from the pending_payments upsert in
// persistSilentPost() below, which overwrites/merges by reference_id or
// transId instead of keeping history. This log exists purely to power the
// "recent activity" dashboard; it stores referenceId, transId, responseCode
// (plus the mapped `status`), credentialSet, authCode, accountNumber,
// accountType, and receivedAt — the same response fields the receiver
// already parses out of every delivery, just persisted for the expandable
// row detail view (see migration 008). Still no full raw payload, unlike the
// webhook activity feed (see routes/webhookEvents.js) — Silent Post deliveries
// are unsigned, so there's less value in retaining the whole thing. Failures
// here are logged and swallowed — they must never block acknowledging the
// delivery to Authorize.net.
async function logSilentPostEvent(env, { referenceId, transId, responseCode, status, credentialSet, authCode, accountNumber, accountType, receivedAt }) {
  if (!env) return;

  if (env.APT_ANET_INTEGRATION_D1) {
    try {
      await env.APT_ANET_INTEGRATION_D1
        .prepare(
          `INSERT INTO silent_post_events (reference_id, trans_id, response_code, status, credential_set, auth_code, account_number, account_type, received_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          referenceId || null,
          transId || null,
          responseCode || null,
          status || null,
          credentialSet || null,
          authCode || null,
          accountNumber || null,
          accountType || null,
          receivedAt
        )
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
      existing.unshift({
        referenceId: referenceId || null,
        transId: transId || null,
        responseCode: responseCode || null,
        status: status || null,
        credentialSet: credentialSet || null,
        authCode: authCode || null,
        accountNumber: accountNumber || null,
        accountType: accountType || null,
        receivedAt,
      });
      await env.APT_ANET_INTEGRATION_KV.put(
        KV_SILENT_POST_EVENTS_KEY,
        JSON.stringify(existing.slice(0, KV_SILENT_POST_EVENTS_LIMIT))
      );
    } catch (kvErr) {
      logWarn('silent-post', 'KV event log insert failed', { error: String(kvErr), referenceId, transId });
    }
  }
}

// Maps Authorize.net's legacy numeric x_response_code to an internal status
// string. 1 = approved, 2 = declined, 3 = error, 4 = held for review;
// anything else (or missing) keeps whatever status was already set, or
// defaults to 'pending'.
function deriveStatusFromResponseCode(responseCode, currentStatus = 'pending') {
  const code = typeof responseCode === 'string' ? responseCode.trim() : responseCode;
  if (code === '1') return 'approved';
  if (code === '2') return 'declined';
  if (code === '3') return 'error';
  if (code === '4') return 'held';
  return currentStatus || 'pending';
}

// Extracts whichever order-reference field Authorize.net (or an upstream
// caller) actually populated, checking common field name variants in
// priority order. Used to correlate a Silent Post delivery back to the
// pending_payments row created when the transaction was initiated.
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

// Upserts the pending_payments row for this transaction. Resolution order:
// (1) update by reference_id if present and a row matches, (2) else update
// by gateway_transaction_id if a row matches, (3) else insert a new row —
// using an `orphan_<transId>` synthetic reference_id if no real one was
// supplied, so a Silent Post that arrives without an invoice number is never
// silently dropped. Falls back to a single KV key (`pending:<referenceId>`)
// when D1 isn't configured; KV fallback requires a referenceId since it has
// no equivalent to the transId-based lookup/orphan-insert path D1 supports.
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

// POST / (mounted at /api/silent-post — see index.ts) — the actual Silent
// Post delivery target you configure in Authorize.net's Merchant Interface
// (Account > Settings, SIM/DPM Silent Post URL) for a SIM/DPM-based
// integration. GET (or any other method) instead serves a minimal
// human-readable placeholder page, since Authorize.net never sends GET here
// and a browser hitting this URL directly should see something other than a
// blank 404.
//
// Flow on POST: parse the form-encoded body -> derive status from
// x_response_code -> match credential set from x_login -> upsert
// pending_payments (persistSilentPost) -> log a summary row for the activity
// feed (logSilentPostEvent) -> always acknowledge with HTTP 200 regardless of
// whether persistence succeeded, mirroring the Authorize.net Webhooks
// receiver's always-200 contract (see routes/webhookEvents.js) so a
// persistence hiccup doesn't cause Authorize.net to retry indefinitely.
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
        status,
        credentialSet,
        authCode,
        accountNumber,
        accountType,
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
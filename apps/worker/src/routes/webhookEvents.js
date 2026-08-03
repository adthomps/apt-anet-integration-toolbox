// Authorize.net Webhooks (event notification service) — receiver, activity
// feed, and health summary.
//
// This is a distinct feature from any single integration method (Accept.js,
// Accept Hosted, SIM/DPM, etc.) — Authorize.net fires these webhooks
// independently whenever a subscribed event type occurs (e.g.
// payment.authorization.created), regardless of which flow created the
// transaction. See docs/worker-endpoints.md for the registered URL and setup
// instructions, and apps/web/src/pages/WebhookHealthPage.tsx for the
// dashboard that renders this data.
//
// Storage: D1 table `webhook_events` (see migrations 004 and 006) is the
// primary store; Cloudflare KV (`webhook-events:recent`, capped list) is a
// fallback for local dev / deployments without D1 configured. Every function
// below checks D1 first, then KV, mirroring that priority.
//
// Signature verification: because one shared Worker URL is registered in
// BOTH the Authorize.net sandbox and production webhook dashboards, the
// receiver can't assume a single signature key — it tries every configured
// key (CAS, then PROD, then a legacy fallback) via
// verifyWebhookSignatureAnyKey and records which one matched as
// `credential_set`. See utils/webhookSignature.js and
// utils/authorizeNetCredentials.js#resolveWebhookSignatureKeys.
import { fail, ok } from '../utils/httpResponse.js';
import { logWarn, logError } from '../utils/safeLogger.js';
import { verifyWebhookSignatureAnyKey } from '../utils/webhookSignature.js';
import { getLegacyCredentialErrorDetails, resolveWebhookSignatureKeys } from '../utils/authorizeNetCredentials.js';

const KV_EVENTS_KEY = 'webhook-events:recent';
const KV_EVENTS_LIMIT = 100;

// This Worker URL is shared by both the Authorize.net sandbox and production
// webhook dashboards (one deployed endpoint, one URL to register in both
// places), so every configured signature key (CAS and PROD) is a valid match —
// not just the one matching this deployment's own AUTHORIZE_NET_ENVIRONMENT.
function resolveWebhookSignatureCandidates(env) {
  return resolveWebhookSignatureKeys(env || {});
}

// Caps stored payload size so a pathologically large delivery can't blow up
// a D1 row or the KV list entry. Authorize.net webhook payloads are normally
// well under 8KB (a JSON summary, not the full transaction), so truncation
// should not happen in practice.
function truncatePayload(rawBody, maxLength = 8000) {
  if (typeof rawBody !== 'string') return rawBody;
  return rawBody.length > maxLength ? `${rawBody.slice(0, maxLength)}…[truncated]` : rawBody;
}

// Persists one webhook delivery record (D1 preferred, KV fallback). `record`
// fields: notificationId, eventType, source ('live' — see migration 004),
// signaturePresent, signatureValid, credentialSet (which key matched, or
// null), httpStatus, rawPayload (raw request body, truncated), errorMessage,
// receivedAt. Returns true if the record was actually persisted somewhere,
// false if neither D1 nor KV is configured/available (the request is still
// acknowledged to Authorize.net either way — see the POST handler below).
async function insertEvent(env, record) {
  if (env.APT_ANET_INTEGRATION_D1) {
    try {
      const insert = `INSERT INTO webhook_events
        (notification_id, event_type, source, signature_present, signature_valid, credential_set, http_status, payload, error_message, received_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
      await env.APT_ANET_INTEGRATION_D1
        .prepare(insert)
        .bind(
          record.notificationId || null,
          record.eventType || null,
          record.source,
          record.signaturePresent ? 1 : 0,
          record.signatureValid === null || typeof record.signatureValid === 'undefined'
            ? null
            : record.signatureValid
              ? 1
              : 0,
          record.credentialSet || null,
          record.httpStatus ?? null,
          truncatePayload(record.rawPayload),
          record.errorMessage || null,
          record.receivedAt
        )
        .run();
      return true;
    } catch (dbErr) {
      logWarn('webhook-events', 'D1 insert failed', { error: String(dbErr) });
      return false;
    }
  }

  if (env.APT_ANET_INTEGRATION_KV) {
    try {
      const existingRaw = await env.APT_ANET_INTEGRATION_KV.get(KV_EVENTS_KEY);
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      existing.unshift({ ...record, payload: truncatePayload(record.rawPayload) });
      await env.APT_ANET_INTEGRATION_KV.put(KV_EVENTS_KEY, JSON.stringify(existing.slice(0, KV_EVENTS_LIMIT)));
      return true;
    } catch (kvErr) {
      logWarn('webhook-events', 'KV insert failed', { error: String(kvErr) });
      return false;
    }
  }

  return false;
}

// Reads the most recent events, newest first, optionally filtered by
// `source`, `credentialSet` (CAS/PROD/LEGACY — the dashboard's "Environment"
// filter), and/or `eventType` (exact match — the dashboard's "Event type"
// filter). In practice `source` is always 'live' today (see migration 004),
// but the filter is kept since the column and query support it and future
// sources (e.g. a reintroduced self-test) could reuse it without a schema
// change. `limit` is clamped to [1, 100]. Filters combine with AND.
async function queryRecentEvents(env, { limit = 25, source, credentialSet, eventType } = {}) {
  const cappedLimit = Math.min(Math.max(Number(limit) || 25, 1), 100);

  if (env.APT_ANET_INTEGRATION_D1) {
    const clauses = [];
    const params = [];
    if (source) {
      clauses.push('source = ?');
      params.push(source);
    }
    if (credentialSet) {
      clauses.push('credential_set = ?');
      params.push(credentialSet);
    }
    if (eventType) {
      clauses.push('event_type = ?');
      params.push(eventType);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const query = `SELECT * FROM webhook_events ${where} ORDER BY received_at DESC, id DESC LIMIT ?`;
    params.push(cappedLimit);
    const res = await env.APT_ANET_INTEGRATION_D1.prepare(query).bind(...params).all();
    return res && res.results ? res.results : [];
  }

  if (env.APT_ANET_INTEGRATION_KV) {
    const raw = await env.APT_ANET_INTEGRATION_KV.get(KV_EVENTS_KEY);
    const events = raw ? JSON.parse(raw) : [];
    return events
      .filter((e) => !source || e.source === source)
      .filter((e) => !credentialSet || (e.credential_set ?? e.credentialSet) === credentialSet)
      .filter((e) => !eventType || (e.event_type ?? e.eventType) === eventType)
      .slice(0, cappedLimit);
  }

  return [];
}

// Lists the distinct event types seen so far, most-recently-seen-first isn't
// tracked — just alphabetical — so the dashboard can populate an "Event
// type" filter dropdown without the caller having to already know what
// values exist. D1 queries the full table (event_type is low-cardinality —
// a handful of Authorize.net event types in practice); the KV fallback
// derives distinct values from the same capped recent-events list everything
// else here uses.
async function listDistinctEventTypes(env) {
  if (env.APT_ANET_INTEGRATION_D1) {
    const res = await env.APT_ANET_INTEGRATION_D1
      .prepare(
        "SELECT DISTINCT event_type FROM webhook_events WHERE event_type IS NOT NULL AND event_type != '' ORDER BY event_type ASC"
      )
      .all();
    return (res && res.results ? res.results : []).map((row) => row.event_type);
  }

  if (env.APT_ANET_INTEGRATION_KV) {
    const raw = await env.APT_ANET_INTEGRATION_KV.get(KV_EVENTS_KEY);
    const events = raw ? JSON.parse(raw) : [];
    const types = new Set(
      events.map((e) => e.event_type ?? e.eventType).filter((value) => typeof value === 'string' && value.length > 0)
    );
    return Array.from(types).sort();
  }

  return [];
}

// Summarizes delivery health for the dashboard header: status
// ('healthy' | 'degraded' | 'unknown'), the most recent live delivery
// timestamp, and 24h event/signature-failure counts. Status is derived
// purely from real delivery activity — 'unknown' means no live delivery has
// ever been recorded, 'healthy' means the last 24h had at least one live
// delivery with no signature failures, 'degraded' means at least one
// signature failure in the last 24h. There is intentionally no reachability
// self-test here (removed feature — see migration 004's comment).
async function computeHealth(env) {
  if (!env.APT_ANET_INTEGRATION_D1 && !env.APT_ANET_INTEGRATION_KV) {
    return {
      status: 'unknown',
      reason: 'NO_STORAGE_CONFIGURED',
      lastEventAt: null,
      eventsLast24h: 0,
      signatureFailuresLast24h: 0,
    };
  }

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  if (env.APT_ANET_INTEGRATION_D1) {
    try {
      const [lastLiveRow] = (
        await env.APT_ANET_INTEGRATION_D1
          .prepare("SELECT received_at FROM webhook_events WHERE source = 'live' ORDER BY received_at DESC LIMIT 1")
          .all()
      ).results || [];

      const [{ count: eventsLast24h } = { count: 0 }] = (
        await env.APT_ANET_INTEGRATION_D1
          .prepare("SELECT COUNT(*) as count FROM webhook_events WHERE source = 'live' AND received_at >= ?")
          .bind(since)
          .all()
      ).results || [];

      const [{ count: signatureFailuresLast24h } = { count: 0 }] = (
        await env.APT_ANET_INTEGRATION_D1
          .prepare(
            "SELECT COUNT(*) as count FROM webhook_events WHERE source = 'live' AND signature_valid = 0 AND received_at >= ?"
          )
          .bind(since)
          .all()
      ).results || [];

      // Status is derived purely from real delivery activity now (no reachability
      // self-test): healthy if we've ever received a live delivery and there are
      // no signature failures in the last 24h, degraded if there are failures,
      // unknown if nothing has ever arrived.
      let status = 'unknown';
      if (lastLiveRow) {
        status = Number(signatureFailuresLast24h) > 0 ? 'degraded' : 'healthy';
      }

      return {
        status,
        reason: null,
        lastEventAt: lastLiveRow ? lastLiveRow.received_at : null,
        eventsLast24h: Number(eventsLast24h) || 0,
        signatureFailuresLast24h: Number(signatureFailuresLast24h) || 0,
      };
    } catch (dbErr) {
      logWarn('webhook-events', 'D1 health query failed', { error: String(dbErr) });
      return {
        status: 'unknown',
        reason: 'DB_QUERY_FAILED',
        lastEventAt: null,
        eventsLast24h: 0,
        signatureFailuresLast24h: 0,
      };
    }
  }

  // KV fallback: derive the same summary from the recent-events list.
  const events = await queryRecentEvents(env, { limit: KV_EVENTS_LIMIT });
  const liveEvents = events.filter((e) => e.source === 'live');
  const recentLive = liveEvents.filter((e) => e.received_at >= since || e.receivedAt >= since);
  const signatureFailures = recentLive.filter((e) => e.signature_valid === false || e.signatureValid === false);

  return {
    status: liveEvents.length === 0 ? 'unknown' : (signatureFailures.length > 0 ? 'degraded' : 'healthy'),
    reason: null,
    lastEventAt: liveEvents[0] ? liveEvents[0].received_at || liveEvents[0].receivedAt : null,
    eventsLast24h: recentLive.length,
    signatureFailuresLast24h: signatureFailures.length,
  };
}

// Registers the four routes described in the file header above.
export function registerWebhookEventRoutes(app) {
  // POST /webhooks/authorize-net — real event delivery target. Register this
  // exact path (with the deployed Worker's origin — see
  // docs/worker-endpoints.md) in Authorize.net's Merchant Interface under
  // both the sandbox and production accounts; both point at the same URL.
  //
  // Flow: read raw body -> verify X-Anet-Signature against every configured
  // key -> best-effort parse notificationId/eventType (tolerate malformed
  // JSON rather than fail the request) -> log the delivery (D1/KV) -> always
  // acknowledge with HTTP 200. The 200-regardless-of-outcome behavior is
  // required by Authorize.net's retry contract (see utils/webhookSignature.js
  // and the accompanying comment below); the signature result is recorded,
  // not surfaced as an error status.
  app.post('/webhooks/authorize-net', async (c) => {
    const env = c.env || {};
    const legacyDetails = getLegacyCredentialErrorDetails(env);
    if (legacyDetails.legacyKeysDetected.length > 0) {
      return fail(
        c,
        'LEGACY_CREDENTIAL_KEYS_DETECTED',
        'Legacy Authorize.net secret names are configured. Rename them to canonical ANET_*_CAS/PROD names before retrying.',
        500,
        legacyDetails
      );
    }

    const receivedAt = new Date().toISOString();
    const signatureCandidates = resolveWebhookSignatureCandidates(env);

    try {
      const rawBody = await c.req.text();
      const signatureHeader = c.req.header('x-anet-signature') || c.req.header('X-Anet-Signature');
      const { present, valid, reason, matchedLabel } = await verifyWebhookSignatureAnyKey(
        signatureHeader,
        rawBody,
        signatureCandidates
      );

      let notificationId = null;
      let eventType = null;
      try {
        const parsed = rawBody ? JSON.parse(rawBody) : {};
        notificationId = parsed.notificationId || null;
        eventType = parsed.eventType || null;
      } catch (parseErr) {
        logWarn('webhook-events', 'Non-JSON webhook payload received', { error: String(parseErr) });
      }

      await insertEvent(env, {
        notificationId,
        eventType,
        source: 'live',
        signaturePresent: present,
        signatureValid: valid,
        credentialSet: valid ? matchedLabel : null,
        httpStatus: 200,
        rawPayload: rawBody,
        errorMessage: valid ? null : reason,
        receivedAt,
      });

      // Authorize.net requires HTTP 200 to acknowledge receipt; any other status
      // triggers retries. Always return 200 here regardless of signature outcome
      // so real delivery retries aren't triggered by a misconfigured signature key —
      // the signature result is still recorded above for the health/activity view.
      return ok(c, {
        accepted: true,
        notificationId,
        eventType,
        signaturePresent: present,
        signatureValid: valid,
        matchedCredentialSet: valid ? matchedLabel : null,
      });
    } catch (err) {
      logError('webhook-events', 'Failed to process webhook delivery', { error: String(err) });
      await insertEvent(env, {
        source: 'live',
        signaturePresent: false,
        signatureValid: false,
        httpStatus: 200,
        rawPayload: null,
        errorMessage: 'WEBHOOK_PROCESSING_ERROR',
        receivedAt,
      });
      return ok(c, { accepted: false, error: 'WEBHOOK_PROCESSING_ERROR' });
    }
  });

  // GET /webhooks/events — recent activity for the dashboard table.
  // Query params: `limit` (1-100, default 25), `source` (optional filter; in
  // practice only 'live' events exist — see queryRecentEvents above),
  // `credentialSet` (CAS/PROD/LEGACY — the "Environment" filter), `eventType`
  // (exact match — the "Event type" filter).
  app.get('/webhooks/events', async (c) => {
    const env = c.env || {};
    try {
      const url = new URL(c.req.url);
      const limit = url.searchParams.get('limit');
      const source = url.searchParams.get('source') || undefined;
      const credentialSet = url.searchParams.get('credentialSet') || undefined;
      const eventType = url.searchParams.get('eventType') || undefined;
      const events = await queryRecentEvents(env, { limit, source, credentialSet, eventType });
      return ok(c, { events });
    } catch (err) {
      logError('webhook-events', 'Failed to list webhook events', { error: String(err) });
      return fail(c, 'INTERNAL_ERROR', 'Failed to list webhook events', 500);
    }
  });

  // GET /webhooks/event-types — distinct event types seen so far, for
  // populating the dashboard's "Event type" filter dropdown.
  app.get('/webhooks/event-types', async (c) => {
    const env = c.env || {};
    try {
      const eventTypes = await listDistinctEventTypes(env);
      return ok(c, { eventTypes });
    } catch (err) {
      logError('webhook-events', 'Failed to list distinct event types', { error: String(err) });
      return fail(c, 'INTERNAL_ERROR', 'Failed to list distinct event types', 500);
    }
  });

  // GET /webhooks/health — summary status for the dashboard header.
  app.get('/webhooks/health', async (c) => {
    const env = c.env || {};
    try {
      const health = await computeHealth(env);
      return ok(c, health);
    } catch (err) {
      logError('webhook-events', 'Failed to compute webhook health', { error: String(err) });
      return fail(c, 'INTERNAL_ERROR', 'Failed to compute webhook health', 500);
    }
  });
}

import { fail, ok } from '../utils/httpResponse.js';
import { logWarn, logError } from '../utils/safeLogger.js';
import { verifyWebhookSignatureAnyKey } from '../utils/webhookSignature.js';
import { resolveWebhookSignatureKeys } from '../utils/authorizeNetCredentials.js';

const KV_EVENTS_KEY = 'webhook-events:recent';
const KV_EVENTS_LIMIT = 100;

// This Worker URL is shared by both the Authorize.net sandbox and production
// webhook dashboards (one deployed endpoint, one URL to register in both
// places), so every configured signature key (CAS and PROD) is a valid match —
// not just the one matching this deployment's own AUTHORIZE_NET_ENVIRONMENT.
function resolveWebhookSignatureCandidates(env) {
  return resolveWebhookSignatureKeys(env || {});
}

function truncatePayload(rawBody, maxLength = 8000) {
  if (typeof rawBody !== 'string') return rawBody;
  return rawBody.length > maxLength ? `${rawBody.slice(0, maxLength)}…[truncated]` : rawBody;
}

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

async function queryRecentEvents(env, { limit = 25, source } = {}) {
  const cappedLimit = Math.min(Math.max(Number(limit) || 25, 1), 100);

  if (env.APT_ANET_INTEGRATION_D1) {
    const clauses = [];
    const params = [];
    if (source) {
      clauses.push('source = ?');
      params.push(source);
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
    return events.filter((e) => !source || e.source === source).slice(0, cappedLimit);
  }

  return [];
}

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

// Authorize.net Webhooks (event notification service) receiver and activity log.
// Not tied to any single integration method — any UI or API action that triggers
// a subscribed Authorize.net event type can deliver here. One shared Worker URL
// serves both the Authorize.net sandbox and production dashboards; the matched
// credential set (CAS/PROD/LEGACY) is recorded per event so activity can be told
// apart by environment even though they share one endpoint.
export function registerWebhookEventRoutes(app) {
  // POST /webhooks/authorize-net — real event delivery target.
  app.post('/webhooks/authorize-net', async (c) => {
    const env = c.env || {};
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
  app.get('/webhooks/events', async (c) => {
    const env = c.env || {};
    try {
      const url = new URL(c.req.url);
      const limit = url.searchParams.get('limit');
      const source = url.searchParams.get('source') || undefined;
      const events = await queryRecentEvents(env, { limit, source });
      return ok(c, { events });
    } catch (err) {
      logError('webhook-events', 'Failed to list webhook events', { error: String(err) });
      return fail(c, 'INTERNAL_ERROR', 'Failed to list webhook events', 500);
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

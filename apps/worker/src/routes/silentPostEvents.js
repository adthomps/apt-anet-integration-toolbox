// Silent Post activity summary feed — read-only companion to the Silent Post
// receiver in src/silent.js, which is what actually writes to
// `silent_post_events` (see migrations 007 and 008) on every delivery.
//
// This is deliberately the lighter sibling of the Authorize.net Webhooks
// activity feed (routes/webhookEvents.js): date, transaction ID, response
// code/status, matched credential set (CAS/PROD), and a handful of response
// detail fields (auth code, masked account number/type) for the dashboard's
// expandable rows — no full raw payload, since Silent Post deliveries are
// unsigned and there's less value in retaining the whole thing (see
// apps/web/src/pages/SilentPostActivityPage.tsx for the dashboard). Storage
// follows the same D1-preferred, KV-fallback pattern as the rest of this
// Worker.
import { fail, ok } from '../utils/httpResponse.js';
import { logError, logWarn } from '../utils/safeLogger.js';

const KV_SILENT_POST_EVENTS_KEY = 'silent-post-events:recent';
const KV_SILENT_POST_EVENTS_LIMIT = 100;

// Reads the most recent Silent Post summary rows, newest first. `limit` is
// clamped to [1, 100], mirroring queryRecentEvents in routes/webhookEvents.js.
// Unlike that function there's no `source` filter — every row here already
// represents one real Silent Post delivery, so there's nothing to filter by.
async function queryRecentSilentPostEvents(env, { limit = 25 } = {}) {
  const cappedLimit = Math.min(Math.max(Number(limit) || 25, 1), 100);

  if (env.APT_ANET_INTEGRATION_D1) {
    const res = await env.APT_ANET_INTEGRATION_D1
      .prepare('SELECT * FROM silent_post_events ORDER BY received_at DESC, id DESC LIMIT ?')
      .bind(cappedLimit)
      .all();
    return res && res.results ? res.results : [];
  }

  if (env.APT_ANET_INTEGRATION_KV) {
    const raw = await env.APT_ANET_INTEGRATION_KV.get(KV_SILENT_POST_EVENTS_KEY);
    const events = raw ? JSON.parse(raw) : [];
    return events.slice(0, cappedLimit);
  }

  return [];
}

// Summarizes activity for the dashboard's status card: the most recent
// delivery timestamp and a 24h event count, mirroring the shape of the
// Authorize.net Webhooks health summary (computeHealth in
// routes/webhookEvents.js). There's no signature to fail, so instead of
// "signature failures" this tracks `errorsLast24h` — deliveries whose
// response_code mapped to `status: 'error'` (an anomaly, unlike an ordinary
// decline) — as the closest equivalent anomaly signal. Status is
// 'unknown' if no delivery has ever been recorded, 'degraded' if there's
// been at least one error in the last 24h, 'healthy' otherwise.
async function computeSilentPostHealth(env) {
  if (!env.APT_ANET_INTEGRATION_D1 && !env.APT_ANET_INTEGRATION_KV) {
    return {
      status: 'unknown',
      reason: 'NO_STORAGE_CONFIGURED',
      lastEventAt: null,
      eventsLast24h: 0,
      errorsLast24h: 0,
    };
  }

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  if (env.APT_ANET_INTEGRATION_D1) {
    try {
      const [lastRow] = (
        await env.APT_ANET_INTEGRATION_D1
          .prepare('SELECT received_at FROM silent_post_events ORDER BY received_at DESC LIMIT 1')
          .all()
      ).results || [];

      const [{ count: eventsLast24h } = { count: 0 }] = (
        await env.APT_ANET_INTEGRATION_D1
          .prepare('SELECT COUNT(*) as count FROM silent_post_events WHERE received_at >= ?')
          .bind(since)
          .all()
      ).results || [];

      const [{ count: errorsLast24h } = { count: 0 }] = (
        await env.APT_ANET_INTEGRATION_D1
          .prepare("SELECT COUNT(*) as count FROM silent_post_events WHERE status = 'error' AND received_at >= ?")
          .bind(since)
          .all()
      ).results || [];

      let status = 'unknown';
      if (lastRow) {
        status = Number(errorsLast24h) > 0 ? 'degraded' : 'healthy';
      }

      return {
        status,
        reason: null,
        lastEventAt: lastRow ? lastRow.received_at : null,
        eventsLast24h: Number(eventsLast24h) || 0,
        errorsLast24h: Number(errorsLast24h) || 0,
      };
    } catch (dbErr) {
      logWarn('silent-post-events', 'D1 health query failed', { error: String(dbErr) });
      return {
        status: 'unknown',
        reason: 'DB_QUERY_FAILED',
        lastEventAt: null,
        eventsLast24h: 0,
        errorsLast24h: 0,
      };
    }
  }

  // KV fallback: derive the same summary from the recent-events list.
  const events = await queryRecentSilentPostEvents(env, { limit: KV_SILENT_POST_EVENTS_LIMIT });
  const recentEvents = events.filter((e) => (e.received_at ?? e.receivedAt) >= since);
  const errors = recentEvents.filter((e) => e.status === 'error');

  return {
    status: events.length === 0 ? 'unknown' : (errors.length > 0 ? 'degraded' : 'healthy'),
    reason: null,
    lastEventAt: events[0] ? events[0].received_at || events[0].receivedAt : null,
    eventsLast24h: recentEvents.length,
    errorsLast24h: errors.length,
  };
}

// Registers the two routes described in the file header above.
export function registerSilentPostEventRoutes(app) {
  // GET /silent-post/events — recent activity summary for the dashboard
  // table. Query param: `limit` (1-100, default 25).
  app.get('/silent-post/events', async (c) => {
    const env = c.env || {};
    try {
      const url = new URL(c.req.url);
      const limit = url.searchParams.get('limit');
      const events = await queryRecentSilentPostEvents(env, { limit });
      return ok(c, { events });
    } catch (err) {
      logError('silent-post-events', 'Failed to list silent post events', { error: String(err) });
      return fail(c, 'INTERNAL_ERROR', 'Failed to list silent post events', 500);
    }
  });

  // GET /silent-post/health — summary status for the dashboard header
  // (last event time, events in the last 24h, errors in the last 24h).
  app.get('/silent-post/health', async (c) => {
    const env = c.env || {};
    try {
      const health = await computeSilentPostHealth(env);
      return ok(c, health);
    } catch (err) {
      logError('silent-post-events', 'Failed to compute silent post health', { error: String(err) });
      return fail(c, 'INTERNAL_ERROR', 'Failed to compute silent post health', 500);
    }
  });
}

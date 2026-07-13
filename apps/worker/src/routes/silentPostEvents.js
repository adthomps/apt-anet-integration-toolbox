// Silent Post activity summary feed — read-only companion to the Silent Post
// receiver in src/silent.js, which is what actually writes to
// `silent_post_events` (see migration 007) on every delivery.
//
// This is deliberately the lighter sibling of the Authorize.net Webhooks
// activity feed (routes/webhookEvents.js): date, transaction ID, response
// code, and matched credential set (CAS/PROD) only, with no full payload or
// expandable row detail in the dashboard
// (apps/web/src/pages/SilentPostActivityPage.tsx). Storage follows the same
// D1-preferred, KV-fallback pattern as the rest of this Worker.
import { fail, ok } from '../utils/httpResponse.js';
import { logError } from '../utils/safeLogger.js';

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

// Registers the single route described in the file header above.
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
}

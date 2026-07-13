import { fail, ok } from '../utils/httpResponse.js';
import { logError } from '../utils/safeLogger.js';

const KV_SILENT_POST_EVENTS_KEY = 'silent-post-events:recent';
const KV_SILENT_POST_EVENTS_LIMIT = 100;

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

// Recent-activity summary feed for Silent Post deliveries. Deliberately
// lighter than the Authorize.net Webhooks activity feed: date, transaction
// id, response code, and matched credential set (CAS/PROD) only — no full
// payload or expandable detail.
export function registerSilentPostEventRoutes(app) {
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

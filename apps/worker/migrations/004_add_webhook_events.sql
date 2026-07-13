-- Webhook event activity log for Authorize.net event notifications (Webhooks API).
-- Independent of any single integration method — webhooks can fire from any
-- action (UI or API) that triggers a subscribed Authorize.net event type.
--
-- source: 'live' for real Authorize.net deliveries. A 'self_test' source was
-- originally planned for synthetic reachability checks the Worker would send
-- to itself, but that self-test feature was removed (see
-- src/routes/webhookEvents.js) before it shipped, so 'self_test' never
-- actually appears in this column — 'live' is the only value in practice.
--
-- See migration 006 for the later-added credential_set column, which records
-- which signature key (CAS/PROD) matched a delivery — needed because one
-- shared Worker URL serves both Authorize.net sandbox and production
-- webhook dashboards.

CREATE TABLE IF NOT EXISTS webhook_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  notification_id TEXT,
  event_type TEXT,
  source TEXT NOT NULL DEFAULT 'live',
  signature_present BOOLEAN DEFAULT 0,
  signature_valid BOOLEAN,
  http_status INTEGER,
  payload JSON,
  error_message TEXT,
  received_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_webhook_events_received_at ON webhook_events (received_at);
CREATE INDEX IF NOT EXISTS idx_webhook_events_source ON webhook_events (source);

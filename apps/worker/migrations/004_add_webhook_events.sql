-- Webhook event activity log for Authorize.net event notifications (Webhooks API).
-- Independent of any single integration method — webhooks can fire from any
-- action (UI or API) that triggers a subscribed Authorize.net event type.
--
-- source: 'live' for real Authorize.net deliveries, 'self_test' for synthetic
-- reachability checks the Worker sends to itself.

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

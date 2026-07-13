-- Append-only summary log of Silent Post deliveries, separate from
-- pending_payments (which is upserted/overwritten per reference_id/transId).
-- Powers a "recent activity" summary view analogous to the webhook events
-- feed, but intentionally lighter: date, transaction id, response code, and
-- which credential set (CAS/PROD) the delivery matched -- not full payload
-- detail.
--
-- credential_set is determined by matching the delivery's x_login field
-- against the configured ANET__API_LOGIN_ID_CAS / ANET__API_LOGIN_ID_PROD
-- values, since Silent Post (unlike webhooks) carries no signature header to
-- verify -- x_login is the only field in the payload that ties a delivery
-- back to a specific credential set.

CREATE TABLE IF NOT EXISTS silent_post_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference_id TEXT,
  trans_id TEXT,
  response_code TEXT,
  credential_set TEXT,
  received_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_silent_post_events_received_at ON silent_post_events (received_at DESC);

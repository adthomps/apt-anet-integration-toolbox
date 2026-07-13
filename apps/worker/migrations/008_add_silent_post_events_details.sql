-- Adds response-detail columns to silent_post_events so the activity
-- dashboard can support expandable rows (matching the Authorize.net Webhooks
-- activity feed's expand-on-click pattern), and adds an index to support the
-- new health/status summary (last event time, events in the last 24h).
--
-- Unlike webhook_events, this still does NOT store a full raw payload —
-- Silent Post deliveries are form-encoded and unsigned, so there's less
-- value (and more exposure) in retaining the whole thing. These are the
-- specific response fields silent.js already parses out of every delivery,
-- just not persisted to the activity log until now.

ALTER TABLE silent_post_events ADD COLUMN status TEXT;
ALTER TABLE silent_post_events ADD COLUMN auth_code TEXT;
ALTER TABLE silent_post_events ADD COLUMN account_number TEXT;
ALTER TABLE silent_post_events ADD COLUMN account_type TEXT;

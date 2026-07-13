-- Tracks which credential set (CAS/PROD/LEGACY) matched an incoming webhook's
-- signature. Needed because one shared Worker URL serves both Authorize.net
-- sandbox and production webhook dashboards, so the activity feed needs its own
-- way to tell environments apart per event (previously this was hacked into
-- error_message as "MATCHED_CAS"/"MATCHED_PROD"; this column replaces that).

ALTER TABLE webhook_events ADD COLUMN credential_set TEXT;

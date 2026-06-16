-- Add columns to store gateway responses for pending_payments
ALTER TABLE pending_payments ADD COLUMN gateway_response TEXT;
ALTER TABLE pending_payments ADD COLUMN gateway_transaction_id TEXT;
ALTER TABLE pending_payments ADD COLUMN gateway_response_code TEXT;
ALTER TABLE pending_payments ADD COLUMN gateway_auth_code TEXT;
ALTER TABLE pending_payments ADD COLUMN gateway_account_number TEXT;
ALTER TABLE pending_payments ADD COLUMN gateway_account_type TEXT;
ALTER TABLE pending_payments ADD COLUMN updated_at TEXT;

-- Allow orphan transactions (transactions without a prior reference_id)
-- This enables logging of SIM/DPM and other gateway responses that arrive via silent post
-- without a pre-existing pending_payments record

-- SQLite doesn't support ALTER COLUMN, so we need to recreate the table
-- First, create the new table with the modified schema
CREATE TABLE pending_payments_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference_id TEXT UNIQUE,
  customer_info JSON,
  amount REAL NOT NULL,
  create_profile BOOLEAN DEFAULT 0,
  status TEXT DEFAULT 'pending',
  gateway_response TEXT,
  gateway_transaction_id TEXT,
  gateway_response_code TEXT,
  gateway_auth_code TEXT,
  gateway_account_number TEXT,
  gateway_account_type TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT
);

-- Copy data from old table to new table
INSERT INTO pending_payments_new 
  SELECT * FROM pending_payments;

-- Drop old table
DROP TABLE pending_payments;

-- Rename new table to original name
ALTER TABLE pending_payments_new RENAME TO pending_payments;

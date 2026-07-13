-- customer_profiles was missing `last_used_at`, which apps/worker/src/routes/acceptCustomer.js's
-- INSERT has always written on profile creation. Without this column, every insert threw and was
-- silently caught (logWarn only), so customer_profiles never actually got populated even though
-- the real Authorize.net CIM profile was created successfully.

ALTER TABLE customer_profiles ADD COLUMN last_used_at TEXT;

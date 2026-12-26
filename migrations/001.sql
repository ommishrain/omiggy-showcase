CREATE TABLE IF NOT EXISTS omiggy_app_identity (id TEXT PRIMARY KEY, purpose TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS omiggy_fee_orders (
 id TEXT PRIMARY KEY,
 token_hash TEXT NOT NULL UNIQUE,
 request_id TEXT NOT NULL UNIQUE,
 amount_paise INTEGER NOT NULL CHECK(amount_paise=500),
 reference_total_paise INTEGER NOT NULL CHECK(reference_total_paise>=0),
 status TEXT NOT NULL CHECK(status IN ('awaiting_payment','pending_review','confirmed','rejected')),
 payment_reference TEXT UNIQUE,
 created_at BIGINT NOT NULL,
 submitted_at BIGINT,
 reviewed_at BIGINT,
 staff_review_note TEXT
);
CREATE TABLE IF NOT EXISTS omiggy_staff_sessions (
 token_hash TEXT PRIMARY KEY, expires_at BIGINT NOT NULL
);
CREATE TABLE IF NOT EXISTS omiggy_limits (
 bucket TEXT PRIMARY KEY, window_start BIGINT NOT NULL, attempts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS omiggy_fee_status_idx ON omiggy_fee_orders(status,created_at);

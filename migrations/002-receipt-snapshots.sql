CREATE TABLE IF NOT EXISTS omiggy_fee_receipts (
 order_id TEXT PRIMARY KEY REFERENCES omiggy_fee_orders(id) ON DELETE CASCADE,
 snapshot_json TEXT NOT NULL,
 created_at BIGINT NOT NULL
);

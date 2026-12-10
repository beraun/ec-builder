DROP TABLE entries;
--> statement-breakpoint
CREATE TABLE char_progress (
  char_key TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pendiente',
  my_text TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE product_progress (
  product_id TEXT PRIMARY KEY,
  my_text TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL
);

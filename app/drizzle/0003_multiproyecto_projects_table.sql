CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  org TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE char_progress_new (
  project_id TEXT NOT NULL,
  char_key TEXT NOT NULL,
  product_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pendiente',
  my_text TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (project_id, char_key)
);
--> statement-breakpoint
INSERT INTO char_progress_new (project_id, char_key, product_id, status, my_text, note, updated_at)
SELECT 'proyecto-inicial', char_key, product_id, status, my_text, note, updated_at FROM char_progress;
--> statement-breakpoint
DROP TABLE char_progress;
--> statement-breakpoint
ALTER TABLE char_progress_new RENAME TO char_progress;
--> statement-breakpoint
CREATE TABLE product_progress_new (
  project_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  my_text TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (project_id, product_id)
);
--> statement-breakpoint
INSERT INTO product_progress_new (project_id, product_id, my_text, updated_at)
SELECT 'proyecto-inicial', product_id, my_text, updated_at FROM product_progress;
--> statement-breakpoint
DROP TABLE product_progress;
--> statement-breakpoint
ALTER TABLE product_progress_new RENAME TO product_progress;

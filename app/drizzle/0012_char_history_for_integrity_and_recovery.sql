CREATE TABLE `char_history` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `project_id` text NOT NULL,
  `char_key` text NOT NULL,
  `product_id` text NOT NULL,
  `status` text NOT NULL DEFAULT 'pendiente',
  `my_text` text NOT NULL DEFAULT '',
  `note` text NOT NULL DEFAULT '',
  `origin` text NOT NULL DEFAULT 'edicion',
  `created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `char_history_proj_char_idx` ON `char_history` (`project_id`, `char_key`, `id`);
--> statement-breakpoint
ALTER TABLE `char_progress` ADD COLUMN `origin` text DEFAULT 'edicion' NOT NULL;

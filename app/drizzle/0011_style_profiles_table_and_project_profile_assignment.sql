CREATE TABLE `style_profiles` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL,
  `builtin` integer NOT NULL DEFAULT 0,
  `config` text NOT NULL DEFAULT '{}',
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `projects` ADD COLUMN `profile_id` text DEFAULT '' NOT NULL;

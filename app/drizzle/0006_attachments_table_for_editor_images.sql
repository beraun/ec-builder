CREATE TABLE IF NOT EXISTS `attachments` (
  `id` text PRIMARY KEY NOT NULL,
  `project_id` text NOT NULL,
  `scope` text NOT NULL,
  `ref_key` text NOT NULL,
  `blob_key` text NOT NULL,
  `name` text NOT NULL DEFAULT '',
  `mime` text NOT NULL DEFAULT '',
  `created_at` integer NOT NULL
);

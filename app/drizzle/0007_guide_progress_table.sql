CREATE TABLE `guide_progress` (
	`project_id` text NOT NULL,
	`item_key` text NOT NULL,
	`status` text DEFAULT 'pendiente' NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`project_id`, `item_key`)
);

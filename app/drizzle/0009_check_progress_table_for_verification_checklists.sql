CREATE TABLE `check_progress` (
	`project_id` text NOT NULL,
	`char_key` text NOT NULL,
	`item_index` integer NOT NULL,
	`checked` integer DEFAULT 0 NOT NULL,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`project_id`, `char_key`, `item_index`)
);

CREATE TABLE `wdb_record` (
	`record_id` text(36) PRIMARY KEY NOT NULL,
	`server_id` text(36) NOT NULL,
	`action_type` text NOT NULL,
	`tag` text,
	`remark` text,
	`before_data` text,
	`after_data` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`server_id`) REFERENCES `server_config`(`server_id`) ON UPDATE no action ON DELETE no action
);

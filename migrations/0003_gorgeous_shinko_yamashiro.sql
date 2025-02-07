CREATE TABLE `wdb_dummy` (
	`dummy_id` text(36) PRIMARY KEY NOT NULL,
	`server_id` text(36) NOT NULL,
	`account` text NOT NULL,
	`auto_login` integer DEFAULT false,
	`default_gid` text(36),
	FOREIGN KEY (`server_id`) REFERENCES `server_config`(`server_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
ALTER TABLE `wdb_store_config` ADD `aaa_port` integer;
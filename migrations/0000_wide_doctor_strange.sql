CREATE TABLE `app_config` (
	`config_id` text(36) PRIMARY KEY NOT NULL,
	`name` text,
	`value` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `app_config_name_unique` ON `app_config` (`name`);--> statement-breakpoint
CREATE TABLE `wdb_store_config` (
	`db_id` text(36) PRIMARY KEY NOT NULL,
	`port` integer NOT NULL,
	`username` text NOT NULL,
	`password` text NOT NULL,
	`sdk` text NOT NULL,
	`adb` text NOT NULL,
	`ddb` text,
	`ldb` text,
	`mdb` text,
	`gddb` text,
	`gsdb` text,
	`sdb` text,
	`sldb` text,
	`tdb` text,
	`dist` text
);
--> statement-breakpoint
CREATE TABLE `server_config` (
	`server_id` text(36) PRIMARY KEY NOT NULL,
	`server_name` text NOT NULL,
	`server_host` text NOT NULL,
	`db_id` text(36) NOT NULL,
	`etc_dir` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`db_id`) REFERENCES `wdb_store_config`(`db_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `server_config_server_name_unique` ON `server_config` (`server_name`);
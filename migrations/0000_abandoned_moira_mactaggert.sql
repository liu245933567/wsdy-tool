CREATE TABLE `config` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text,
	`value` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `config_name_unique` ON `config` (`name`);--> statement-breakpoint
CREATE TABLE `server_config` (
	`server_id` text PRIMARY KEY NOT NULL,
	`server_name` text NOT NULL,
	`server_host` text NOT NULL,
	`db_port` integer NOT NULL,
	`db_user` text NOT NULL,
	`db_password` text NOT NULL,
	`db_sdk` text NOT NULL,
	`db_adb` text NOT NULL,
	`etc_dir` text NOT NULL,
	`created_at` text,
	`updated_at` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `server_config_server_name_unique` ON `server_config` (`server_name`);
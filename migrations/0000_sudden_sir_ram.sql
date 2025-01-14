CREATE TABLE `config` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text,
	`value` text
);
--> statement-breakpoint
CREATE TABLE `dummy` (
	`id` text PRIMARY KEY NOT NULL,
	`server_id` text,
	FOREIGN KEY (`server_id`) REFERENCES `server_config`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `server_config` (
	`id` text PRIMARY KEY NOT NULL,
	`server_name` text,
	`server_host` text,
	`db_port` integer,
	`db_user` text,
	`db_password` text,
	`db_sdk` text,
	`db_adb` text,
	`etc_dir` text
);

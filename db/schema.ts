import { int, sqliteTable, text } from "drizzle-orm/sqlite-core";

/**
 * 项目配置库
 */
export const config = sqliteTable("config", {
  id: text("id").primaryKey(),
  name: text("name"),
  value: text("value"),
});

export const serverConfig = sqliteTable("server_config", {
  id: text("id").primaryKey(),
  serverName: text("server_name"),
  serverHost: text("server_host"),
  dbPort: int("db_port"),
  dbUser: text("db_user"),
  dbPassword: text("db_password"),
  dbSdk: text("db_sdk"),
  dbAdb: text("db_adb"),
  etcDir: text("etc_dir"),
});

export const dummy = sqliteTable("dummy", {
  id: text("id").primaryKey(),
  serverId: text("server_id").references(() => serverConfig.id),
});

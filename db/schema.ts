import { randomUUID } from "crypto";
import { int, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";

/**
 * 项目配置库
 */
export const config = sqliteTable("config", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  name: text("name").unique(),
  value: text("value"),
});

export const serverConfig = sqliteTable("server_config", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  /** 服务器名称 */
  serverName: text("server_name").unique().notNull(),
  /** 服务器地址 */
  serverHost: text("server_host").notNull(),
  /** 数据库端口 */
  dbPort: int("db_port").notNull(),
  /** 数据库用户名 */
  dbUser: text("db_user").notNull(),
  /** 数据库密码 */
  dbPassword: text("db_password").notNull(),
  /** 数据库sdk */
  dbSdk: text("db_sdk").notNull(),
  /** 数据库adb */
  dbAdb: text("db_adb").notNull(),
  /** etc 目录配置 */
  etcDir: text("etc_dir").notNull(),
  /** 创建时间 */
  createdAt: text("created_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
  /** 更新时间 */
  updatedAt: text("updated_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

export const createServerConfigSchema = createInsertSchema(serverConfig, {});

export const dummy = sqliteTable("dummy", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  serverId: text("server_id").references(() => serverConfig.id),
});

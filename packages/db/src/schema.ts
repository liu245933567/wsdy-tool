import { randomUUID } from 'crypto';
import { relations } from 'drizzle-orm';
import { int, sqliteTable, text } from 'drizzle-orm/sqlite-core';

/**
 * 项目配置库
 */
export const AppConfig = sqliteTable('app_config', {
  configId: text('config_id', { length: 36 })
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  name: text('name').unique(),
  value: text('value'),
});

/**
 * 服务器配置
 */
export const ServerConfig = sqliteTable('server_config', {
  serverId: text('server_id', { length: 36 })
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  /** 服务器名称 */
  serverName: text('server_name').unique().notNull(),
  /** 服务器地址 */
  serverHost: text('server_host').notNull(),
  /** 数据库配置 */
  dbId: text('db_id', { length: 36 })
    .notNull()
    .references(() => DatabaseStoreConfig.dbId),
  /** etc 目录配置 */
  etcDir: text('etc_dir'),
  createdAt: int('created_at', { mode: 'timestamp' }) // 使用时间戳类型
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: int('updated_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
});

/**
 * 数据库配置
 */
export const DatabaseStoreConfig = sqliteTable('wdb_store_config', {
  dbId: text('db_id', { length: 36 })
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  /** 数据库端口 */
  port: int('port').notNull(),
  /** 数据库用户名 */
  username: text('username').notNull(),
  /** 数据库密码 */
  password: text('password').notNull(),
  /** 数据库sdk */
  sdk: text('sdk').notNull(),
  /** 数据库adb */
  adb: text('adb').notNull(),
  /** 数据库ddb */
  ddb: text('ddb'),
  /** 数据库ldb */
  ldb: text('ldb'),
  /** 数据库mdb */
  mdb: text('mdb'),
  /** 数据库gddb */
  gddb: text('gddb'),
  /** 数据库gsdb */
  gsdb: text('gsdb'),
  /** 数据库sdb */
  sdb: text('sdb'),
  /** 数据库sldb */
  sldb: text('sldb'),
  /** 数据库tdb */
  tdb: text('tdb'),
  /** 区组名 */
  dist: text('dist'),
  aaaPort: int('aaa_port'),
});

export const ServerConfigRelations = relations(ServerConfig, ({ one }) => ({
  dbConfig: one(DatabaseStoreConfig, {
    fields: [ServerConfig.dbId],
    references: [DatabaseStoreConfig.dbId],
  }),
}));

/**
 * 用户表
 */
export const User = sqliteTable('user', {
  userId: text('user_id', { length: 36 })
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  email: text('email').unique().notNull(),
  password: text('password').notNull(),
  createdAt: int('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: int('updated_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
});

/**
 * 操作日志
 */
export const WdbRecord = sqliteTable('wdb_record', {
  recordId: text('record_id', { length: 36 })
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  serverId: text('server_id', { length: 36 })
    .notNull()
    .references(() => ServerConfig.serverId),
  actionType: text('action_type', {
    enum: [
      'UPDATA_USER_DATA',
      'UPDATA_USER_CARRY',
      'CREATE_MAIL',
      'DELETE_MAIL',
      'CLEAN_TABLE',
    ],
  }).notNull(),
  /** 所操作 对象 gid account */
  tag: text('tag'),
  /** 备注 */
  remark: text('remark'),
  /** 操作前数据 */
  beforeData: text('before_data'),
  /** 操作后数据 */
  afterData: text('after_data'),
  createdAt: int('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const WdDummy = sqliteTable('wdb_dummy', {
  dummyId: text('dummy_id', { length: 36 })
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  serverId: text('server_id', { length: 36 })
    .notNull()
    .references(() => ServerConfig.serverId),
  account: text('account').notNull(),
  /** 是否启动时自动登录 */
  autoLogin: int('auto_login', { mode: 'boolean' }).default(false),
  /** 默认登录的 gid */
  defaultGid: text('default_gid', { length: 36 }),
  /** 默认登录的角色名 */
  defaultRoleName: text('default_role_name'),
});

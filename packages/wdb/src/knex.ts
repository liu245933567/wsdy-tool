import knex from 'knex';

export interface WdKnexConnectionConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  dbMap: Partial<{
    sdk: string;
    adb: string;
    ddb: string;
    ldb: string;
    mdb: string;
    gddb: string;
    gsdb: string;
    sdb: string;
    sldb: string;
    tdb: string;
  }>;
}

class WdKnexConnectionCache {
  static getDbHash = (connection: knex.Knex.MySql2ConnectionConfig) => {
    const { host, port, user, password, database } = connection;

    if (!host || !user || !password || !port || !database) {
      throw new Error('请配置数据库连接信息');
    }

    return `${host}-${port}-${user}-${password}-${database}`;
  };

  private poolMap = new Map<string, knex.Knex>();

  getKnex(connection: knex.Knex.MySql2ConnectionConfig) {
    const hash = WdKnexConnectionCache.getDbHash(connection);

    if (this.poolMap.has(hash)) {
      return this.poolMap.get(hash)!;
    } else {
      const ins = knex({
        client: 'mysql2',
        connection,
      });

      this.poolMap.set(hash, ins);

      return ins;
    }
  }
}

const cache = new WdKnexConnectionCache();

export class WdKnex {
  constructor(private config: WdKnexConnectionConfig) {}

  /**
   * 获取数据库实际名称
   * @param dbtype
   * @returns `release_adb`
   */
  getDatabaseName(dbtype: keyof WdKnexConnectionConfig['dbMap']) {
    return this.config.dbMap[dbtype];
  }

  useKnex(dbtype: keyof WdKnexConnectionConfig['dbMap']) {
    const { host, port, user, password, dbMap } = this.config;

    return cache.getKnex({
      host,
      port,
      user,
      password,
      database: dbMap[dbtype],
      charset: 'latin1',
    });
  }
}

export const wdKnex = (config: WdKnexConnectionConfig) => new WdKnex(config);

export type QueryBuilder<
  TRecord extends {} = any,
  TResult = any[],
> = knex.Knex.QueryBuilder<TRecord, TResult>;

export type WdKnexIns = InstanceType<typeof WdKnex>;

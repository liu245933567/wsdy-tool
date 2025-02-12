import type {
  AdbConfigEditSchema,
  DatabaseTagSchema,
  MailConfigEditSchema,
} from '@wdt/schema';
import { BaseContent } from '@wdt/wd-content';
import { decodeGb2312, encodeToGb2312 } from '@wdt/wd-utils';

import type { WdKnex } from './knex';
import type { WDBTable } from './table';

/**
 * 获取服务器配置
 */
export const getSerevrConfigService = async (wdKnex: WdKnex) => {
  const adb = wdKnex.useKnex('adb');

  const aaa = await adb<WDBTable.AaaTable>('aaa')
    .select('dist', 'port')
    .first();

  if (!aaa) {
    throw new Error('未找到服务器配置');
  }

  const { dist, port: aaaPort } = aaa;

  const server = await adb<WDBTable.ServerTable>('server')
    .select('port')
    .orderBy('id', 'asc')
    .first();

  if (!server) {
    throw new Error('未找到服务器线路配置');
  }

  const { port: defaultGsPort } = server;

  const configRows = await adb<WDBTable.ConfigTable>('config')
    .select('name', 'value')
    .where('name', 'in', [
      'ADB',
      'DDB',
      'DMDB',
      'GDDB',
      'GSDB',
      'LDB',
      'MDB',
      'SDB',
      'SLDB',
      'TDB',
    ]);

  const getDbname = (name: string) => {
    const row = configRows.find((item) => item.name === name);
    if (!row) {
      return undefined;
    }

    const obj = BaseContent.parse(row.value);

    return obj?.Database as string;
  };

  return {
    dist: decodeGb2312(dist),
    aaaPort,
    defaultGsPort,
    dbDdb: getDbname('DDB'),
    dbLdb: getDbname('LDB'),
    dbMdb: getDbname('MDB'),
    dbGddb: getDbname('GDDB'),
    dbGsdb: getDbname('GSDB'),
    dbSdb: getDbname('SDB'),
    dbSldb: getDbname('SLDB'),
    dbTdb: getDbname('TDB'),
  };
};

/**
 * 查询线路列表
 * @param wdKnex
 * @returns
 */
export const queryGsListService = async (
  wdKnex: WdKnex,
  params?: {
    alias?: string;
  },
) => {
  const adb = wdKnex.useKnex('adb');

  const query = adb<WDBTable.ServerTable>('server')
    .select('port', 'server', 'alias')
    .orderBy('id', 'asc');

  if (params?.alias) {
    query.where('alias', 'like', `%${encodeToGb2312(params.alias)}%`);
  }

  const serverList = await query;

  return serverList.map((item) => {
    return {
      port: item.port,
      server: decodeGb2312(item.server),
      alias: decodeGb2312(item.alias),
    };
  });
};

/**
 * 查询区组名称
 * @param adb
 */
export const queryZoneInfoService = async (wdKnex: WdKnex) => {
  const adb = wdKnex.useKnex('adb');

  const [rows] = await adb.raw<[WDBTable.AaaTable[]]>(
    'SELECT aaa, dist, ip FROM aaa ORDER BY aaa DESC',
  );

  if (!rows || rows.length === 0) {
    throw new Error('未查询到区组配置');
  }

  return rows.map((item) => {
    return {
      ...item,
      dist: decodeGb2312(item.dist),
    };
  });
};

/**
 * 查询服务器指定配置
 * @param adb
 * @param param
 * @returns
 */
export const readAdbConfigService = async (
  wdKnex: WdKnex,
  param: {
    name: string;
  },
) => {
  const adb = wdKnex.useKnex('adb');

  const [rows] = await adb.raw<[WDBTable.ConfigTable[]]>(
    'SELECT value, name FROM config WHERE name = ?',
    [param.name],
  );

  if (!rows || rows.length === 0 || !rows[0]) {
    throw new Error('配置不存在');
  }

  const { value, name } = rows[0];

  return {
    value,
    name,
  };
};

/**
 * 更改服务器指定配置
 * @param adb
 * @param params
 * @returns
 */
export const writeAdbConfigService = async (
  wdKnex: WdKnex,
  params: AdbConfigEditSchema,
) => {
  const adb = wdKnex.useKnex('adb');

  const res = await adb.raw('UPDATE config SET value = ? WHERE name = ?', [
    params.value,
    params.name,
  ]);

  return res;
};

/**
 * 清空表
 * @param wdKnex
 * @param params
 * @returns
 */
export const cleanTableService = async (
  wdKnex: WdKnex,
  params: {
    databaseTag: DatabaseTagSchema;
    tableName: string;
  },
) => {
  const { tableName, databaseTag } = params;
  const db = wdKnex.useKnex(databaseTag);

  const databaseName = wdKnex.getDatabaseName(databaseTag);

  if (tableName === '*') {
    const [tableNameRows = []] = await db.raw<[WDBTable.TableNameTable[]]>(
      'SELECT table_name FROM information_schema.tables WHERE table_schema = ?',
      [databaseName],
    );

    await Promise.all(
      tableNameRows.map((item) =>
        db.raw(`TRUNCATE TABLE \`${item.table_name}\``),
      ),
    );

    return {
      success: true,
    };
  }

  const [rows] = await db.raw<[WDBTable.CountTable[]]>(
    'SELECT COUNT(*) as count FROM information_schema.tables WHERE table_schema = ? AND table_name = ?',
    [databaseName, tableName],
  );

  if (!rows || (rows[0] && rows[0].count === 0)) {
    return {
      success: true,
    };
  }

  await db.raw(`TRUNCATE TABLE \`${tableName}\``);
};

/**
 * 获取上线邮件配置
 * @param wdKnex
 * @returns
 */
export const queryMailConfigService = async (wdKnex: WdKnex) => {
  const ddb = wdKnex.useKnex('ddb');

  const [rows] = await ddb.raw<[WDBTable.MailConfigTable[]]>(
    'SELECT start_time, end_time, mail_title, mail_content, attachment, id FROM mail_config',
  );

  if (!rows?.[0]) {
    throw new Error('mail config not found');
  }

  const {
    mail_content,
    mail_title,
    attachment,
    start_time: startTime,
    end_time: endTime,
    id,
  } = rows[0];

  return {
    data: {
      id,
      message: decodeGb2312(mail_content),
      title: decodeGb2312(mail_title),
      attachment: decodeGb2312(attachment),
      startTime,
      endTime,
    },
  };
};

/**
 * 设置上线邮件配置
 */
export const updateMailConfigService = async (
  wdKnex: WdKnex,
  param: MailConfigEditSchema,
) => {
  const ddb = wdKnex.useKnex('ddb');

  const { id, message, title, attachment, startTime, endTime } = param;

  await ddb.raw(
    'UPDATE mail_config SET mail_title=?, mail_content=?, attachment=?, start_time=?, end_time=? WHERE id=?',
    [
      encodeToGb2312(title),
      encodeToGb2312(message),
      encodeToGb2312(attachment),
      startTime,
      endTime,
      id,
    ],
  );

  return {
    success: true,
  };
};

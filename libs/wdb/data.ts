import { DataRuntimeContent, LoginDataContent } from '@wdt/wd-content';
import { decodeGb2312 } from '@wdt/wd-utils';
import { WdKnex } from './knex';
import { WDBTable } from './table';

/**
 * 查询 gid account 映射
 */
export const queryAccountMapService = async (wdKnex: WdKnex) => {
  const ddb = wdKnex.useKnex('ddb');

  // 查询角色账号
  const accounts = await ddb<WDBTable.LoginDataTable>('login_data').select(
    'name',
    'content'
  );

  const accountMap = accounts.reduce<Record<string, string>>(
    (acc, { name, content }) => {
      const obj = new LoginDataContent(decodeGb2312(content));

      if (obj.gids && obj.gids.length > 0) {
        obj.gids.forEach((gid) => {
          acc[gid] = name;
        });
      }

      return acc;
    },
    {}
  );

  return accountMap;
};

/**
 * 查询角色在线状态映射
 */
export const queryCharOnlineMapService = async (wdKnex: WdKnex) => {
  const ddb = wdKnex.useKnex('ddb');

  // 查询在线角色
  const inLineDatas = await ddb<WDBTable.LoginDataTable>('data')
    .select('content')
    .where('path', 'runtime');

  const inLineMap = inLineDatas.reduce<Record<string, 1>>(
    (acc, { content }) => {
      const ins = new DataRuntimeContent(decodeGb2312(content));

      acc[ins.inLineGid] = 1;
      return acc;
    },
    {}
  );

  return inLineMap;
};

/**
 * 根据 GID 获取账号
 * @param pool
 * @param param
 * @returns
 */
export const queryAccountByGidService = async (
  wdKnex: WdKnex,
  param: {
    gid: string;
  }
) => {
  const ddb = wdKnex.useKnex('ddb');
  const [rows] = await ddb.raw<[WDBTable.LoginDataTable[]]>(
    'SELECT name FROM login_data WHERE content LIKE ?',
    [`%${param.gid}%`]
  );

  return rows?.[0]?.name || '';
};

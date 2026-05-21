import { DataRuntimeContent } from '@wdt/wd-content';
import { decodeGb2312 } from '@wdt/wd-utils';

import type { WdKnex } from './knex';
import type { WDBTable } from './table';

/**
 * 校验角色是否在线
 * @param pool
 * @param param
 * @returns
 */
export const verifyRoleInlineService = async (
  wdKnex: WdKnex,
  param: {
    gid: string;
  },
) => {
  const ddb = wdKnex.useKnex('ddb');

  const [rows] = await ddb.raw<[WDBTable.LoginDataTable[]]>(
    `SELECT path FROM data WHERE path = 'runtime' AND content LIKE '%${param.gid}%'`,
  );

  if (rows && rows.length > 0) {
    throw new Error(`当前角色${param.gid}已在线`);
  }

  return {
    total: 0,
  };
};

/**
 * 校验当前服务器是否有角色在线
 * @param pool
 * @param param
 * @returns
 */
export const verifyAnyInlineService = async (wdKnex: WdKnex) => {
  const ddb = wdKnex.useKnex('ddb');

  const [rows] = await ddb.raw<[WDBTable.LoginDataTable[]]>(
    `SELECT path FROM data WHERE path = 'runtime'`,
  );

  if (rows && rows.length > 0) {
    throw new Error(`当前服务器有角色在线`);
  }

  return {
    success: true,
  };
};

/**
 * 校验账号是否在线
 * @param ddb
 * @param param
 * @returns
 */
export const verifyAccountIsOfflineService = async (
  wdKnex: WdKnex,
  param: {
    account: string;
  },
) => {
  const ddb = wdKnex.useKnex('ddb');

  const [rows] = await ddb.raw<[WDBTable.LoginDataTable[]]>(
    `SELECT name FROM data WHERE path = 'runtime' AND name = ?`,
    [param.account],
  );

  if (rows && rows.length > 0) {
    throw new Error('账号已在线, 请离线后操作');
  }

  return true;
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
    {},
  );

  return inLineMap;
};

/**
 * 查询在线角色信息
 */
export const queryOnlineInfoService = async (wdKnex: WdKnex) => {
  const ddb = wdKnex.useKnex('ddb');

  // 查询在线角色
  const inLineDatas = await ddb<WDBTable.LoginDataTable>('data')
    .select('content', 'name')
    .where('path', 'runtime');

  return inLineDatas.map((item) => {
    const ins = new DataRuntimeContent(decodeGb2312(item.content));

    return {
      account: item.name,
      gid: ins.inLineGid,
      roleName: ins.currentData.active_char,
      ...ins.currentData,
    };
  });
};

/**
 * 清理残留在线数据
 * @param wdKnex
 * @returns
 */
export const clearOnlineDataService = async (wdKnex: WdKnex) => {
  const ddb = wdKnex.useKnex('ddb');

  await ddb('data').where('path', 'runtime').delete();

  return {
    success: true,
  };
};

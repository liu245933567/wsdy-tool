import { WdKnex } from './knex';
import { WDBTable } from './table';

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
  }
) => {
  const ddb = wdKnex.useKnex('ddb');

  const [rows] = await ddb.raw<[WDBTable.LoginDataTable[]]>(
    `SELECT path FROM data WHERE path = 'runtime' AND content LIKE '%${param.gid}%'`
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
    `SELECT path FROM data WHERE path = 'runtime'`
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
  }
) => {
  const ddb = wdKnex.useKnex('ddb');

  const [rows] = await ddb.raw<[WDBTable.LoginDataTable[]]>(
    `SELECT name FROM data WHERE path = 'runtime' AND name = ?`,
    [param.account]
  );

  if (rows && rows.length > 0) {
    throw new Error('账号已在线, 请离线后操作');
  }

  return true;
};

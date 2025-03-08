import { LoginDataContent } from '@wdt/wd-content';
import { decodeGb2312 } from '@wdt/wd-utils';

import type { WdKnex } from './knex';
import type { WDBTable } from './table';

/**
 * 查询 gid account 映射
 */
export const queryAccountMapService = async (wdKnex: WdKnex) => {
  const ddb = wdKnex.useKnex('ddb');

  // 查询角色账号
  const accounts = await ddb<WDBTable.LoginDataTable>('login_data').select(
    'name',
    'content',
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
    {},
  );

  return accountMap;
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
  },
) => {
  const ddb = wdKnex.useKnex('ddb');
  const [rows] = await ddb.raw<[WDBTable.LoginDataTable[]]>(
    'SELECT name FROM login_data WHERE content LIKE ?',
    [`%${param.gid}%`],
  );

  return rows?.[0]?.name || '';
};

/**
 * 查询服务器大屏数据
 */
export const queryGsStatusService = async (wdKnex: WdKnex) => {
  const mdb = wdKnex.useKnex('mdb');
  const sdk = wdKnex.useKnex('sdk');
  const adb = wdKnex.useKnex('adb');
  const ddb = wdKnex.useKnex('ddb');

  const gsStatusList = await mdb<WDBTable.MdbServerStatusTable>('server_status')
    .select(
      'server',
      'gs_status',
      'available',
      'online',
      'max_user',
      'cpu_cost',
    )
    .orderBy('server', 'asc');

  const sdkAccount = await sdk('account').count('account as total').first();

  const adbAccount = await adb('account').count('account as total').first();

  const gidAccount = await ddb('gid_info').count('gid as total').first();

  const chargeOrder = await adb<WDBTable.ChargeOrderTable>('charge_order')
    .sum<{ total: number | null }>('price as total')
    .first();

  const totalOnlineNumber = gsStatusList.reduce(
    (acc, cur) => acc + (cur.online ?? 0),
    0,
  );

  return {
    /** 服务器状态 */
    gsStatusList: gsStatusList
      .filter((i) => i.online)
      .map((item) => ({
        server: decodeGb2312(item.server),
        online: item.online,
      })),
    totalOnlineNumber,
    /** SDK 账号数量 */
    sdkAccountNumber: sdkAccount?.total ?? 0,
    /** 实际账号数量 */
    adbAccountNumber: adbAccount?.total ?? 0,
    /** 角色数量 */
    gidAccountNumber: gidAccount?.total ?? 0,
    /** 充值总额 */
    chargeTotal: chargeOrder?.total ?? 0,
  };
};

import crypto from 'crypto';
import type {
  WdAccountEditableInfoSchema,
  WdAccountInfoSchema,
} from '@wdt/schema';

import type { WdKnex } from './knex';
import type { WDBTable } from './table';
import { verifyAccountIsOfflineService } from './online';
import { getPublicIp } from './utils';

/**
 * 查询所有账号
 */
export const queryAllAccountService = async (
  wdKnex: WdKnex,
): Promise<WdAccountInfoSchema[]> => {
  const sdk = wdKnex.useKnex('sdk');
  const adb = wdKnex.useKnex('adb');

  const sdkAccountRows = await sdk<WDBTable.SdkAccountTable>('account').select(
    'account',
    'pass',
  );

  const adbAccountRows = await adb<WDBTable.AdbAccountTable>('account').select(
    'account',
    'gold_coin',
    'gift_gold_coin',
    'last_login_time',
    'privilege',
  );

  const adbAccountMap = adbAccountRows.reduce<
    Record<
      string,
      Pick<
        WDBTable.AdbAccountTable,
        | 'account'
        | 'gold_coin'
        | 'gift_gold_coin'
        | 'last_login_time'
        | 'privilege'
      >
    >
  >((acc, cur) => {
    const { account } = cur;
    acc[account] = cur;

    return acc;
  }, {});

  return sdkAccountRows.map((item) => {
    const { account: realAccount, pass } = item;

    const account = `110001${realAccount}`;

    const adbAccount = adbAccountMap[account] || {
      gold_coin: 0,
      gift_gold_coin: 0,
      last_login_time: '',
      privilege: 0,
      account: `110001${realAccount}`,
    };

    return {
      account,
      realAccount,
      password: pass,
      goldCoin: adbAccount.gold_coin,
      giftGoldCoin: adbAccount.gift_gold_coin,
      goldCoinTotal: adbAccount.gold_coin + adbAccount.gift_gold_coin,
      lastLoginTime: adbAccount.last_login_time,
      privilege: adbAccount.privilege,
      notInit: !adbAccountMap[account],
    };
  });
};

/**
 * 注册账号时, 加密密码
 * @param account 原始账号
 * @param password 原始密码
 * @returns 加密后的密码
 */
export const getCryptoPassword = (account: string, password: string) => {
  const pwd = crypto
    .createHash('md5')
    .update(password)
    .digest('hex')
    .toUpperCase();

  return crypto
    .createHash('md5')
    .update(`${account}${pwd}xiaowu2023`)
    .digest('hex')
    .toUpperCase();
};

/**
 * 账号注册 sdk
 */
export const registerAccountService = async (
  wdKnex: WdKnex,
  param: {
    account: string;
    password: string;
    catchRepetitive?: boolean;
  },
) => {
  const { account, password } = param;
  const sdk = wdKnex.useKnex('sdk');

  const row = await sdk<WDBTable.SdkAccountTable>('account')
    .select('account')
    .where('account', account)
    .first();

  if (row) {
    if (param.catchRepetitive) {
      return row;
    }
    throw new Error('账号已存在');
  }

  const ip = await getPublicIp();

  const resultPwd = getCryptoPassword(account, password);

  await sdk<WDBTable.SdkAccountTable>('account').insert({
    account,
    password: resultPwd,
    ip,
    time: new Date(),
    agent: 'shanyoufusu',
    money: '0',
    pass: password,
  });

  return row;
};

/**
 * 编辑 adb account 信息
 * @param ddb
 * @param param
 */
export const editAdbAccountInfoService = async (
  wdKnex: WdKnex,
  param: WdAccountEditableInfoSchema,
) => {
  await verifyAccountIsOfflineService(wdKnex, param);

  const adb = wdKnex.useKnex('adb');
  const { account, giftGoldCoin, privilege, goldCoin } = param;

  if (goldCoin + giftGoldCoin > 2000000000) {
    throw new Error('金元宝总数不能超过 20E');
  }

  const [adbAccountRows] = await adb.raw<[WDBTable.AdbAccountTable[]]>(
    'SELECT password, event FROM account WHERE account = ?',
    [param.account],
  );

  if (!adbAccountRows[0]) {
    throw new Error('账号不存在');
  }

  const { password, event } = adbAccountRows[0];

  const str = [
    account,
    password,
    privilege.toString(16).padStart(8, '0').toUpperCase(),
    '',
    goldCoin.toString(16).padStart(8, '0').toUpperCase(),
    giftGoldCoin.toString(16).padStart(8, '0').toUpperCase(),
    '',
    '',
    '',
    '',
    event || '',
    'ABCDEF',
  ].join('');

  const checksum = crypto
    .createHash('md5')
    .update(str)
    .digest('hex')
    .toUpperCase();

  await adb.raw(
    'UPDATE account SET privilege = ?, gold_coin = ?, gift_gold_coin = ?, checksum = ? WHERE account = ?',
    [privilege, goldCoin, giftGoldCoin, checksum, account],
  );

  return {
    success: true,
  };
};

/**
 * 修改密码
 */
export const changeAccountPasswordService = async (
  wdKnex: WdKnex,
  param: {
    account: string;
    password: string;
  },
) => {
  const sdk = wdKnex.useKnex('sdk');

  const { account, password } = param;

  const [rows] = await sdk.raw<[WDBTable.SdkAccountTable[]]>(
    'SELECT account FROM account WHERE account = ?',
    [account],
  );

  if (!rows[0]) {
    throw new Error('账号不存在');
  }

  const resultPwd = getCryptoPassword(account, password);

  await sdk.raw('UPDATE account SET password = ?, pass = ? WHERE account = ?', [
    resultPwd,
    password,
    account,
  ]);

  return {
    success: true,
  };
};

/**
 * 获取假人列表
 * @param wdKnex
 * @param params
 * @returns 110001开头的账号
 */
export const genDummyAccountListService = async (
  wdKnex: WdKnex,
  params:
    | {
        accountNum: number;
        accountPrefix: string;
      }
    | {
        accountPrefix: string;
        isExist: boolean;
      },
) => {
  const adb = wdKnex.useKnex('adb');

  const [rows] = await adb.raw<[WDBTable.AdbAccountTable[]]>(
    `SELECT account FROM account WHERE account REGEXP '^110001${params.accountPrefix}[0-9]+$'`,
  );

  if ('isExist' in params) {
    return rows.map((item) => item.account);
  }

  const list = rows.map((item) => {
    const splitLength = params.accountPrefix.length + 6;
    // 110001fusu0002 -> 0002
    const account = item.account.slice(splitLength);
    // 去掉数字前的0
    const realAccount = account.replace(/^0+/, '');

    return Number(realAccount);
  });

  // 提取list中最大的数字
  const maxAccount = list.length > 0 ? Math.max(...list) : 0;

  // 生成新的账号列表
  const newAccountList = Array.from(
    { length: params.accountNum },
    (_, index) => {
      const accountAfter = maxAccount + index + 1;
      // 不足四位数前面补 0
      const account = accountAfter.toString().padStart(4, '0');
      return `110001${params.accountPrefix}${account}`;
    },
  );

  return newAccountList;
};

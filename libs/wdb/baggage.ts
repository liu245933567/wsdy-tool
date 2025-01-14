import {
  SendEquipmentApiReq,
  SendHorcruxApiReq,
  SendJewelryApiReq,
} from '@wdt/schema';
import { UserCarryDataContent } from '@wdt/wd-content';
import { decodeGb2312, encodeToGb2312, genChecksum } from '@wdt/wd-utils';
import { WdKnex } from './knex';
import { verifyRoleInlineService } from './online';
import { WDBTable } from './table';

/**
 * 携带物品信息
 */
interface CarryItem {
  positionId: number;
  name: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload: any;
}

interface GetUserCarryDataRes {
  carryItems: CarryItem[];
  carryContent: string;
}

/**
 * 获取携带物品信息
 * @param pool
 * @param params
 * @returns
 */
export const getCarryListService = async (
  wdKnex: WdKnex,
  params: {
    gid: string;
  }
): Promise<GetUserCarryDataRes> => {
  const ddb = wdKnex.useKnex('ddb');

  const [datas] = await ddb.raw<[WDBTable.LoginDataTable[]]>(
    `SELECT name, content FROM user_carry_data WHERE name = ?`,
    [params.gid]
  );

  if (!datas?.[0]) {
    throw new Error('角色信息查询失败');
  }

  const content = decodeGb2312(datas[0].content);

  try {
    const ins = new UserCarryDataContent(content);

    return {
      carryContent: content,
      carryItems: ins.carryitemList,
    };
  } catch (error) {
    return {
      carryContent: content,
      carryItems: [],
    };
  }
};

/**
 * 发送首饰
 */
export const sendJewelryService = async (
  wdKnex: WdKnex,
  params: SendJewelryApiReq
) => {
  await verifyRoleInlineService(wdKnex, params);

  const ddb = wdKnex.useKnex('ddb');

  const [datas] = await ddb.raw<[WDBTable.LoginDataTable[]]>(
    `SELECT * FROM user_carry_data WHERE name = '${params.gid}'`
  );

  if (!datas?.[0]) {
    throw new Error('角色信息查询失败');
  }

  const content = decodeGb2312(datas[0].content);

  const ins = new UserCarryDataContent(content);

  ins.addJewelryBatch(params.jewelrys);

  const resultContent = ins.currentContent;

  const checksum = genChecksum(`user_carry${params.gid}${resultContent}`);

  const result = await ddb.raw(
    `UPDATE user_carry_data SET content=?,checksum=? WHERE name=?`,
    [encodeToGb2312(resultContent), checksum, params.gid]
  );

  return result;
};

/**
 * 发送魂器
 */
export const sendHorcruxService = async (
  wdKnex: WdKnex,
  params: SendHorcruxApiReq
) => {
  await verifyRoleInlineService(wdKnex, params);

  const ddb = wdKnex.useKnex('ddb');

  const [datas] = await ddb.raw<[WDBTable.LoginDataTable[]]>(
    `SELECT * FROM user_carry_data WHERE name = '${params.gid}'`
  );

  if (!datas?.[0]) {
    throw new Error('角色信息查询失败');
  }

  const content = decodeGb2312(datas[0].content);

  const ins = new UserCarryDataContent(content);

  ins.addHorcruxBatch(params.horcruxs);

  const resultContent = ins.currentContent;

  const checksum = genChecksum(`user_carry${params.gid}${resultContent}`);

  const result = await ddb.raw(
    `UPDATE user_carry_data SET content=?,checksum=? WHERE name=?`,
    [encodeToGb2312(resultContent), checksum, params.gid]
  );

  return result;
};

/**
 * 发送装备
 */
export const sendEquipService = async (
  wdKnex: WdKnex,
  params: SendEquipmentApiReq
) => {
  await verifyRoleInlineService(wdKnex, params);

  const ddb = wdKnex.useKnex('ddb');

  const [datas] = await ddb.raw<[WDBTable.LoginDataTable[]]>(
    `SELECT * FROM user_carry_data WHERE name = '${params.gid}'`
  );

  if (!datas?.[0]) {
    throw new Error('角色信息查询失败');
  }

  const content = decodeGb2312(datas[0].content);

  const ins = new UserCarryDataContent(content);

  ins.addEquipBatch(params.equips);

  const resultContent = ins.currentContent;

  const checksum = genChecksum(`user_carry${params.gid}${resultContent}`);

  const result = await ddb.raw(
    `UPDATE user_carry_data SET content=?,checksum=? WHERE name=?`,
    [encodeToGb2312(resultContent), checksum, params.gid]
  );

  return result;
};

/**
 * 清理包裹
 */
export const clearBaggageService = async (
  wdKnex: WdKnex,
  params: {
    gid: string;
    target: string[];
  }
) => {
  if (!params.gid) {
    throw new Error('角色ID不能为空');
  }

  if (!params.target || params.target.length === 0) {
    throw new Error('目标位置不能为空');
  }
  await verifyRoleInlineService(wdKnex, params);

  const ddb = wdKnex.useKnex('ddb');

  const [datas] = await ddb.raw<[WDBTable.LoginDataTable[]]>(
    `SELECT * FROM user_carry_data WHERE name = '${params.gid}'`
  );

  if (!datas?.[0]) {
    throw new Error('角色信息查询失败');
  }

  const content = decodeGb2312(datas[0].content);

  const ins = new UserCarryDataContent(content);

  ins.clearBaggage(params.target);

  const resultContent = ins.currentContent;

  const checksum = genChecksum(`user_carry${params.gid}${resultContent}`);

  const result = await ddb.raw(
    `UPDATE user_carry_data SET content=?,checksum=? WHERE name=?`,
    [encodeToGb2312(resultContent), checksum, params.gid]
  );

  return {
    success: true,
  };
};

/**
 * 覆盖携带物品信息
 * @param pool
 * @param params
 * @returns
 */
export const coverUserCarryService = async (
  wdKnex: WdKnex,
  params: {
    gid: string;
    content: string;
  }
) => {
  const ddb = wdKnex.useKnex('ddb');

  const [datas] = await ddb.raw<[WDBTable.LoginDataTable[]]>(
    `SELECT name FROM user_carry_data WHERE name = '${params.gid}'`
  );

  if (!datas?.[0]) {
    throw new Error('角色信息查询失败');
  }

  const checksum = genChecksum(`user_carry${params.gid}${params.content}`);

  const result = await ddb.raw(
    `UPDATE user_carry_data SET content=?,checksum=? WHERE name=?`,
    [encodeToGb2312(params.content), checksum, params.gid]
  );

  return result;
};

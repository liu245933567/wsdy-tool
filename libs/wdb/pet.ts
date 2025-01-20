import type {
  EditPetInfoApiReq,
  GetPetListApiRes,
  UnifiedWuxueConditionSchema} from '@wdt/schema';
import {
  AddPetApiReqSchema
} from '@wdt/schema';
import { UserContainerDataContent } from '@wdt/wd-content';
import { decodeGb2312, encodeToGb2312, genChecksum } from '@wdt/wd-utils';
import type { WdKnex } from './knex';
import { verifyRoleInlineService } from './online';
import type { WDBTable } from './table';

/**
 * 获取角色下宠物信息
 * @param ddb
 * @param param
 * @returns
 */
export const getRoleCarryPats = async (
  wdKnex: WdKnex,
  param: {
    gid: string;
  }
): Promise<GetPetListApiRes> => {
  const ddb = wdKnex.useKnex('ddb');

  const [datas] = await ddb.raw<[WDBTable.GidInfoTable[]]>(
    `SELECT content FROM user_container_data WHERE name = ?`,
    [param.gid]
  );

  if (!datas?.[0]) {
    throw new Error('宠物信息查询失败');
  }

  const content = decodeGb2312(datas[0].content);

  const ins = new UserContainerDataContent(content);

  const pets = ins.getPetList();

  return {
    pets,
    content,
  };
};

export const coverUserContainerService = async (
  wdKnex: WdKnex,
  param: {
    gid: string;
    content: string;
  }
) => {
  const ddb = wdKnex.useKnex('ddb');

  await verifyRoleInlineService(wdKnex, param);

  const checksum = genChecksum(`user_container${param.gid}${param.content}`);

  const result = await ddb.raw(
    `UPDATE user_container_data SET content=?,checksum=? WHERE name=?`,
    [encodeToGb2312(param.content), checksum, param.gid]
  );

  return result;
};

export const putPetInfoService = async (
  wdKnex: WdKnex,
  param: EditPetInfoApiReq
) => {
  await verifyRoleInlineService(wdKnex, param);

  const ddb = wdKnex.useKnex('ddb');

  const [datas] = await ddb.raw<[WDBTable.GidInfoTable[]]>(
    `SELECT content FROM user_container_data WHERE name = ?`,
    [param.gid]
  );

  if (!datas?.[0]) {
    throw new Error('宠物信息查询失败');
  }

  const content = decodeGb2312(datas[0].content);

  const ins = new UserContainerDataContent(content);

  ins.putPetInfo(param);

  const resultContent = ins.currentContent;

  const checksum = genChecksum(`user_container${param.gid}${resultContent}`);

  const result = await ddb.raw(
    `UPDATE user_container_data SET content=?,checksum=? WHERE name=?`,
    [encodeToGb2312(resultContent), checksum, param.gid]
  );

  return result;
};

/**
 * 添加宠物
 */
export const postPetInfoService = async (
  wdKnex: WdKnex,
  param: AddPetApiReqSchema
) => {
  const ddb = wdKnex.useKnex('ddb');

  const data = AddPetApiReqSchema.parse(param);

  await verifyRoleInlineService(wdKnex, param);

  const [datas] = await ddb.raw<[WDBTable.GidInfoTable[]]>(
    `SELECT content FROM user_container_data WHERE name = ?`,
    [param.gid]
  );

  if (!datas?.[0]) {
    throw new Error('宠物信息查询失败');
  }

  const content = decodeGb2312(datas[0].content);

  const ins = new UserContainerDataContent(content);

  ins.addPetBatch(data.pets);

  const resultContent = ins.currentContent;

  const checksum = genChecksum(`user_container${param.gid}${resultContent}`);

  const result = await ddb.raw(
    `UPDATE user_container_data SET content=?,checksum=? WHERE name=?`,
    [encodeToGb2312(resultContent), checksum, param.gid]
  );

  return result;
};

const modifyContainerPetContent = async (
  wdKnex: WdKnex,
  param: {
    gid: string;
  },
  fn: string | ((ins: UserContainerDataContent) => void)
) => {
  const ddb = wdKnex.useKnex('ddb');

  const data = await ddb<WDBTable.UserContainerDataTable>('user_container_data')
    .select('content')
    .where('name', param.gid)
    .first();

  if (!data) {
    throw new Error('宠物信息查询失败');
  }

  if (typeof fn === 'string') {
    await ddb<WDBTable.UserContainerDataTable>('user_container_data')
      .update({
        content: encodeToGb2312(fn),
        checksum: genChecksum(`user_container${param.gid}${fn}`),
      })
      .where('name', param.gid);

    return {
      success: true,
    };
  }

  const content = decodeGb2312(data.content);

  const ins = new UserContainerDataContent(content);

  fn(ins);

  const resultContent = ins.currentContent;

  await ddb<WDBTable.UserContainerDataTable>('user_container_data')
    .update({
      content: encodeToGb2312(resultContent),
      checksum: genChecksum(`user_container${param.gid}${resultContent}`),
    })
    .where('name', param.gid);

  return {
    success: true,
  };
};

/** 删除宠物信息 */
export const deletePetInfoService = async (
  wdKnex: WdKnex,
  param: {
    gid: string;
    positionId: number;
  }
) => {
  const ddb = wdKnex.useKnex('ddb');

  await verifyRoleInlineService(wdKnex, param);

  const [datas] = await ddb.raw<[WDBTable.GidInfoTable[]]>(
    `SELECT content FROM user_container_data WHERE name = ?`,
    [param.gid]
  );

  if (!datas?.[0]) {
    throw new Error('宠物信息查询失败');
  }

  const content = decodeGb2312(datas[0].content);

  const ins = new UserContainerDataContent(content);

  ins.deletePetInfo(param.positionId);
  const resultContent = ins.currentContent;

  const checksum = genChecksum(`user_container${param.gid}${resultContent}`);

  const result = await ddb.raw(
    `UPDATE user_container_data SET content=?,checksum=? WHERE name=?`,
    [encodeToGb2312(resultContent), checksum, param.gid]
  );

  return result;
};

/** 根据条件修改宠物武学 */
export const changePetWuxueWithConditionsService = async (
  wdKnex: WdKnex,
  param: {
    gid: string;
    conditionOption: UnifiedWuxueConditionSchema;
  }
) => {
  await verifyRoleInlineService(wdKnex, param);

  return modifyContainerPetContent(wdKnex, param, (ins) => {
    ins.changeWuxueWithCondition(param.conditionOption);
  });
};

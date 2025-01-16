import type {
  EditRoleInfoApiReq,
  RoleInfoDetailSchema,
  RoleInfoSimpleSchema,
  UnifiedModifyDaoInfo,
} from "@wdt/schema";
import { UserDataContent } from "@wdt/wd-content";
import { decodeGb2312, encodeToGb2312, genChecksum } from "@wdt/wd-utils";

import type { WdKnex } from "./knex";
import type { WDBTable } from "./table";
import {
  queryAccountByGidService,
  queryAccountMapService,
  queryCharOnlineMapService,
} from "./data";
import { verifyRoleInlineService } from "./online";

type RoleListItem = Pick<
  RoleInfoDetailSchema,
  | "account"
  | "roleName"
  | "clazz"
  | "gender"
  | "status"
  | "level"
  | "ability"
  | "gid"
>;

const formatRoleInfo = (
  data: WDBTable.GidInfoTable & {
    account: string;
    isOnline: 0 | 1;
  },
): RoleListItem => {
  const { gid, content, name, account, isOnline } = data;

  const roleName = decodeGb2312(name);

  const decodedContent = decodeGb2312(content);

  try {
    const ins = new UserDataContent(decodedContent);

    const roleInfo = ins.roleInfo;

    return {
      account: account,
      clazz: roleInfo.clazz,
      roleName,
      gender: roleInfo.gender,
      status: isOnline || 0,
      level: roleInfo.level,
      ability: roleInfo.ability,
      gid,
      // lastLoginTime: '2023-10-01T12:00:00Z',
      // gold: 500,
      // createTime: '2023-10-01T12:00:00Z',
    };
  } catch (error) {
    console.error(error);
    return {
      account: account,
      clazz: 1,
      roleName: `Error - ${roleName}`,
      gender: 1,
      status: isOnline || 0,
      level: 0,
      ability: 0,
      gid,
      // lastLoginTime: '2023-10-01T12:00:00Z',
      // gold: 500,
      // createTime: '2023-10-01T12:00:00Z',
    };
  }
};

/**
 * 查询所所有角色
 */
export const queryAllRoleService = async (wdKnex: WdKnex) => {
  const accountMap = await queryAccountMapService(wdKnex);

  const inLineMap = await queryCharOnlineMapService(wdKnex);

  const ddb = wdKnex.useKnex("ddb");

  const [payloads] = await ddb.raw<[WDBTable.GidInfoTable[]]>(
    `SELECT g.gid, g.name, u.content FROM gid_info g INNER JOIN user_data u ON g.gid = u.name WHERE g.type = 'user'`,
  );

  const roleList =
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    payloads.map<RoleInfoSimpleSchema>((item) => {
      return formatRoleInfo({
        ...item,
        account: accountMap[item.gid] || "--",

        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        isOnline: inLineMap[item.gid] || 0,
      });
    }) || [];

  return {
    roleList,
  };
};

/**
 * 查询指定角色信息
 */
export const queryRoleInfoService = async (
  wdKnex: WdKnex,
  param: {
    gid: string;
  },
): Promise<RoleInfoDetailSchema> => {
  let isOnline = false;

  try {
    await verifyRoleInlineService(wdKnex, param);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    isOnline = true;
  }

  const ddb = wdKnex.useKnex("ddb");

  const account = await queryAccountByGidService(wdKnex, param);

  const [payloads] = await ddb.raw<[WDBTable.GidInfoTable[]]>(
    `SELECT g.gid, g.name, u.content FROM gid_info g INNER JOIN user_data u ON g.gid = u.name WHERE g.type = 'user' AND g.gid = '${param.gid}'`,
  );

  if (payloads.length < 1) {
    throw new Error("查询角色信息失败");
  }

  const { gid, content, name } = payloads[0];

  const roleName = decodeGb2312(name);

  const decodedContent = decodeGb2312(content);

  try {
    const ins = new UserDataContent(decodedContent);

    const roleInfo = ins.roleInfo;

    return {
      gid,
      account: account,
      roleName,
      userDataContent: decodedContent,
      status: isOnline ? 1 : 0,
      ...roleInfo,
    };
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return {
      gid,
      account: account,
      roleName: `Error - ${roleName}`,
      userDataContent: decodedContent,
      status: isOnline ? 1 : 0,
      clazz: 1,
      gender: 1,
      level: 0,
      ability: 0,
      silverCoin: 0,
      cash: 0,
      coupon: 0,
      missions: [],
      dailyMission: {},
    };
  }
};

const modifyUserDataContent = async (
  wdKnex: WdKnex,
  param: { gid: string },
  fn: string | ((ins: UserDataContent) => void),
) => {
  const ddb = wdKnex.useKnex("ddb");

  const data = await ddb<WDBTable.UserDataTable>("user_data")
    .select("content")
    .where("name", param.gid)
    .first();

  if (!data) {
    throw new Error("角色信息查询失败");
  }

  if (typeof fn === "string") {
    await ddb<WDBTable.UserDataTable>("user_data")
      .update({
        content: encodeToGb2312(fn),
        checksum: genChecksum(`user_container${param.gid}${fn}`),
      })
      .where("name", param.gid);

    return {
      success: true,
    };
  }

  const content = decodeGb2312(data.content);

  const ins = new UserDataContent(content);

  fn(ins);

  const resultContent = ins.currentContent;

  await ddb<WDBTable.UserDataTable>("user_data")
    .update({
      content: encodeToGb2312(resultContent),
      checksum: genChecksum(`user${param.gid}${resultContent}`),
    })
    .where("name", param.gid);

  return {
    success: true,
  };
};

/**
 * 修改指定角色信息
 * @param ddb
 * @param param
 * @returns
 */
export const editRoleInfoService = async (
  wdKnex: WdKnex,
  param: EditRoleInfoApiReq,
) => {
  await verifyRoleInlineService(wdKnex, param);

  const ddb = wdKnex.useKnex("ddb");

  const [datas] = await ddb.raw<[WDBTable.GidInfoTable[]]>(
    `SELECT * FROM user_data WHERE name = ?`,
    [param.gid],
  );

  if (datas.length < 1) {
    throw new Error("角色信息查询失败");
  }

  const content = decodeGb2312(datas[0].content);

  const ins = new UserDataContent(content);

  ins.patchRoleInfo(param.payload);

  const resultContent = ins.currentContent;

  const checksum = genChecksum(`user${param.gid}${resultContent}`);

  await ddb.raw(`UPDATE user_data SET content=?,checksum=? WHERE name=?`, [
    encodeToGb2312(resultContent),
    checksum,
    param.gid,
  ]);

  return {
    success: true,
  };
};

/**
 * 修改指定角色道行
 * @param ddb
 * @param param
 * @returns
 */
export const editRoleDaoInfoService = async (
  wdKnex: WdKnex,
  param: {
    gid: string;
    payload: UnifiedModifyDaoInfo;
  },
) => {
  const ddb = wdKnex.useKnex("ddb");

  await verifyRoleInlineService(wdKnex, param);

  const [datas] = await ddb.raw<[WDBTable.GidInfoTable[]]>(
    `SELECT * FROM user_data WHERE name = ?`,
    [param.gid],
  );

  if (datas.length < 1) {
    throw new Error("角色信息查询失败");
  }

  const content = decodeGb2312(datas[0].content);

  const ins = new UserDataContent(content);

  const roleInfo = ins.roleInfo;

  const tar = param.payload.rangeConfig.find(
    (v) => v.start <= roleInfo.level && v.end >= roleInfo.level,
  );

  if (!tar) {
    return {
      message: "未匹配到规则",
    };
  }

  const targetDao = tar.dao * 360;

  if (targetDao <= roleInfo.ability && !param.payload.force) {
    return {
      message: "道行超出，不予更改",
    };
  }

  ins.patchRoleInfo({
    ability: targetDao,
  });

  const resultContent = ins.currentContent;

  const checksum = genChecksum(`user${param.gid}${resultContent}`);

  await ddb.raw(`UPDATE user_data SET content=?,checksum=? WHERE name=?`, [
    encodeToGb2312(resultContent),
    checksum,
    param.gid,
  ]);

  return {
    success: true,
  };
};

/**
 * 修改指定角色信息
 */
export const coverRoleInfoService = async (
  wdKnex: WdKnex,
  param: {
    gid: string;
    content: string;
  },
) => {
  await verifyRoleInlineService(wdKnex, param);
  const ddb = wdKnex.useKnex("ddb");

  const checksum = genChecksum(`user${param.gid}${param.content}`);

  await ddb.raw(`UPDATE user_data SET content=?,checksum=? WHERE name=?`, [
    encodeToGb2312(param.content),
    checksum,
    param.gid,
  ]);

  return {
    success: true,
  };
};

/**
 * 获取所有角色 gid
 * @param ddb
 * @returns
 */
export const getGidsService = async (wdKnex: WdKnex) => {
  const ddb = wdKnex.useKnex("ddb");

  const [data] = await ddb.raw<[WDBTable.GidInfoTable[]]>(
    `SELECT gid, name FROM gid_info`,
  );

  return data.map<{
    gid: string;
    name: string;
  }>(({ name, gid }) => ({
    name: decodeGb2312(name),
    gid,
  }));
};

/** 任务跳过 */
export const missionJumpService = async (
  wdKnex: WdKnex,
  param: {
    gid: string;
    titleId: string;
    state: string;
  },
) => {
  const { gid, titleId, state } = param;

  const ddb = wdKnex.useKnex("ddb");

  await verifyRoleInlineService(wdKnex, { gid });

  const [userDataRows] = await ddb.raw<[WDBTable.GidInfoTable[]]>(
    `SELECT * FROM user_data WHERE name = ?`,
    [gid],
  );

  if (userDataRows.length < 1) {
    throw new Error("角色信息查询失败");
  }
  const content = decodeGb2312(userDataRows[0].content);

  const ins = new UserDataContent(content);

  ins.jumpMission(titleId, state);

  const resultContent = ins.currentContent;

  const checksum = genChecksum(`user${gid}${resultContent}`);

  await ddb.raw(`UPDATE user_data SET content=?,checksum=? WHERE name=?`, [
    encodeToGb2312(resultContent),
    checksum,
    gid,
  ]);

  return {
    success: true,
  };
};

/** 重置日常任务 */
export const resetDailyMissionService = async (
  wdKnex: WdKnex,
  param: { gid: string; titleId: string },
) => {
  await verifyRoleInlineService(wdKnex, param);

  return modifyUserDataContent(wdKnex, param, (ins) => {
    ins.resetDailyMission(param);
  });
};

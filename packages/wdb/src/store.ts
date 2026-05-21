import type {
  QueryWuhunStoreInfoRes,
  SendTaiyinReq,
  SendWuhunReq,
} from '@wdt/schema';
import { StoreDataTaiyinContent, StoreDataWuhunContent } from '@wdt/wd-content';
import { decodeGb2312, encodeToGb2312, genChecksum } from '@wdt/wd-utils';

import type { WdKnex } from './knex';
import type { WDBTable } from './table';
import { verifyRoleInlineService } from './online';

/**
 * 查询仓库信息
 * @param ddb
 * @param param
 * @returns
 */
export const queryStoreInfoService = async (
  wdKnex: WdKnex,
  param: {
    gid: string;
    branch: 'whjp_store' | 'tyzq_store';
  },
) => {
  const ddb = wdKnex.useKnex('ddb');

  const [payloads] = await ddb.raw<[WDBTable.GidInfoTable[]]>(
    `SELECT content FROM store_data WHERE name = ? AND branch = ?`,
    [param.gid, param.branch],
  );

  if (!payloads?.[0]) {
    throw new Error(`仓库查询失败`);
  }

  const { content } = payloads[0];

  const decodedContent = decodeGb2312(content);

  return {
    decodedContent,
  };
};

/**
 * 查询武魂精魄仓库
 * @param ddb
 * @param param
 * @returns
 */
export const queryWuhunStoreInfoService = async (
  wdKnex: WdKnex,
  param: {
    gid: string;
  },
): Promise<QueryWuhunStoreInfoRes> => {
  const { decodedContent } = await queryStoreInfoService(wdKnex, {
    ...param,
    branch: 'whjp_store',
  });

  return {
    content: decodedContent,
  };
};

/**
 * 添加武魂精魄
 * @param ddb
 * @param params
 * @returns
 */
export const addWuhunService = async (wdKnex: WdKnex, params: SendWuhunReq) => {
  await verifyRoleInlineService(wdKnex, params);

  const ddb = wdKnex.useKnex('ddb');

  const { content } = await queryWuhunStoreInfoService(wdKnex, {
    gid: params.gid,
  });

  const ins = new StoreDataWuhunContent(content);

  ins.addEquipBatch(params.wuhuns);

  const resultContent = ins.currentContent;

  const checksum = genChecksum(`store${params.gid}whjp_store${resultContent}`);

  await ddb.raw(
    `UPDATE store_data SET content=?,checksum=? WHERE name=? AND branch=?`,
    [encodeToGb2312(resultContent), checksum, params.gid, 'whjp_store'],
  );

  return {
    result: 1,
    success: true,
    message: '添加武魂成功',
  };
};

/**
 * 重写武魂精魄仓库
 * @param ddb
 * @param param
 * @returns
 */
export const coverStoreDataContentWhjpService = async (
  wdKnex: WdKnex,
  param: {
    gid: string;
    content: string;
  },
) => {
  await verifyRoleInlineService(wdKnex, param);

  const checksum = genChecksum(`store${param.gid}whjp_store${param.content}`);

  const ddb = wdKnex.useKnex('ddb');

  await ddb.raw(
    `UPDATE store_data SET content=?,checksum=? WHERE name=? AND branch=?`,
    [encodeToGb2312(param.content), checksum, param.gid, 'whjp_store'],
  );

  return {
    result: 1,
  };
};

/**
 * 查询太阴精魄仓库
 * @param ddb
 * @param param
 * @returns
 */
export const queryTaiyinStoreInfoService = async (
  wdKnex: WdKnex,
  param: {
    gid: string;
  },
): Promise<QueryWuhunStoreInfoRes> => {
  const { decodedContent } = await queryStoreInfoService(wdKnex, {
    ...param,
    branch: 'tyzq_store',
  });

  return {
    content: decodedContent,
  };
};

/**
 * 添加太阴之气
 * @param ddb
 * @param params
 * @returns
 */
export const addTaiyinService = async (
  wdKnex: WdKnex,
  params: SendTaiyinReq,
) => {
  await verifyRoleInlineService(wdKnex, params);

  const ddb = wdKnex.useKnex('ddb');
  const { content } = await queryTaiyinStoreInfoService(wdKnex, {
    gid: params.gid,
  });

  const ins = new StoreDataTaiyinContent(content);

  ins.addTaiyinBatch(params.taiyins);

  const resultContent = ins.currentContent;

  const checksum = genChecksum(`store${params.gid}tyzq_store${resultContent}`);

  await ddb.raw(
    `UPDATE store_data SET content=?,checksum=? WHERE name=? AND branch=?`,
    [encodeToGb2312(resultContent), checksum, params.gid, 'tyzq_store'],
  );

  return {
    success: true,
    message: '添加太阴之气成功',
  };
};

/**
 * 重写太阴之气仓库
 * @param ddb
 * @param param
 * @returns
 */
export const coverStoreDataContentTyzqService = async (
  wdKnex: WdKnex,
  param: {
    gid: string;
    content: string;
  },
) => {
  await verifyRoleInlineService(wdKnex, param);

  const ddb = wdKnex.useKnex('ddb');

  const checksum = genChecksum(`store${param.gid}tyzq_store${param.content}`);

  await ddb.raw(
    `UPDATE store_data SET content=?,checksum=? WHERE name=? AND branch=?`,
    [encodeToGb2312(param.content), checksum, param.gid, 'tyzq_store'],
  );

  return {
    result: 1,
  };
};

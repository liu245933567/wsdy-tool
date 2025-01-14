import { ChatInfoReqSchema } from '@wdt/schema';
import { decodeGb2312, encodeToGb2312 } from '@wdt/wd-utils';
import { WdKnex } from './knex';
import { WDBTable } from './table';

export const searchChatlogService = async (
  wdKnex: WdKnex,
  param: ChatInfoReqSchema
) => {
  const { page, pageSize, channel, message: msg, gid } = param;

  let condition = '';

  const conditions = Object.entries({ channel, msg, gid })
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    .filter(
      ([key, value]) =>
        value !== undefined &&
        value !== '' &&
        !(key === 'channel' && value === 0)
    )
    .map(([key, value]) => {
      if (key === 'gid') {
        return `(gid = '${value}' OR recv_gid = '${value}')`;
      }
      if (key === 'msg') {
        return `msg LIKE '%${encodeToGb2312(value as string)}%'`;
      }
      if (typeof value === 'string') {
        return `${key} = '${value}'`;
      }
      return `${key} = ${value}`;
    });

  // 如果有条件，则拼接 WHERE 子句
  if (conditions.length > 0) {
    condition = ' WHERE ' + conditions.join(' AND ');
  }

  const sldb = wdKnex.useKnex('sldb');

  const [countRoes] = await sldb.raw<[WDBTable.CountTable[]]>(
    `SELECT COUNT(*) AS count FROM chat_history ${condition}`
  );

  const startLimit = (page - 1) * pageSize;
  const endLimit = startLimit + pageSize;

  const [rows] = await sldb.raw<[WDBTable.ChatHistoryTable[]]>(
    `SELECT id, update_time, gid, recv_gid, msg, channel FROM chat_history ${condition} ORDER BY update_time DESC LIMIT ?,?`,
    [startLimit, endLimit]
  );

  return {
    data:
      rows?.map((item) => {
        return {
          id: item.id,
          updateTime: item.update_time,
          gid: item.gid,
          recvGid: item.recv_gid,
          channel: item.channel as number,
          message: item.msg ? decodeGb2312(item.msg) : '',
        };
      }) || [],
    total: countRoes?.[0]?.count || 0,
  };
};

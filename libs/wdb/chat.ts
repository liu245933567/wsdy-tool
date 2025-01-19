import type { ChatInfoReqSchema } from '@wdt/schema';
import { decodeGb2312, encodeToGb2312 } from '@wdt/wd-utils';

import type { QueryBuilder, WdKnex } from './knex';
import type { WDBTable } from './table';

export const searchChatlogService = async (
  wdKnex: WdKnex,
  param: ChatInfoReqSchema,
) => {
  const { page, pageSize, channel, message: msg, gid } = param;

  const sldb = wdKnex.useKnex('sldb');

  const call = (query: QueryBuilder<WDBTable.ChatHistoryTable>) => {
    if (channel) {
      query.where('channel', channel);
    }
    if (msg) {
      query.where('msg', 'like', `%${encodeToGb2312(msg)}%`);
    }
    if (gid) {
      query.where('gid', gid);
    }
  };

  const countQuery = sldb('chat_history').count('id as total');

  call(countQuery);

  const countRow = (await countQuery.first()) as { total: number };

  const listQuery = sldb<WDBTable.ChatHistoryTable>('chat_history')
    .select(['id', 'update_time', 'gid', 'recv_gid', 'msg', 'channel'])
    .orderBy('update_time', 'desc')
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  call(listQuery);

  const rows = await listQuery;

  console.log('rows = ', rows);

  return {
    data:
      rows?.map((item) => {
        return {
          id: item.id,
          updateTime: item.update_time,
          gid: item.gid,
          recvGid: item.recv_gid,
          channel: item.channel,
          message: item.msg ? decodeGb2312(item.msg) : '',
        };
      }) || [],
    total: countRow.total,
  };
};

import {
  MailInfoReqSchema,
  MailInfoResItemSchema,
  SendMailApiReq,
} from '@wdt/schema';
import {
  decodeGb2312,
  encodeToGb2312,
  genChecksum,
  genRandomId,
} from '@wdt/wd-utils';
import dayjs from 'dayjs';
import { QueryBuilder, WdKnex } from './knex';
import { WDBTable } from './table';

/**
 * 发送邮件
 * @param pool
 * @param params
 */
export const sendMailService = async (
  wdKnex: WdKnex,
  params: SendMailApiReq
) => {
  const ddb = wdKnex.useKnex('ddb');

  const { gid, mails } = params;

  const excuteList = mails.map(
    ({ message = '祝您生活愉快~', title = '山有扶苏的祝福', attachment }) => {
      const create_time = dayjs().unix();

      const expired_time = dayjs().add(14, 'day').unix();

      const randomNumber = Math.floor(Math.random() * 900) + 100;

      const misc = `(["read_time":${create_time},"log_type":0,"para":([]),"message":"${message}",])`;

      const maid = `${gid.slice(0, -1)}${create_time}${randomNumber}`;

      const status = 0;

      const data = `${maid}${gid}${status}${title}${status}${create_time}${expired_time}${attachment}${misc}`;

      const checksum = genChecksum(data);

      return [
        maid,
        '',
        gid,
        0,
        encodeToGb2312(title),
        0,
        0,
        create_time,
        expired_time,
        encodeToGb2312(attachment),
        '',
        encodeToGb2312(misc),
        checksum,
      ];
    }
  );

  const placeholders = excuteList
    .map(() => '(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .join(', ');

  const values = excuteList.flat();

  const res = await ddb.raw(
    `INSERT INTO mail (id, sender, to_gid, status, title, type, log_type, create_time, expired_time, attachment, fetch_mark, misc, checksum) VALUES ${placeholders}`,
    values
  );

  return res;
};

/** 查询邮件列表 */
export const queryMailListService = async (
  wdKnex: WdKnex,
  params: MailInfoReqSchema
) => {
  const ddb = wdKnex.useKnex('ddb');

  const {
    page,
    pageSize,
    attachment,
    title,
    message,
    status,
    startTime,
    endTime,
    gid,
    orderBy = {
      field: 'create_time',
      type: 'desc',
    },
  } = params;

  const call = (query: QueryBuilder<WDBTable.MailTable>) => {
    if (attachment) {
      query.where('attachment', 'like', `%${encodeToGb2312(attachment)}%`);
    }
    if (title) {
      query.where('title', 'like', `%${encodeToGb2312(title)}%`);
    }
    if (message) {
      query.where('misc', 'like', `%${encodeToGb2312(message)}%`);
    }
    if (startTime) {
      query.where('create_time', '>=', dayjs(startTime).unix());
    }
    if (endTime) {
      query.where('create_time', '<=', dayjs(endTime).unix());
    }
    if (gid) {
      query.where('to_gid', gid);
    }
    if (status !== undefined) {
      query.where('status', status);
    }
  };

  const countQuery = ddb('mail').count('id as total');

  call(countQuery);

  const countRow = (await countQuery.first()) as { total: number };

  const listQuery = ddb<WDBTable.MailTable>('mail')
    .select([
      'id',
      'title',
      'to_gid',
      'create_time',
      'attachment',
      'misc',
      'status',
    ])
    .orderBy(orderBy.field, orderBy.type)
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  call(listQuery);

  const rows = await listQuery;

  return {
    data:
      rows?.map<MailInfoResItemSchema>((item) => {
        return {
          id: item.id,
          title: decodeGb2312(item.title),
          gid: item.to_gid,
          status: item.status,
          createTime: item.create_time,
          attachment: decodeGb2312(item.attachment),
          message: decodeGb2312(item.misc),
        };
      }) || [],
    total: countRow?.total || 0,
  };
};

/** 删除邮件 */
export const deleteMailService = async (
  wdKnex: WdKnex,
  params: { ids: string[] }
) => {
  const ddb = wdKnex.useKnex('ddb');

  const { ids } = params;

  await ddb('mail').whereIn('id', ids).delete();

  return {
    success: true,
  };
};

/**
 * 添加在线邮件
 * @param wdKnex
 * @param params
 * @returns
 */
export const addAppointedMailService = async (
  wdKnex: WdKnex,
  params: SendMailApiReq
) => {
  const ddb = wdKnex.useKnex('ddb');

  const { gid, mails } = params;

  const excuteList = mails.map(
    ({ message = '祝您生活愉快~', title = '山有扶苏的祝福', attachment }) => {
      const id = Math.floor(Math.random() * 100000) ;
      // const id = genRandomId();
      const send_time = 0;
      const duration_time = 259200;

      return {
        id,
        send_time,
        duration_time,
        mail_title: encodeToGb2312(title),
        mail_content: encodeToGb2312(message),
        attachment: encodeToGb2312(`"${attachment}"`),
        char_gids: encodeToGb2312(`({"${gid}",})`),
      };

      // return [
      //   id,
      //   send_time,
      //   duration_time,
      //   encodeToGb2312(title),
      //   encodeToGb2312(message),
      //   encodeToGb2312(`"${attachment}"`),
      //   encodeToGb2312(`({"${gid}",})`),
      // ];
    }
  );

  const values = excuteList.flat();

  // console.log('values = ', values);

  // const placeholders = excuteList
  //   .map(() => '(?, ?, ?, ?, ?, ?, ?)')
  //   .join(', ');

  // await ddb.raw(
  //   `INSERT INTO appointed_mail (id, send_time, duration_time, mail_title, mail_content, attachment, char_gids) VALUES ${placeholders}`,
  //   values
  // );

  // console.log('sql = ', ddb.raw(
  //   `INSERT INTO appointed_mail (id, send_time, duration_time, mail_title, mail_content, attachment, char_gids) VALUES ${placeholders}`,
  //   values
  // ).toSQL().sql);

  // const result = await ddb<WDBTable.AppointedMailTable>('appointed_mail').insert(values[0]!);

  // console.log('sql = ', aa.toSQL().sql);

  // await aa;

  return {
    success: true,
  };
};

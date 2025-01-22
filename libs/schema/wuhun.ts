import { z } from 'zod';

import { TableSearchSchema } from './common';

const SendWuhunAttrItem = z.object({
  attribute: z.string(),
  value: z.number().int().gt(1),
});

export const SendWuhunItem = z.object({
  color: z.enum(['金色', '粉色', '蓝色']),
  attributes: SendWuhunAttrItem.array().length(3),
});

export type SendWuhunItem = z.infer<typeof SendWuhunItem>;

export const SendWuhunReq = z.object({
  gid: z.string(),
  wuhuns: SendWuhunItem.array().min(1),
});

export type SendWuhunReq = z.infer<typeof SendWuhunReq>;

export const QueryWuhunStoreInfoRes = z.object({
  content: z.string(),
});

export type QueryWuhunStoreInfoRes = z.infer<typeof QueryWuhunStoreInfoRes>;

const SendTaiyinAttrItem = z.object({
  attribute: z.number().int().gt(1),
  value: z.number().int().gt(1),
});

export const SendTaiyinItem = z.object({
  color: z.enum(['金色', '粉色', '蓝色']),
  attributes: SendTaiyinAttrItem.array().length(3),
});

export type SendTaiyinItem = z.infer<typeof SendTaiyinItem>;

export const SendTaiyinReq = z.object({
  gid: z.string(),
  taiyins: SendTaiyinItem.array().min(1),
});

export type SendTaiyinReq = z.infer<typeof SendTaiyinReq>;

export const ChatInfoSchema = z.object({
  id: z.number(),
  updateTime: z.string(),
  gid: z.string(),
  recvGid: z.string(),
  channel: z.number(),
  message: z.string(),
});

export type ChatInfoSchema = z.infer<typeof ChatInfoSchema>;

export const ChatInfoReqSchema = TableSearchSchema.merge(
  ChatInfoSchema.partial(),
);

export type ChatInfoReqSchema = z.infer<typeof ChatInfoReqSchema>;

export const MailInfoReqSchema = TableSearchSchema.merge(
  z
    .object({
      id: z.string(),
      gid: z.string(),
      title: z.string(),
      attachment: z.string(),
      message: z.string(),
      status: z.number(),
      orderBy: z.object({
        field: z.string(),
        type: z.enum(['asc', 'desc']),
      }),
      startTime: z.string(),
      endTime: z.string(),
    })
    .partial(),
);

export type MailInfoReqSchema = z.infer<typeof MailInfoReqSchema>;

const MailInfoResItemSchema = z.object({
  id: z.string(),
  gid: z.string(),
  title: z.string(),
  message: z.string(),
  status: z.number(),
  attachment: z.string(),
  createTime: z.number(),
});

export type MailInfoResItemSchema = z.infer<typeof MailInfoResItemSchema>;

export const QueryCustomMailSchema = z.object({
  searchText: z.string().optional(),
  page: z.number(),
  pageSize: z.number(),
});

export type QueryCustomMailSchema = z.infer<typeof QueryCustomMailSchema>;

export interface QueryCustomMailListItemSchema {
  id: string;
  mailTitle: string;
  mailContent: string;
  mailMemo: string;
  memo: string;
}

export const CreateCustomMailSchema = z.object({
  /** 定制编号 */
  id: z.string().min(1),
  /** 邮件标题 */
  mailTitle: z.string().min(1),
  /** 邮件内容 */
  mailContent: z.string().min(1),
  /** 邮件备注 */
  mailMemo: z.string().min(1),
  /** 属性 */
  memo: z.string().min(1),
});

export type CreateCustomMailSchema = z.infer<typeof CreateCustomMailSchema>;

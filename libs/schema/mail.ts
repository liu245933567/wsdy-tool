import { z } from 'zod';

export const SendMailItem = z.object({
  /** misc的信息 */
  message: z.string().trim().default('祝道友身体健康, 万事如意！'),
  /** 邮件物品信息 */
  attachment: z
    .string()
    .trim()
    .regex(/^\#I.*\#I$/, '请检查输入的发送内容是否正确')
    .refine((value) => {
      const count = (value.match(/#I/g) || []).length;
      return count % 2 === 0;
    }, '请检查输入的发送内容是否正确'),
  /** 邮件标题 */
  title: z.string().trim(),
});

export type SendMailItem = z.infer<typeof SendMailItem>;

/**
 * 邮件发送接口参数
 */
export const SendMailApiReq = z.object({
  /** 角色 id合集 */
  gid: z.string(),
  /** 是否在线邮件 */
  isOnline: z.boolean().optional(),
  mails: SendMailItem.array(),
});

/**
 * 邮件发送接口参数
 */
export type SendMailApiReq = z.infer<typeof SendMailApiReq>;

export const AdbConfigEditSchema = z.object({
  /** 配置名称 */
  name: z.string().trim(),
  value: z.string().trim(),
});

export type AdbConfigEditSchema = z.infer<typeof AdbConfigEditSchema>;

export const MailConfigEditSchema = SendMailItem.merge(
  z.object({
    startTime: z.string().trim(),
    id: z.string(),
    endTime: z.string().trim(),
  })
);

export type MailConfigEditSchema = z.infer<typeof MailConfigEditSchema>;

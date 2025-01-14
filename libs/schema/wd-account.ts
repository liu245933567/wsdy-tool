import { z } from 'zod';

/**
 * 账号信息
 */
export const WdAccountInfoSchema = z.object({
  /** 平台账号 110001 开头 */
  account: z.string().startsWith('110001'),
  /** 实际账号 */
  realAccount: z.string(),
  password: z.string(),
  /** 权限 */
  privilege: z.union([z.literal(0), z.literal(300), z.literal(1000)]),
  goldCoin: z.number().int(),
  giftGoldCoin: z.number().int(),
  /** 金元宝总数 */
  goldCoinTotal: z.number().int(),
  lastLoginTime: z.string(),
  /** 是否未初始化 */
  notInit: z.boolean().optional(),
});

export type WdAccountInfoSchema = z.infer<typeof WdAccountInfoSchema>;

/**
 * 可编辑 ADB account 信息
 */
export const WdAccountEditableInfoSchema = WdAccountInfoSchema.pick({
  account: true,
  goldCoin: true,
  giftGoldCoin: true,
  privilege: true,
});

export type WdAccountEditableInfoSchema = z.infer<
  typeof WdAccountEditableInfoSchema
>;

export const WdAccountChargeReqSchema = z.object({
  /** 角色账号 110001 开头 */
  account: z.string().startsWith('110001'),
  /** 目标角色id */
  gid: z.string(),
  /** 充值金额 */
  chargeAmount: z.union([
    z.literal(6),
    z.literal(30),
    z.literal(98),
    z.literal(198),
    z.literal(328),
    z.literal(648),
  ]),

  /** ccs 服务添加ip白名单 用来保证充值校验接口可以访问通 */
  newIp: z.string().ip().optional(),
});

export type WdAccountChargeReqSchema = z.infer<typeof WdAccountChargeReqSchema>;

export const WdAccountRegReqSchema = z.object({
  account: z.string().regex(/^[a-z0-9]+$/),
  password: z.string().regex(/^[A-Za-z0-9]+$/),
  ip: z.string().ip().optional(),
});

export type WdAccountRegReqSchema = z.infer<typeof WdAccountRegReqSchema>;

export const WdAccountDafeiRegReqSchema = z.object({
  account: z.string().regex(/^[a-z0-9]+$/),
  password: z.string().regex(/^[A-Za-z0-9]+$/),
  /** 角色名称 */
  roleName: z.string(),
  /**
   * 门派
   *  1 | 2 | 3 | 4 | 5
   * 分别对应金木水火土
   */
  clazz: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
  ]),
  /**
   * 角色性别
   * 1: 男
   * 2: 女
   */
  gender: z.union([z.literal(1), z.literal(2)]),
  /** 角色道行(天) */
  ability: z.number().int().min(0),
});

export type WdAccountDafeiRegReqSchema = z.infer<
  typeof WdAccountDafeiRegReqSchema
>;

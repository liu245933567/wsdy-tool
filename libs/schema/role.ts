import { z } from 'zod';

/**
 *  角色详情
 */
export const RoleInfoDetailSchema = z.object({
  /** 角色账号 */
  account: z.string(),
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
  /**
   * 角色在线状态
   * 0: 离线
   * 1: 在线
   */
  status: z.union([z.literal(0), z.literal(1)]),
  /** 角色等级 */
  level: z.number().int().min(1),
  /** 角色道行(天) */
  ability: z.number().int().min(0),
  /** 角色 ID */
  gid: z.string(),
  /**
   * 飞升类型
   * 1: 元婴
   * 2: 血婴
   * 3: 仙
   * 4: 魔
   */
  riseType: z
    .union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)])
    .optional(),
  /** 元婴等级 */
  yuanBabyLevel: z.number().int().min(1).optional(),
  /** 消费积分 */
  consumptions: z.number().int().min(0).optional(),
  /** 人物数据原始 LPC 报文 */
  userDataContent: z.string(),
  /** 上次登录时间 */
  // lastLoginTime: string;
  /** 银元宝数量 */
  silverCoin: z.number().int().min(0),
  /** 现金 */
  cash: z.number().int().min(0),
  /** 代金券 */
  coupon: z.number().int().min(0),
  missions: z
    .object({
      titleId: z.string(),
      name: z.string(),
      class: z.string(),
      state: z.string(),
    })
    .array(),
  /** 注册时间 */
  // createTime: string;
  /** 日常任务完成次数 */
  dailyMission: z.record(z.string(), z.number().int().min(0)),
});

/**
 * 角色详情
 */
export type RoleInfoDetailSchema = z.infer<typeof RoleInfoDetailSchema>;

/**
 * 角色信息预览
 */
export const RoleInfoSimpleSchema = RoleInfoDetailSchema.pick({
  account: true,
  roleName: true,
  clazz: true,
  gender: true,
  status: true,
  level: true,
  ability: true,
  gid: true,
});

/**
 * 角色信息预览
 */
export type RoleInfoSimpleSchema = z.infer<typeof RoleInfoSimpleSchema>;

/**
 * 携带物品
 */
export const CarryItemSchema = z.object({
  positionId: z.number().int(),
  name: z.string(),
  payload: z.any(),
});

/**
 * 携带物品
 */
export type CarryItemSchema = z.infer<typeof CarryItemSchema>;

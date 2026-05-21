import { z } from 'zod';
import { RoleInfoDetailSchema } from './role';

/**
 * 人物信息编辑
 */
export const EditRoleInfoPayload = RoleInfoDetailSchema.pick({
  level: true,
  ability: true,
  gender: true,
  clazz: true,
  riseType: true,
  yuanBabyLevel: true,
  consumptions: true,
  silverCoin: true,
  cash: true,
  coupon: true,
}).partial();

export type EditRoleInfoPayload = z.infer<typeof EditRoleInfoPayload>;

export const EditRoleInfoApiReq = z.object({
  /** 角色 id合集 */
  gid: z.string(),
  /** 需要更新的角色信息 */
  payload: EditRoleInfoPayload,
});

export type EditRoleInfoApiReq = z.infer<typeof EditRoleInfoApiReq>;

export const UnifiedModifyDaoInfo = z.object({
  rangeConfig: z
    .object({
      /** 开始等级 */
      start: z.number().int().min(1).max(9999),
      /** 结束等级 */
      end: z.number().int().min(1).max(9999),
      /** 年 */
      dao: z.number().int().min(1),
    })
    .array()
    .min(1),
  /** 强制修改道行，当前道行超过目标道行时也会被修改成目标道行 */
  force: z.boolean().optional(),
});

export type UnifiedModifyDaoInfo = z.infer<typeof UnifiedModifyDaoInfo>;

export const UnifiedModifyDaoInfoApiReq = z.object({
  gid: z.string(),
  payload: UnifiedModifyDaoInfo,
});

export type UnifiedModifyDaoInfoApiReq = z.infer<
  typeof UnifiedModifyDaoInfoApiReq
>;

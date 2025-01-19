import {
  EditRoleInfoApiReq,
  SendEquipmentApiReq,
  SendHorcruxApiReq,
  SendJewelryApiReq,
  SendMailApiReq,
  UnifiedModifyDaoInfoApiReq,
  UnifiedWuxueConditionSchema,
} from '@wdt/schema';
import {
  changePetWuxueWithConditionsService,
  clearBaggageService,
  coverRoleInfoService,
  coverUserCarryService,
  editRoleDaoInfoService,
  editRoleInfoService,
  getCarryListService,
  missionJumpService,
  queryRoleInfoService,
  resetDailyMissionService,
  sendEquipService,
  sendHorcruxService,
  sendJewelryService,
  sendMailService,
} from '@wdt/wd-service';
import { z } from 'zod';

import { protectedProcedure } from '../trpc';

export const roleRouter = {
  /** 角色信息 */
  info: protectedProcedure
    .input(z.object({ gid: z.string() }))
    .query(({ input, ctx }) => queryRoleInfoService(ctx.wdKnex, input)),

  /** 修改角色信息 */
  infoEdit: protectedProcedure
    .input(EditRoleInfoApiReq)
    .mutation(({ ctx, input }) => editRoleInfoService(ctx.wdKnex, input)),

  /** 覆盖角色信息 */
  infoCover: protectedProcedure
    .input(z.object({ gid: z.string(), content: z.string() }))
    .mutation(({ ctx, input }) => coverRoleInfoService(ctx.wdKnex, input)),

  dailymission: {
    reset: protectedProcedure
      .input(z.object({ gid: z.string(), titleId: z.string() }))
      .mutation(async ({ ctx, input }) => {
        return resetDailyMissionService(ctx.wdKnex, input);
      }),
  },

  mission: {
    jump: protectedProcedure
      .input(
        z.object({ gid: z.string(), titleId: z.string(), state: z.string() }),
      )
      .mutation(({ ctx, input }) => missionJumpService(ctx.wdKnex, input)),
  },

  baggage: {
    info: protectedProcedure
      .input(z.object({ gid: z.string() }))
      .query(({ ctx, input }) => getCarryListService(ctx.wdKnex, input)),

    delete: protectedProcedure
      .input(z.object({ gid: z.string(), target: z.string().array() }))
      .mutation(({ ctx, input }) => clearBaggageService(ctx.wdKnex, input)),

    cover: protectedProcedure
      .input(z.object({ gid: z.string(), content: z.string() }))
      .mutation(({ ctx, input }) => coverUserCarryService(ctx.wdKnex, input)),
  },

  /** 发送首饰 */
  jewelry: protectedProcedure
    .input(SendJewelryApiReq)
    .mutation(({ ctx, input }) => sendJewelryService(ctx.wdKnex, input)),

  /** 发送装备 */
  equipment: protectedProcedure
    .input(SendEquipmentApiReq)
    .mutation(({ ctx, input }) => sendEquipService(ctx.wdKnex, input)),

  /** 发送魂器 */
  horcrux: protectedProcedure
    .input(SendHorcruxApiReq)
    .mutation(({ ctx, input }) => sendHorcruxService(ctx.wdKnex, input)),

  mail: {
    /** 发送邮件 */
    send: protectedProcedure
      .input(SendMailApiReq)
      .mutation(({ ctx, input }) => sendMailService(ctx.wdKnex, input)),
  },

  /** 宠物武学平衡 */
  containerwuxuebalance: protectedProcedure
    .input(
      z.object({
        gid: z.string(),
        conditionOption: UnifiedWuxueConditionSchema,
      }),
    )
    .mutation(({ ctx, input }) =>
      changePetWuxueWithConditionsService(ctx.wdKnex, input),
    ),

  daoedit: protectedProcedure
    .input(UnifiedModifyDaoInfoApiReq)
    .mutation(({ ctx, input }) => editRoleDaoInfoService(ctx.wdKnex, input)),
};

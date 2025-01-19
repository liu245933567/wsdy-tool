import { EditRoleInfoApiReq, SendJewelryApiReq } from '@wdt/schema';
import {
  clearBaggageService,
  coverRoleInfoService,
  coverUserCarryService,
  editRoleInfoService,
  getCarryListService,
  missionJumpService,
  queryRoleInfoService,
  resetDailyMissionService,
  sendJewelryService,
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
};

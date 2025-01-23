import type { TRPCRouterRecord } from '@trpc/server';
import {
  AddPetApiReqSchema,
  EditAddChildDataSchema,
  EditPetInfoApiReq,
  EditRoleInfoApiReq,
  MailInfoReqSchema,
  SendEquipmentApiReq,
  SendHorcruxApiReq,
  SendJewelryApiReq,
  SendMailApiReq,
  SendTaiyinReq,
  SendWuhunReq,
  UnifiedModifyDaoInfoApiReq,
  UnifiedWuxueConditionSchema,
} from '@wdt/schema';
import {
  addAppointedMailService,
  addChildService,
  addTaiyinService,
  addWuhunService,
  changePetWuxueWithConditionsService,
  childDeleteService,
  clearBaggageService,
  coverRoleInfoService,
  coverStoreDataContentTyzqService,
  coverStoreDataContentWhjpService,
  coverUserCarryService,
  coverUserContainerService,
  deleteMailService,
  deletePetInfoService,
  editRoleDaoInfoService,
  editRoleInfoService,
  getCarryListService,
  getRoleCarryPats,
  missionJumpService,
  postPetInfoService,
  putPetInfoService,
  queryChildrenService,
  queryMailListService,
  queryRoleInfoService,
  queryTaiyinStoreInfoService,
  queryWuhunStoreInfoService,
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
      .mutation(({ ctx, input }) =>
        input.isOnline
          ? addAppointedMailService(ctx.wdKnex, input)
          : sendMailService(ctx.wdKnex, input),
      ),

    /** 邮件列表 */
    list: protectedProcedure
      .input(MailInfoReqSchema)
      .query(({ ctx, input }) => queryMailListService(ctx.wdKnex, input)),

    /** 邮件删除 */
    delete: protectedProcedure
      .input(z.object({ ids: z.string().array() }))
      .mutation(({ ctx, input }) => deleteMailService(ctx.wdKnex, input)),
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

  /** 角色道行修改 */
  daoedit: protectedProcedure
    .input(UnifiedModifyDaoInfoApiReq)
    .mutation(({ ctx, input }) => editRoleDaoInfoService(ctx.wdKnex, input)),

  container: {
    /** 角色 container 信息 */
    info: protectedProcedure
      .input(z.object({ gid: z.string() }))
      .query(({ ctx, input }) => getRoleCarryPats(ctx.wdKnex, input)),

    /** 宠物编辑 */
    petedit: protectedProcedure
      .input(EditPetInfoApiReq)
      .mutation(({ ctx, input }) => putPetInfoService(ctx.wdKnex, input)),

    /** 宠物添加 */
    petadd: protectedProcedure
      .input(AddPetApiReqSchema)
      .mutation(({ ctx, input }) => postPetInfoService(ctx.wdKnex, input)),

    /** 宠物删除 */
    petdelete: protectedProcedure
      .input(z.object({ gid: z.string(), positionId: z.number() }))
      .mutation(({ ctx, input }) => deletePetInfoService(ctx.wdKnex, input)),

    /** 角色 container 覆盖 */
    cover: protectedProcedure
      .input(z.object({ gid: z.string(), content: z.string() }))
      .mutation(({ ctx, input }) =>
        coverUserContainerService(ctx.wdKnex, input),
      ),
  },
  /** 娃娃列表 */
  child: {
    list: protectedProcedure
      .input(z.object({ gid: z.string() }))
      .query(({ ctx, input }) => queryChildrenService(ctx.wdKnex, input)),

    /** 娃娃添加 */
    add: protectedProcedure
      .input(
        z.object({
          gid: z.string(),
          children: EditAddChildDataSchema.array().min(1),
        }),
      )
      .mutation(({ ctx, input }) => addChildService(ctx.wdKnex, input)),

    /** 娃娃删除 */
    delete: protectedProcedure
      .input(z.object({ gid: z.string(), childId: z.string() }))
      .mutation(({ ctx, input }) => childDeleteService(ctx.wdKnex, input)),
  },

  wuhun: {
    info: protectedProcedure
      .input(z.object({ gid: z.string() }))
      .query(({ ctx, input }) => queryWuhunStoreInfoService(ctx.wdKnex, input)),

    send: protectedProcedure
      .input(SendWuhunReq)
      .mutation(({ ctx, input }) => addWuhunService(ctx.wdKnex, input)),

    cover: protectedProcedure
      .input(z.object({ gid: z.string(), content: z.string() }))
      .mutation(({ ctx, input }) =>
        coverStoreDataContentWhjpService(ctx.wdKnex, input),
      ),
  },

  taiyin: {
    info: protectedProcedure
      .input(z.object({ gid: z.string() }))
      .query(({ ctx, input }) =>
        queryTaiyinStoreInfoService(ctx.wdKnex, input),
      ),

    send: protectedProcedure
      .input(SendTaiyinReq)
      .mutation(({ ctx, input }) => addTaiyinService(ctx.wdKnex, input)),

    cover: protectedProcedure
      .input(z.object({ gid: z.string(), content: z.string() }))
      .mutation(({ ctx, input }) =>
        coverStoreDataContentTyzqService(ctx.wdKnex, input),
      ),
  },
} satisfies TRPCRouterRecord;

import {
  WdAccountChargeReqSchema,
  WdAccountDafeiRegReqSchema,
  WdAccountEditableInfoSchema,
  WdAccountRegReqSchema,
} from '@wdt/schema';
import {
  accountChargeOnlineService,
  changeAccountPasswordService,
  editAdbAccountInfoService,
  getPublicIp,
  queryAllAccountService,
  registerAccountService,
  registerDafeiAccountService,
} from '@wdt/wd-service';
import { z } from 'zod';

import { protectedProcedure } from '../trpc';
import type { TRPCRouterRecord } from '@trpc/server';

export const accountRouter = {
  /** 查询所有账号 */
  all: protectedProcedure.query(({ ctx }) =>
    queryAllAccountService(ctx.wdKnex),
  ),

  /** 修改 adb 账号信息 */
  adbedit: protectedProcedure
    .input(WdAccountEditableInfoSchema)
    .mutation(({ ctx, input }) => editAdbAccountInfoService(ctx.wdKnex, input)),

  /** 修改 sdk 账号密码 */
  passchange: protectedProcedure
    .input(
      z.object({
        account: z.string(),
        password: z.string().regex(/^[a-zA-Z0-9]{6,16}$/),
      }),
    )
    .mutation(({ ctx, input }) =>
      changeAccountPasswordService(ctx.wdKnex, input),
    ),

  /** 在线充值 */
  charge: protectedProcedure
    .input(WdAccountChargeReqSchema)
    .mutation(async ({ ctx, input }) => {
      const ip = await getPublicIp();

      if (input.newIp) {
        input.newIp = ip;
      }

      return accountChargeOnlineService(ctx.wdKnex, input);
    }),

  /** 注册账号 */
  reg: protectedProcedure
    .input(WdAccountRegReqSchema)
    .mutation(({ ctx, input }) => registerAccountService(ctx.wdKnex, input)),

  /** 注册大飞账号 */
  dafeireg: protectedProcedure
    .input(WdAccountDafeiRegReqSchema)
    .mutation(({ ctx, input }) =>
      registerDafeiAccountService(ctx.wdKnex, input),
    ),
} satisfies TRPCRouterRecord;

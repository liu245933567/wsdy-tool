import type { TRPCRouterRecord } from '@trpc/server';
import {
  ChatInfoSchema,
  MailConfigEditSchema,
  TableSearchSchema,
} from '@wdt/schema';
import {
  genRankCharService,
  queryMailConfigService,
  searchChatlogService,
  updateMailConfigService,
  verifyAnyInlineService,
} from '@wdt/wd-service';
import { z } from 'zod';

import { protectedProcedure } from '../trpc';

export const otherRouter = {
  /** 查询聊天记录 */
  chatlog: protectedProcedure
    .input(TableSearchSchema.merge(ChatInfoSchema.partial()))
    .query(({ ctx, input }) => {
      return searchChatlogService(ctx.wdKnex, input);
    }),
  /** 验证是否在线 */
  noonline: protectedProcedure.query(({ ctx }) => {
    return verifyAnyInlineService(ctx.wdKnex);
  }),

  rank: {
    /** 生成排行榜 */
    genchar: protectedProcedure
      .input(z.object({ level: z.number().int().min(1) }))
      .mutation(({ ctx, input }) => {
        return genRankCharService(ctx.wdKnex, input);
      }),
  },

  giftmail: {
    /** 上线邮件设置 */
    config: protectedProcedure.query(({ ctx }) =>
      queryMailConfigService(ctx.wdKnex),
    ),
    setconfig: protectedProcedure
      .input(MailConfigEditSchema)
      .mutation(({ ctx, input }) => updateMailConfigService(ctx.wdKnex, input)),
  },
} satisfies TRPCRouterRecord;

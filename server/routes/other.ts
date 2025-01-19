import type { TRPCRouterRecord } from '@trpc/server';
import { ChatInfoSchema, TableSearchSchema } from '@wdt/schema';
import { searchChatlogService, verifyAnyInlineService } from '@wdt/wd-service';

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
} satisfies TRPCRouterRecord;

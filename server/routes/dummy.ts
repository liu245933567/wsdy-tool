import type { TRPCRouterRecord } from '@trpc/server';
import { z } from 'zod';

import { protectedProcedure } from '../trpc';

export const dummyRouter = {
  kickoff: protectedProcedure
    .input(
      z.object({
        gid: z.string(),
        roleName: z.string(),
      }),
    )
    .mutation(() => {
      throw new Error('该功能尚未完成');
    }),

  /** 注册假人 */
  register: protectedProcedure
    .input(
      z.object({
        gid: z.string(),
        account: z.string(),
        password: z.string(),
      }),
    )
    .mutation(() => {
      throw new Error('该功能尚未完成');
    }),
} satisfies TRPCRouterRecord;

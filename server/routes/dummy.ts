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
        gid: z.string().optional(),
        account: z.string(),
        password: z.string(),
      }),
    )
    .mutation(({ input, ctx }) => {
      if (!ctx.dummyCluster) {
        throw new Error('dummyCluster 未初始化');
      }

      const { account, password } = input;

      console.log('addClient', account, password);

      ctx.dummyCluster?.addClient({
        id: `${Date.now()}-${Math.random()}`,
        host: '110.40.64.171',
        aaaPort: 3001,
        account: '110001s20001',
        // account: account.startsWith('110001') ? account : `110001${account}`,
        password,
        gsLines: ['永结同心1线'],
        dist: '永结同心',
      });

      return {
        success: true,
      };
    }),
} satisfies TRPCRouterRecord;

// 4d5a000000000000000fb0580c313130303031733230303031
// 4d5a000000000000000fb0580c313130303031733230303031

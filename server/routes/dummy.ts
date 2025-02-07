import type { TRPCRouterRecord } from '@trpc/server';
import { and, eq } from '@wdt/db';
import { WdDummy } from '@wdt/db/schema';
import { z } from 'zod';

import { protectedProcedure } from '../trpc';

export const dummyRouter = {
  /** 踢下线 */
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

  /** 获取假人配置列表 */
  dummyConfigList: protectedProcedure.query(({ ctx }) => {
    const { db } = ctx;

    return db.query.WdDummy.findMany();
  }),

  /** 获取当前区组下的假人列表 */
  dummyRunningList: protectedProcedure.query(({ ctx }) => {
    const { dummyCluster, serverConfig } = ctx;

    if (!dummyCluster) {
      throw new Error('dummyCluster 未初始化');
    }

    return dummyCluster.queryClientGroup(serverConfig.serverId);
  }),

  /** 删除假人 */
  deleteDummy: protectedProcedure
    .input(z.object({ dummyId: z.string() }))
    .mutation(({ input, ctx }) => {
      const { dummyCluster } = ctx;

      if (!dummyCluster) {
        throw new Error('dummyCluster 未初始化');
      }

      dummyCluster.removeClient(input.dummyId);

      return ctx.db.delete(WdDummy).where(eq(WdDummy.dummyId, input.dummyId));
    }),

  /** 上线假人 */
  online: protectedProcedure
    .input(
      z.object({
        dummyId: z.string(),
        account: z.string(),
      }),
    )

    .mutation(({ input, ctx }) => {
      const { dummyCluster, serverConfig } = ctx;

      if (!dummyCluster) {
        throw new Error('dummyCluster 未初始化');
      }

      if (
        !serverConfig.serverId ||
        !serverConfig.serverHost ||
        !serverConfig.dbConfig.aaaPort ||
        !serverConfig.dbConfig.dist
      ) {
        throw new Error('区组端口参数缺失');
      }

      dummyCluster.addClient({
        id: input.dummyId,
        serverId: serverConfig.serverId,
        host: serverConfig.serverHost,
        aaaPort: serverConfig.dbConfig.aaaPort,
        account: input.account,
        password: '111111',
        dist: serverConfig.dbConfig.dist,
      });
    }),

  /** 注册假人 */
  register: protectedProcedure
    .input(
      z.object({
        gid: z.string().optional(),
        account: z.string(),
        password: z.string(),
        immediatelyRun: z.boolean().optional(),
        autoLogin: z.boolean().optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const { dummyCluster, db, serverConfig } = ctx;
      const { serverId, serverHost, dbConfig } = serverConfig;

      if (!dummyCluster) {
        throw new Error('dummyCluster 未初始化');
      }

      if (!dbConfig.dist || !dbConfig.aaaPort) {
        throw new Error('区组端口参数缺失');
      }

      const account = input.account.startsWith('110001')
        ? input.account
        : `110001${input.account}`;

      const tar = await db.query.WdDummy.findFirst({
        where: and(
          eq(WdDummy.serverId, serverId),
          eq(WdDummy.account, account),
        ),
      });

      if (tar) {
        throw new Error('该账号已添加至虚拟终端列表，无需重复添加');
      }

      const newTar = await db
        .insert(WdDummy)
        .values({
          account,
          serverId,
          defaultGid: input.gid,
          autoLogin: input.autoLogin,
        })
        .returning();

      const val = newTar[0];

      if (input.immediatelyRun) {
        ctx.dummyCluster?.addClient({
          id: val.dummyId,
          serverId: serverId,
          host: serverHost,
          aaaPort: dbConfig.aaaPort,
          account: account.startsWith('110001') ? account : `110001${account}`,
          password: input.password,
          dist: dbConfig.dist,
        });
      }

      return {
        success: true,
      };
    }),
} satisfies TRPCRouterRecord;

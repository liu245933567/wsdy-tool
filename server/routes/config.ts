import type { TRPCRouterRecord } from '@trpc/server';
import { and, eq } from '@wdt/db';
import {
  AppConfig,
  DatabaseStoreConfig,
  ServerConfig,
  WdDummy,
} from '@wdt/db/schema';
import { WdServerConfigNextSchema } from '@wdt/schema';
import { getSerevrConfigService, wdKnex } from '@wdt/wd-service';
import { z } from 'zod';

import { protectedAuthProcedure } from '../trpc';

export const configRouter = {
  /**
   * 服务器配置
   */
  serverConfig: protectedAuthProcedure.query(async ({ ctx }) => {
    const result = await ctx.db.query.ServerConfig.findMany({
      with: {
        dbConfig: true,
      },
    });

    const currentServerId = await ctx.db.query.AppConfig.findFirst({
      where: eq(AppConfig.name, 'currentServerId'),
    });

    return {
      serverConfigList: result.map<WdServerConfigNextSchema>((server) => ({
        ...server,
        dbPort: server.dbConfig.port,
        dbUsername: server.dbConfig.username,
        dbPassword: server.dbConfig.password,
        dbSdk: server.dbConfig.sdk,
        dbAdb: server.dbConfig.adb,
      })),
      currentServerId: currentServerId?.value,
    };
  }),

  /**
   * 设置当前服务器
   */
  setCurrentServerId: protectedAuthProcedure
    .input(z.object({ serverId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const currentServerId = await ctx.db.query.AppConfig.findFirst({
        where: eq(AppConfig.name, 'currentServerId'),
      });

      if (!currentServerId) {
        return ctx.db.insert(AppConfig).values({
          name: 'currentServerId',
          value: input.serverId,
        });
      }

      return ctx.db
        .update(AppConfig)
        .set({ value: input.serverId })
        .where(eq(AppConfig.name, 'currentServerId'));
    }),

  /**
   * 添加服务器配置
   */
  createServerConfig: protectedAuthProcedure
    .input(WdServerConfigNextSchema)
    .mutation(async ({ input, ctx }) => {
      const knex = wdKnex({
        host: input.serverHost,
        port: input.dbPort,
        user: input.dbUsername,
        password: input.dbPassword,
        dbMap: {
          sdk: input.dbSdk,
          adb: input.dbAdb,
        },
      });

      const result = await getSerevrConfigService(knex);

      const dbConfig = await ctx.db
        .insert(DatabaseStoreConfig)
        .values({
          port: input.dbPort,
          username: input.dbUsername,
          password: input.dbPassword,
          sdk: input.dbSdk,
          adb: input.dbAdb,
          ddb: result.dbDdb,
          ldb: result.dbLdb,
          mdb: result.dbMdb,
          gddb: result.dbGddb,
          gsdb: result.dbGsdb,
          sdb: result.dbSdb,
          sldb: result.dbSldb,
          tdb: result.dbTdb,
          dist: result.dist,
          aaaPort: result.aaaPort,
        })
        .returning();

      return ctx.db.insert(ServerConfig).values({
        serverName: input.serverName,
        serverHost: input.serverHost,
        dbId: dbConfig[0].dbId,
      });
    }),

  /**
   * 更新服务器配置
   */
  updateServerConfig: protectedAuthProcedure
    .input(WdServerConfigNextSchema)
    .mutation(async ({ input, ctx }) => {
      if (!input.serverId) {
        throw new Error('Server ID is required');
      }

      const serverConfig = await ctx.db.query.ServerConfig.findFirst({
        where: eq(ServerConfig.serverId, input.serverId),
      });

      if (!serverConfig) {
        throw new Error('Server config not found');
      }

      const knex = wdKnex({
        host: input.serverHost,
        port: input.dbPort,
        user: input.dbUsername,
        password: input.dbPassword,
        dbMap: {
          sdk: input.dbSdk,
          adb: input.dbAdb,
        },
      });

      const result = await getSerevrConfigService(knex);

      await ctx.db
        .update(DatabaseStoreConfig)
        .set({
          port: input.dbPort,
          username: input.dbUsername,
          password: input.dbPassword,
          sdk: input.dbSdk,
          adb: input.dbAdb,
          ddb: result.dbDdb,
          ldb: result.dbLdb,
          mdb: result.dbMdb,
          gddb: result.dbGddb,
          gsdb: result.dbGsdb,
          sdb: result.dbSdb,
          sldb: result.dbSldb,
          tdb: result.dbTdb,
          dist: result.dist,
          aaaPort: result.aaaPort,
        })
        .where(eq(DatabaseStoreConfig.dbId, serverConfig.dbId));

      return ctx.db
        .update(ServerConfig)
        .set({
          serverName: input.serverName,
          serverHost: input.serverHost,
        })
        .where(eq(ServerConfig.serverId, input.serverId));
    }),

  /**
   * 删除服务器配置
   */
  deleteServerConfig: protectedAuthProcedure
    .input(
      z.object({
        serverId: z.string(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const targetServerId = await ctx.db.query.AppConfig.findFirst({
        where: and(
          eq(AppConfig.name, 'currentServerId'),
          eq(AppConfig.value, input.serverId),
        ),
      });

      if (targetServerId) {
        throw new Error('当前服务器正在被使用，无法被删除');
      }

      const serverConfig = await ctx.db.query.ServerConfig.findFirst({
        where: eq(ServerConfig.serverId, input.serverId),
      });

      if (!serverConfig) {
        throw new Error('Server config not found');
      }

      await ctx.db
        .delete(ServerConfig)
        .where(eq(ServerConfig.serverId, input.serverId));

      await ctx.db.delete(WdDummy).where(eq(WdDummy.serverId, input.serverId));

      return ctx.db
        .delete(DatabaseStoreConfig)
        .where(eq(DatabaseStoreConfig.dbId, serverConfig.dbId));
    }),
} satisfies TRPCRouterRecord;

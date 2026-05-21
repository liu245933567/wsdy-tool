import type { TRPCRouterRecord } from '@trpc/server';
import type { DBInstance } from '@wdt/db/client';
import type { DummyCluster } from '@wdt/dummy';
import type { WdKnex } from '@wdt/wd-service';
import type { InferSelectModel } from 'drizzle-orm';
import { and, eq } from '@wdt/db';
import { AppConfig, WdDummy } from '@wdt/db/schema';
import {
  BatchGenerateDummySchema,
  DummyConfigSchema,
  RegisterDummySchema,
} from '@wdt/schema';
import {
  genDummyAccountListService,
  queryGsListService,
  queryOnlineInfoService,
  registerAccountService,
} from '@wdt/wd-service';
import { z } from 'zod';

import { protectedDummyProcedure, protectedProcedure } from '../trpc';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type WdDummySelectType = InferSelectModel<typeof WdDummy>;

interface ServerConfig {
  serverId: string;
  serverHost: string;
  dbConfig: {
    aaaPort: number;
    dist: string;
  };
}

/** 插入假人至数据库 */
const insertDummyToDbService = async ({
  db,
  input,
  serverConfig,
  catchRepetitive,
}: {
  db: DBInstance;
  input: RegisterDummySchema;
  serverConfig: ServerConfig;
  /** 是否捕获重复账号 */
  catchRepetitive?: boolean;
}) => {
  const { serverId } = serverConfig;

  const account = input.account.startsWith('110001')
    ? input.account
    : `110001${input.account}`;

  const tar = await db.query.WdDummy.findFirst({
    where: and(eq(WdDummy.serverId, serverId), eq(WdDummy.account, account)),
  });

  if (tar) {
    if (catchRepetitive) {
      return tar;
    }
    throw new Error('该账号已添加至虚拟终端列表，无需重复添加');
  }

  const newTar = await db
    .insert(WdDummy)
    .values({
      account,
      serverId,
      defaultGid: input.gid,
      defaultRoleName: input.roleName,
      autoLogin: input.autoLogin,
    })
    .returning();

  return newTar[0];
};

const queryDummyConfigService = async ({ db }: { db: DBInstance }) => {
  const tar = await db.query.AppConfig.findFirst({
    where: eq(AppConfig.name, 'DUMMY_CONFIG'),
  });

  if (!tar?.value) {
    throw new Error('未找到虚拟终端集群配置，请到设置页面配置相关信息');
  }

  const schema = DummyConfigSchema.omit({ worldTeam: true }).merge(
    z.object({
      worldTeam: z.array(z.string()),
    }),
  );

  return schema.parse(JSON.parse(tar.value));
};

const registerDummyClientService = async ({
  dummyCluster,
  serverConfig,
  wdKnex,
  input,
}: {
  dummyCluster: DummyCluster;
  serverConfig: ServerConfig;
  wdKnex: WdKnex;
  input: WdDummySelectType & {
    defaultGender?: 1 | 2;
    defaultPolar?: 1 | 2 | 3 | 4 | 5;
  };
}) => {
  const { serverId, serverHost, dbConfig } = serverConfig;

  const gsList = await queryGsListService(wdKnex, {
    alias: '游戏线路',
  });

  const gsLines = gsList.map((i) => i.server);

  dummyCluster.addClient({
    id: input.dummyId,
    serverId: serverId,
    host: serverHost,
    aaaPort: dbConfig.aaaPort,
    account: input.account.startsWith('110001')
      ? input.account
      : `110001${input.account}`,
    password: '111111',
    dist: dbConfig.dist,
    gsLines,
    defaultGender: input.defaultGender,
    defaultPolar: input.defaultPolar,
  });
};

export const dummyRouter = {
  /** 踢下线 */
  kickoff: protectedDummyProcedure
    .input(
      z.object({
        gid: z.string(),
        account: z.string(),
        roleName: z.string(),
      }),
    )
    .mutation(({ input, ctx }) => {
      const { dummyCluster, serverConfig } = ctx;

      const client = dummyCluster.queryGmClientInGroup(serverConfig.serverId);

      if (!client) {
        throw new Error('未匹配到相关权限终端');
      }

      client.kickoff(input);

      return { success: true };
    }),

  /** 清理所有在线角色 */
  kickoffAll: protectedDummyProcedure.mutation(async ({ ctx }) => {
    const { dummyCluster, serverConfig, wdKnex } = ctx;

    const client = dummyCluster.queryGmClientInGroup(serverConfig.serverId);

    if (!client) {
      throw new Error('未匹配到相关权限终端');
    }

    const list = await queryOnlineInfoService(wdKnex);

    client.kickoff(list.filter((i) => i.roleName));

    await sleep(3000);

    dummyCluster.clearAllClient();

    await sleep(1500);

    return { success: true };
  }),

  /** 获取假人配置列表 */
  dummyConfigList: protectedProcedure.query(({ ctx }) => {
    const { db, serverConfig } = ctx;

    return db.query.WdDummy.findMany({
      where: eq(WdDummy.serverId, serverConfig.serverId),
    });
  }),

  destroyDummyClient: protectedDummyProcedure
    .input(
      z.object({
        dummyId: z.string(),
      }),
    )
    .mutation(({ input, ctx }) => {
      const { dummyCluster } = ctx;
      dummyCluster.removeClient(input.dummyId);

      return { success: true };
    }),

  /** 获取当前区组下的假人列表 */
  dummyRunningList: protectedDummyProcedure.query(({ ctx }) => {
    const { dummyCluster, serverConfig } = ctx;

    return dummyCluster.queryClientGroup(serverConfig.serverId);
  }),

  /** 更新假人配置 */
  updateDummy: protectedProcedure
    .input(z.object({ dummyId: z.string(), autoLogin: z.boolean() }))

    .mutation(({ input, ctx }) => {
      return ctx.db
        .update(WdDummy)
        .set({
          autoLogin: input.autoLogin,
        })
        .where(eq(WdDummy.dummyId, input.dummyId));
    }),

  /** 上线自动登录假人 */
  onlineAutoLogin: protectedDummyProcedure.mutation(async ({ ctx }) => {
    const { dummyCluster, serverConfig, db, wdKnex } = ctx;

    const tar = await db.query.WdDummy.findMany({
      where: eq(WdDummy.autoLogin, true),
    });

    const gsList = await queryGsListService(wdKnex, {
      alias: '游戏线路',
    });

    for (const item of tar) {
      dummyCluster.addClient({
        id: item.dummyId,
        serverId: serverConfig.serverId,
        host: serverConfig.serverHost,
        aaaPort: serverConfig.dbConfig.aaaPort,
        account: item.account,
        password: '111111',
        gsLines: gsList.map((i) => i.server),
        dist: serverConfig.dbConfig.dist,
      });
    }
  }),

  /** 删除假人 */
  deleteDummy: protectedDummyProcedure
    .input(z.object({ dummyId: z.string() }))
    .mutation(({ input, ctx }) => {
      const { dummyCluster } = ctx;

      dummyCluster.removeClient(input.dummyId);

      return ctx.db.delete(WdDummy).where(eq(WdDummy.dummyId, input.dummyId));
    }),

  /** 清理所有假人 */
  clearAllDummy: protectedDummyProcedure.mutation(({ ctx }) => {
    const { dummyCluster } = ctx;

    dummyCluster.clearAllClient();

    return { success: true };
  }),

  /** 上线假人 */
  online: protectedDummyProcedure
    .input(
      z.object({
        dummyId: z.string(),
        account: z.string(),
      }),
    )

    .mutation(async ({ input, ctx }) => {
      const { dummyCluster, serverConfig, wdKnex } = ctx;

      const gsList = await queryGsListService(wdKnex, {
        alias: '游戏线路',
      });

      dummyCluster.addClient({
        id: input.dummyId,
        serverId: serverConfig.serverId,
        host: serverConfig.serverHost,
        aaaPort: serverConfig.dbConfig.aaaPort,
        account: input.account,
        password: '111111',
        dist: serverConfig.dbConfig.dist,
        gsLines: gsList.map((i) => i.server),
      });
    }),

  /** 上线所有假人 */
  onlineAll: protectedDummyProcedure.mutation(async ({ ctx }) => {
    const { dummyCluster, serverConfig, db, wdKnex } = ctx;

    const list = await db.query.WdDummy.findMany({
      where: eq(WdDummy.serverId, serverConfig.serverId),
    });

    const gsList = await queryGsListService(wdKnex, {
      alias: '游戏线路',
    });

    const gsLines = gsList.map((i) => i.server);

    for (const item of list) {
      if (dummyCluster.hasClient(item.dummyId)) {
        continue;
      }

      dummyCluster.addClient({
        id: item.dummyId,
        serverId: serverConfig.serverId,
        host: serverConfig.serverHost,
        aaaPort: serverConfig.dbConfig.aaaPort,
        account: item.account,
        password: '111111',
        dist: serverConfig.dbConfig.dist,
        gsLines,
      });

      await sleep(200);
    }

    return { success: true };
  }),

  /** 下线所有假人 */
  offlineAll: protectedDummyProcedure.mutation(async ({ ctx }) => {
    const { dummyCluster } = ctx;

    dummyCluster.clearAllClient();

    await sleep(3000);

    return { success: true };
  }),

  /** 注册假人 */
  register: protectedDummyProcedure
    .input(RegisterDummySchema)
    .mutation(async ({ input, ctx }) => {
      const { dummyCluster, db, serverConfig, wdKnex } = ctx;

      const val = await insertDummyToDbService({
        db,
        input,
        serverConfig,
      });

      if (input.immediatelyRun) {
        await registerDummyClientService({
          dummyCluster,
          serverConfig,
          wdKnex,
          input: val,
        });
      }

      return {
        success: true,
      };
    }),

  /** 发送系统消息 */
  tellEx: protectedDummyProcedure
    .input(
      z.object({
        name: z.string(),
        gid: z.string(),
        content: z.string(),
      }),
    )
    .mutation(({ input, ctx }) => {
      const { dummyCluster, serverConfig } = ctx;

      const client = dummyCluster.queryGmClientInGroup(serverConfig.serverId);

      if (!client) {
        throw new Error('未匹配到相关权限终端');
      }

      client.tellEx(input);
    }),

  /** 封闭角色 */
  blockUser: protectedDummyProcedure
    .input(
      z.object({
        name: z.string(),
        gid: z.string(),
        time: z.number(),
        reason: z.string(),
      }),
    )
    .mutation(({ input, ctx }) => {
      const { dummyCluster, serverConfig } = ctx;

      const client = dummyCluster.queryGmClientInGroup(serverConfig.serverId);

      if (!client) {
        throw new Error('未匹配到相关权限终端');
      }

      client.blockUser(input);
    }),

  config: protectedDummyProcedure.query(({ ctx }) => {
    const { dummyCluster } = ctx;

    const { worldTeam, ...rest } = dummyCluster.dummyConfig;

    return {
      ...rest,
      worldTeam: worldTeam.join(','),
    };
  }),

  /**
   * 更新假人集群运行配置
   */
  updateConfig: protectedDummyProcedure
    .input(DummyConfigSchema)
    .mutation(async ({ input, ctx }) => {
      const { dummyCluster, db } = ctx;

      const { worldTeam, ...rest } = input;

      const data = {
        ...rest,
        worldTeam: worldTeam.split(','),
      };

      const tar = await db.query.AppConfig.findFirst({
        where: eq(AppConfig.name, 'DUMMY_CONFIG'),
      });

      if (tar) {
        await db
          .update(AppConfig)
          .set({
            value: JSON.stringify(data),
          })
          .where(eq(AppConfig.configId, tar.configId));
      } else {
        await db.insert(AppConfig).values({
          name: 'DUMMY_CONFIG',
          value: JSON.stringify(data),
        });
      }

      dummyCluster.setDummyConfig(data);

      return {
        success: true,
      };
    }),

  /** 批量生成假人 */
  batchGenerate: protectedDummyProcedure
    .input(BatchGenerateDummySchema)
    .mutation(async ({ input, ctx }) => {
      const { dummyCluster, db, wdKnex, serverConfig } = ctx;

      const { defaultAccountPrefix, defaultPassword } =
        await queryDummyConfigService({ db });

      const newAccountList = await genDummyAccountListService(wdKnex, {
        accountNum: input.accountNum,
        accountPrefix: defaultAccountPrefix,
      });

      const totalLength = newAccountList.length;
      let successCount = 0;
      let errorCount = 0;

      for (const account of newAccountList) {
        try {
          await registerAccountService(wdKnex, {
            account: account.replaceAll('110001', ''),
            password: defaultPassword,
            catchRepetitive: true,
          });
          const val = await insertDummyToDbService({
            db,
            serverConfig,
            input: {
              account,
              password: defaultPassword,
              autoLogin: true,
            },
            catchRepetitive: true,
          });

          await registerDummyClientService({
            dummyCluster,
            serverConfig,
            wdKnex,
            input: {
              ...val,
              defaultGender: input.defaultGender,
              defaultPolar: input.defaultPolar,
            },
          });

          successCount++;
        } catch (error) {
          console.error(error);
          errorCount++;
        }
      }

      return {
        totalLength,
        successCount,
        errorCount,
      };
    }),

  /** 将已有的假人账号添加至假人列表 */
  reRegister: protectedDummyProcedure.mutation(async ({ ctx }) => {
    const { db, wdKnex, serverConfig } = ctx;

    const { defaultAccountPrefix, defaultPassword } =
      await queryDummyConfigService({ db });

    const newAccountList = await genDummyAccountListService(wdKnex, {
      isExist: true,
      accountPrefix: defaultAccountPrefix,
    });

    for (const account of newAccountList) {
      try {
        await registerAccountService(wdKnex, {
          account: account.replaceAll('110001', ''),
          password: defaultPassword,
          catchRepetitive: true,
        });
        await insertDummyToDbService({
          db,
          serverConfig,
          input: {
            account,
            password: defaultPassword,
            autoLogin: true,
          },
          catchRepetitive: true,
        });
      } catch (error) {
        console.error(error);
      }
    }
  }),
} satisfies TRPCRouterRecord;

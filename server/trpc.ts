import type { DBInstance } from '@wdt/db/client';
import type { DummyCluster } from '@wdt/dummy';
import type { BaseLogger } from 'pino';
import { initTRPC, TRPCError } from '@trpc/server';
import { count, eq } from '@wdt/db';
import { AppConfig, ServerConfig, User } from '@wdt/db/schema';
import { wdKnex } from '@wdt/wd-service';
import superjson from 'superjson';
import { ZodError } from 'zod';

import { isElectron, verifyJwtToken } from './utils';

interface TRPCContext {
  logger?: BaseLogger;
  db: DBInstance;
  authorization?: string;
  dummyCluster?: DummyCluster;
}

const t = initTRPC.context<TRPCContext>().create({
  transformer: superjson,
  errorFormatter: ({ shape, error }) => {
    console.log('error = ', error);
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError:
          error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

export const createCallerFactory = t.createCallerFactory;

export const createTRPCRouter = t.router;

const timingMiddleware = t.middleware(async ({ next, path, ctx }) => {
  if (ctx.logger) {
    return next();
  }

  const start = Date.now();

  if (t._config.isDev) {
    const waitMs = Math.floor(Math.random() * 400) + 100;
    await new Promise((resolve) => setTimeout(resolve, waitMs));
  }

  const result = await next();

  const end = Date.now();
  console.log(`[TRPC] ${path} took ${end - start}ms to execute`);

  return result;
});

const authMiddleware = t.middleware(async ({ next, ctx }) => {
  if (isElectron()) {
    return next({
      ctx: {
        ...ctx,
        userInfo: {
          userId: 'shanyoufusu',
          email: '245933567@qq.com',
        },
      },
    });
  }

  const totalArr = await ctx.db.select({ value: count() }).from(User);

  const total = totalArr[0]?.value ?? 0;

  if (total === 0) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: '当前还未注册用户',
    });
  }

  if (!ctx.authorization) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: '请先登录',
    });
  }

  try {
    const userInfo = verifyJwtToken(ctx.authorization);
    return next({
      ctx: {
        ...ctx,
        userInfo,
      },
    });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: '请先登录',
    });
  }
});

export const publicProcedure = t.procedure.use(timingMiddleware);

export const protectedAuthProcedure = t.procedure
  .use(timingMiddleware)
  .use(authMiddleware);

export const protectedProcedure = t.procedure
  .use(timingMiddleware)
  .use(authMiddleware)
  .use(async ({ ctx, next }) => {
    const currentServer = await ctx.db.query.AppConfig.findFirst({
      where: eq(AppConfig.name, 'currentServerId'),
    });

    if (!currentServer?.value) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: '未设置当前服务器',
      });
    }

    const serverConfig = await ctx.db.query.ServerConfig.findFirst({
      where: eq(ServerConfig.serverId, currentServer.value),
      with: {
        dbConfig: true,
      },
    });

    if (!serverConfig) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: '获取服务器信息失败',
      });
    }

    return next({
      ctx: {
        ...ctx,
        serverConfig,
        wdKnex: wdKnex({
          host: serverConfig.serverHost,
          port: serverConfig.dbConfig.port,
          user: serverConfig.dbConfig.username,
          password: serverConfig.dbConfig.password,
          dbMap: {
            sdk: serverConfig.dbConfig.sdk,
            adb: serverConfig.dbConfig.adb,
            ddb: serverConfig.dbConfig.ddb ?? undefined,
            ldb: serverConfig.dbConfig.ldb ?? undefined,
            mdb: serverConfig.dbConfig.mdb ?? undefined,
            gddb: serverConfig.dbConfig.gddb ?? undefined,
            gsdb: serverConfig.dbConfig.gsdb ?? undefined,
            sdb: serverConfig.dbConfig.sdb ?? undefined,
            sldb: serverConfig.dbConfig.sldb ?? undefined,
            tdb: serverConfig.dbConfig.tdb ?? undefined,
          },
        }),
      },
    });
  });

export const protectedDummyProcedure = protectedProcedure.use(
  async ({ next, ctx }) => {
    if (!ctx.dummyCluster) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: 'dummyCluster 未初始化',
      });
    }

    if (
      !ctx.serverConfig.serverId ||
      !ctx.serverConfig.serverHost ||
      !ctx.serverConfig.dbConfig.aaaPort ||
      !ctx.serverConfig.dbConfig.dist
    ) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: '区组端口参数缺失',
      });
    }

    const serverConfig = {
      ...ctx.serverConfig,
      dbConfig: {
        ...ctx.serverConfig.dbConfig,
        aaaPort: ctx.serverConfig.dbConfig.aaaPort,
        dist: ctx.serverConfig.dbConfig.dist,
      },
    };

    return next({
      ctx: {
        ...ctx,
        serverConfig,
        dummyCluster: ctx.dummyCluster,
      },
    });
  },
);

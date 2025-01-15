import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { ZodError } from "zod";
import { DBInstance } from "@wdt/db/client";
import { eq } from "@wdt/db";
import { AppConfig, ServerConfig } from "@wdt/db/schema";
import type { BaseLogger } from "pino";
import { wdKnex } from "@wdt/wd-service";

type TRPCContext = {
  logger?: BaseLogger;
  db: DBInstance;
  runMigrate: () => Promise<void>;
};

const t = initTRPC.context<TRPCContext>().create({
  transformer: superjson,
  errorFormatter: ({ shape, error }) => ({
    ...shape,
    data: {
      ...shape.data,
      zodError: error.cause instanceof ZodError ? error.cause.flatten() : null,
    },
  }),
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

export const publicProcedure = t.procedure.use(timingMiddleware);

export const protectedProcedure = t.procedure
  .use(timingMiddleware)
  .use(async ({ ctx, next }) => {
    const currentServer = await ctx.db.query.AppConfig.findFirst({
      where: eq(AppConfig.name, "currentServerId"),
    });

    if (!currentServer?.value) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "未设置当前服务器",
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
        code: "UNAUTHORIZED",
        message: "获取服务器信息失败",
      });
    }

    return next({
      ctx: {
        ...ctx,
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

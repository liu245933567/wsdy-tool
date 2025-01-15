import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { ZodError } from "zod";
import { DBInstance } from "@wdt/db/client";
import { eq } from "@wdt/db";
import { AppConfig } from "@wdt/db/schema";
import type { BaseLogger } from "pino";

const getUser = (token: string) =>
  new Promise<{ id: string; name: string } | null>((resolve) => {
    if (!token) {
      resolve(null);
    }

    setTimeout(() => {
      resolve({ id: "1", name: "John Doe" });
    }, 1000);
  });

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
    // artificial delay in dev 100-500ms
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
      where: eq(AppConfig.name, "currentServer"),
    });
    if (!currentServer) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "未设置当前服务器",
      });
    }
    return next({
      ctx,
    });
  });

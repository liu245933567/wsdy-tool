import type { CreateFastifyContextOptions } from "@trpc/server/adapters/fastify";
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { ZodError } from "zod";

const getUser = (token: string) =>
  new Promise<{ id: string; name: string } | null>((resolve) => {
    if (!token) {
      resolve(null);
    }

    setTimeout(() => {
      resolve({ id: "1", name: "John Doe" });
    }, 1000);
  });

export const createTRPCContext = async ({
  req,
  res,
}: CreateFastifyContextOptions) => {
  const authToken = req.headers.authorization ?? null;

  const user = await getUser(authToken ?? "");

  return {
    token: authToken,
    req,
    res,
    session: {
      user,
    },
  };
};

const t = initTRPC
  .context<{
    session: { user: { id: string; name: string } | null };
  }>()
  .create({
    transformer: superjson,
    errorFormatter: ({ shape, error }) => ({
      ...shape,
      data: {
        ...shape.data,
        zodError:
          error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    }),
  });

export const createCallerFactory = t.createCallerFactory;

export const createTRPCRouter = t.router;

const timingMiddleware = t.middleware(async ({ next, path }) => {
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
  .use(({ ctx, next }) => {
    if (!ctx.session.user) {
      throw new TRPCError({ code: "UNAUTHORIZED" });
    }
    return next({
      ctx: {
        // infers the `session` as non-nullable
        session: { ...ctx.session, user: ctx.session.user },
      },
    });
  });

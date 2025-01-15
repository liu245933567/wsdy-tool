import { demoRouter } from "./routes/demo";
import { userRouter } from "./routes/user";
import { createTRPCRouter } from "./trpc";
import { configRouter } from "./routes/config";
import { rolesRouter } from "./routes/roles";
import { dummyRouter } from "./routes/dummy";

export const appRouter = createTRPCRouter({
  demo: demoRouter,
  user: userRouter,
  config: configRouter,
  roles: rolesRouter,
  dummy: dummyRouter,
});

export type AppRouter = typeof appRouter;

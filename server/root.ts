import { configRouter } from "./routes/config";
import { demoRouter } from "./routes/demo";
import { dummyRouter } from "./routes/dummy";
import { roleRouter } from "./routes/role";
import { rolesRouter } from "./routes/roles";
import { userRouter } from "./routes/user";
import { createTRPCRouter } from "./trpc";

export const appRouter = createTRPCRouter({
  demo: demoRouter,
  user: userRouter,
  config: configRouter,
  roles: rolesRouter,
  dummy: dummyRouter,
  role: roleRouter,
});

export type AppRouter = typeof appRouter;

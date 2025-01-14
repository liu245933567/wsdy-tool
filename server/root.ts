import { demoRouter } from "./routes/demo";
import { userRouter } from "./routes/user";
import { createTRPCRouter } from "./trpc";
import { configRouter } from "./routes/config";

export const appRouter = createTRPCRouter({
  demo: demoRouter,
  user: userRouter,
  config: configRouter,
});

export type AppRouter = typeof appRouter;

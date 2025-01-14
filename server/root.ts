import { demoRouter } from "./routes/demo";
import { userRouter } from "./routes/user";
import { createTRPCRouter } from "./trpc";

export const appRouter = createTRPCRouter({
  demo: demoRouter,
  user: userRouter,
});

export type AppRouter = typeof appRouter;

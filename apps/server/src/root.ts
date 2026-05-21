import { accountRouter } from './routes/account';
import { configRouter } from './routes/config';
import { dataRouter } from './routes/data';
import { demoRouter } from './routes/demo';
import { dummyRouter } from './routes/dummy';
import { otherRouter } from './routes/other';
import { roleRouter } from './routes/role';
import { rolesRouter } from './routes/roles';
import { toolRouter } from './routes/tool';
import { userRouter } from './routes/user';
import { createTRPCRouter } from './trpc';

export const appRouter = createTRPCRouter({
  demo: demoRouter,
  user: userRouter,
  account: accountRouter,
  other: otherRouter,
  config: configRouter,
  roles: rolesRouter,
  dummy: dummyRouter,
  role: roleRouter,
  tool: toolRouter,
  data: dataRouter,
});

export type AppRouter = typeof appRouter;

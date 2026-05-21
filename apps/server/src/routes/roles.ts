import { getGidsService, queryAllRoleService } from '@wdt/wd-service';

import { protectedProcedure } from '../trpc';

export const rolesRouter = {
  /** 获取所有角色 */
  allRoles: protectedProcedure.query(({ ctx }) => {
    return queryAllRoleService(ctx.wdKnex);
  }),

  gids: protectedProcedure.query(({ ctx }) => {
    return getGidsService(ctx.wdKnex);
  }),
};

import { queryAllRoleService } from "@wdt/wd-service";

import { protectedProcedure } from "../trpc";

export const rolesRouter = {
  /** 获取所有角色 */
  allRoles: protectedProcedure.query(async ({ ctx }) => {
    return queryAllRoleService(ctx.wdKnex);
  }),
};

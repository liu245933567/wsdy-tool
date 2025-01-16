import { queryRoleInfoService } from "@wdt/wd-service";
import { z } from "zod";

import { protectedProcedure } from "../trpc";

export const roleRouter = {
  /**
   * 角色信息
   */
  info: protectedProcedure
    .input(z.object({ gid: z.string() }))
    .query(({ input, ctx }) => queryRoleInfoService(ctx.wdKnex, input)),
};

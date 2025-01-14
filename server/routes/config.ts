import {   ServerConfig } from "@wdt/db/schema";
import { publicProcedure } from "../trpc";

export const configRouter = {
  serverConfig: publicProcedure.query(async ({ ctx }) => {
    const result = await ctx.db.query.ServerConfig.findMany();

    return {
      serverConfigList: result,
    };
  }),

  // createServerConfig: publicProcedure
  //   .input(createServerConfigSchema)
  //   .mutation(async ({ input, ctx }) => {
  //     return ctx.db.insert(serverConfig).values(input);
  //   }),
};

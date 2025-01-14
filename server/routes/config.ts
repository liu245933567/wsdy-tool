import { createServerConfigSchema, serverConfig } from "@wdt/db/schema";
import { publicProcedure } from "../trpc";

export const configRouter = {
  serverConfig: publicProcedure.query(async ({ ctx }) => {
    const result = await ctx.db.query.serverConfig.findMany();

    return {
      serverConfigList: result,
    };
  }),

  addServerConfig: publicProcedure
    .input(createServerConfigSchema)
    .mutation(async ({ input, ctx }) => {
      return ctx.db.insert(serverConfig).values(input);
    }),
};

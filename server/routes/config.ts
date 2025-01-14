import { WdServerConfigNextSchema } from "@wdt/schema";
import { publicProcedure } from "../trpc";
import { getSerevrConfigService, wdKnex } from "@wdt/wd-service";
import { DatabaseStoreConfig, ServerConfig } from "@wdt/db/schema";

export const configRouter = {
  serverConfig: publicProcedure.query(async ({ ctx }) => {
    const result = await ctx.db.query.ServerConfig.findMany();

    return {
      serverConfigList: result,
    };
  }),

  /**
   * 添加服务器配置
   */
  createServerConfig: publicProcedure
    .input(WdServerConfigNextSchema)
    .mutation(async ({ input, ctx }) => {
      const {
        serverName,
        serverHost,
        dbPort,
        dbUsername,
        dbPassword,
        dbSdk,
        dbAdb,
      } = input;
      const knex = wdKnex({
        host: serverHost,
        port: dbPort,
        user: dbUsername,
        password: dbPassword,
        dbMap: {
          sdk: dbSdk,
          adb: dbAdb,
        },
      });

      const result = await getSerevrConfigService(knex);

      const {
        dbSdb,
        dbSldb,
        dbTdb,
        dbGsdb,
        dbGddb,
        dbMdb,
        dbLdb,
        dbDdb,
        dist,
      } = result;

      const dbConfig = await ctx.db
        .insert(DatabaseStoreConfig)
        .values({
          port: dbPort,
          username: dbUsername,
          password: dbPassword,
          sdk: dbSdk,
          adb: dbAdb,
          ddb: dbDdb,
          ldb: dbLdb,
          mdb: dbMdb,
          gddb: dbGddb,
          gsdb: dbGsdb,
          sdb: dbSdb,
          sldb: dbSldb,
          tdb: dbTdb,
          dist,
        })
        .returning();

      return ctx.db.insert(ServerConfig).values({
        serverName,
        serverHost,
        dbId: dbConfig[0].dbId,
      });
    }),
};

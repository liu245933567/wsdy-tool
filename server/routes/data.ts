import type { TRPCRouterRecord } from '@trpc/server';
import {
  CreateCustomMailSchema,
  DatabaseTagSchema,
  QueryCustomMailSchema,
} from '@wdt/schema';
import {
  cleanTableService,
  clearOnlineDataService,
  deleteCustomMailService,
  modifyCustomMailService,
  queryCustomMailListService,
  queryGsListService,
  readAdbConfigService,
  writeAdbConfigService,
} from '@wdt/wd-service';
import { queryGsStatusService } from 'libs/wdb/data';
import { z } from 'zod';

import { protectedProcedure } from '../trpc';

export const dataRouter = {
  cleantable: protectedProcedure
    .input(
      z.object({
        databaseTag: DatabaseTagSchema,
        tableName: z.string().min(1),
      }),
    )
    .mutation(({ ctx, input }) => {
      const { databaseTag, tableName } = input;

      return cleanTableService(ctx.wdKnex, { databaseTag, tableName });
    }),

  serverTime: {
    read: protectedProcedure
      .input(
        z.object({
          name: z.string(),
        }),
      )
      .query(({ ctx, input }) => {
        return readAdbConfigService(ctx.wdKnex, input);
      }),

    write: protectedProcedure
      .input(
        z.object({
          name: z.string(),
          value: z.string(),
        }),
      )
      .mutation(({ ctx, input }) => {
        return writeAdbConfigService(ctx.wdKnex, input);
      }),
  },
  customMail: {
    list: protectedProcedure
      .input(QueryCustomMailSchema)
      .query(({ ctx, input }) => queryCustomMailListService(ctx.wdKnex, input)),

    modify: protectedProcedure
      .input(CreateCustomMailSchema)
      .mutation(({ ctx, input }) => modifyCustomMailService(ctx.wdKnex, input)),

    delete: protectedProcedure
      .input(z.object({ ids: z.string().array() }))
      .mutation(({ ctx, input }) => deleteCustomMailService(ctx.wdKnex, input)),
  },

  /** 清理残留在线数据 */
  clearOnlineData: protectedProcedure.mutation(({ ctx }) =>
    clearOnlineDataService(ctx.wdKnex),
  ),

  gsList: protectedProcedure.query(async ({ ctx }) => {
    return queryGsListService(ctx.wdKnex);
  }),

  /** 数据大屏数据 */
  dataView: protectedProcedure.query(async ({ ctx }) => {
    const res = await queryGsStatusService(ctx.wdKnex);

    return {
      ...res,
    };
  }),
} satisfies TRPCRouterRecord;

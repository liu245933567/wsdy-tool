import type { TRPCRouterRecord } from '@trpc/server';
import { DatabaseTagSchema } from '@wdt/schema';
import {
  cleanTableService,
  readAdbConfigService,
  writeAdbConfigService,
} from '@wdt/wd-service';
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
} satisfies TRPCRouterRecord;

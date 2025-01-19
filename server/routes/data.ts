import type { TRPCRouterRecord } from '@trpc/server';
import { DatabaseTagSchema } from '@wdt/schema';
import { cleanTableService } from '@wdt/wd-service';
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
} satisfies TRPCRouterRecord;

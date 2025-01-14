import type { TRPCRouterRecord } from "@trpc/server";
import { z } from "zod";

import { protectedProcedure, publicProcedure } from "../trpc";

export const demoRouter = {
  foo: publicProcedure.query(() => {
    return {
      message: "Hello, world!",
    };
  }),
  bar: protectedProcedure
    .input(z.object({ name: z.string() }))
    .mutation(({ ctx, input }) => {
      return {
        user: ctx.session.user,
        input,
      };
    }),
} satisfies TRPCRouterRecord;

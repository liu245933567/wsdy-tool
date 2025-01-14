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
        user: {
          id: "1",
          phone: "17866615243",
          name: "山有扶苏",
          avatar:
            "https://i0.hdslb.com/bfs/face/a5e0bf820f21f85639ab5b8cffe9deae89240b65.jpg@240w_240h_1c_1s_!web-avatar-nav.avif",
        },
        input,
      };
    }),
} satisfies TRPCRouterRecord;

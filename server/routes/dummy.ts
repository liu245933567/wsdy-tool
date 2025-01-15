import { z } from "zod";
import { protectedProcedure } from "../trpc";

export const dummyRouter = {
  kickoff: protectedProcedure
    .input(
      z.object({
        gid: z.string(),
        roleName: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      throw new Error("该功能尚未完成");
      return {
        ok: true,
        message: "kickoff success",
      };
    }),
};

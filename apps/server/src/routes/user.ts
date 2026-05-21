import type { TRPCRouterRecord } from "@trpc/server";
import { eq } from "@wdt/db";
import { User } from "@wdt/db/schema";
import { z } from "zod";

import { protectedAuthProcedure, publicProcedure } from "../trpc";
import { genJwtToken } from "../utils";

export const userRouter = {
  current: protectedAuthProcedure.query(({ ctx }) => {
    return {
      info: ctx.userInfo,
    };
  }),

  /** 用户注册 */
  register: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const list = await ctx.db.query.User.findMany();

      if (list.length > 1) {
        throw new Error("账号数量超过限制");
      }

      const target = await ctx.db.query.User.findFirst({
        where: eq(User.email, input.email.toLowerCase()),
      });

      if (target) {
        throw new Error("邮箱已注册，请直接登录或者使用其他邮箱注册");
      }

      const user = await ctx.db
        .insert(User)
        .values({
          email: input.email.toLowerCase(),
          password: input.password,
        })
        .returning();

      const { userId, email } = user[0];

      return {
        userInfo: user,
        authorization: genJwtToken({
          userId,
          email,
        }),
      };
    }),

  /** 用户登录 */
  login: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.db.query.User.findFirst({
        where: eq(User.email, input.email.toLowerCase()),
      });

      if (!user) {
        throw new Error("用户不存在");
      }

      if (user.password !== input.password) {
        throw new Error("密码错误");
      }

      const authorization = genJwtToken({
        userId: user.userId,
        email: user.email,
      });

      return {
        userInfo: user,
        authorization,
      };
    }),
} satisfies TRPCRouterRecord;

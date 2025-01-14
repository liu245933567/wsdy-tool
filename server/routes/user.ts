import type { TRPCRouterRecord } from "@trpc/server";
import type { UserAuthInfo } from "@wdt/schema";

import { publicProcedure } from "../trpc";

export const userRouter = {
  current: publicProcedure.query(() => {
    const result: UserAuthInfo = {
      id: "1",
      phone: "17866615243",
      name: "山有扶苏",
      avatar:
        "https://i0.hdslb.com/bfs/face/a5e0bf820f21f85639ab5b8cffe9deae89240b65.jpg@240w_240h_1c_1s_!web-avatar-nav.avif",
    };
    return result;
  }),
} satisfies TRPCRouterRecord;

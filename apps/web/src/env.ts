import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  clientPrefix: "VITE_",
  client: {
    VITE_API_URL: z.string().url(),
    VITE_NODE_ENV: z.enum(["development", "production", "test"]),
  },
  runtimeEnv: {
    VITE_API_URL: import.meta.env.VITE_API_URL ?? "",
    VITE_NODE_ENV: import.meta.env.VITE_NODE_ENV ?? "development",
  },
  emptyStringAsUndefined: true,
});

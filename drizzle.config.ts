import type { Config } from "drizzle-kit";

export default {
  schema: "./packages/db/src/schema.ts",
  out: "./migrations",
  dialect: "sqlite",
  dbCredentials: { url: "./data/wdt.sqlite",  },
} satisfies Config;

import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";

import * as schema from "./schema";

export type DBInstance = BetterSQLite3Database<typeof schema>;

declare global {
  // eslint-disable-next-line no-var
  var globalDb: DBInstance | undefined;
}

export const createDb = (dbPath: string, migrationsFolder: string) => {
  const sqlite = new Database(dbPath);

  if (!global.globalDb) global.globalDb = drizzle(sqlite, { schema });

  const db = global.globalDb;

  const runMigrate = async () => {
    await migrate(db, {
      migrationsFolder,
    });
  };

  return {
    db,
    runMigrate,
  };
};

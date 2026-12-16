import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { mkdirSync } from "node:fs";
import path from "node:path";
const filename = process.env.SQLITE_PATH ?? "./drizzle/dev.db";
mkdirSync(path.dirname(filename), { recursive: true });
const db = new Database(filename);
try {
  db.pragma("foreign_keys = ON");
  db.pragma("busy_timeout = 5000");
  migrate(drizzle(db), { migrationsFolder: "drizzle/migrations" });
} finally {
  db.close();
}

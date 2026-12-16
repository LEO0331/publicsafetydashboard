import Database from "better-sqlite3";
import { isDigest, isPublicPdfUrl, validTypes } from "./publication";

const dbPath = process.env.SQLITE_PATH ?? "./drizzle/dev.db";

const globalForSqlite = globalThis as unknown as { sqlite?: Database.Database };

export const sqlite = globalForSqlite.sqlite ?? new Database(dbPath);
sqlite.pragma("foreign_keys = ON");
sqlite.pragma("busy_timeout = 5000");
sqlite.function("valid_public_pdf", { deterministic: true }, (value) =>
  Number(isPublicPdfUrl(value)),
);
sqlite.function("valid_digest", { deterministic: true }, (value) =>
  Number(isDigest(value)),
);
sqlite.function("valid_violation_types", { deterministic: true }, (value) =>
  Number(validTypes(value)),
);

if (process.env.NODE_ENV !== "production") {
  globalForSqlite.sqlite = sqlite;
}

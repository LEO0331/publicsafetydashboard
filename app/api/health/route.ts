import { sqlite } from "../../../src/server/sqlite";
import { jsonNoStore } from "../../../src/server/http";
import { freshness } from "../../../src/server/freshness";
import { PUBLIC_SOURCE } from "../../../src/server/publication";
export const runtime = "nodejs";
export function GET() {
  try {
    sqlite.prepare("SELECT kind FROM publication_tombstones LIMIT 1").get();
    const row = sqlite
      .prepare(
        `SELECT MAX(published_date) AS latest FROM sources s WHERE ${PUBLIC_SOURCE}`,
      )
      .get() as { latest: number | null };
    return jsonNoStore({ status: "ready", freshness: freshness(row.latest) });
  } catch {
    return jsonNoStore({ status: "not_ready" }, { status: 503 });
  }
}

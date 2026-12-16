import { sqlite } from "../../../src/server/sqlite";
import { jsonNoStore } from "../../../src/server/http";
export const runtime = "nodejs";
export function GET() {
  try {
    sqlite.prepare("SELECT publication_approved FROM sources LIMIT 1").get();
    sqlite.prepare("SELECT kind FROM publication_tombstones LIMIT 1").get();
    return jsonNoStore({status:"ready"});
  } catch {return jsonNoStore({status:"not_ready"},{status:503});}
}

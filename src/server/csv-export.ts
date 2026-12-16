import type { getExportRecords } from "./queries";
import { MAX_EXPORT_ROWS } from "./export-limits";
const headers = ["violation_count", "violation_types", "count"];
function csvCell(value: unknown) {
  const text = value === null || value === undefined ? "" : String(value);
  const safe = /^[=+\-@＝＋－＠\t\r\n]/.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}
export const MAX_EXPORT_BYTES = 8 * 1024 * 1024;
export function buildCsv(
  rows: ReturnType<typeof getExportRecords>,
  maxBytes = MAX_EXPORT_BYTES,
) {
  if (rows.length > MAX_EXPORT_ROWS) return null;
  const lines = [headers.map(csvCell).join(",")];
  let bytes = Buffer.byteLength(lines[0]) + 4;
  for (const row of rows) {
    const line = [row.violation_count, row.violation_types_json, row.count]
      .map(csvCell)
      .join(",");
    bytes += Buffer.byteLength(line) + 1;
    if (bytes > maxBytes) return null;
    lines.push(line);
  }
  return "\uFEFF" + lines.join("\n") + "\n";
}

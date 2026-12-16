import { MAX_EXPORT_ROWS } from "./export-limits";
import {
  PUBLIC_RECORD,
  PUBLIC_SOURCE,
  normalizeLocation,
  validTypes,
} from "./publication";
import { sqlite } from "./sqlite";

export type RecordFilters = {
  violationCount?: string | null;
  type?: string | null;
  location?: string | null;
  dateFrom?: string | null;
  dateTo?: string | null;
  page?: string | null;
  pageSize?: string | null;
};
export type AggregateRow = {
  violation_count: number | null;
  violation_types_json: string;
  count: number;
};

function dateToMs(
  value: string | null | undefined,
  end = false,
): number | null {
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new SyntaxError("Invalid date");
  const date = new Date(value + "T00:00:00Z");
  if (
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  )
    throw new SyntaxError("Invalid date");
  return date.getTime() + (end ? 86399999 : 0);
}
function parseViolationTypes(value: string | null): string[] {
  return validTypes(value) ? JSON.parse(value!) : [];
}
function positiveInt(value: string | null | undefined, fallback: number) {
  const parsed = Number(value ?? fallback);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}
function baseRecordWhere(filters: RecordFilters) {
  const where = [PUBLIC_RECORD];
  const params: Record<string, unknown> = {};
  if (filters.violationCount) {
    if (!/^[1-9]\d{0,3}\+?$/.test(filters.violationCount))
      throw new SyntaxError("Invalid repeat count");
    params.violationCount = Number(filters.violationCount.replace("+", ""));
    where.push(
      filters.violationCount.endsWith("+")
        ? "r.violation_count >= @violationCount"
        : "r.violation_count = @violationCount",
    );
  }
  if (filters.type) {
    const type = filters.type === "毒駕" ? "毒駕/藥駕" : filters.type;
    if (!["酒駕", "毒駕/藥駕", "拒測", "無照"].includes(type))
      throw new SyntaxError("Invalid type");
    where.push(
      "EXISTS (SELECT 1 FROM json_each(CASE WHEN json_valid(r.violation_types_json) THEN r.violation_types_json ELSE '[]' END) WHERE value = @type)",
    );
    params.type = type;
  }
  if (filters.location) {
    if (filters.location.length > 100)
      throw new SyntaxError("Invalid location");
    where.push("instr(r.location_text, @location) > 0");
    params.location = filters.location;
  }
  const from = dateToMs(filters.dateFrom),
    to = dateToMs(filters.dateTo, true);
  if (from !== null && to !== null && from > to)
    throw new SyntaxError("Invalid date range");
  if (from !== null) {
    where.push("r.violation_date >= @dateFrom");
    params.dateFrom = from;
  }
  if (to !== null) {
    where.push("r.violation_date <= @dateTo");
    params.dateTo = to;
  }
  return { where: where.join(" AND "), params };
}
function groups(filters: RecordFilters) {
  const { where, params } = baseRecordWhere(filters);
  return sqlite
    .prepare<Record<string, unknown>, AggregateRow>(
      `SELECT r.violation_count, r.violation_types_json, COUNT(*) AS count
    FROM offender_records r JOIN sources s ON s.id = r.source_id WHERE ${where}
    GROUP BY r.violation_count, r.violation_types_json ORDER BY r.violation_count DESC, r.violation_types_json`,
    )
    .all(params);
}
export function getRecords(filters: RecordFilters) {
  const page = Math.min(positiveInt(filters.page, 1), 1000000);
  const pageSize = Math.min(positiveInt(filters.pageSize, 25), 100);
  const rows = groups(filters);
  return {
    rows: rows.slice((page - 1) * pageSize, page * pageSize),
    total: rows.length,
    page,
    pageSize,
  };
}
export function getExportRecords(filters: RecordFilters) {
  return groups(filters).slice(0, MAX_EXPORT_ROWS + 1);
}

export function getStats() {
  const visibleJoin = `FROM offender_records r JOIN sources s ON s.id = r.source_id WHERE ${PUBLIC_RECORD}`;
  const totalRecords = (
    sqlite.prepare(`SELECT COUNT(*) AS count ${visibleJoin}`).get() as {
      count: number;
    }
  ).count;
  const announcements = (
    sqlite
      .prepare(`SELECT COUNT(*) AS count FROM sources s WHERE ${PUBLIC_SOURCE}`)
      .get() as { count: number }
  ).count;
  const needsReview = (
    sqlite
      .prepare(
        `SELECT COUNT(*) AS count FROM offender_records r JOIN sources s ON s.id = r.source_id WHERE r.is_hidden = 0 AND s.is_hidden = 0 AND r.needs_review = 1`,
      )
      .get() as { count: number }
  ).count;
  const sourceFreshness = sqlite
    .prepare(
      `
      SELECT
        MAX(published_date) AS latestPublishedDate,
        MAX(downloaded_at) AS latestDownloadedAt
      FROM sources s
      WHERE ${PUBLIC_SOURCE}
      `,
    )
    .get() as {
    latestPublishedDate: number | null;
    latestDownloadedAt: number | null;
  };
  const recordFreshness = sqlite
    .prepare(
      `
      SELECT MAX(r.updated_at) AS latestRecordUpdatedAt
      ${visibleJoin}
      `,
    )
    .get() as { latestRecordUpdatedAt: number | null };
  const byCount = sqlite
    .prepare(
      `SELECT r.violation_count AS value, COUNT(*) AS count ${visibleJoin} GROUP BY r.violation_count ORDER BY r.violation_count`,
    )
    .all();
  const rows = sqlite
    .prepare(`SELECT r.violation_types_json ${visibleJoin}`)
    .all() as { violation_types_json: string | null }[];
  const byType = new Map<string, number>();
  for (const row of rows) {
    for (const type of parseViolationTypes(row.violation_types_json)) {
      byType.set(type, (byType.get(type) ?? 0) + 1);
    }
  }
  const topLocations = sqlite
    .prepare(
      `SELECT r.location_text AS location, COUNT(*) AS count ${visibleJoin} AND r.location_text IS NOT NULL GROUP BY r.location_text HAVING COUNT(*) >= 2 ORDER BY count DESC LIMIT 10`,
    )
    .all();
  return {
    totalRecords,
    announcements,
    needsReview,
    ...sourceFreshness,
    ...recordFreshness,
    byCount,
    byType: Array.from(byType.entries()).map(([type, count]) => ({
      type,
      count,
    })),
    topLocations,
  };
}

export function getReviewCount() {
  return (
    sqlite
      .prepare(
        `
    SELECT COUNT(*) AS count
    FROM offender_records r
    JOIN sources s ON s.id = r.source_id
    WHERE r.is_hidden = 0 AND s.is_hidden = 0 AND r.needs_review = 1
  `,
      )
      .get() as { count: number }
  ).count;
}

export function getReviewItems(limit = 25) {
  return sqlite
    .prepare(
      `
      SELECT r.id, r.sequence_no, r.name, r.violation_date, r.location_text,
             r.fact_text, r.parser_confidence, r.needs_review,
             s.title AS source_title, s.pdf_url
      FROM offender_records r
      JOIN sources s ON s.id = r.source_id
      WHERE r.is_hidden = 0 AND s.is_hidden = 0 AND r.needs_review = 1
      ORDER BY r.parser_confidence ASC, r.id DESC
      LIMIT @limit
      `,
    )
    .all({ limit });
}

export function getAdminSources() {
  return sqlite
    .prepare(
      `
      SELECT s.id, s.title, s.pdf_url, s.published_date, s.parse_status, s.is_hidden,
             COUNT(r.id) AS record_count,
             SUM(CASE WHEN r.needs_review = 1 AND r.is_hidden = 0 THEN 1 ELSE 0 END) AS review_count
      FROM sources s
      LEFT JOIN offender_records r ON r.source_id = s.id
      GROUP BY s.id
      ORDER BY s.published_date DESC, s.id DESC
      LIMIT 50
      `,
    )
    .all();
}

export function setSourceHidden(id: number, hidden: boolean) {
  const result = sqlite
    .prepare(
      "UPDATE sources SET is_hidden = ?, updated_at = unixepoch() * 1000 WHERE id = ?",
    )
    .run(hidden ? 1 : 0, id);
  return result.changes;
}

export function setRecordHidden(id: number, hidden: boolean) {
  const result = sqlite
    .prepare(
      "UPDATE offender_records SET is_hidden = ?, updated_at = unixepoch() * 1000 WHERE id = ?",
    )
    .run(hidden ? 1 : 0, id);
  return result.changes;
}

export function getLocations() {
  const coordinates = new Map(
    (
      sqlite
        .prepare(
          "SELECT normalized_query, lat, lng FROM geocoded_locations WHERE lat BETWEEN -90 AND 90 AND lng BETWEEN -180 AND 180",
        )
        .all() as {
        normalized_query: string;
        lat: number;
        lng: number;
      }[]
    ).map(
      (row) => [row.normalized_query, { lat: row.lat, lng: row.lng }] as const,
    ),
  );
  const rows = sqlite
    .prepare(
      `
      SELECT
        r.location_text,
        COUNT(*) AS count,
        GROUP_CONCAT(json(r.violation_types_json), char(10)) AS violationTypesJson
      FROM offender_records r
      JOIN sources s ON s.id = r.source_id
      WHERE ${PUBLIC_RECORD} AND r.location_text IS NOT NULL AND TRIM(r.location_text) != ''
      GROUP BY r.location_text
      HAVING COUNT(*) >= 2
      ORDER BY count DESC, r.location_text ASC
      `,
    )
    .all() as {
    location_text: string;
    count: number;
    violationTypesJson: string | null;
  }[];
  return rows.map((row) => {
    const query = normalizeLocation(row.location_text);
    const coordinate = coordinates.get(query);
    const types = new Map<string, number>();
    for (const value of (row.violationTypesJson ?? "").split("\n")) {
      for (const type of parseViolationTypes(value)) {
        types.set(type, (types.get(type) ?? 0) + 1);
      }
    }
    return {
      location: row.location_text,
      count: row.count,
      lat: coordinate?.lat ?? null,
      lng: coordinate?.lng ?? null,
      dateMin: null,
      dateMax: null,
      types: Array.from(types.entries()).map(([type, count]) => ({
        type,
        count,
      })),
    };
  });
}

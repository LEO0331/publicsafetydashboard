export type AggregateRow = {
  violation_count: number | null;
  violation_types_json: string;
  count: number;
};
export type RecordsResponse = {
  rows: AggregateRow[];
  total: number;
  page: number;
  pageSize: number;
};
export type Stats = {
  totalRecords: number;
  announcements: number;
  needsReview: number;
  latestPublishedDate: number | null;
  latestDownloadedAt: number | null;
  latestRecordUpdatedAt: number | null;
  byCount: { value: number | null; count: number }[];
  byType: { type: string; count: number }[];
  topLocations: { location: string; count: number }[];
};
export type LocationItem = {
  location: string;
  count: number;
  lat: number | null;
  lng: number | null;
  dateMin: null;
  dateMax: null;
  types: { type: string; count: number }[];
};
const obj = (x: unknown): x is Record<string, unknown> =>
  x !== null && typeof x === "object" && !Array.isArray(x);
const count = (x: unknown): x is number =>
  typeof x === "number" && Number.isSafeInteger(x) && x >= 0;
const nullable = (x: unknown): boolean => x === null || count(x);
const typeCount = (x: unknown): boolean =>
  obj(x) && typeof x.type === "string" && count(x.count);
const locationCount = (x: unknown): boolean =>
  obj(x) && typeof x.location === "string" && count(x.count);
export function isRecords(x: unknown): x is RecordsResponse {
  return (
    obj(x) &&
    count(x.total) &&
    count(x.page) &&
    x.page > 0 &&
    count(x.pageSize) &&
    x.pageSize > 0 &&
    x.pageSize <= 100 &&
    Array.isArray(x.rows) &&
    x.rows.length <= x.pageSize &&
    x.rows.every(
      (row) =>
        obj(row) &&
        Object.keys(row).length === 3 &&
        nullable(row.violation_count) &&
        typeof row.violation_types_json === "string" &&
        count(row.count),
    )
  );
}
export function isStats(x: unknown): x is Stats {
  return (
    obj(x) &&
    count(x.totalRecords) &&
    count(x.announcements) &&
    count(x.needsReview) &&
    nullable(x.latestPublishedDate) &&
    nullable(x.latestDownloadedAt) &&
    nullable(x.latestRecordUpdatedAt) &&
    Array.isArray(x.byCount) &&
    x.byCount.every(
      (row) => obj(row) && nullable(row.value) && count(row.count),
    ) &&
    Array.isArray(x.byType) &&
    x.byType.every(typeCount) &&
    Array.isArray(x.topLocations) &&
    x.topLocations.every(locationCount)
  );
}
export function isLocations(x: unknown): x is LocationItem[] {
  return (
    Array.isArray(x) &&
    x.every(
      (row) =>
        obj(row) &&
        locationCount(row) &&
        row.dateMin === null &&
        row.dateMax === null &&
        ((row.lat === null && row.lng === null) ||
          (typeof row.lat === "number" &&
            row.lat >= -90 &&
            row.lat <= 90 &&
            typeof row.lng === "number" &&
            row.lng >= -180 &&
            row.lng <= 180)) &&
        Array.isArray(row.types) &&
        row.types.every(typeCount),
    )
  );
}
export async function fetchValidated<T>(
  url: string,
  signal: AbortSignal,
  validate: (value: unknown) => value is T,
): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error("Request failed");
  const value: unknown = await response.json();
  if (!validate(value)) throw new Error("Invalid response contract");
  return value;
}

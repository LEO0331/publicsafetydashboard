import { isOfficialAnnouncementUrl } from "./announcement-import";

export const violationTypes = ["酒駕", "毒駕/藥駕", "拒測", "無照"] as const;
export type ViolationType = (typeof violationTypes)[number];
export function isDigest(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
}
function pdfReference(value: string | null): boolean {
  if (!value || !/^[A-Za-z0-9+/]+={0,2}$/.test(value)) return false;
  try {
    const bytes = Buffer.from(value, "base64");
    if (
      bytes.toString("base64").replace(/=+$/, "") !== value.replace(/=+$/, "")
    )
      return false;
    if (value.includes("=") && bytes.toString("base64") !== value) return false;
    return new TextDecoder("utf-8", { fatal: true })
      .decode(bytes)
      .toLowerCase()
      .endsWith(".pdf");
  } catch {
    return false;
  }
}
export function isPublicPdfUrl(value: unknown): value is string {
  if (typeof value !== "string" || !isOfficialAnnouncementUrl(value))
    return false;
  try {
    const url = new URL(value);
    if (/\.pdf$/i.test(url.pathname)) return !url.search;
    if (url.pathname.toLowerCase() !== "/download.ashx") return false;
    const params = url.searchParams;
    return (
      [...params.keys()].length === 3 &&
      params.get("icon")?.toLowerCase() === ".pdf" &&
      pdfReference(params.get("u")) &&
      pdfReference(params.get("n"))
    );
  } catch {
    return false;
  }
}
export function validCoordinates(lat: unknown, lng: unknown): boolean {
  return (
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}
export function normalizeLocation(location: string): string {
  const value = location.replace(/\s+/g, " ").trim();
  return /^(臺北市|台北市)/.test(value) ? value : `臺北市 ${value}`.trimEnd();
}
export function validTypes(raw: unknown): boolean {
  if (typeof raw !== "string") return false;
  try {
    const types: unknown = JSON.parse(raw);
    return (
      Array.isArray(types) &&
      types.length > 0 &&
      new Set(types).size === types.length &&
      types.every((type) => violationTypes.includes(type))
    );
  } catch {
    return false;
  }
}
export const PUBLIC_SOURCE =
  "s.publication_approved = 1 AND s.is_hidden = 0 AND s.parse_status = 'parsed' AND valid_public_pdf(s.pdf_url) = 1 AND valid_digest(s.content_hash) = 1 AND NOT EXISTS (SELECT 1 FROM publication_tombstones t WHERE (t.kind = 'url' AND t.value = s.pdf_url) OR (t.kind = 'digest' AND t.value = s.content_hash))";
export const PUBLIC_RECORD =
  PUBLIC_SOURCE +
  " AND r.is_hidden = 0 AND r.needs_review = 0 AND r.parser_confidence = 1 AND valid_violation_types(r.violation_types_json) = 1";

export type Freshness = "unknown" | "current" | "stale";
export function freshness(
  latest: number | null,
  now = Date.now(),
  maxDays = 45,
): Freshness {
  if (latest === null || !Number.isFinite(latest) || latest > now)
    return "unknown";
  return now - latest > maxDays * 86400000 ? "stale" : "current";
}

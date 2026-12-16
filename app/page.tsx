import Dashboard from "../src/components/Dashboard";
import { isStats, type Stats } from "../src/components/publicContracts";
import { getStats } from "../src/server/queries";

// Read the current approved aggregates per request, never at build time.
export const dynamic = "force-dynamic";

export default function HomePage() {
  let initialStats: Stats | null = null;
  try {
    const stats = getStats();
    if (isStats(stats)) initialStats = stats;
  } catch {
    // The existing client request reports unavailable statistics.
  }
  return <Dashboard initialStats={initialStats} />;
}

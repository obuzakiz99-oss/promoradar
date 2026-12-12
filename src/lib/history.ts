import fs from "node:fs";
import path from "node:path";

/**
 * APR history written by scripts/snapshot.mjs after every build (kept on the `data` branch,
 * checked out into ./data by the GitHub workflow). Missing file → empty history.
 */
export interface Snapshot {
  t: number;
  earn: Record<string, Record<string, number>>;          // coin → exchange → best base APR %
  pools: Record<string, { name: string; apr: number; staked?: number; users?: number }>;  // "exchange:project:stake" → APR %, total staked, participants
}

export function readHistory(): Snapshot[] {
  try {
    const f = path.join(process.cwd(), "data", "history.json");
    const j = JSON.parse(fs.readFileSync(f, "utf8"));
    return Array.isArray(j?.snaps) ? mexcScale(j.snaps) : [];
  } catch {
    return [];
  }
}

// audit 12.12: MEXC launchpool APRs were stored as fractions (0.21 for 21 %) until pools.ts multiplied them by 100 — the points
// saved before that read as a 100× jump ("APR +9 900 % since we first saw it"); for each MEXC pool, the points before the first
// ≥ 30× rise between two snapshots are put on the same scale
function mexcScale(snaps: Snapshot[]): Snapshot[] {
  const keys = new Set(snaps.flatMap((s) => Object.keys(s.pools ?? {}).filter((k) => k.startsWith("mexc:"))));
  for (const k of keys) {
    const pts = snaps.filter((s) => s.pools?.[k]?.apr > 0);
    const jump = pts.findIndex((s, i) => i > 0 && s.pools[k].apr >= 30 * pts[i - 1].pools[k].apr);
    if (jump > 0) for (const s of pts.slice(0, jump)) s.pools[k] = { ...s.pools[k], apr: s.pools[k].apr * 100 };
  }
  return snaps;
}

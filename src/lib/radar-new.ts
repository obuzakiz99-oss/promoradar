"use client";
import { useEffect, useState } from "react";
import { withBase } from "./base";
import { readCountry } from "./geo";
import { matches, parsePrefs, RADAR_KEY, RADAR_SEEN, tuned, type Matchable, type Need } from "./radar";

type Row = [string, string, string, number, number, Need, 0 | 1, Matchable["geo"] | 0];
const CACHE = "pr:radar:rows", TTL = 10 * 60_000;
let inflight: Promise<Row[]> | null = null;

/** /api/radar.json, kept for 10 min in this tab (one small request per visit, not per page) */
function rows(): Promise<Row[]> {
  try { const c = JSON.parse(sessionStorage.getItem(CACHE) || "null"); if (c && Date.now() - c.at < TTL) return Promise.resolve(c.rows); } catch { /* no storage */ }
  inflight ??= fetch(withBase("/api/radar.json")).then((r) => r.json()).then((j) => {
    try { sessionStorage.setItem(CACHE, JSON.stringify({ at: Date.now(), rows: j.rows })); } catch { /* full */ }
    return j.rows as Row[];
  }).catch(() => []);
  return inflight;
}

/**
 * 24.12 (owner's audit brief 2.3): how many promos matching the reader's «Мій радар» appeared since they last opened it.
 * null = nothing to say (radar not set up, never opened, or no data). Opening «Моє» moves the mark (MyRadar), so the
 * count goes back to 0 there. Everything is read in this browser; nothing is sent.
 */
export function useRadarNew(): number | null {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    let off = false;
    let prefsRaw: string | null = null, seen = 0;
    try { prefsRaw = localStorage.getItem(RADAR_KEY); seen = Number(localStorage.getItem(RADAR_SEEN) ?? 0); } catch { return; }   // the mark moves to "now" when «Моє» is opened
    const prefs = parsePrefs(prefsRaw);
    if (!tuned(prefs) || !seen) return;
    const run = () => rows().then((rs) => {
      if (off) return;
      const now = Date.now();
      const list: Matchable[] = rs.map(([vid, kind, category, publishedAt, endsAt, need, fut, geo]) => ({ venue: { id: vid, kind: kind as Matchable["venue"]["kind"] }, category, publishedAt, endsAt: endsAt || undefined, need, futures: !!fut, geo: geo || undefined }));
      setN(matches(list, prefs, readCountry("any"), now).filter((p) => p.publishedAt > seen).length);
    });
    // after the page has settled — the counter is not worth slowing the first paint
    const w = window as unknown as { requestIdleCallback?: (cb: () => void) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(run); else setTimeout(run, 1500);
    return () => { off = true; };
  }, []);
  return n;
}

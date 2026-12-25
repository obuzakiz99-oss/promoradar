/**
 * The participation tracker (owner's audit brief, stage 2 · 2.2), kept in this browser only (localStorage "pr:track").
 * Shared by «Моє» (MyBoard) and the «Моя участь» picker on a promo page, so both read and write the same record.
 *
 * Amounts are what the reader typed in. They are never checked against the exchange and are labelled so everywhere.
 * Statuses, in the order a promo goes through them:
 *   saved    — saved (★) but not started
 *   joined   — taking part / doing the tasks
 *   waiting  — tasks done, the reward is not paid yet (24.12)
 *   done     — reward received (or the promo is finished for the reader)
 *   skipped  — not for me
 */
export type Status = "saved" | "joined" | "waiting" | "done" | "skipped";
export const STATUSES: Status[] = ["saved", "joined", "waiting", "done", "skipped"];
export interface Track {
  status: Status;
  /** USD as typed by the reader: received for "done" (and older records), expected for "waiting" */
  earned?: number;
  note?: string;
  /** a copy of the title / exchange, so the row still reads after the promo leaves the site */
  title?: string;
  venue?: string;
  /** when the status last changed / the reward was marked received (for "this month") */
  at?: number;
  doneAt?: number;
}

export const TRACK_KEY = "pr:track";
export const TRACK_EVT = "pr:track-change";

export function loadTrack(): Record<string, Track> {
  try { return JSON.parse(localStorage.getItem(TRACK_KEY) || "{}"); } catch { return {}; }
}

export function saveTrack(next: Record<string, Track>) {
  try { localStorage.setItem(TRACK_KEY, JSON.stringify(next)); } catch { /* private mode / full storage: nothing kept */ }
  window.dispatchEvent(new Event(TRACK_EVT));
}

/** Changes one promo's record; a move to "done" stamps doneAt (kept if the reward was already marked). */
export function patchTrack(all: Record<string, Track>, id: string, patch: Partial<Track>, now = Date.now()): Record<string, Track> {
  const cur = all[id] ?? { status: "saved" as Status };
  const next: Track = { ...cur, ...patch };
  if (patch.status && patch.status !== cur.status) next.at = now;
  if (next.status === "done" && !next.doneAt) next.doneAt = now;
  if (next.status !== "done" && patch.status) delete next.doneAt;
  return { ...all, [id]: next };
}

export interface TrackStats { received: number; month: number; expected: number; doneN: number; activeN: number; waitingN: number }

/** Totals over the saved promos only (a promo taken off the saved list no longer counts, as before). */
export function trackStats(ids: string[], all: Record<string, Track>, now = Date.now()): TrackStats {
  const d = new Date(now), monthStart = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  const s: TrackStats = { received: 0, month: 0, expected: 0, doneN: 0, activeN: 0, waitingN: 0 };
  for (const id of ids) {
    const t = all[id];
    if (!t) continue;
    const e = t.earned ?? 0;
    // an amount on "waiting" is what the reader expects, not money received yet
    if (t.status === "waiting") s.expected += e;
    else { s.received += e; if (e && (t.doneAt ?? t.at ?? 0) >= monthStart) s.month += e; }
    if (t.status === "done") s.doneN++;
    if (t.status === "joined") s.activeN++;
    if (t.status === "waiting") s.waitingN++;
  }
  return s;
}

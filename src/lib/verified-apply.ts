import raw from "@/config/verified.json";
import type { Promo } from "./types";
import type { PromoDetails } from "./details";
import { completeness, mergePromo, sourceLevel, validate, type FieldKey, type Merged, type VerifiedFile } from "./verified";

/**
 * Applies src/config/verified.json to the collected promos (owner 17.12: "можеш змінити на сайті").
 * Field by field, only where the manual value is current (no "changed" flag):
 *  - ends / adMax / pool (stablecoin units) / estimate replace the automatic value used by cards and pages;
 *  - a manual "unknown" for adMax / pool removes an automatic figure the rules don't support (Poloniex ended contest pool);
 *  - an estimate marked unknown stops the card printing "≈ $X";
 *  - officialUrl replaces a Telegram post / a link with broken tracking text;
 *  - duplicateOf hides the duplicate when its twin is listed.
 * Every promo with a record gets meta.verified (what was checked, when, by whom, quotes) for the promo page.
 */
export const VERIFIED = raw as unknown as VerifiedFile;

export interface VerifiedRow {
  k: FieldKey; value: unknown; unit?: string; status: Merged["status"]; by?: "claude" | "owner"; checked?: string;
  quote?: string; source?: string; flags: Merged["flags"]; confidence?: string; methodology?: string; assumptions?: string[];
}
export interface VerifiedView { rows: VerifiedRow[]; notes?: string; level: 1 | 2 | 3 | 4; completeness: number; checked?: string }

const STABLE = /^(USDT|USDC|USD|USD1|U|FDUSD)$/i;
const short = (n: number) => (n >= 1e6 ? `${+(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${+(n / 1e3).toFixed(1)}K` : String(n));

export function applyVerified(promos: Promo[], details: Record<string, PromoDetails>, now: number): Promo[] {
  if (validate(VERIFIED).length) return promos;   // a broken hand file never reaches the site (test-math checks it too)
  const ids = new Set(promos.map((p) => p.id));
  const out: Promo[] = [];
  for (const p0 of promos) {
    const rec = VERIFIED.promos[p0.id];
    if (!rec) { out.push(p0); continue; }
    if (rec.duplicateOf && ids.has(rec.duplicateOf)) continue;
    const m = mergePromo(p0, details[p0.id], VERIFIED, now);
    const p: Promo = { ...p0, meta: { ...(p0.meta ?? {}) } };
    const meta = p.meta!;
    const use = (k: FieldKey) => m[k].from === "manual" && !m[k].flags.includes("changed") ? rec.fields[k] : undefined;
    const ends = use("ends");
    if (ends && typeof ends.value === "string" && ends.status === "fact") p.endsAt = Date.parse(ends.value);
    // audit 18.12 (accuracy): Bybit "Turns 8" (rules not cached) showed a blank start and the feed's 31.12 end — the hand-checked
    // start counts too, not only the end
    const starts = use("starts");
    if (starts && typeof starts.value === "string" && starts.status === "fact" && Number.isFinite(Date.parse(starts.value))) p.startsAt = Date.parse(starts.value);
    const ad = use("adMax");
    if (ad?.status === "fact" && typeof ad.value === "number" && STABLE.test(ad.unit ?? "")) meta.perUser = { amount: ad.value, unit: ad.unit!, usd: ad.value, text: ad.quote ?? "" };
    else if (ad?.status === "unknown") delete meta.perUser;
    const pool = use("pool");
    if (pool?.status === "fact" && typeof pool.value === "number" && STABLE.test(pool.unit ?? "")) p.reward = { amount: pool.value, unit: pool.unit!, usd: pool.value, label: `${short(pool.value)} ${pool.unit}` };
    else if (pool?.status === "unknown") delete p.reward;
    const est = use("estimate");
    if (est?.status === "estimate" && typeof est.value === "number") {
      const conf = est.confidence === "high" ? "high" : est.confidence === "mid" ? "mid" : "low";
      meta.value = { ...(meta.value ?? { mech: "other" as const, ai: false }), net: est.value, gross: est.value, conf, basis: "stated", unsure: false } as typeof meta.value;
    } else if (est?.status === "unknown" && meta.value) meta.value = { ...meta.value, unsure: true };
    if (rec.officialUrl) p.url = rec.officialUrl;
    const rows: VerifiedRow[] = (Object.keys(rec.fields) as FieldKey[]).map((k) => {
      const f = rec.fields[k]!, x = m[k];
      return { k, value: x.value, unit: f.unit, status: x.status, by: x.by, checked: x.checked, quote: f.quote, source: f.source, flags: x.flags, confidence: f.confidence, methodology: f.methodology, assumptions: f.assumptions };
    });
    const dates = rows.map((r) => r.checked).filter(Boolean).sort();
    meta.verified = { rows, notes: rec.notes, level: sourceLevel(p0, m), completeness: completeness(p0, m).pct, checked: dates[dates.length - 1] };
    out.push(p);
  }
  return out;
}

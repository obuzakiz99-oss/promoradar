import type { Promo } from "./types";
import type { PromoDetails, FactKey } from "./details";

/**
 * Manual editorial verification layer (owner 17.12, "data enrichment" brief). Pure functions only — no I/O — so the
 * site, the review report and scripts/test-math.mjs use the same logic.
 *
 * src/config/verified.json holds hand-checked FIELDS of promos. Rules:
 *  - a manual value overrides the automatic one ONLY for that field; the automatic value is always kept next to it;
 *  - every manual field carries status, source, date, method and who checked it;
 *  - "by": "claude" = read from the official page by Claude; only "by": "owner" + "owner_confirmed" is human-confirmed;
 *  - country eligibility never becomes "available" automatically, and the most restrictive known status wins;
 *  - each field has a fingerprint of the source text it depends on: when that text changes, only that field is
 *    flagged for review (other verified fields stay valid);
 *  - a verification expires after ttlDays (by field, optionally by promo type) — it stays shown, with its date, and
 *    goes to the review report.
 */

export type FieldStatus = "fact" | "estimate" | "unknown" | "editorial";
export type Method = "official_rules_read" | "official_tos_read" | "participant_report" | "owner_confirmed" | "calc";
export type Who = "claude" | "owner";
export type Elig = "available" | "conditions" | "unavailable" | "unknown" | "review";
export type FieldKey =
  | "starts" | "ends" | "adMax" | "pool" | "winners" | "rewardForm" | "minDeposit" | "volume" | "kyc" | "forNew"
  | "ua" | "eu" | "us" | "estimate";
export const ELIG_FIELDS: FieldKey[] = ["ua", "eu", "us"];

export interface ManualField {
  value: unknown;
  status: FieldStatus;
  source?: string;          // official URL the value was read from
  quote?: string;           // the sentence of the rules that says it (facts)
  note?: string;
  checked: string;          // YYYY-MM-DD
  method: Method;
  by: Who;
  auto?: unknown;           // the automatic value at the time of the check
  fp?: string;              // fingerprint of the source text at the time of the check (fingerprints() below)
  unit?: string; kind?: string; withdrawable?: boolean;
  confidence?: "high" | "mid" | "low"; methodology?: string; assumptions?: string[];   // estimates
}
export interface ManualRecord {
  fields: Partial<Record<FieldKey, ManualField>>;
  notes?: string;
  officialUrl?: string;     // the exchange's own rules page when the promo was found through a Telegram post
  duplicateOf?: string;     // the same campaign is already listed under this id (e.g. a "coming soon" post and the start post)
}
export interface VerifiedFile {
  version: number;
  policy: { ttlDays: { default: number; byField?: Partial<Record<FieldKey, number>>; byType?: Record<string, Partial<Record<FieldKey, number>>> } };
  promos: Record<string, ManualRecord>;
}

export type Flag = "changed" | "expired" | "conflict";
export interface Merged {
  value: unknown;
  status: FieldStatus | "auto";   // "auto" = read automatically (AI / parser), not checked by hand
  from: "manual" | "auto";
  by?: Who; checked?: string; method?: Method; source?: string; quote?: string;
  auto: unknown;                  // the current automatic value — always kept
  manual?: ManualField;           // the manual record — always kept
  flags: Flag[];
  level: 1 | 2 | 3 | 4;           // source confidence: 1 TG post / 2 official, automatic / 3 checked by Claude / 4 owner-confirmed
}

/* ------------------------------------------------------------------ automatic values */
const yes = <T,>(x: T | undefined | null): x is T => x !== undefined && x !== null;
/** country status from the automatic geo data — "available" is NEVER produced here (only a manual fact can say it) */
export function autoElig(p: Promo, c: "UA" | "EU" | "US"): Elig {
  const g = p.meta?.geo;
  if (!g) return "unknown";
  const ex = g.ex ?? [], inc = g.inc ?? [];
  if (c === "UA") {
    if (g.noUA || ex.includes("UA")) return "unavailable";
    if (g.occupied) return "conditions";
    if (inc.includes("UA") || /ukraine/i.test(g.only ?? "")) return "review";   // the rules seem to include it — a person checks
  }
  if (c === "EU") { if (g.noEU) return "unavailable"; if (/^(EEA|Europe)$/i.test(g.only ?? "")) return "review"; }
  if (c === "US") { if (ex.includes("US")) return "unavailable"; if (inc.includes("US")) return "review"; }
  if (g.only && !/region/i.test(g.only)) return c === "UA" && /^(CEE|CIS.*|Europe)$/i.test(g.only) ? "review" : "unavailable";
  return "unknown";
}
export function autoFields(p: Promo): Record<FieldKey, unknown> {
  const m = p.meta ?? {}, v = m.value;
  const real = !!v && v.net !== undefined && v.basis !== "chance" && v.basis !== "max" && !v.unsure;
  return {
    starts: p.startsAt ? new Date(p.startsAt).toISOString() : undefined,
    ends: p.endsAt ? new Date(p.endsAt).toISOString() : undefined,
    adMax: m.perUser?.amount, pool: p.reward?.amount, winners: v?.winners,
    rewardForm: m.payout?.form, minDeposit: m.minEntry?.kind === "deposit" ? m.minEntry.amount : m.noDeposit ? 0 : undefined,
    volume: m.needVol?.futures ?? m.needVol?.spot ?? (m.minEntry?.kind === "trade" ? m.minEntry.amount : undefined),
    kyc: m.requires?.includes("kyc") ? true : undefined, forNew: m.forNew ? true : undefined,
    ua: autoElig(p, "UA"), eu: autoElig(p, "EU"), us: autoElig(p, "US"),
    estimate: real ? Math.round(v!.net! * 100) / 100 : undefined,
  };
}

/* ------------------------------------------------------------------ fingerprints */
const hash = (s: string) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); };
/** which part of the rules each field depends on — a change there flags only these fields */
const DEP: Partial<Record<FieldKey, FactKey[]>> = {
  starts: ["period"], ends: ["period"], adMax: ["payout", "min"], pool: ["payout"], winners: ["payout", "who"], rewardForm: ["payout"],
  minDeposit: ["min"], volume: ["min"], kyc: ["kyc"], forNew: ["who"], ua: ["region", "who"], eu: ["region", "who"], us: ["region", "who"],
  estimate: ["payout", "min"],
};
const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
/** per field: hash of the automatic value + the rules sentences it depends on (sorted, normalised) */
export function fingerprints(p: Promo, d?: PromoDetails): Record<FieldKey, string> {
  const auto = autoFields(p), out = {} as Record<FieldKey, string>;
  for (const k of Object.keys(auto) as FieldKey[]) {
    const facts = (d?.facts ?? []).filter((f) => (DEP[k] ?? []).includes(f.k)).map((f) => `${f.k}:${norm(f.text)}`).sort();
    out[k] = hash(JSON.stringify([auto[k] ?? null, facts]));
  }
  return out;
}

/* ------------------------------------------------------------------ policy */
export function ttlFor(f: VerifiedFile, field: FieldKey, type: string): number {
  const t = f.policy.ttlDays;
  return t.byType?.[type]?.[field] ?? t.byField?.[field] ?? t.default;
}
const RANK: Record<Elig, number> = { unavailable: 0, conditions: 1, review: 2, unknown: 3, available: 4 };
const strictest = (a: Elig, b: Elig): Elig => (RANK[a] <= RANK[b] ? a : b);

/* ------------------------------------------------------------------ merge */
export function mergeField(k: FieldKey, auto: unknown, m: ManualField | undefined, opts: { fp?: string; ttl: number; now: number; tgOnly: boolean }): Merged {
  const autoLevel = opts.tgOnly ? 1 : 2;
  const base: Merged = { value: auto, status: yes(auto) && auto !== "unknown" ? "auto" : "unknown", from: "auto", auto, flags: [], level: autoLevel };
  if (!m) return base;
  const flags: Flag[] = [];
  if (Date.parse(m.checked) + opts.ttl * 86400_000 < opts.now) flags.push("expired");
  const changed = !!m.fp && !!opts.fp && m.fp !== opts.fp;
  if (changed) flags.push("changed");
  const level = m.by === "owner" && m.method === "owner_confirmed" ? 4 : 3;
  const man: Merged = { value: m.value, status: m.status, from: "manual", by: m.by, checked: m.checked, method: m.method, source: m.source, quote: m.quote, auto, manual: m, flags, level };
  if (ELIG_FIELDS.includes(k)) {
    const a = (auto as Elig) ?? "unknown";
    let mv = m.value as Elig;
    // "available" needs a fact with an official source and the quote that says it; anything else can't claim it
    if (mv === "available" && !(m.status === "fact" && m.source && m.quote)) mv = "review";
    if (changed) return { ...man, value: strictest(a, "review"), flags };   // the source changed: back to review, never "available"
    // the automatic data found a LIMIT (not merely "unknown") that is stricter than the manual value — the limit wins
    if ((a === "unavailable" || a === "conditions") && RANK[a] < RANK[mv]) { flags.push("conflict"); return { ...man, value: a, flags }; }
    return { ...man, value: mv, flags };
  }
  // other fields: the source changed → show the new automatic value until a person re-checks (manual kept for the report)
  if (changed) return { ...base, manual: m, flags, level: autoLevel };
  return man;
}

export function mergePromo(p: Promo, d: PromoDetails | undefined, f: VerifiedFile, now: number): Record<FieldKey, Merged> {
  const auto = autoFields(p), fps = fingerprints(p, d), rec = f.promos[p.id];
  const tgOnly = /^https:\/\/t\.me\//.test(p.url);
  const out = {} as Record<FieldKey, Merged>;
  for (const k of Object.keys(auto) as FieldKey[]) out[k] = mergeField(k, auto[k], rec?.fields[k], { fp: fps[k], ttl: ttlFor(f, k, p.category), now, tgOnly });
  return out;
}

/* ------------------------------------------------------------------ metrics (kept separate on purpose) */
/** which fields a promo of this type needs for an honest page */
export function requiredFields(p: Promo): FieldKey[] {
  const base: FieldKey[] = ["ends", "rewardForm", "kyc", "ua"];
  if (p.category === "earn") return [...base, "estimate"];
  // milestone campaigns ("volume X → reward Y", everyone who reaches it gets it) have no pool or winner count
  if (p.category === "competition" && p.meta?.tiers?.length) return [...base, "adMax", "volume", "estimate"];
  if (p.category === "competition") return [...base, "pool", "winners", "volume", "estimate"];
  return [...base, "adMax", "minDeposit", "estimate"];
}
const known = (x: Merged) => yes(x.value) && x.value !== "unknown" && x.value !== "review";
/** data completeness, 0..100: share of the required fields with a known value (standing offers need no end date) */
export function completeness(p: Promo, m: Record<FieldKey, Merged>): { pct: number; missing: FieldKey[] } {
  const req = requiredFields(p).filter((k) => !(k === "ends" && (p.meta?.standing || p.evergreen)));
  const missing = req.filter((k) => !known(m[k]));
  return { pct: Math.round(((req.length - missing.length) / req.length) * 100), missing };
}
/** source verification confidence, 1..4: the weakest level among the known required fields */
export function sourceLevel(p: Promo, m: Record<FieldKey, Merged>): 1 | 2 | 3 | 4 {
  const lv = requiredFields(p).map((k) => m[k]).filter(known).map((x) => x.level);
  return (lv.length ? Math.min(...lv) : /^https:\/\/t\.me\//.test(p.url) ? 1 : 2) as 1 | 2 | 3 | 4;
}
/** country eligibility, per country — never folded into one score */
export const eligibility = (m: Record<FieldKey, Merged>) => ({ ua: m.ua.value as Elig, eu: m.eu.value as Elig, us: m.us.value as Elig });

/* ------------------------------------------------------------------ validation of the hand-written file */
export function validate(f: VerifiedFile): string[] {
  const err: string[] = [];
  const METHODS: Method[] = ["official_rules_read", "official_tos_read", "participant_report", "owner_confirmed", "calc"];
  for (const [id, r] of Object.entries(f.promos ?? {})) {
    if (r.officialUrl && !/^https:\/\/(?!t\.me\/)/.test(r.officialUrl)) err.push(`${id}: officialUrl must be an https exchange page, not Telegram`);
    for (const [k, x] of Object.entries(r.fields ?? {}) as Array<[FieldKey, ManualField]>) {
      const at = `${id}.${k}`;
      if (!x.checked || !/^\d{4}-\d{2}-\d{2}$/.test(x.checked)) err.push(`${at}: checked must be YYYY-MM-DD`);
      if (!METHODS.includes(x.method)) err.push(`${at}: unknown method ${x.method}`);
      if (x.by !== "claude" && x.by !== "owner") err.push(`${at}: by must be claude or owner`);
      if (x.method === "owner_confirmed" && x.by !== "owner") err.push(`${at}: owner_confirmed must be by owner`);
      if (x.status === "fact" && !x.source) err.push(`${at}: a fact needs a source URL`);
      if (x.status === "fact" && x.method === "calc") err.push(`${at}: a calculation is an estimate, not a fact`);
      if (k === "estimate" && x.status !== "estimate" && x.status !== "unknown") err.push(`${at}: an estimate must have status estimate`);
      if (k === "estimate" && x.status === "estimate" && (!x.methodology || !x.confidence)) err.push(`${at}: an estimate needs methodology and confidence`);
      if (ELIG_FIELDS.includes(k) && !["available", "conditions", "unavailable", "unknown", "review"].includes(String(x.value))) err.push(`${at}: bad eligibility value`);
      if (ELIG_FIELDS.includes(k) && x.value === "available" && !(x.status === "fact" && x.source && x.quote)) err.push(`${at}: "available" needs a fact with source and quote`);
    }
  }
  return err;
}

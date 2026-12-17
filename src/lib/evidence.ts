import { readHand, textHash, writeTodo } from "./ai-hand";
import type { PromoDetails } from "./details";
import type { Promo } from "./types";

/**
 * Field-level evidence for every promo (owner 17.12, "INTELLIGENT AUTOMATED PROMOTION DATA PIPELINE").
 *
 * 1. Extraction: Claude (laptop job scripts/auto-assess.py, owner's plan — CI has no Claude key) reads the official rules
 *    with the SYSTEM prompt below and returns every field with a status and a VERBATIM quote.
 * 2. Validation (this file, plain code, no AI): a quote must really be in the source text, numbers must be consistent
 *    (a pool is never smaller than one person's maximum, an end is after the start), a country is "available" only
 *    with a quote naming it. A field that fails becomes needs_review — never silently kept.
 * 3. Gate: ready / limited / blocked with requirements per promo kind (an Earn product needs a rate, not an end date).
 *
 * Statuses: "fact" here means "stated in the official text, read by AI" — it is NOT a hand verification. Hand checks
 * live in src/config/verified.json and are the only thing the site calls "verified".
 */
export const VER = 2;   // 2: contradictions with severity, multi-part end dates, adMax copied not computed (gold test 17.12)

export type Kind = "welcome" | "deposit_bonus" | "no_deposit" | "competition" | "futures_bonus" | "airdrop" | "launchpool"
  | "earn" | "defi_pool" | "referral" | "zero_fee" | "points" | "other";
export type St = "fact" | "calc" | "estimate" | "unknown" | "na" | "needs_review";
export interface F<T = unknown> { v: T | null; s: St; q?: string; n?: string }
export interface Amt { amount: number; unit: string }
export type Elig = "available" | "unavailable" | "conditions" | "unknown";
export interface Evidence {
  isPromo: boolean;
  kind: Kind;
  starts: F<string>; ends: F<string>; standing: F<boolean>;
  adMax: F<Amt>; guaranteed: F<Amt>; perUserMax: F<Amt>; pool: F<Amt>; winners: F<number>;
  distribution: F<"fixed" | "tiers" | "pool_share" | "top_n" | "lucky_draw" | "first_n" | "apr" | "referral" | "points" | "unknown">;
  rewardForm: F<"cash" | "token" | "voucher" | "futures_bonus" | "points" | "mixed">; withdrawable: F<boolean>;
  lockDays: F<number>; rewardExpiryDays: F<number>; aprPct: F<number>;
  audience: F<"all" | "new" | "existing" | "vip" | "affiliate">; kyc: F<boolean>;
  minDeposit: F<Amt>; volume: F<Amt>; market: F<"spot" | "futures" | "both" | "none">; tasks: F<string>;
  excluded: F<string[]>; ua: F<Elig>; eu: F<Elig>; us: F<Elig>;
  costs: F<string>; risks: Array<{ kind: string; text: string }>;
  contradictions: Array<string | { text: string; critical?: boolean }>;
}
export type FieldName = Exclude<keyof Evidence, "isPromo" | "kind" | "risks" | "contradictions">;
export const FIELDS: FieldName[] = ["starts", "ends", "standing", "adMax", "guaranteed", "perUserMax", "pool", "winners", "distribution",
  "rewardForm", "withdrawable", "lockDays", "rewardExpiryDays", "aprPct", "audience", "kyc", "minDeposit", "volume", "market", "tasks",
  "excluded", "ua", "eu", "us", "costs"];

const SYSTEM = `You are the fact extractor of PromoRadar, a site that tells ordinary people what a crypto exchange promotion really gives. You read ONE promotion: its headline and the official announcement / rules text. Accuracy matters more than completeness: an honest "unknown" is a good answer, a plausible guess is a bad one.

Return for every field an object {"v": value or null, "s": status, "q": quote, "n": note}:
- s = "fact": the text states it. "q" MUST be copied VERBATIM from the text (one sentence or table row, at most 300 characters, no paraphrase, no translation, no added words). A fact without an exact quote will be rejected by code.
- s = "calc": derived by simple arithmetic from stated numbers (e.g. 10 tiers summed). Put the arithmetic in "n" and the source sentence in "q".
- s = "unknown": the text does not say. v = null. Never fill a field just because it exists.
- s = "na": the field does not apply to this kind of promotion (e.g. pool for an Earn product).
Dates: ISO 8601 in UTC ("2026-12-20T23:59:00Z"); convert from the stated time zone (UTC+8 → subtract 8 hours). If the year is missing, use the year of "Published" unless that puts the date more than 2 months before it. Amounts: {"amount": number, "unit": "USDT"} with the unit as written (ticker), never converted.

Fields:
- isPromo (plain boolean): a person can act now or soon and receive something. false for news, listings, results/winner lists, maintenance, product launches without a reward.
- kind (plain string): welcome | deposit_bonus | no_deposit | competition | futures_bonus | airdrop | launchpool | earn | defi_pool | referral | zero_fee | points | other.
- starts, ends: campaign period. If the promotion has several parts with different dates (e.g. a contest that ended and zero fees that continue), ends = the LATEST end of a part that is still open, and name the parts in "n". standing: true only if the text says it is ongoing / permanent / until further notice.
- adMax: the "up to" figure exactly as advertised in the headline or intro — copied, never computed (computed sums go to perUserMax). perUserMax: the most ONE person can really receive under the rules (a per-user cap, the top prize, the highest tier). guaranteed: what EVERY qualifying participant receives (only if the rules promise it to all). pool: the total prize pool for everyone. NEVER put a pool into perUserMax or guaranteed. If the headline adds several parts (e.g. tasks 110 + milestones 1,800), perUserMax is s="calc" with the sum in "n".
- winners: number of reward slots (top 100, first 5,000 users, 500 lucky winners).
- distribution: fixed | tiers | pool_share | top_n | lucky_draw | first_n | apr | referral | points | unknown — how an ordinary small participant gets paid.
- rewardForm: cash (withdrawable stablecoin/coin) | token (a project token) | voucher (fee/trading coupon) | futures_bonus (margin that cannot be withdrawn) | points | mixed — "mixed" only when an ordinary participant receives several forms; otherwise the form of the main reward a small participant gets. withdrawable: true / false only if stated. lockDays, rewardExpiryDays: if stated.
- aprPct: the advertised APR/APY of an Earn / staking product (the stablecoin rate if several, else the highest).
- audience: all | new | existing | vip | affiliate (who may join). kyc: true if identity verification is required.
- minDeposit: the smallest deposit / stake / purchase needed. volume: the smallest trading volume needed for the first reward. market: spot | futures | both | none.
- tasks: the steps in one short line (English).
- excluded: list of excluded countries/regions exactly as named. ua / eu / us: "available" ONLY if the text explicitly says that country/region may join (quote it); "unavailable" if it is excluded (quote it); "conditions" if allowed with conditions; "unknown" otherwise. The absence of a country from the excluded list is NOT availability — answer "unknown".
- costs: fees or capital a participant must spend that the text states (one line), else unknown.
- risks (plain array): [{"kind": "liquidation" | "volatility" | "non_withdrawable" | "lock" | "lottery" | "competition" | "other", "text": short English line}] only for risks that follow from the rules.
- contradictions (plain array): [{"text": short English line, "critical": boolean}] where the headline and the rules, or two parts of the rules, disagree. critical = true ONLY if it changes how much one person can get, who may join, or when it ends; wording slips, rounding and day-count differences are critical = false. Empty if none.`;

export const EVIDENCE_SYSTEM = SYSTEM;

export function evidenceInput(p: Promo, d?: PromoDetails): string {
  const lines = (d?.blocks ?? []).map((b) => (b.t === "h" ? `## ${b.x}` : b.t === "li" ? `- ${b.x}` : b.t === "tr" ? (b.cells ?? []).join(" | ") : b.x));
  return [
    `Venue: ${p.venue.name}`, `Headline: ${p.meta?.rawTitle ?? p.titleOrig ?? p.title}`,
    `Published: ${new Date(p.publishedAt).toISOString().slice(0, 10)}`, `Source: ${p.url}`,
    lines.length ? "\nOFFICIAL TEXT:" : "(only the headline is available — most fields will be unknown)",
    ...lines,
  ].join("\n").slice(0, 24_000);
}

// --- validation (deterministic) -------------------------------------------------------------------------------------

// "§H§" marks highlighted table cells in the rules cache — not part of the words
const norm = (s: string) => s.replace(/§\w*§/g, "").toLowerCase().normalize("NFKC").replace(/[‘’`´]/g, "'").replace(/[“”«»„]/g, "\"").replace(/[‐-―−]/g, "-")
  .replace(/\s+/g, " ").trim();
/** A quote counts when every part of it (split at "…") is in the source text. */
export function quoteFound(q: string | undefined, text: string): boolean {
  if (!q) return false;
  const t = norm(text);
  const parts = q.split(/…|\.\.\./).map(norm).filter((x) => x.length >= 6);
  return parts.length > 0 && parts.every((x) => t.includes(x));
}
/** A stated number must be visible in its own quote (50000 → "50,000", "50 000", "50K", "50k"). */
export function numberInQuote(n: number, q: string): boolean {
  const t = q.replace(/[\u00a0\u202f]/g, " ");
  const plain = String(n), r = Math.round(n);
  const forms = new Set([plain, r.toLocaleString("en-US"), r.toLocaleString("en-US").replace(/,/g, " "), r.toLocaleString("en-US").replace(/,/g, ".")]);
  if (n >= 1000 && n % 1000 === 0) { forms.add(`${n / 1000}k`); forms.add(`${n / 1000} k`); }
  if (n >= 1e6 && n % 1e5 === 0) { forms.add(`${n / 1e6}m`); forms.add(`${n / 1e6} million`); }
  const low = t.toLowerCase();
  return [...forms].some((f) => new RegExp(`(^|[^\\d.,])${f.toLowerCase().replace(/[.]/g, "\\.")}(?!\\d|[.,]\\d)`).test(low));
}
const COUNTRY: Record<"ua" | "eu" | "us", RegExp> = {
  ua: /ukrain/i,
  eu: /\b(eu|eea|europe|european|mica)\b/i,
  us: /\b(u\.s\.|usa|united states|us persons?|america)\b/i,
};
const usdish = (a?: Amt | null) => (a && /^(USDT|USDC|USD|U|FDUSD|USD1|\$)$/i.test(a.unit) ? a.amount : undefined);

export interface Checked { ev: Evidence; issues: Array<{ field: string; why: string; critical?: boolean }> }

export function checkEvidence(raw: Evidence, text: string, now = Date.now()): Checked {
  const ev: Evidence = JSON.parse(JSON.stringify(raw));
  const issues: Checked["issues"] = [];
  const flag = (k: FieldName, why: string, critical = false) => {
    const f = ev[k] as F; issues.push({ field: k, why, critical });
    if (f.s !== "unknown" && f.s !== "na") ev[k] = { ...f, s: "needs_review", n: [f.n, why].filter(Boolean).join(" · ") } as never;
  };
  for (const k of FIELDS) {
    const f = ev[k] as F | undefined;
    if (!f || typeof f !== "object") { (ev as unknown as Record<string, F>)[k] = { v: null, s: "unknown" }; continue; }
    if ((f.s === "fact" || f.s === "calc") && f.v === null) flag(k, "status says stated but the value is empty");
    else if (f.s === "fact" && !quoteFound(f.q, text)) flag(k, "quote not found in the official text");
    else if (f.s === "calc" && !f.n) flag(k, "calculation without its arithmetic");
    else if (f.s === "fact" && f.q) {
      const n = typeof f.v === "number" ? f.v : f.v && typeof f.v === "object" && "amount" in (f.v as object) ? (f.v as Amt).amount : undefined;
      if (n !== undefined && k !== "lockDays" && k !== "rewardExpiryDays" && !numberInQuote(n, f.q)) flag(k, `the number ${n} is not in its quote`);
    }
  }
  // a rate is not an amount ("35 % APR" put into the per-person maximum — gold test 17.12)
  for (const k of ["adMax", "guaranteed", "perUserMax", "pool", "minDeposit", "volume"] as const) {
    const v = ev[k].v as Amt | null;
    if (v && typeof v === "object" && /%|apr|apy/i.test(v.unit ?? "")) ev[k] = { v: null, s: "na", n: `a rate, not an amount: ${v.amount} ${v.unit}` } as never;
  }
  // eligibility: "available" needs a quote that names the country (absence from a list is not availability)
  for (const c of ["ua", "eu", "us"] as const) {
    const f = ev[c];
    if (f.v === "available" && !(f.s === "fact" && f.q && COUNTRY[c].test(f.q))) flag(c, "available without a quote naming it", true);
  }
  // numbers that cannot both be true
  const per = usdish(ev.perUserMax.v), pool = usdish(ev.pool.v), gu = usdish(ev.guaranteed.v);
  if (per !== undefined && pool !== undefined && per > pool) flag("perUserMax", `one person's maximum ${per} is above the whole pool ${pool}`, true);
  if (gu !== undefined && per !== undefined && gu > per) flag("guaranteed", `guaranteed ${gu} is above the per-person maximum ${per}`, true);
  if (per !== undefined && pool !== undefined && per === pool && (ev.winners.v ?? 0) > 1) flag("perUserMax", "per-person maximum equals the pool shared by several winners", true);
  for (const k of ["starts", "ends"] as const) {
    const v = ev[k].v; if (v && isNaN(Date.parse(v))) flag(k, "not a date", true);
  }
  const s = ev.starts.v ? Date.parse(ev.starts.v) : NaN, e = ev.ends.v ? Date.parse(ev.ends.v) : NaN;
  if (!isNaN(s) && !isNaN(e) && e <= s) flag("ends", "ends before it starts", true);
  if (!isNaN(e) && e > now + 400 * 86400_000) flag("ends", "end date more than 13 months ahead — likely a wrong year");
  if (ev.aprPct.v !== null && (ev.aprPct.v < 0 || ev.aprPct.v > 1000)) flag("aprPct", "rate outside 0–1000%", true);
  // only a contradiction that changes the amount, who may join or the end blocks publication; the rest goes to review
  for (const c of ev.contradictions ?? []) issues.push(typeof c === "string" ? { field: "contradiction", why: c } : { field: "contradiction", why: c.text, critical: !!c.critical });
  return { ev, issues };
}

// --- publication gate -----------------------------------------------------------------------------------------------

/** What each kind must have known (fact or calc) to be "ready". Unknown optional fields never block publication. */
export const REQUIRED: Record<Kind, Array<FieldName | FieldName[]>> = {
  welcome: [["perUserMax", "adMax", "guaranteed"], "rewardForm", "audience", ["ends", "standing"]],
  deposit_bonus: [["perUserMax", "adMax", "guaranteed"], "minDeposit", "rewardForm", ["ends", "standing"]],
  no_deposit: [["perUserMax", "guaranteed", "adMax"], "rewardForm", ["ends", "standing"]],
  competition: ["ends", ["pool", "perUserMax"], "distribution", ["volume", "tasks"], "rewardForm"],
  futures_bonus: [["perUserMax", "adMax", "guaranteed"], "rewardForm", ["volume", "minDeposit", "tasks"], ["ends", "standing"]],
  airdrop: ["ends", ["pool", "perUserMax"], "distribution", "tasks"],
  launchpool: ["ends", "pool", ["minDeposit", "tasks"]],
  earn: ["aprPct", ["ends", "standing", "lockDays"]],
  defi_pool: ["aprPct"],
  referral: [["perUserMax", "adMax", "guaranteed"], "rewardForm"],
  zero_fee: [["ends", "standing"], "market"],
  points: ["ends", "distribution", "tasks"],
  other: [["perUserMax", "adMax", "pool"], ["ends", "standing"]],
};
export type Gate = "ready" | "limited" | "blocked";
export interface GateResult { gate: Gate; missing: string[]; reasons: string[] }

export function gateOf(c: Checked, hasOfficial: boolean, now = Date.now()): GateResult {
  const { ev, issues } = c;
  const ok = (k: FieldName) => { const f = ev[k] as F; return f.s === "fact" || f.s === "calc"; };
  const reasons: string[] = [];
  if (!ev.isPromo) reasons.push("not a promotion (news / results / product notice)");
  const end = ev.ends.v && ok("ends") ? Date.parse(ev.ends.v) : NaN;
  if (!isNaN(end) && end < now) reasons.push("ended");
  for (const i of issues) if (i.critical) reasons.push(`${i.field}: ${i.why}`);
  const missing = REQUIRED[ev.kind ?? "other"].filter((r) => !(Array.isArray(r) ? r.some(ok) : ok(r))).map((r) => (Array.isArray(r) ? r.join("|") : r));
  if (!hasOfficial) missing.push("official source (only a Telegram post)");
  if (reasons.length) return { gate: "blocked", missing, reasons };
  return { gate: missing.length ? "limited" : "ready", missing, reasons };
}

// --- reading the laptop's answers -----------------------------------------------------------------------------------

export interface EvidenceRow { id: string; checked: Checked; gate: GateResult; at?: number }

/** Evidence for the given promos (current only: the text hash must match) + the todo list for the laptop. Never throws. */
export function getEvidence(promos: Promo[], details: Record<string, PromoDetails>, now = Date.now()): Record<string, EvidenceRow> {
  const out: Record<string, EvidenceRow> = {};
  try {
    const hand = readHand<Evidence>("evidence");
    const items = promos.filter((p) => !p.sponsored && p.category !== "farming").map((p) => ({ p, text: evidenceInput(p, details[p.id]) }));
    const todo: Array<{ id: string; h: string; text: string }> = [];
    for (const { p, text } of items) {
      const h = textHash(text), e = hand.get(p.id);
      if (!e || e.v !== VER || e.h !== h) { todo.push({ id: p.id, h, text }); continue; }
      const checked = checkEvidence(e.data, text, now);
      const official = !/^https:\/\/t\.me\//.test(p.url) && !!details[p.id]?.blocks?.length;
      out[p.id] = { id: p.id, checked, gate: gateOf(checked, official, now), at: e.at };
    }
    writeTodo("evidence", todo, 150);
  } catch (e) { console.warn(`[evidence] ${e instanceof Error ? e.message : e}`); }
  return out;
}

// --- applying the checked facts to the site (owner 18.12: "дані — найважливіше") ---------------------------------------

/**
 * Fills the fields the cards and promo pages show from the laptop's evidence — only facts whose verbatim quote was found
 * in the official text (checkEvidence turns the rest into needs_review), never from a blocked promo, never over a value
 * that is already there (hand checks in verified.json and the site's own parsers win). Measured against the 60 hand
 * checks on 18.12: KYC 11 of 11, minimum deposit 5 of 6, audience "new" 3 of 3, reward form 14 of 17 — the fields taken here.
 */
export function applyEvidence(promos: Promo[], rows: Record<string, EvidenceRow>): Promo[] {
  return promos.map((p0) => {
    const r = rows[p0.id];
    if (!r || r.gate.gate === "blocked") return p0;
    const ev = r.checked.ev, fact = (f: F) => f.s === "fact" && !!f.q;
    const p: Promo = { ...p0, meta: { ...(p0.meta ?? {}) } };
    const m = p.meta!, from: string[] = [];
    if (fact(ev.kyc) && ev.kyc.v === true && !m.requires?.includes("kyc")) { m.requires = [...(m.requires ?? []), "kyc"]; from.push("kyc"); }
    const dep = usdish(ev.minDeposit.v);
    if (!m.minEntry && fact(ev.minDeposit) && dep !== undefined && dep > 0) {
      const kind = ev.kind === "launchpool" || ev.kind === "earn" || ev.kind === "defi_pool" ? "stake" : "deposit";
      m.minEntry = { amount: dep, unit: (ev.minDeposit.v as Amt).unit, kind, text: ev.minDeposit.q! };
      from.push("minEntry");
    }
    if (!m.forNew && fact(ev.audience) && ev.audience.v === "new") { m.forNew = true; from.push("forNew"); }
    // owner 18.12 ("щоб не було «не вказано»"): who may join and a promo with no end, when the rules say so in words
    else if (!m.forNew && !m.audience && fact(ev.audience) && (ev.audience.v === "vip" || ev.audience.v === "affiliate" || ev.audience.v === "existing")) { m.audience = true; from.push("audience"); }
    else if (!m.forNew && !m.audience && fact(ev.audience) && ev.audience.v === "all") { m.forAll = true; from.push("forAll"); }
    if (!m.standing && !p.endsAt && fact(ev.standing) && ev.standing.v === true) { m.standing = true; from.push("standing"); }
    // reward form (owner 18.12, Bybit Card: "як може не бути вказано?"): 14 of 17 hand checks, and the 3 misses call cash
    // a voucher — never the other way round; a project token counts as money, margin that can't be withdrawn as a voucher
    const rf = ev.rewardForm.v;
    if (!m.payout?.form && fact(ev.rewardForm) && rf) {
      const form = rf === "token" ? "cash" : rf === "futures_bonus" ? "voucher" : rf;
      m.payout = { quotes: [], ...m.payout, form };
      from.push("rewardForm");
    }
    const out = (c: "ua" | "eu" | "us") => fact(ev[c]) && ev[c].v === "unavailable" && COUNTRY[c].test(ev[c].q!);
    if (out("ua") || out("eu") || out("us")) {
      const g = { ...(m.geo ?? {}) };
      if (out("ua") && !g.noUA) { g.noUA = true; g.ex = [...new Set([...(g.ex ?? []), "UA"])]; from.push("ua"); }
      if (out("eu") && !g.noEU) { g.noEU = true; from.push("eu"); }
      if (out("us") && !g.ex?.includes("US")) { g.ex = [...new Set([...(g.ex ?? []), "US"])]; from.push("us"); }
      m.geo = g;
    }
    if (!from.length) return p0;
    m.fromRules = [...new Set([...(m.fromRules ?? []), ...from])];
    return p;
  });
}

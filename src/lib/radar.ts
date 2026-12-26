import type { Promo, Venue } from "./types";
import { geoAllowed } from "./geo";

/**
 * «Мій радар» matching (17.12), shared by the radar on «Моє» and the «нове для вас» counters on the tab bar and the home
 * page (24.12, owner's audit brief 2.3), so a promo counts as "for you" in exactly one way everywhere.
 */
export type Need = "none" | "deposit" | "trade" | "unknown";
export type Part = "all" | "noDeposit" | "noTrade" | "deposit" | "trade";
export type Aim = "exchange" | "hunter" | "trader";
export interface Prefs { venues: string[]; cats: string[]; part: Part; aims: Aim[] }
/** the fields matching needs (RadarPromo on «Моє» carries these and more) */
export interface Matchable {
  venue: Pick<Venue, "id" | "kind">; category: string; publishedAt: number; endsAt?: number;
  geo?: NonNullable<Promo["meta"]>["geo"]; need: Need; futures?: boolean;
}

export const AIMS: Aim[] = ["exchange", "hunter", "trader"];
export const PARTS: Part[] = ["all", "noDeposit", "noTrade", "deposit", "trade"];
export const RADAR_KEY = "pr:radar", RADAR_SEEN = "pr:radar:seen";
export const EMPTY_PREFS: Prefs = { venues: [], cats: [], part: "all", aims: [] };
const WEEK = 7 * 86400_000;

// PRO strategy brief (17.12): three ways people use the site — a promo fits if it fits ANY chosen interest
export const aimFits = (p: Matchable, a: Aim, now: number) =>
  a === "exchange" ? ["earn", "bonus", "referral", "airdrop"].includes(p.category)
  : a === "hunter" ? p.need === "none" || ["bonus", "airdrop", "referral"].includes(p.category) || (!!p.endsAt && p.endsAt - now < WEEK)
  : p.category === "competition" || !!p.futures || p.need === "trade";
// a strict choice never shows promos whose rules don't say what they need ("unknown")
export const fits = (n: Need, part: Part) => part === "all" || (part === "noDeposit" ? n === "none" : part === "noTrade" ? n === "none" || n === "deposit" : part === "deposit" ? n === "deposit" : n === "trade");

export const tuned = (p: Prefs) => p.venues.length > 0 || p.cats.length > 0 || p.part !== "all" || p.aims.length > 0;

export function parsePrefs(raw: string | null): Prefs {
  try {
    const p = JSON.parse(raw || "null");
    if (!p) return EMPTY_PREFS;
    return { venues: p.venues ?? [], cats: p.cats ?? [], part: PARTS.includes(p.part) ? p.part : "all", aims: (p.aims ?? []).filter((a: Aim) => AIMS.includes(a)) };
  } catch { return EMPTY_PREFS; }
}

export function matches<T extends Matchable>(promos: T[], prefs: Prefs, cc: string, now: number): T[] {
  return promos.filter((p) =>
    (!prefs.venues.length || prefs.venues.includes(p.venue.id))
    && (!prefs.cats.length || prefs.cats.includes(p.category))
    && fits(p.need, prefs.part)
    && (!prefs.aims.length || prefs.aims.some((a) => aimFits(p, a, now)))
    && geoAllowed({ venue: p.venue, meta: { geo: p.geo } } as unknown as Promo, cc)
    && (!p.endsAt || p.endsAt > now));
}

/** what taking part needs: the parsed entry rule first (was in app/[lang]/my/page.tsx) */
export function needOf(p: Promo): Need {
  const m = p.meta, act = m?.value?.act;
  if (m?.noDeposit) return "none";
  if (p.category === "competition" || m?.minEntry?.kind === "trade" || act === "trade" || act === "trade_spot" || act === "trade_futures") return "trade";
  if (m?.minEntry || act === "deposit" || act === "stake" || act === "hold" || act === "buy" || p.category === "earn") return "deposit";
  if (act === "none" || act === "register") return "none";
  return "unknown";
}

import path from "node:path";
import { readStore, writeStore } from "./store";
import { slugOf } from "./slug";
import { fixWording } from "./format";
import type { Category, Promo } from "./types";
import type { Fact, FactKey, PromoDetails } from "./details";
import type { Payout } from "./sources/telegram";

/**
 * Audit 23.11: a promo page went 404 the build after the promo disappeared, so shared links, search results and ★ on
 * /my/ led to nowhere. Every build records the promos it showed; one that is gone keeps its page for KEEP_DAYS as
 * "this promo has ended" with live promos of the same exchange (data/ended.json on the `data` branch).
 */
export interface Ended {
  id: string; slug: string; venue: string; category: Category; url: string;
  title: string; titles: { uk?: string; ru?: string };
  lastSeen: number;
  // 19.12 (owner: how did it go after the end?) — what we showed while it ran, kept for the ended page
  firstSeen?: number;
  ad?: string;          // advertised: pool / per-person cap label
  real?: number;        // our realistic $ per person at the last build it was live (not for APR products)
  conf?: string;        // how sure that estimate was
  endsAt?: number;
  fp?: string; fv?: number; at?: number;   // fingerprint of the rules' facts, the rules' reader version and read time
  changes?: number[];   // when a re-read of the rules found different facts
  ff?: Fact[];          // 24.12: the facts at the last read …
  was?: { at: number; facts: Fact[] };   // … and the facts before the last change (for «було → стало»)
  payout?: { at: number; head: string; url: string; by: "link" | "name" };
}
const FILE = () => path.join(process.cwd(), "data", "ended.json");
const KEEP_DAYS = 90;

let MEM: Record<string, Ended> | null = null;
let OK = true;
function load(): Record<string, Ended> {
  if (MEM) return MEM;
  const r = readStore<Record<string, Ended>>(FILE(), {});
  OK = r.ok; MEM = r.data;
  return MEM;
}

/** Called once per collection: remember what is live now (with its uk/ru titles), drop very old entries, save. */
const hash = (s: string) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); };
/** Only the facts that decide the money and who can take part (amounts, dates, limits) — wording and layout don't count. */
const factsFp = (d: PromoDetails) => hash(JSON.stringify(d.facts.map((f) => `${f.k}:${f.text.toLowerCase().replace(/[^\p{L}\p{N}%$.]+/gu, " ").trim()}`).sort()));

export function recordLive(promos: Promo[], i18n?: Partial<Record<"uk" | "ru", Record<string, string>>>, details?: Record<string, PromoDetails>): void {
  const db = load();
  const now = Date.now();
  for (const p of promos) {
    if (p.id.startsWith("llama:")) continue;   // DeFi pools come and go hourly — not promo pages people share
    const old = db[slugOf(p)], v = p.meta?.value, d = details?.[p.id];
    const e: Ended = {
      id: p.id, slug: slugOf(p), venue: p.venue.id, category: p.category, url: p.url, title: p.title,
      titles: { uk: i18n?.uk?.[p.title.trim()], ru: i18n?.ru?.[p.title.trim()] }, lastSeen: now,
      firstSeen: old?.firstSeen ?? now,
      ad: p.meta?.perUser?.amount ? `${p.meta.perUser.amount.toLocaleString("en-US")} ${p.meta.perUser.unit}` : p.reward?.label ?? old?.ad,
      real: v?.net !== undefined && v.mech !== "apr" && Math.round(v.net) >= 1 ? Math.round(v.net) : old?.real,
      conf: v?.net !== undefined && v.mech !== "apr" && Math.round(v.net) >= 1 ? v.conf : old?.conf,
      endsAt: p.endsAt ?? old?.endsAt,
      fp: old?.fp, fv: old?.fv, at: old?.at, changes: old?.changes, payout: old?.payout, ff: old?.ff, was: old?.was,
    };
    // a change counts only when the rules were really re-read by the same reader version and their facts differ
    if (d && d.facts.length && !d.partial) {
      const fp = factsFp(d);
      if (e.fp && e.fv === d.v && e.at !== d.at && e.fp !== fp) {
        e.changes = [...(e.changes ?? []), d.at].slice(-10);
        if (e.ff) e.was = { at: e.at ?? d.at, facts: e.ff };
      }
      e.fp = fp; e.fv = d.v; e.at = d.at; e.ff = d.facts.slice(0, 20).map((f) => ({ k: f.k, text: f.text.slice(0, 300) }));
    }
    db[slugOf(p)] = e;
  }
  for (const [k, e] of Object.entries(db)) if (now - e.lastSeen > KEEP_DAYS * 86400_000) delete db[k];
  writeStore(FILE(), db, OK);
}

/**
 * Match "rewards distributed / winners" posts to ended promos of the same exchange: the post links the promo's own page,
 * or (weaker) its headline shares 2+ distinctive words with the promo's title. Posted after the promo first showed up and
 * within 60 days of its end. Checked again every build until one is found.
 */
const GENERIC = new Set("the and for with your you our all new now win get earn up to of in on at by from a an is are has have rewards reward prize prizes pool total campaign event events promo promotion trading trade futures spot share bonus bonuses winners winner list announcement announced results distributed distribution congratulations users user usdt usdc usd btc eth worth round season week weekly daily special exclusive grand big mega".split(" "));
const words = (s: string, venue: string) => new Set(s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").split(" ").filter((w) => w.length >= 3 && !GENERIC.has(w) && !/^\d+$/.test(w) && !venue.toLowerCase().includes(w)));
export function matchPayouts(pays: Payout[]): void {
  const db = load();
  if (!pays.length) return;
  let n = 0;
  for (const e of Object.values(db)) {
    if (e.payout || !e.firstSeen) continue;
    const end = e.endsAt ?? e.lastSeen;
    const page = e.url.split(/[?#]/)[0].replace(/\/$/, "");
    const mine = pays.filter((x) => x.venue === e.venue && x.at > e.firstSeen! && x.at < end + 60 * 86400_000 && `tg:${x.post}` !== e.id);
    const byLink = !/t\.me\//.test(page) && /\/[^/]{6,}$/.test(page) ? mine.find((x) => x.links.includes(page)) : undefined;
    const tw = words(e.title, e.venue);
    const byName = byLink ? undefined : mine.find((x) => { const hw = words(x.head, e.venue); let k = 0; for (const w of tw) if (hw.has(w)) k++; return k >= 2; });
    const x = byLink ?? byName;
    if (x) { e.payout = { at: x.at, head: x.head, url: x.url, by: byLink ? "link" : "name" }; n++; }
  }
  if (n) writeStore(FILE(), db, OK);
}

/** Promos that were on the site in the last KEEP_DAYS but are not live now. */
export interface CondChange { at: number; n: number; keys: FactKey[]; was: Fact[]; now: Fact[] }
const norm = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}%$.]+/gu, " ").trim();
/**
 * 24.12 (owner's audit brief 2.4): the last time a re-read found the rules' facts different — for the live promo page and
 * «Моє». keys = the fact kinds whose wording changed (empty when the earlier facts were not kept yet, before 24.12).
 */
export function condChange(p: Pick<Promo, "id" | "venue" | "title">): CondChange | undefined {
  const e = load()[slugOf(p as Promo)];
  if (!e?.changes?.length) return undefined;
  const now = e.ff ?? [], was = e.was?.facts ?? [];
  const set = (fs: Fact[], k: FactKey) => fs.filter((f) => f.k === k).map((f) => norm(f.text)).sort().join("|");
  const keys = e.was ? [...new Set([...was, ...now].map((f) => f.k))].filter((k) => set(was, k) !== set(now, k)) : [];
  return { at: e.changes[e.changes.length - 1], n: e.changes.length, keys, was: e.was ? was.filter((f) => keys.includes(f.k)) : [], now: now.filter((f) => keys.includes(f.k)) };
}

export function endedPromos(live: Promo[]): Ended[] {
  const liveSlugs = new Set(live.map((p) => slugOf(p)));
  const liveIds = new Set(live.map((p) => p.id));
  // titles were stored by older builds — run them through today's wording fixes (26.11: bare "Lucky Draw" without «»)
  return Object.values(load()).filter((e) => !liveSlugs.has(e.slug) && !liveIds.has(e.id))
    .map((e) => ({ ...e, titles: { uk: e.titles?.uk && fixWording(e.titles.uk, "uk"), ru: e.titles?.ru && fixWording(e.titles.ru, "ru") } }));
}

export function endedBySlug(live: Promo[], slug: string): Ended | undefined {
  const h = slug.split("-")[0];   // the title part of a slug can change; the hash of the id does not
  return endedPromos(live).find((e) => e.slug.split("-")[0] === h);
}

import { readHand, writeTodo } from "./ai-hand";
import { VENUES } from "@/config/site";
import type { Promo } from "./types";

/**
 * Official pages for Telegram promos (owner 18.12: "навіть якщо з телеграму — перевірялась на біржі, і в людей була повна
 * інформація"). A post often carries no link to the campaign, or links a mirror domain, so the build only had the two lines
 * of the post and the page said "не вказано" for everything. Now:
 *  1. every build lists Telegram promos with no exchange page in data/official-todo.json;
 *  2. scripts/auto-assess.py (laptop, owner's Claude plan) searches the exchange's OWN site for the campaign and writes
 *     src/config/ai/official/<hash>.json — { url, status: found | not_found, quote };
 *  3. before the rules are read, the promo gets that page as its link, so the build (or the laptop's headless Chrome for
 *     pages that block servers, scripts/tg-enrich.mjs) reads the full rules from the exchange.
 * A page is accepted only on the exchange's own domain (or a sub-domain of it) — never a news site or a mirror.
 */
export interface Official { url: string | null; status: "found" | "not_found"; quote?: string; title?: string }

const root = (host: string) => host.replace(/^www\./, "").toLowerCase();
/** Domains the exchange itself uses for campaign pages (the site's own + known second domains). */
const EXTRA: Record<string, string[]> = { bitget: ["bitget.com"], hotcoin: ["hotcoin.com", "hibt.com"], kcex: ["kcex.com"] };

export function ownDomain(venue: string, url: string): boolean {
  let host: string;
  try { const u = new URL(url); if (u.protocol !== "https:") return false; host = root(u.host); } catch { return false; }
  const site = VENUES[venue]?.site;
  const doms = [...(site ? [root(new URL(site).host)] : []), ...(EXTRA[venue] ?? [])];
  return doms.some((d) => host === d || host.endsWith(`.${d}`));
}

// a bare post, or a post whose only link is the footer "about us" page (Bitget)
const needsPage = (p: Promo) => p.id.startsWith("tg:") && (/^https:\/\/t\.me\//.test(p.url) || /\/(about-?us|careers?)\/?(?:[?#]|$)/i.test(p.url));

/** Swaps the Telegram link for the exchange's page where one was found; lists the rest for the laptop. Never throws. */
export function applyOfficial(promos: Promo[]): void {
  try {
    const hand = readHand<Official>("official");
    const todo: Array<{ id: string; h: string; text: string }> = [];
    for (const p of promos) {
      if (!needsPage(p)) continue;
      const e = hand.get(p.id);
      const url = e?.data.status === "found" ? e.data.url : null;
      if (url && ownDomain(p.venue.id, url)) { p.url = url; p.meta = { ...(p.meta ?? {}), officialFound: true }; continue; }
      // a "not found" answer is asked again after a week (exchanges publish the page later)
      if (e && e.data.status === "not_found" && Date.now() - (e.at ?? 0) < 7 * 86400_000) continue;
      const site = VENUES[p.venue.id]?.site ?? "";
      todo.push({ id: p.id, h: "", text: `Exchange: ${p.venue.name} (official site ${site}${EXTRA[p.venue.id] ? `, also ${EXTRA[p.venue.id].join(", ")}` : ""})\nPublished: ${new Date(p.publishedAt).toISOString().slice(0, 10)}\nTelegram post: ${p.meta?.rawTitle ?? p.title}` });
    }
    writeTodo("official", todo, 60);
  } catch (e) { console.warn(`[official] ${e instanceof Error ? e.message : e}`); }
}

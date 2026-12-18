import { SITE } from "@/config/site";
import { hash } from "./slug";

/**
 * 18.12 personal Telegram alerts. The site has no accounts: «Мій радар» settings travel to the bot inside the
 * Telegram deep link (t.me/<bot>?start=<payload>, max 64 chars of [A-Za-z0-9_-]). server/alerts_bot.py decodes it —
 * keep both in step (scripts/test-alerts.mjs checks them against each other).
 *
 * Radar payload:    "s" lang cats(2 hex) part(0-4) aims(0-7) cc("xx" = any) venueCode×N   (venueCode = 3 chars)
 * Reminder payload: "r" lang hash(promo.id)
 */
export const ALERTS_BOT = /^[A-Za-z0-9_]{5,32}$/.test(SITE.alertsBot) ? SITE.alertsBot : "";
export const HAS_ALERTS = ALERTS_BOT !== "";

export const ALERT_CATS = ["bonus", "competition", "airdrop", "earn", "referral", "listing", "other"];
export const ALERT_PARTS = ["all", "noDeposit", "noTrade", "deposit", "trade"];
export const ALERT_AIMS = ["exchange", "hunter", "trader"];
const LANG = { uk: "u", en: "e", ru: "r" } as const;
/** At most 16 exchanges fit (the radar shows 16 chips). */
export const MAX_ALERT_VENUES = 16;

/** Short, stable code of an exchange id: the last 3 base36 chars of its FNV hash. */
export const venueCode = (id: string) => hash(id).padStart(3, "0").slice(-3);

export interface AlertPrefs { venues: string[]; cats: string[]; part: string; aims: string[] }

export function radarPayload(p: AlertPrefs, cc: string, lang: keyof typeof LANG): string {
  const cats = ALERT_CATS.reduce((m, c, i) => (p.cats.includes(c) ? m | (1 << i) : m), 0);
  const aims = ALERT_AIMS.reduce((m, a, i) => (p.aims.includes(a) ? m | (1 << i) : m), 0);
  const part = Math.max(0, ALERT_PARTS.indexOf(p.part));
  const c = /^[A-Z]{2}$/.test(cc) ? cc : "xx";
  const v = [...new Set(p.venues)].slice(0, MAX_ALERT_VENUES).map(venueCode).join("");
  return `s${LANG[lang]}${cats.toString(16).padStart(2, "0")}${part}${aims}${c}${v}`;
}

export const reminderPayload = (promoId: string, lang: keyof typeof LANG) => `r${LANG[lang]}${hash(promoId)}`;

export const botLink = (payload: string) => `https://t.me/${ALERTS_BOT}?start=${payload}`;

import type { Promo } from "./types";
import { needOf } from "./level";

/**
 * «Оцінка PromoRadar» (ChatGPT review 18.12, owner: "давай"): one honest 0–100 number per promo with its parts shown,
 * so a person sees WHY a promo sits high or low — not a promise of profit. Built only from fields the site already
 * shows; a part that is unknown is left out (its weight is not counted), and with too little known there is no score.
 *
 *   benefit 30 % — our realistic amount for one person, log scale ($1 ≈ 0.13, $10 ≈ 0.45, $50 ≈ 0.74, $200+ = 1), less for low confidence
 *   entry   20 % — money needed to take part: none 1 · ≤ $50 1 · ≤ $500 0.7 · ≤ $5 000 0.4 · more 0.15
 *   ease    20 % — how sure an ordinary person is to get it: fixed 1 · lottery 0.6 · ranking contest 0.45 · referral 0.5 · futures or Dual ×0.6
 *   form    20 % — what the reward is: cash 1 · mixed 0.7 · voucher 0.55 · points 0.4
 *   data    10 % — official rules page (not only a Telegram post) and rules read field by field
 */
export type PartKey = "benefit" | "entry" | "ease" | "form" | "data";
export const WEIGHTS: Record<PartKey, number> = { benefit: 0.3, entry: 0.2, ease: 0.2, form: 0.2, data: 0.1 };
export interface ScorePart { k: PartKey; v: number; w: number }
export interface PromoScore { total: number; parts: ScorePart[]; missing: PartKey[] }

const clamp = (x: number) => Math.max(0, Math.min(1, x));

export function promoScore(p: Pick<Promo, "category" | "url" | "meta" | "title">): PromoScore | undefined {
  const m = p.meta ?? {};
  const v = m.value;
  const got: Partial<Record<PartKey, number>> = {};
  // benefit: only an amount the page itself prints as realistic (same test as the "≈ $X реально" line)
  if (v && v.net !== undefined && v.basis !== "none" && !v.unsure && v.net >= 0) {
    got.benefit = clamp(Math.log10(1 + v.net) / Math.log10(201)) * (v.conf === "high" ? 1 : v.conf === "mid" ? 0.9 : 0.75);
  }
  const need = m.noDeposit ? 0 : needOf(p);
  if (need !== undefined) got.entry = need <= 50 ? 1 : need <= 500 ? 0.7 : need <= 5000 ? 0.4 : 0.15;
  const mech = v?.mech;
  let ease = mech === "lucky_draw" || v?.basis === "chance" ? 0.6 : mech === "top_n" || p.category === "competition" ? 0.45
    : p.category === "referral" || mech === "referral" ? 0.5 : mech === "fixed" || mech === "tiers" || mech === "apr" || m.noDeposit ? 1 : undefined;
  if (ease !== undefined && m.futures) ease *= 0.6;
  // Dual Investment pays in whichever coin the price picks — the deposit itself can come back as the falling coin
  if (ease !== undefined && /\bdual\b/i.test(p.title)) ease *= 0.6;
  if (ease !== undefined) got.ease = ease;
  const form = m.payout?.form;
  if (form) got.form = form === "cash" ? 1 : form === "mixed" ? 0.7 : form === "voucher" ? 0.55 : 0.4;
  const official = !/^https:\/\/t\.me\//.test(p.url);
  const read = !!m.verified || !!m.fromRules?.length || !!v?.ai;
  got.data = (official ? 0.5 : 0) + (read ? 0.5 : 0);

  const parts = (Object.keys(WEIGHTS) as PartKey[]).filter((k) => got[k] !== undefined).map((k) => ({ k, v: got[k]!, w: WEIGHTS[k] }));
  const missing = (Object.keys(WEIGHTS) as PartKey[]).filter((k) => got[k] === undefined);
  // without the realistic amount the number would rank promos on side facts — no score then
  if (got.benefit === undefined || parts.length < 4) return undefined;
  const wsum = parts.reduce((s, x) => s + x.w, 0);
  const total = Math.round((100 * parts.reduce((s, x) => s + x.v * x.w, 0)) / wsum);
  return { total, parts, missing };
}

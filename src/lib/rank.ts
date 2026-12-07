import type { Value } from "./value";
import { BIG_ENTRY_USD, needOf } from "./level";

/** Sort key for "best first": expected net $, discounted by how unsure we are; unknown values sit between weak and good ones. Client-safe. */
export function rankOf(v?: Value): number {
  if (!v || v.net === undefined) return 5;
  return v.net * (v.conf === "high" ? 1 : v.conf === "mid" ? 0.6 : 0.3);
}

/**
 * audit 23.11 (beginner persona): the default "Найвигідніші" list opened with a Toobit futures contest and an HTX referral —
 * the most a typical person can get is not the same as what suits them. Futures, rankings, referrals and big entry
 * thresholds sink; no-deposit, new-user and cash offers rise.
 */
export function friendlyRank(p: { category: string; meta?: { value?: Value; futures?: boolean; noDeposit?: boolean; forNew?: boolean; minEntry?: { amount: number; unit: string; kind: string }; payout?: { form?: string } } }): number {
  const m = p.meta ?? {};
  // audit 07.12 (owner: "опускати нижче + бейдж"): a promo that needs more than $1,000 to enter (Bitget stock transfer from
  // 5,000 USDT opened the list) goes after every reachable one; among themselves the usual order
  if ((needOf(p) ?? 0) > BIG_ENTRY_USD) return -1e9 + friendlyRank({ ...p, meta: { ...m, minEntry: undefined, value: m.value ? { ...m.value, need: undefined } : undefined } });
  let k = 1;
  if (m.futures) k *= 0.5;
  if (p.category === "referral") k *= 0.5;
  if (p.category === "competition") k *= 0.6;
  if ((m.minEntry?.amount ?? 0) > 500) k *= 0.6;
  if (m.noDeposit) k *= 1.3;
  if (m.forNew) k *= 1.2;
  if (m.payout?.form === "cash") k *= 1.1; else if (m.payout?.form === "voucher" || m.payout?.form === "points") k *= 0.8;
  return rankOf(m.value) * k;
}

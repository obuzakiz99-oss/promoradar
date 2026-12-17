"use client";
import { useState } from "react";
import { nfLocale, num } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import type { Promo } from "@/lib/types";

type M = NonNullable<Promo["meta"]>;
/** "10% cashback on eligible price losses", "refund 20% of your loss" → 10 / 20 (a refund that scales with the amount). */
const cashPct = (m: M) => {
  const x = /\b(\d{1,2}(?:\.\d+)?)\s?% (cashback|refund|compensation)?\s*(on|of) (your |the |eligible |net )*(price |trading |realized )?loss(es)?\b/i.exec(`${m.rawTitle ?? ""} ${m.perUser?.text ?? ""}`);
  return x ? +x[1] : undefined;
};
const STABLE = /^(USD|USDT|USDC|FDUSD|USD1|DAI)$/;

const TX: Record<Locale, {
  title: string; sub: string; input: Record<"trade" | "deposit" | "stake" | "hold" | "buy" | "apr" | "any", string>;
  short: (x: string) => string; passed: string; tier: (r: string) => string; next: (x: string, r: string) => string; upTo: (r: string, shared: boolean) => string;
  share: string; fee: (x: string, pct: string) => string; net: (x: string) => string; netNeg: (x: string) => string; keep: string; keepLock: string; keepDual: string; keepFut: string; keepVol: string;
  perDay: string; perMonth: string; untilEnd: string; note: string; days: (n: number) => string;
}> = {
  uk: {
    title: "Скільки отримаю я", sub: "Введіть свою суму — порахуємо за умовами акції.",
    input: { trade: "Мій обсяг торгівлі, $", deposit: "Я внесу депозит $", stake: "Я застейкаю $", hold: "Я триматиму $", buy: "Я куплю на $", apr: "Я покладу $", any: "Моя сума $" },
    short: (x) => `До порогу не вистачає ${x} — нагороди не буде.`, passed: "✓ Поріг пройдено.", tier: (r) => `Ваш рівень нагороди: ${r}`,
    next: (x, r) => `Ще ${x} — і наступний рівень: ${r}`, upTo: (r, shared) => `Нагорода: до ${r} (${shared ? "залежить від інших учасників" : "залежить від того, які умови ви виконаєте"}).`,
    share: "Нагорода ділиться між учасниками — точну суму біржа порахує після кінця акції.",
    fee: (x, pct) => `Комісія біржі за цей обсяг ≈ ${x} (${pct} — залежить від вашого VIP-рівня і типу ордера).`,
    net: (x) => `Чистими після комісії ≈ ${x}.`, netNeg: (x) => `Комісія більша за нагороду: ${x}. Це варто лише якщо ви й так торгуєте.`,
    keep: "Гроші лишаються вашими. Ризик — лише зміна ціни, якщо це не стейблкоїн.", keepLock: "Гроші заблоковані на строк продукту: якщо забрати раніше, відсотки згорають. Плюс ризик ціни, якщо це не стейблкоїн.", keepDual: "Це не депозит: біржа може повернути вам іншу монету за гіршим курсом, ніж зараз.", keepFut: "Ф'ючерси з плечем: можна втратити більше, ніж принесе нагорода (ліквідація). Торгуйте сумою, яку не шкода.", keepVol: "Обсяг торгівлі — не витрата: ви купуєте і продаєте, витрачаєте лише комісію (і ризикуєте ціною під час угоди).",
    perDay: "за день", perMonth: "за 30 днів", untilEnd: "до кінця акції", note: "Оцінка за опублікованими умовами. Біржа може змінити правила — перевіряйте оригінал.",
    days: (n) => `${n} дн.`,
  },
  en: {
    title: "What would I get", sub: "Enter your amount — we'll work it out from the promo's rules.",
    input: { trade: "I'll trade $", deposit: "I'll deposit $", stake: "I'll stake $", hold: "I'll hold $", buy: "I'll buy for $", apr: "I'll put in $", any: "My amount $" },
    short: (x) => `${x} short of the entry threshold — no reward.`, passed: "✓ Threshold reached.", tier: (r) => `Your reward tier: ${r}`,
    next: (x, r) => `${x} more for the next tier: ${r}`, upTo: (r, shared) => `Reward: up to ${r} (${shared ? "depends on other participants" : "depends on which tasks you complete"}).`,
    share: "The reward is shared between participants — the exchange calculates the exact amount after the end.",
    fee: (x, pct) => `Exchange fee for this volume ≈ ${x} (${pct} — depends on your VIP level and order type).`,
    net: (x) => `Net after fees ≈ ${x}.`, netNeg: (x) => `Fees exceed the reward: ${x}. Only worth it if you trade anyway.`,
    keep: "The money stays yours. The only risk is the price moving, unless it's a stablecoin.", keepLock: "The money is locked for the product's term: take it out early and the interest is lost. Plus price risk unless it's a stablecoin.", keepDual: "This is not a deposit: the exchange may pay you back in the other coin at a worse rate than now.", keepFut: "Leveraged futures: you can lose more than the reward pays (liquidation). Trade only what you can afford to lose.", keepVol: "Trading volume isn't spent: you buy and sell, paying only fees (and price risk while in a trade).",
    perDay: "per day", perMonth: "per 30 days", untilEnd: "until the end", note: "Estimate from the published rules. The exchange may change them — check the original.",
    days: (n) => `${n} d`,
  },
  ru: {
    title: "Сколько получу я", sub: "Введите свою сумму — посчитаем по условиям акции.",
    input: { trade: "Мой объём торговли, $", deposit: "Я внесу депозит $", stake: "Я застейкаю $", hold: "Я буду держать $", buy: "Я куплю на $", apr: "Я положу $", any: "Моя сумма $" },
    short: (x) => `До порога не хватает ${x} — награды не будет.`, passed: "✓ Порог пройден.", tier: (r) => `Ваш уровень награды: ${r}`,
    next: (x, r) => `Ещё ${x} — и следующий уровень: ${r}`, upTo: (r, shared) => `Награда: до ${r} (${shared ? "зависит от других участников" : "зависит от того, какие условия вы выполните"}).`,
    share: "Награда делится между участниками — точную сумму биржа посчитает после окончания акции.",
    fee: (x, pct) => `Комиссия биржи за этот объём ≈ ${x} (${pct} — зависит от вашего VIP-уровня и типа ордера).`,
    net: (x) => `Чистыми после комиссии ≈ ${x}.`, netNeg: (x) => `Комиссия больше награды: ${x}. Это стоит того, только если вы и так торгуете.`,
    keep: "Деньги остаются вашими. Риск — только изменение цены, если это не стейблкоин.", keepLock: "Деньги заблокированы на срок продукта: если забрать раньше, проценты сгорают. Плюс риск цены, если это не стейблкоин.", keepDual: "Это не депозит: биржа может вернуть вам другую монету по худшему курсу, чем сейчас.", keepFut: "Фьючерсы с плечом: можно потерять больше, чем принесёт награда (ликвидация). Торгуйте суммой, которую не жалко.", keepVol: "Объём торговли — не расход: вы покупаете и продаёте, тратите только комиссию (и рискуете ценой во время сделки).",
    perDay: "в день", perMonth: "за 30 дней", untilEnd: "до конца акции", note: "Оценка по опубликованным условиям. Биржа может изменить правила — проверяйте оригинал.",
    days: (n) => `${n} дн.`,
  },
};

// number format follows the page language (audit 12.11)
const fmtOf = (lc: string) => {
  const usd = (x: number) => `$${x.toLocaleString(lc, { maximumFractionDigits: x < 10 ? 2 : 0 })}`;
  return { usd, amt: (a: number, u: string) => (STABLE.test(u) ? usd(a) : `${a.toLocaleString(lc, { maximumFractionDigits: 4 })} ${u}`) };
};

/** The reward the minimum-entry rule line itself names ("reach 120,000 USDx … can receive 2 USDT"). */
// audit 27.11 (accuracy): on /uk and /ru the rule line is already translated ("можуть отримати 2 USDT") — the English-only
// match never fired there and the Gate CFD minimum still showed "≤ $962"
const entryPay = (t?: string): number | undefined => {
  const x = t?.match(/(?:\b(?:receive|get|earn|win|claim|rewarded with)|отрима\p{L}*|получ\p{L}*|виграт\p{L}*|выигра\p{L}*)\s+(?:a\s+|до\s+)?\$?(\d[\d,  ]*(?:[.,]\d+)?)\s*(?:USDT|USDC|USD)\b/iu);
  if (!x) return undefined;
  const raw = x[1].trim().replace(/[  ]/g, "").replace(/,(?=\d{3}(\D|$))/g, "").replace(",", ".");
  const n = Number(raw);
  return Number.isFinite(n) ? n : undefined;
};

const VOUCHER = /coupon|voucher|bonus|credit|купон|ваучер|бонус/i;
// 17.12 (PRO module 04): three amounts side by side — reward tier, exchange fee, net. Only for tier ladders paid in stablecoins,
// where every figure comes from the rules; a "≤" ceiling or a share of a pool is never put in a table as if it were the payout
const SC: Record<Locale, { title: string; amt: string; rew: string; fee: string; net: string; below: string; foot: string }> = {
  uk: { title: "Три сценарії поруч", amt: "Сума", rew: "Нагорода", fee: "Комісія", net: "Чисто", below: "нижче порогу", foot: "Комісія — орієнтовна (0,1% спот, 0,05% ф'ючерси); ваша може бути іншою." },
  en: { title: "Three scenarios side by side", amt: "Amount", rew: "Reward", fee: "Fee", net: "Net", below: "below the minimum", foot: "Fees are approximate (0.1% spot, 0.05% futures); yours may differ." },
  ru: { title: "Три сценария рядом", amt: "Сумма", rew: "Награда", fee: "Комиссия", net: "Чисто", below: "ниже порога", foot: "Комиссия ориентировочная (0,1% спот, 0,05% фьючерсы); ваша может отличаться." },
};

/** "How much would I get" for one promo: threshold check, reward tier, exchange fees, net — or interest for APR promos. */
/** `lock`: a fixed-term / locked product or Dual Investment (read from the title and rules on the page) — changes the risk line. */
/* audit 07.12 (wave 3): no sky ring; presets use the lime active cue, the main result is the one lime number; 14px text. */
export function EarnCalc({ lang, m, startsAt, endsAt, now, lock }: { lang: Locale; m: M; startsAt?: number; endsAt?: number; now: number; lock?: "lock" | "dual" | "futures" }) {
  const T = TX[lang];
  const { usd, amt } = fmtOf(nfLocale(lang));
  // audit 12.12 (accuracy): a tier ladder with no stated action was read as trading volume — Bitget Crypto Loans Carnival (tiers
  // by daily net new LOAN amount) showed «Мій обсяг торгівлі $50 000 … комісія ≈ $50 … −$45»; the assessed action decides first
  const act = m.value?.act;
  const kind = m.aprPct !== undefined ? "apr" : m.minEntry?.kind
    ?? (m.tiers?.length ? (!act || /trade/.test(act) ? "trade" : act === "deposit" || act === "stake" || act === "hold" || act === "buy" ? act : "any") : "any");
  // audit 27.11 (sections): an Earn APR took a futures-volume rule as its minimum deposit (Ourbit Aave: $50 000), and a
  // 0.01 USDT minimum made every figure "$0" with no quick buttons — the APR minimum is a deposit-type rule of $100+
  const aprMin = m.aprPct !== undefined && m.minEntry && m.minEntry.kind !== "trade" ? m.minEntry : undefined;
  const raw0 = kind === "apr" ? aprMin?.amount : m.minEntry?.amount ?? m.tiers?.[0]?.min;
  // 17.12 (tools audit): a minimum below the first reward tier (Bitget Dual: 100 USDT to join, first reward at 3 000) opened the
  // calculator on "до порогу не вистачає $2 900" — it now opens on the first amount that earns something
  const tier0 = kind !== "apr" ? m.tiers?.[0]?.min : undefined;
  const raw1 = raw0 !== undefined && tier0 !== undefined ? Math.max(raw0, tier0) : raw0 ?? tier0;
  const start = raw1 !== undefined && raw1 >= (kind === "apr" ? 100 : 1) ? raw1 : 1000;
  const [v, setV] = useState(start);

  const lines: Array<{ text: string; tone?: "good" | "bad" | "muted" }> = [];
  let big: string | undefined;

  if (m.aprPct !== undefined && aprMin && v < aprMin.amount) {
    // audit 23.11 (round 5): KuCoin KCUSD showed "+$5,75 for 30 days" on $1 000 although no bonus is paid below 50 000 USDT
    lines.push({ text: T.short(usd(aprMin.amount - v)), tone: "bad" });
  } else if (m.aprPct !== undefined) {
    // audit 12.12 (accuracy): the rate was paid on any amount — Binance USDC 5% "Tier 0 - 5,000 USDC", XT 60-day 8% "Per-User
    // Subscription Limit 5,000" showed +$131 on $10 000; above the rules' stake cap (value.ts stakeCapOf) the amount earns nothing more
    const stakeCap = m.value?.stakeCap;
    const over = stakeCap !== undefined && stakeCap > 0 && v > stakeCap;
    const day = ((over ? stakeCap! : v) * m.aprPct) / 100 / 365;
    // audit 02.12 (sections): KuCoin KCUSD (starts 13.12, ends 30.12) showed "+$5,37 до кінця акції (28 дн.)" — the days were
    // counted from today, not from the start; interest only runs from the start date
    const from = startsAt && startsAt > now ? startsAt : now;
    // audit 11.12 (pm): a subscription deadline is not the end of interest (CoinW «+$0,85 до кінця акції (4 дн.)»)
    // audit 12.12 (pm): Binance Earn Yield Arena (35% for new users, 7 days) showed «+$48 до кінця акції (50 дн.)» — the rate's own
    // term from the estimate (value.days, set only when shorter than 30) now limits the days; and the days round up like value.ts
    // (Biconomy: «27 днів» in the summary vs «26 дн.» here)
    const endLeft = endsAt && endsAt > from && !m.aprSubOnly ? Math.max(1, Math.ceil((endsAt - from) / 86400_000)) : undefined;
    // audit 17.12 (sections): Binance Yield Arena "35% APR for 7 days" is a "stated" estimate of the same rate — the header said
    // "$1 000 → ≈ +$6,71 за 7 днів", the calculator "+$44 до кінця акції (46 дн.)"; its term counts too
    const rateDays = (m.value?.basis === "apr" || (m.value?.basis === "stated" && m.value.apr === m.aprPct)) && m.value?.days !== undefined && m.value.days > 0 && m.value.days < 30 ? m.value.days : undefined;
    const left = m.aprDays ?? (rateDays !== undefined ? Math.min(rateDays, endLeft ?? rateDays) : endLeft);
    // audit 28.11 (sections): the APR branch ignored the per-user cap — Bitget rToken S4 (20%, "up to 1,000 USDT per user")
    // showed "+$1 699 in total" on $100 000; income figures are now clipped to the cap with a note
    // audit 11.12 (pm): …but only a cap on what the deposit EARNS — Biconomy 8% "up to 10 USDT in Percentage Deduction Coupons",
    // XT "Win Up to 500 USDT" (leaderboard) and LBank's 900 USDT VIP reward (no rule text) clipped $10 000 × 8% to «≤ $10»
    const capText = m.perUser?.text ?? "";
    const cap = m.perUser?.usd && m.perUser.usd > 0 && capText
      && !/\b(coupons?|vouchers?|leaderboard|prizes?|win|rank(ing)?|top \d+|VIP|lucky|draw|airdrop|tasks?)\b/i.test(capText) ? m.perUser.usd : undefined;
    const clip = (x: number) => (cap !== undefined ? Math.min(x, cap) : x);
    // audit 04.12 (sections): Bitget 8% rToken (ends in 4 days) showed "+$6,58 за 30 днів" next to "+$0,88 до кінця акції (4 дн.)",
    // and the cap note fired on 30 days of income for a 7-day product — a promo shorter than 30 days counts only its own days
    const span = left !== undefined && left < 30 ? left : 30;
    // audit 12.12 (pm): a per-person cap is a TOTAL — at > 50 % "+$5 за день" sat next to "не більше $5 на одного учасника"
    // (now «$5 загалом»), and the per-day line (+$5,48 за день next to +$5 до кінця акції) is clipped too
    const capped = cap !== undefined && day * (left ?? 30) > cap;
    // boosted promo rates (> 50 %) last days and apply to a capped amount — show per day, not "a month" (audit 14.11: +$205)
    big = `${m.aprUpTo ? "≤ " : "+"}${m.aprPct > 50 ? (capped ? `${usd(cap!)} ${({ uk: "загалом", en: "in total", ru: "всего" } as const)[lang]}` : `${usd(clip(day))} ${T.perDay}`) : `${usd(clip(day * span))} ${span < 30 ? `${lang === "en" ? "for" : "за"} ${T.days(span)}` : T.perMonth}`}`;
    if (m.aprUpTo) lines.push({ text: ({ uk: "Це максимальна ставка («до»): базова зазвичай значно нижча, решта — за умови (обсяг, рівень, позиція).", en: "This is the maximum (“up to”) rate: the base is usually much lower, the rest depends on conditions.", ru: "Это максимальная ставка («до»): базовая обычно значительно ниже, остальное — при условиях." } as const)[lang], tone: "bad" });
    if (m.aprPct > 50) lines.push({ text: ({ uk: "Підвищена ставка зазвичай діє кілька днів і на обмежену суму — строк і ліміт дивіться в умовах.", en: "A boosted rate usually lasts a few days and covers a capped amount — check the term and limit in the rules.", ru: "Повышенная ставка обычно действует несколько дней и на ограниченную сумму — срок и лимит смотрите в условиях." } as const)[lang], tone: "bad" });
    lines.push({ text: m.aprPct > 50 ? `${num(m.aprPct, lang)}% APR` : `+${usd(clip(day))} ${T.perDay} · ${num(m.aprPct, lang)}% APR` });
    if (left && m.aprPct <= 50) lines.push({ text: m.aprDays
      ? `+${usd(clip(day * left))} ${({ uk: "загалом", en: "in total", ru: "всего" } as const)[lang]} (${T.days(left)}, ${num(v > 0 ? clip(day * left) / v * 100 : 0, lang)}% ${({ uk: "від суми", en: "of the amount", ru: "от суммы" } as const)[lang]})`
      : `+${usd(clip(day * left))} ${T.untilEnd} (${T.days(left)})` });
    // audit 02.12 (sections): Bitget rToken S4 on $100 000 said "+$1 000 загалом (31 дн., 1,7% від суми)" — the % above is now
    // taken from the capped income (1,0%)
    if (from > now && !m.aprDays) lines.push({ text: ({ uk: "Акція ще не почалася — дохід порахований від дати старту.", en: "The promo hasn't started yet — income is counted from its start date.", ru: "Акция ещё не началась — доход посчитан от даты старта." } as const)[lang], tone: "muted" });
    if (over) lines.push({ text: ({ uk: `Ставка діє лише на перші ${usd(stakeCap!)} — сума понад ліміт додаткового доходу за акцією не дає.`, en: `The rate applies only to the first ${usd(stakeCap!)} — anything above the limit earns nothing extra from this promo.`, ru: `Ставка действует только на первые ${usd(stakeCap!)} — сумма сверх лимита дополнительного дохода по акции не даёт.` } as const)[lang], tone: "bad" });
    if (capped) lines.push({ text: ({ uk: `Обмеження правил: не більше ${usd(cap!)} на одного учасника — більша сума дохід не збільшить.`, en: `Rules cap: at most ${usd(cap!)} per participant — a bigger amount won't earn more.`, ru: `Ограничение правил: не больше ${usd(cap!)} на одного участника — большая сумма доход не увеличит.` } as const)[lang], tone: "bad" });
    lines.push({ text: lock === "futures" ? T.keepFut : lock === "dual" ? T.keepDual : lock === "lock" ? T.keepLock : T.keep, tone: lock ? "bad" : "muted" });
  } else {
    // audit 23.11: $100 below the first tier (Toobit: >= $1 000 -> 60 USDT) fell through to the top prize "<= $12 000" --
    // the first reward tier is the real threshold when it is above the stated minimum
    const min = Math.max(m.minEntry?.amount ?? 0, m.tiers?.[0]?.min ?? 0);
    let rewardUsd: number | undefined;
    if (v < min) {
      lines.push({ text: T.short(usd(min - v)), tone: "bad" });
    } else {
      lines.push({ text: T.passed, tone: "good" });
      const tiers = m.tiers ?? [];
      const mine = [...tiers].reverse().find((t) => t.min <= v);
      const next = tiers.find((t) => t.min > v);
      if (mine) {
        big = mine.reward;
        lines.push({ text: T.tier(mine.reward) });
        // 17.12 (tools audit): Poloniex "10 USDT Spot Coupon" showed "Чистими ≈ $9,5" — a coupon is not cash, so no net figure
        if (STABLE.test(mine.unit) && !VOUCHER.test(mine.reward)) rewardUsd = mine.amount;
        if (next) lines.push({ text: T.next(usd(next.min - v), next.reward), tone: "muted" });
      } else if (m.perUser && entryPay(m.minEntry?.text) !== undefined && entryPay(m.minEntry?.text)! < m.perUser.amount && v < (m.minEntry?.amount ?? 0) * 2) {
        // weekly audit 26.11: Gate CFD at the 120,000 minimum showed "≤ $962" — the rules pay 2 USDT there; 962 is the top tier
        const e = entryPay(m.minEntry?.text)!;
        big = amt(e, "USDT");
        lines.push({ text: ({ uk: `На мінімальному порозі за правилами — ${amt(e, "USDT")}; до ${amt(m.perUser.amount, m.perUser.unit)} — лише за значно більший обсяг.`, en: `At the minimum the rules pay ${amt(e, "USDT")}; up to ${amt(m.perUser.amount, m.perUser.unit)} only for a much bigger volume.`, ru: `На минимальном пороге по правилам — ${amt(e, "USDT")}; до ${amt(m.perUser.amount, m.perUser.unit)} — только за значительно больший объём.` } as const)[lang] });
        rewardUsd = e;
      } else if (m.perUser && cashPct(m) !== undefined) {
        // audit 04.12 (accuracy): Coinstore "Buy the dip — 10% cashback on eligible price losses, max 50,000 USDT" showed
        // "≤ $50 000 … залежить від інших учасників" for a $100 buy — a percentage refund is capped by the amount itself
        const pct = cashPct(m)!, cap = Math.min(v * pct / 100, m.perUser.amount);
        big = `≤ ${usd(cap)}`;
        lines.push({ text: ({ uk: `Повертають ${num(pct, lang)}% від збитку: з ${usd(v)} — не більше ${usd(cap)} (ліміт на людину — ${amt(m.perUser.amount, m.perUser.unit)}). Якщо ціна не впаде — повертати нічого.`, en: `${num(pct, lang)}% of the loss is refunded: on ${usd(v)} at most ${usd(cap)} (per-person cap ${amt(m.perUser.amount, m.perUser.unit)}). If the price doesn't fall, there is nothing to refund.`, ru: `Возвращают ${num(pct, lang)}% от убытка: с ${usd(v)} — не больше ${usd(cap)} (лимит на человека — ${amt(m.perUser.amount, m.perUser.unit)}). Если цена не упадёт — возвращать нечего.` } as const)[lang] });
        rewardUsd = undefined;
      } else if (m.perUser) {
        big = `≤ ${amt(m.perUser.amount, m.perUser.unit)}`;
        // audit 18.11: a fixed tier ladder (Bitget 50 / 400 / 6,000) was explained as "depends on other participants"
        const shared = !m.value || (["pool_share", "top_n", "lucky_draw", "first_n", "unknown"] as string[]).includes(m.value.mech);
        lines.push({ text: T.upTo(amt(m.perUser.amount, m.perUser.unit), shared) });
        // audit 27.11 (night): BTSE "up to $218" (shared) printed "≈ $217 net after fees" — a ceiling is not a sure amount
        // audit 03.12: the 27.11 fix stopped working once the mechanism became "tiers"/"fixed" — BTSE "up to $218" at $500 again
        // showed "Чистими ≈ $218", KuCoin "≈ $300" at $200 (the rest needs 5 invited friends). A "≤" ceiling is never the payout.
        rewardUsd = undefined;
      } else {
        lines.push({ text: T.share, tone: "muted" });
      }
    }
    if (kind === "trade") {
      const rate = m.futures ? 0.0005 : 0.001;
      const fee = v * rate;
      lines.push({ text: T.fee(usd(fee), `${num(rate * 100, lang)}%`) /* audit 27.11 (evening): "0.05%" stayed English in uk/ru */, tone: "muted" });
      if (rewardUsd !== undefined && v >= min) {
        const net = rewardUsd - fee;
        lines.push(net >= 0 ? { text: T.net(usd(net)), tone: "good" } : { text: T.netNeg(`−${usd(-net)}`), tone: "bad" });
      }
      lines.push(lock === "futures" ? { text: T.keepFut, tone: "bad" } : { text: T.keepVol, tone: "muted" });
    } else if (kind === "deposit" || kind === "stake" || kind === "hold") {
      // audit 11.12 (sections): Bitget Dual Investment said «Гроші лишаються вашими» next to "you may get the coin instead of
      // USDT" — dual / locked products get their own risk line here too, as in the APR branch
      lines.push(lock === "futures" ? { text: T.keepFut, tone: "bad" } : lock === "dual" ? { text: T.keepDual, tone: "bad" } : lock === "lock" ? { text: T.keepLock, tone: "bad" } : { text: T.keep, tone: "muted" });
    }
  }

  const presets = [...new Set([start, start * 2, start * 10].map((x) => Math.round(x)))].filter((x) => x > 0);
  const paidTiers = m.aprPct === undefined && !["pool_share", "top_n", "lucky_draw", "first_n"].includes(m.value?.mech ?? "") && (m.tiers ?? []).some((t) => t.amount !== undefined && STABLE.test(t.unit));
  // scenarios: the first three reward thresholds of the ladder (each is a real step in the rules), else the quick amounts
  const steps = [...new Set((m.tiers ?? []).map((t) => t.min).filter((x) => x > 0))].slice(0, 3);
  const scen = !paidTiers ? [] : (steps.length >= 2 ? steps : presets).map((x) => {
    const min = Math.max(m.minEntry?.amount ?? 0, m.tiers?.[0]?.min ?? 0);
    const fee = kind === "trade" ? x * (m.futures ? 0.0005 : 0.001) : undefined;
    const tier = x >= min ? [...(m.tiers ?? [])].reverse().find((t) => t.min <= x) : undefined;
    const cash = !!tier && tier.amount !== undefined && STABLE.test(tier.unit) && !VOUCHER.test(tier.reward);
    const reward = x < min ? 0 : cash ? tier!.amount : undefined;
    return { x, fee, reward, label: tier && !cash ? (tier.amount !== undefined && VOUCHER.test(tier.reward) ? `${amt(tier.amount, tier.unit)} (${({ uk: "не готівка", en: "not cash", ru: "не наличные" } as const)[lang]})` : tier.reward) : undefined, below: x < min, net: reward !== undefined ? reward - (fee ?? 0) : undefined };
  });
  const S2 = SC[lang];
  return (
    <section className="card mt-4 p-5 hover:transform-none sm:p-6">
      <h2 className="text-xl font-bold tracking-tight">{T.title}</h2>
      <p className="mt-1 text-sm text-ink-3">{T.sub}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="flex h-12 items-center gap-2 rounded-xl border border-line bg-white/[0.03] px-3 focus-within:border-lime/50">
          <span className="text-sm font-bold text-ink-3">{T.input[kind]}</span>
          <input type="number" min={0} step={50} value={v || ""} placeholder="0" onChange={(e) => setV(Math.min(1e9, Math.max(0, Number(e.target.value) || 0)))}
            className="w-28 bg-transparent font-mono text-xl font-bold text-ink focus:outline-none" />
        </label>
        <div className="flex gap-1.5">
          {presets.map((x) => (
            <button key={x} type="button" onClick={() => setV(x)} className={`h-8 rounded-lg px-2.5 font-mono text-sm font-bold ${v === x ? "bg-lime text-on-accent" : "bg-white/[0.05] text-ink-2 hover:text-ink"}`}>{usd(x)}</button>
          ))}
        </div>
        {big && <span className="ml-auto text-2xl font-bold text-lime">{big}</span>}
      </div>
      <ul className="mt-4 space-y-1.5 text-sm">
        {lines.map((l, i) => (
          <li key={i} className={l.tone === "good" ? "font-bold text-success" : l.tone === "bad" ? "font-bold text-rose" : l.tone === "muted" ? "text-ink-3" : "text-ink"}>{l.text}</li>
        ))}
      </ul>
      {m.aprPct === undefined && m.tiers && m.tiers.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-1.5 text-sm font-mono">
          {m.tiers.map((t) => <span key={t.min} className={`rounded-md px-1.5 py-0.5 ${t.min <= v ? "bg-white/10 text-ink" : "bg-white/5 text-ink-3"}`}>≥{usd(t.min)} → {t.amount ? amt(t.amount, t.unit) : t.reward}</span>)}
        </div>
      )}
      {scen.length > 0 && (
        <div className="mt-4">
          <h3 className="text-sm font-bold text-ink-3">{S2.title}</h3>
          <div className="mt-1.5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-ink-3"><tr><th className="py-1 pr-2 font-bold">{S2.amt}</th><th className="py-1 pr-2 font-bold">{S2.rew}</th>{kind === "trade" && <th className="py-1 pr-2 font-bold">{S2.fee}</th>}<th className="py-1 font-bold">{S2.net}</th></tr></thead>
              <tbody className="font-mono">
                {scen.map((r) => (
                  <tr key={r.x} className={`border-t border-line ${r.x === v ? "text-ink" : "text-ink-2"}`}>
                    <td className="py-1 pr-2">{usd(r.x)}</td>
                    <td className="py-1 pr-2">{r.below ? <span className="font-sans text-ink-3">{S2.below}</span> : r.reward !== undefined ? usd(r.reward) : <span className="font-sans">{r.label ?? "?"}</span>}</td>
                    {kind === "trade" && <td className="py-1 pr-2">{r.fee !== undefined ? `−${usd(r.fee)}` : "?"}</td>}
                    <td className={`py-1 font-bold ${r.net === undefined ? "" : r.net >= 0 ? "text-success" : "text-rose"}`}>{r.net === undefined ? "?" : r.net >= 0 ? usd(r.net) : `−${usd(-r.net)}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {kind === "trade" && <p className="mt-1 text-xs text-ink-3">{S2.foot}</p>}
        </div>
      )}
      <p className="mt-3 text-xs text-ink-3">{T.note}</p>
    </section>
  );
}

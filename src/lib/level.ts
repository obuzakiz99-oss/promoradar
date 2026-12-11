import type { Locale } from "./i18n";
import type { Category } from "./types";

/** How hard / risky something is for a beginner. "hard" items are hidden in novice mode. */
export type Level = "easy" | "medium" | "hard";

const STABLE = /^(USDT|USDC|USD1|USDG|FDUSD|DAI|PYUSD|USDE|U)$/i;
const MAJOR = /^(BTC|ETH|BNB|SOL|XRP|TRX|TON|GT|KCS|BGB|MX|OKB|HTX|WBT|LBK)$/i;
const RISKY_WORDS = /\b(futures|perp(etual)?s?|leverage|margin|copy ?trad|demo|stock futures|cfd|options?|gstocks?)\b/i;
// beginner walkthrough 27.11: the uk/ru title is translated ("ф'ючерсний ваучер"), so the English words above missed the MEXC
// futures voucher and Bitget CandyBomb futures — they were badged "Просто"; the exchange's own headline is checked too
const RISKY_UA = /ф[''ʼ]?ючерс|фьючерс|маржин|кредитн\p{L}* плеч|з плечем|с плечом|опціон|опцион/iu;
// buying a falling coin / points instead of money: the result depends on the price or on unknown rules
const MEDIUM_WORDS = /\b(buy the dip|dip|points?|lucky draw|raffle)\b/i;

export function promoLevel(p: { category: Category; title: string; titleOrig?: string; evergreen?: boolean; venue?: { kind?: string }; meta?: TraitPromo["meta"] }): Level {
  if (p.category === "farming" || p.venue?.kind === "dex" || p.venue?.kind === "defi") return "hard";
  const head = `${p.titleOrig ?? ""} ${p.title}`;
  if (RISKY_WORDS.test(head) || RISKY_UA.test(head)) return "hard";
  // audit 07.12: a broker stock transfer (from 5 000 USDT) and Dual Investment were "Просто"; futures read from the rules too
  const t = promoTraits(p);
  if (t.futures || t.transfer || t.dual || t.copy) return "hard";
  if (p.category === "competition" || MEDIUM_WORDS.test(head) || t.chance || t.volume || bigEntry(p)) return "medium";
  if (p.category === "earn" || p.category === "bonus" || p.category === "referral") return "easy";
  if (p.category === "airdrop" || p.category === "listing") return "easy";
  return "medium";
}

/** Launchpool pool: stablecoin stake = easy, big coins = medium, staking the new token itself / small caps = hard. */
export function poolLevel(stake: string, token: string): Level {
  if (STABLE.test(stake)) return "easy";
  if (stake === token) return "hard";
  if (MAJOR.test(stake)) return "medium";
  return "hard";
}

// ---- audit 07.12 (wave 0, truth): what a promo's steps really ask for --------------------------------------------------
// The beginner block, the "Коротко" risk line and the card threshold read these instead of the category alone: the audit
// found Dual Investment and a futures task under "Найпростіше для новачка", "Низький ризик" on Dual Investment and a
// broker stock transfer (from 5 000 USDT) shown as an airdrop for everyone.
type TraitPromo = {
  category: Category; title: string; titleOrig?: string;
  meta?: {
    rawTitle?: string; futures?: boolean; noDeposit?: boolean; minEntry?: { amount: number; unit: string; kind: string; text?: string };
    perUser?: { text?: string }; tiers?: { min: number }[]; payout?: { form?: string }; audience?: boolean; value?: { mech?: string; basis?: string; need?: number; act?: string };
  };
};
export interface Traits {
  futures: boolean;    // futures / perpetuals / leverage / margin
  dual: boolean;       // Dual Investment and other structured products (you may get a coin instead of USDT)
  copy: boolean;       // copy trading
  transfer: boolean;   // moving stocks / assets in from a broker or another platform
  volume: boolean;     // a trading-volume requirement
  ranking: boolean;    // leaderboard / competition places
  chance: boolean;     // lucky draw, raffle, "a chance to win"
  tradeBonus: boolean; // the reward is a trading bonus / voucher / trial fund — not money you can withdraw
  need?: number;       // $ needed to take part (deposit, volume, transfer), when known
}
// a futures word counts when the same sentence trades with it ("Hold USD1 in Spot, Funding or USDⓈ-M Futures" is a list of
// accounts, not a futures task); leverage, margin trading and CFDs count on their own
const T_FUT = /\b(futures?|perps?|perpetuals?|USDⓈ?-M|COIN-M|contracts?|derivatives?)\b|ф[''ʼ]?ючерс|фьючерс/iu;
const T_TRADE = /\b(trade[sd]?|trading|positions?|long|short|volume|open|leverage[ds]?)\b|торг|угод|позиц|обсяг|объ[её]м|сделк|плеч/iu;
const T_LEV = /\b(leverage[ds]?|margin trading|CFDs?)\b|кредитн\p{L}* плеч|з плечем|с плечом|маржинальн\p{L}* торг/iu;
const futuresIn = (x: string) => T_LEV.test(x) || x.split(/(?<=[.!?;])\s+|\n/).some((s) => T_FUT.test(s) && T_TRADE.test(s));
const T_DUAL = /\bdual (investment|asset|currency)|\bstructured (products?|earn)|\bshark ?fin\b|\bsnowball\b|\bbuy low\b|\bsell high\b|подвійн\p{L}* інвест|двойн\p{L}* инвест|двовалют|двухвалют|структурован/iu;
const T_COPY = /\bcopy[- ]?trad|копі-?трейд|копитрейд|копи-трейд/iu;
const T_TRANSFER = /\b(stocks?|shares?|assets?|securities|equit(y|ies))[- ]transfers?\b|\btransfer(ring)? (in )?(your )?(stocks?|shares?|securities|equit(y|ies))\b|\bfrom (your |another |a |an )?(external )?broker(age)?\b|\bACATS\b|перенесенн\p{L}* (акцій|активів|цінних)|переносьте (лише )?акці|перенес\p{L}* акц|перевод\p{L}* акций|від (свого |теперішнього )?брокера|от (своего |текущего )?брокера/iu;
const T_VOLUME = /\btrading volume\b|\bvolume (of|requirement|threshold)\b|\btrade (at least|a (total|cumulative)|over|more than|≥)|\bcumulative (trading|trade|volume)|\breach (a )?(cumulative|total) \$?[\d,]+|обсяг\p{L}* торг|торгов\p{L}* обсяг|наторгуй|торгуйте на суму|объ[её]м\p{L}* торг|торгов\p{L}* объ[её]м|наторгуйте|торгуйте на сумму/iu;
const T_RANK = /\b(leaderboard|ranking|ranked|championship|tournament|trading competition|trading contest)\b|рейтинг|змаганн|соревновани|лідерборд|турнір|турнир/iu;
const T_CHANCE = /\b(lucky draws?|raffles?|giveaways?|(a|the|for a|your) chance to (win|receive|get|earn)|chance of winning|spin(s| the wheel| to win)|mystery box(es)?|jackpot|scratch cards?|randomly (selected|chosen|drawn)|random (winners?|draw)|per draw|prize draw|lucky (wheel|spin))\b|шанс (виграти|отримати|выиграть|получить)|розіграш|розыгрыш|лотере|випадков\p{L}* (перемож|обран)|случайн\p{L}* (победител|выбран)/iu;
const T_BONUS = /\b(trading bonus(es)?|futures bonus(es)?|bonus funds?|position vouchers?|trial funds?|trial bonus|futures vouchers?|deduction vouchers?|experience funds?)\b|торгов\p{L}* бонус|ф[''ʼ]?ючерсн\p{L}* бонус|фьючерсн\p{L}* бонус|пробн\p{L}* кошт|пробн\p{L}* средств/iu;
// a step that starts with "Optional" does not decide the risk ("Optional, for the 10 BNB pool: trade … Futures")
const OPTIONAL = /^\s*[(«"„]?\s*(optional|необов['’ʼ]?язков|необязательн|за бажанням|по желанию)/i;
// rules lines that only say what does NOT count ("futures volume is excluded") do not make a promo a futures promo
const NEGATED = /\b(not|no|excluded?|excluding|exclusion|ineligible|won['’]t|doesn['’]t|don['’]t|cannot|never|except)\b|не (враховуєт|зараховуєт|рахуєт|учитываетс|засчитываетс)|виключ|исключ|крім|кроме/i;
const STABLE_UNIT = /^(USD|USDT|USDC|FDUSD|USD1|DAI|PYUSD|USDE|USDG|RLUSD)$/i;

/** $ needed to take part: the rules' minimum entry (in a dollar coin) or the amount Claude read from the rules (value.ts). */
export function needOf(p: { meta?: TraitPromo["meta"] }): number | undefined {
  const m = p.meta ?? {};
  // audit 11.12 (pm): Bitget Dual rANT showed «поріг від $100 · ≈ $87» while the ≈$87 tier needs $3 000 — the first reward
  // tier (value.need / tiers[0].min) is the real entry when it is higher, as in EarnCalc; bigEntry() now sees it too
  const tier = m.value?.mech !== "apr" ? Math.max(m.tiers?.[0]?.min ?? 0, m.value?.need ?? 0) : 0;
  if (m.minEntry && STABLE_UNIT.test(m.minEntry.unit) && m.minEntry.amount > 0) return Math.max(m.minEntry.amount, tier);
  const v = m.value?.need;
  return v !== undefined && v > 0 ? v : undefined;
}
/** Over this the promo is not for a typical beginner (owner 07.12: shown after the reachable ones, with a badge). */
export const BIG_ENTRY_USD = 1000;
export const bigEntry = (p: { meta?: TraitPromo["meta"] }) => (needOf(p) ?? 0) > BIG_ENTRY_USD;

/**
 * steps — the AI steps shown on the promo page (any languages); rules — extra lines (key facts / rules text).
 * strict (the beginner block) also counts optional steps and the rules; the risk line counts only what you must do.
 */
export function promoTraits(p: TraitPromo, steps: string[] = [], rules: string[] = [], strict = false): Traits {
  const m = p.meta ?? {};
  const head = [p.titleOrig, p.title, m.rawTitle].filter(Boolean).join(" \n ");
  const must = [head, ...(strict ? steps : steps.filter((s) => !OPTIONAL.test(s))), m.minEntry?.text ?? "", m.perUser?.text ?? ""].join(" \n ");
  // rules lines count only when they don't talk about what is excluded
  const ruleTxt = rules.flatMap((x) => x.split(/(?<=[.!?;])\s+/)).filter((s) => !NEGATED.test(s)).join(" \n ");
  const all = `${must} \n ${ruleTxt}`;
  const v = m.value;
  return {
    // audit 10.12 (accuracy): Binance KOL / Sub-Affiliate programmes showed «ф'ючерси з плечем — можна втратити депозит» — the
    // futures volume there is the referred users', the partner trades nothing; the rules text does not count for them
    futures: !!m.futures || v?.act === "trade_futures" || T_FUT.test(head) || (p.category !== "referral" && !m.audience && futuresIn(all)),
    dual: T_DUAL.test(all),
    copy: T_COPY.test(all),
    transfer: T_TRANSFER.test(all),
    volume: m.minEntry?.kind === "trade" || v?.act === "trade_spot" || v?.act === "trade_futures" || T_VOLUME.test(all),
    ranking: p.category === "competition" || v?.mech === "top_n" || T_RANK.test(strict ? all : must),
    chance: v?.mech === "lucky_draw" || T_CHANCE.test(strict ? all : must),
    tradeBonus: m.payout?.form === "voucher" || T_BONUS.test(must),
    need: needOf(p),
  };
}

/**
 * "Найпростіше для новачка" (audit 07.12): only a sign-up / deposit bonus or a flexible stablecoin Earn — nothing with
 * futures, Dual Investment, copy trading, moving assets from a broker, trading volume, rankings, lucky draws, a trading
 * bonus instead of money, or more than $1 000 to start. Pass the promo page's AI steps (all languages) and rules lines.
 */
export function isTrulyEasy(p: TraitPromo & { venue?: { kind?: string } }, steps: string[] = [], rules: string[] = []): boolean {
  const m = p.meta ?? {};
  if (p.venue?.kind && p.venue.kind !== "cex") return false;
  if (p.category !== "bonus" && p.category !== "earn") return false;
  const t = promoTraits(p, steps, rules, true);
  if (t.futures || t.dual || t.copy || t.transfer || t.volume || t.ranking || t.chance || t.tradeBonus) return false;
  if ((t.need ?? 0) > BIG_ENTRY_USD) return false;
  if (m.payout?.form === "points" || m.payout?.form === "mixed") return false;
  const v = m.value;
  if (v?.basis === "chance" || (v?.mech && !["fixed", "tiers", "apr", "unknown"].includes(v.mech))) return false;
  const head = [p.titleOrig, p.title, m.rawTitle].filter(Boolean).join(" ");
  if (p.category === "earn") {
    // flexible (withdraw any time) and in a dollar coin
    const text = `${head} ${steps.join(" ")}`;
    const flexible = /\bflexible\b|\bno[- ]lock|\bwithdraw (at )?any ?time\b|\bredeem (at )?any ?time\b|гнучк|гибк|без блокуван|без блокировк|будь-коли|в любой момент/iu.test(text);
    const locked = /\b(locked|fixed[- ]term|lock[- ]?up|\d+[- ]day (fixed|locked|term))\b|фіксован|фиксирован|заблоков/i.test(text);
    const stable = /\b(USDT|USDC|USD1|FDUSD|stablecoins?)\b|стейблкоїн|стейблкоин/i.test(text);
    return flexible && !locked && stable && v?.mech === "apr";
  }
  // a bonus: for signing up or depositing (not for buying, staking or trading)
  const act = v?.act;
  if (act && !["register", "deposit", "none"].includes(act)) return false;
  if (m.minEntry && m.minEntry.kind !== "deposit") return false;
  return !!act || m.minEntry?.kind === "deposit" || !!m.noDeposit
    || /\b(sign[- ]?up|register|registration|new users?|welcome|first deposit|deposit)\b|реєстрац|депозит|регистрац/iu.test(head);
}

export const LEVEL_TXT: Record<Locale, Record<Level, [string, string]>> = {
  uk: {
    easy: ["Просто", "Підходить новачкам: зрозумілі умови, ціна майже не впливає"],
    medium: ["Середньо", "Треба трохи розібратися: умови або ціна монети впливають на результат"],
    hard: ["Для досвідчених", "Ф'ючерси, DeFi або нові токени — можна втратити більше, ніж заробити"],
  },
  en: {
    easy: ["Easy", "Beginner-friendly: simple terms, price barely matters"],
    medium: ["Medium", "Needs some understanding: terms or the coin price affect the result"],
    hard: ["Advanced", "Futures, DeFi or new tokens — you can lose more than you earn"],
  },
  ru: {
    easy: ["Просто", "Подходит новичкам: понятные условия, цена почти не влияет"],
    medium: ["Средне", "Нужно немного разобраться: условия или цена монеты влияют на результат"],
    hard: ["Для опытных", "Фьючерсы, DeFi или новые токены — можно потерять больше, чем заработать"],
  },
};

export const LEVEL_CLS: Record<Level, string> = {
  // audit 07.12 (wave 3): colour = meaning — easy is plain, medium amber (attention), hard rose (can lose money)
  easy: "bg-white/[0.06] text-ink-2",
  medium: "bg-amber/10 text-amber",
  hard: "bg-rose/10 text-rose",
};

/** "$100 → +$0.83 a month" — profit in plain dollars. */
// audit 27.11 (texts): a 2-day 600% product read "$100 → ≈ +$50 за місяць" — a term under a month shows income for the term
// audit 04.12: Gate KOR pool (7 h left, max 500 тис. KOR ≈ $50) read "$100 → ≈ +$0,35 за 1 дн." while its own calculator gave $0,05 —
// `earning` = the part of `amount` that actually earns (per-user cap), and under a day the hint counts hours, not a rounded-up day
export function plainProfit(apr: number, lang: Locale, amount = 100, days?: number, earning = amount): string {
  // a pool that has just opened (almost nothing staked yet) shows an APR that collapses within hours
  if (apr >= 1000) return { uk: "Пул щойно відкрився — APR швидко впаде", en: "Pool just opened — the APR will drop fast", ru: "Пул только открылся — APR быстро упадёт" }[lang];
  const short = days !== undefined && days > 0 && days < 30;
  const m = short ? (earning * apr) / 100 * days! / 365 : (earning * apr) / 100 / 12;
  const v = m >= 10 ? m.toFixed(0) : m >= 1 ? m.toFixed(1) : m.toFixed(2);
  const vl = lang === "en" ? v : v.replace(".", ",");   // decimal comma in uk/ru (audit 2)
  if (short && days! < 1) {
    const h = Math.max(1, Math.floor(days! * 24));   // audit 10.12: rounded down like «Залишилось N» on the same row (was «4 год» next to «за 5 год.»)
    return { uk: `$${amount} → ≈ +$${vl} за ${h} год.`, en: `$${amount} → ≈ +$${v} in ${h} h`, ru: `$${amount} → ≈ +$${vl} за ${h} ч` }[lang];
  }
  if (short) { const n = Math.max(1, Math.floor(days!)); return { uk: `$${amount} → ≈ +$${vl} за ${n} дн.`, en: `$${amount} → ≈ +$${v} in ${n} ${n === 1 ? "day" : "days"}`, ru: `$${amount} → ≈ +$${vl} за ${n} дн.` }[lang]; }
  return { uk: `$${amount} → ≈ +$${vl} за місяць`, en: `$${amount} → ≈ +$${v} a month`, ru: `$${amount} → ≈ +$${vl} в месяц` }[lang];
}

import type { Promo } from "@/lib/types";
import type { Locale } from "@/lib/i18n";
import { compactUsd, money, num } from "@/lib/format";
import { FORM_BADGE } from "@/lib/payout-i18n";
import { BIG_ENTRY_USD, promoTraits, type Traits } from "@/lib/level";
import { AutoTerms } from "./AutoTerms";
import { aprExample } from "./PromoCard";

/**
 * "Коротко" — four plain lines at the top of a promo page (owner 27.11: make the site easier for people who don't know
 * crypto): how much, what to do, how risky, until when. The full rules, table and calculator stay below for whoever wants them.
 * audit 07.12 (wave 0, truth): every line comes from the promo's own steps — "what to do" is the first AI steps, not
 * "meet the conditions (steps below)"; the risk is read from the steps (futures, Dual Investment, a broker transfer,
 * trading volume, a lucky draw), not from a template; a lottery says "a chance to win X", never "up to X per person";
 * the amount here is the one figure the page uses.
 */
type M = NonNullable<Promo["meta"]>;
type Tx = {
  h: string; get: string; todo: string; risk: string; until: string;
  approx: (x: string) => string; upTo: (x: string) => string; topTier: string; apr: (x: string) => string; aprMix: (s: string, x: string) => string;
  aprOn: (apr: string, base: string, gain: string, days: string) => string; upToPre: string; first: (x: string) => string;
  chance: (x: string) => string; chanceNo: string; chancePool: (x: string) => string; top: (x: string) => string; share: (x: string) => string;
  pool: (x: string) => string; none: string; days: (n: number) => string;
  act: Record<"trade" | "deposit" | "stake" | "hold" | "buy", (a: string) => string>; free: string; ref: string; earn: string; comp: string;
  siteOnly: string; siteLink: string; rulesBelow: string;
  hi: string; copy: string; dual: string; lock: string; transfer: (x?: string) => string; need: (x: string) => string; mid: string; rank: string;
  low: string; lowStable: string; lowFree: string; lowSteps: string; price: string; priceDep: string; unknown: string; luck: string;
  tradeBonus: string; mixedBonus: string;
  noEnd: string; standing: string; starts: (d: string) => string;
};
const TX: Record<Locale, Tx> = {
  uk: {
    h: "Коротко", get: "Скільки", todo: "Що зробити", risk: "Ризик", until: "До коли",
    approx: (x) => `реально ≈ ${x}`, upTo: (x) => `до ${x} на людину`, topTier: "за найвищий рівень; поріг входу дає менше", apr: (x) => `${x}% річних на вашу суму`, aprMix: (s, x) => `${s}% річних у стейблкоїні; до ${x}% — на інші монети, чия ціна може впасти`,
    aprOn: (a, b, g, d) => `${a}% річних: ${b} → ≈ +${g} за ${d}`, upToPre: "до ", first: (x) => `перші ${x}`,
    chance: (x) => `шанс виграти ${x} — гарантованої виплати немає`, chanceNo: "лише шанс виграти — гарантованої виплати немає", chancePool: (x) => `фонд ${x} на всіх переможців`,
    top: (x) => `до ${x} — лише за найвищі місця в рейтингу`, share: (x) => `частка спільного фонду ${x} — що більше учасників, то менше кожному`,
    pool: (x) => `фонд ${x} на всіх — скільки отримає одна людина, біржа не пише`, none: "біржа не вказала суму", days: (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "день" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "дні" : "днів"}`,
    act: { trade: (a) => `зареєструватися й наторгувати від ${a}`, deposit: (a) => `зареєструватися й поповнити рахунок від ${a}`, stake: (a) => `зареєструватися й покласти від ${a}`, hold: (a) => `зареєструватися й тримати від ${a} на рахунку`, buy: (a) => `зареєструватися й купити від ${a}` },
    free: "зареєструватися й виконати прості завдання — без депозиту", ref: "запросити друзів за своїм посиланням", earn: "покласти монети в Earn і чекати — відсотки капають щодня", comp: "торгувати: нагороду визначає місце в рейтингу",
    siteOnly: "Умови тільки на сайті біржі — коротких кроків біржа не опублікувала", siteLink: "Відкрити умови", rulesBelow: "Коротких кроків ще немає — повні умови нижче",
    hi: "Високий: ф'ючерси з плечем — можна втратити депозит", copy: "Високий: копітрейдинг — чужі угоди можуть принести вам збиток", dual: "Середній: можете отримати монету замість USDT",
    lock: "Середній: гроші заблоковано на строк — раніше забрати не можна або зі штрафом",
    transfer: (x) => (x ? `Потрібно від ${x}: перенести акції чи активи від іншого брокера` : "Потрібні акції чи активи в іншого брокера, щоб їх перенести"), need: (x) => `потрібно від ${x}`,
    mid: "Середній: треба торгувати — комісії з'їдають частину нагороди", rank: "Середній: платять лише найкращим у рейтингу, а комісії платять усі",
    low: "Низький: ф'ючерсів і плеча не потрібно", lowStable: "Низький: гроші лишаються у стейблкоїні (≈ $1)", lowFree: "Низький: без вкладень", lowSteps: "Низький: у кроках немає ф'ючерсів і плеча",
    price: "Середній: ціна самої монети може впасти сильніше, ніж принесуть відсотки", priceDep: "Середній: ціна монети, яку вносите, може впасти сильніше, ніж принесе нагорода", unknown: "Невідомо: умови тільки на сайті біржі — перевірте, чи немає там ф'ючерсів", luck: "Без вкладень, але виграш — лише шанс",
    tradeBonus: "бонус на торгівлю, не гроші — вивести не можна", mixedBonus: "частина — бонус на торгівлю, його вивести не можна",
    noEnd: "дата не вказана — перевірте на біржі", standing: "постійно, без дати завершення", starts: (d) => `старт ${d}`,
  },
  en: {
    h: "In short", get: "How much", todo: "What to do", risk: "Risk", until: "Until",
    approx: (x) => `realistic ≈ ${x}`, upTo: (x) => `up to ${x} per person`, topTier: "for the top tier; the entry threshold pays less", apr: (x) => `${x}% a year on your amount`, aprMix: (s, x) => `${s}% a year in a stablecoin; up to ${x}% on other coins whose price can fall`,
    aprOn: (a, b, g, d) => `${a}% a year: ${b} → ≈ +${g} in ${d}`, upToPre: "up to ", first: (x) => `the first ${x}`,
    chance: (x) => `a chance to win ${x} — no guaranteed payout`, chanceNo: "only a chance to win — no guaranteed payout", chancePool: (x) => `pool of ${x} for all winners`,
    top: (x) => `up to ${x} — only for the top places in the ranking`, share: (x) => `a share of a common pool of ${x} — the more people join, the less each gets`,
    pool: (x) => `pool of ${x} for everyone — the exchange doesn't say what one person gets`, none: "the exchange gives no amount", days: (n) => `${n} day${n === 1 ? "" : "s"}`,
    act: { trade: (a) => `sign up and trade at least ${a}`, deposit: (a) => `sign up and deposit at least ${a}`, stake: (a) => `sign up and stake at least ${a}`, hold: (a) => `sign up and hold at least ${a}`, buy: (a) => `sign up and buy at least ${a}` },
    free: "sign up and do simple tasks — no deposit", ref: "invite friends with your link", earn: "put coins in Earn and wait — interest every day", comp: "trade: your leaderboard place decides the reward",
    siteOnly: "The terms are only on the exchange's site — it published no short steps", siteLink: "Open the terms", rulesBelow: "No short steps yet — the full terms are below",
    hi: "High: leveraged futures — you can lose your deposit", copy: "High: copy trading — other people's trades can lose you money", dual: "Medium: you may get a coin back instead of USDT",
    lock: "Medium: the money is locked for a term — no early withdrawal, or only with a penalty",
    transfer: (x) => (x ? `You need ${x} or more: move stocks or assets in from another broker` : "You need stocks or assets at another broker to move in"), need: (x) => `you need ${x} or more`,
    mid: "Medium: you have to trade — fees eat part of the reward", rank: "Medium: only the top of the ranking is paid, everyone pays fees",
    low: "Low: no futures or leverage needed", lowStable: "Low: your money stays in a stablecoin (≈ $1)", lowFree: "Low: no deposit", lowSteps: "Low: the steps have no futures or leverage",
    price: "Medium: the coin's own price can fall more than the interest brings", priceDep: "Medium: the price of the coin you put in can fall more than the reward brings", unknown: "Unknown: the terms are only on the exchange's site — check them for futures", luck: "No deposit, but winning is only a chance",
    tradeBonus: "a trading bonus, not money — it can't be withdrawn", mixedBonus: "part of it is a trading bonus that can't be withdrawn",
    noEnd: "no date given — check on the exchange", standing: "ongoing, no end date", starts: (d) => `starts ${d}`,
  },
  ru: {
    h: "Коротко", get: "Сколько", todo: "Что сделать", risk: "Риск", until: "До когда",
    approx: (x) => `реально ≈ ${x}`, upTo: (x) => `до ${x} на человека`, topTier: "за высший уровень; порог входа даёт меньше", apr: (x) => `${x}% годовых на вашу сумму`, aprMix: (s, x) => `${s}% годовых в стейблкоине; до ${x}% — на другие монеты, цена которых может упасть`,
    aprOn: (a, b, g, d) => `${a}% годовых: ${b} → ≈ +${g} за ${d}`, upToPre: "до ", first: (x) => `первые ${x}`,
    chance: (x) => `шанс выиграть ${x} — гарантированной выплаты нет`, chanceNo: "только шанс выиграть — гарантированной выплаты нет", chancePool: (x) => `фонд ${x} на всех победителей`,
    top: (x) => `до ${x} — только за высшие места в рейтинге`, share: (x) => `доля общего фонда ${x} — чем больше участников, тем меньше каждому`,
    pool: (x) => `фонд ${x} на всех — сколько получит один человек, биржа не пишет`, none: "биржа не указала сумму", days: (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "день" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "дня" : "дней"}`,
    act: { trade: (a) => `зарегистрироваться и наторговать от ${a}`, deposit: (a) => `зарегистрироваться и пополнить счёт от ${a}`, stake: (a) => `зарегистрироваться и положить от ${a}`, hold: (a) => `зарегистрироваться и держать от ${a} на счёте`, buy: (a) => `зарегистрироваться и купить от ${a}` },
    free: "зарегистрироваться и выполнить простые задания — без депозита", ref: "пригласить друзей по своей ссылке", earn: "положить монеты в Earn и ждать — проценты каждый день", comp: "торговать: награду определяет место в рейтинге",
    siteOnly: "Условия только на сайте биржи — коротких шагов биржа не опубликовала", siteLink: "Открыть условия", rulesBelow: "Коротких шагов пока нет — полные условия ниже",
    hi: "Высокий: фьючерсы с плечом — можно потерять депозит", copy: "Высокий: копитрейдинг — чужие сделки могут принести вам убыток", dual: "Средний: можете получить монету вместо USDT",
    lock: "Средний: деньги заблокированы на срок — раньше забрать нельзя или со штрафом",
    transfer: (x) => (x ? `Нужно от ${x}: перевести акции или активы от другого брокера` : "Нужны акции или активы у другого брокера, чтобы их перевести"), need: (x) => `нужно от ${x}`,
    mid: "Средний: нужно торговать — комиссии съедают часть награды", rank: "Средний: платят только лучшим в рейтинге, а комиссии платят все",
    low: "Низкий: фьючерсы и плечо не нужны", lowStable: "Низкий: деньги остаются в стейблкоине (≈ $1)", lowFree: "Низкий: без вложений", lowSteps: "Низкий: в шагах нет фьючерсов и плеча",
    price: "Средний: цена самой монеты может упасть сильнее, чем принесут проценты", priceDep: "Средний: цена монеты, которую вносите, может упасть сильнее, чем принесёт награда", unknown: "Неизвестно: условия только на сайте биржи — проверьте, нет ли там фьючерсов", luck: "Без вложений, но выигрыш — только шанс",
    tradeBonus: "бонус на торговлю, не деньги — вывести нельзя", mixedBonus: "часть — бонус на торговлю, его вывести нельзя",
    noEnd: "дата не указана — проверьте на бирже", standing: "постоянно, без даты окончания", starts: (d) => `старт ${d}`,
  },
};
const STABLE = /^(USDT|USDC|USD1|FDUSD|USDE|DAI|PYUSD|USD)$/i;
// "$5 000" in full up to a million (the owner's wording is "від $5 000"), "$1,2 млн" above
const usd = (x: number, lang: Locale) => (x >= 1e6 ? compactUsd(x, lang) : `$${num(x, lang, x >= 10 ? 0 : 2)}`);
const dateOf = (ms: number, lang: Locale, now: number) => new Date(ms).toLocaleDateString(lang === "uk" ? "uk-UA" : lang === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "long", year: new Date(ms).getUTCFullYear() !== new Date(now).getUTCFullYear() ? "numeric" : undefined, timeZone: "UTC" });

/** The one amount a promo page shows (audit 07.12: Binance Earn had four different figures on one page). */
export function headlineOf(p: Promo, m: M, lang: Locale, t: Traits = promoTraits(p)): string {
  const T = TX[lang];
  const v = m.value;
  const pu = m.perUser ? money(m.perUser.amount, m.perUser.unit, lang) : undefined;
  const pool = p.reward ? money(p.reward.amount, p.reward.unit, lang) : undefined;
  // a lucky draw: a chance, never "up to X per person" (KuCoin "a chance to receive 100 USDT" read as a sure 100 USDT)
  if (t.chance) return pu ? `${T.chance(pu)}${pool && pool !== pu ? ` (${T.chancePool(pool)})` : ""}` : pool ? `${T.chanceNo} (${T.chancePool(pool)})` : T.chanceNo;
  // interest: the rate and what it pays on the amount it applies to, for the term it applies for (gross, like the FAQ maths)
  const ex = v?.mech === "apr" ? aprExample(v, lang) : undefined;
  // an "up to" rate stays "up to" (Bitrue "Up to 12% APR on USDT" read as a flat 12 %)
  const upTo = !!m.aprUpTo || /\bup to\s+[\d.,]+\s?%/i.test(p.titleOrig ?? p.title);
  if (ex && v?.apr !== undefined && v.base !== undefined) return T.aprOn(`${upTo ? T.upToPre : ""}${num(v.apr, lang)}`, v.base < 1000 ? T.first(ex.base) : ex.base, ex.gain, T.days(ex.days));
  if (v?.net !== undefined && v.net > 0 && v.conf !== "low" && v.basis !== "chance" && v.basis !== "max" && v.mech !== "apr" && !v.unsure) return T.approx(compactUsd(v.net, lang));
  // audit 18.12 (accuracy): Biconomy Futures League (a 50K leaderboard, up to 1 910 USDT each) read «8% річних на вашу суму» from a
  // side Futures Earn; LBank / XT "Up to 20%" read a flat «20% річних» — outside Earn the per-person amount or the pool leads,
  // and an "up to" rate keeps its "до"
  const aprLeads = p.category === "earn" || (!pu && !pool);
  if (aprLeads && m.aprPct !== undefined && m.aprStable !== undefined && m.aprStable < m.aprPct) return T.aprMix(num(m.aprStable, lang), num(m.aprPct, lang));
  if (aprLeads && m.aprPct !== undefined) return T.apr(`${upTo ? T.upToPre : ""}${num(m.aprPct, lang)}`);
  // audit 11.12 (accuracy): OKX STRN "share rewards based on effective volume, up to 13,000 STRN per user" (pool_share) and Ourbit
  // "grow your volume to win up to 500 USDT" (milestones) read «лише за найвищі місця в рейтингу» — the competition category
  // alone is not a ranking; a pro-rata pool comes first, and "top places" needs a ranked mechanic or rank words
  if (v?.mech === "pool_share" && pool) return T.share(pool);
  const ranked = v?.mech === "top_n" || (v?.mech !== "tiers" && v?.mech !== "fixed" && v?.mech !== "pool_share"
    && /\b(top ?\d+|rank(ed|ing|s)?|leaderboard|places?|positions?|champions?|winners?)\b|рейтинг|місц|мест/iu.test(`${p.titleOrig ?? ""} ${p.title} ${m.rawTitle ?? ""} ${m.perUser?.text ?? ""}`));
  if (t.ranking && pu && ranked) return T.top(pu);
  // the maximum is the top tier, not what the minimum entry gets (audit 14.11; kept from the removed "Нагорода" tile)
  if (pu) return (m.tiers?.length ?? 0) > 1 || v?.mech === "tiers" ? `${T.upTo(pu)} (${T.topTier})` : T.upTo(pu);
  if (pool) return T.pool(pool);
  return T.none;
}

/** One line per step: the first sentence, without the date tail the "Until" line already gives. */
function shortStep(x: string): string {
  // asides in brackets (time-zone conversions, examples) stay in the full steps below
  // audit 10.12 (accuracy): "з 2026/11/26 20:00 до 2026/12/16 20:00" lost its "(UTC+8)" — a bracket naming the time zone stays
  const s = x.replace(/\s*\([^()]*\)/g, (b) => (/\b(UTC|GMT)\b|за київським|по киевскому|Kyiv|Київ|Киев/i.test(b) ? b : "")).replace(/\s+/g, " ").trim();
  const first = s.split(/(?<=[.!?])\s+(?=[A-ZА-ЯІЇЄҐ0-9«"(])/u)[0] ?? s;
  // owner 18.12 (Bitget CFD: "…щоб…" — the step lost what it is for): a step is never cut mid-sentence; the first sentence
  // goes whole (the AI steps are one sentence each), only the bracketed asides above are left for the full list
  return first.replace(/[.;:]$/, "");
}

export function PromoTldr({ p, m, lang, now, lock, steps, stepsEn, facts, rules, calendar, id }: {
  p: Promo; m: M; lang: Locale; now: number; lock?: "lock" | "dual" | "futures";
  steps?: string[]; stepsEn?: string[]; facts?: string[]; rules?: "full" | "partial" | "none"; calendar?: React.ReactNode; id?: string;
}) {
  const T = TX[lang];
  const v = m.value;
  const known = !!steps?.length;
  // what you must do decides the risk: the AI steps (English ones read best), else the rules' "how / minimum" lines
  const t = promoTraits(p, [...(stepsEn ?? []), ...(steps ?? [])], known ? [] : facts ?? []);
  const get = headlineOf(p, m, lang, t);
  const form = t.tradeBonus && m.payout?.form !== "mixed" ? T.tradeBonus : m.payout?.form === "mixed" ? T.mixedBonus : m.payout?.form ? FORM_BADGE[lang][m.payout.form] : undefined;
  const formTone = t.tradeBonus || m.payout?.form === "mixed" || m.payout?.form === "points" ? "bg-amber/10 text-amber" : "bg-white/[0.06] text-ink-2";

  // what to do: the first 2–3 AI steps, one line each; without them a plain line from the parsed threshold
  // 17.12 (tools audit): Bitget Dual "100 USDT" to join, but the first reward needs 3 000 — the step names the amount that pays
  const amt = m.minEntry ? money(Math.max(m.minEntry.amount, m.aprPct === undefined ? m.tiers?.[0]?.min ?? 0 : 0), m.minEntry.unit === "USD" ? "USD" : m.minEntry.unit, lang) : "";
  const fallback = p.category === "referral" ? T.ref
    : m.noDeposit ? T.free
    : m.minEntry ? T.act[m.minEntry.kind](amt)
    : p.category === "earn" || m.aprPct !== undefined ? T.earn
    : p.category === "competition" ? T.comp
    : undefined;
  const todo: string[] = known ? steps!.slice(0, 3).map(shortStep) : fallback ? [fallback.charAt(0).toUpperCase() + fallback.slice(1)] : [];
  const noData = !known && !fallback;

  // risk, read from the steps
  const need = t.need !== undefined ? usd(t.need, lang) : undefined;
  const head = p.titleOrig ?? p.title;
  // audit 07.12: "Hold USD1 to Share 5 Million USD1" (the verb "share") read as company shares → "price can fall" on a stablecoin
  const notStable = m.minEntry?.kind === "buy" || /\b(stocks?|equit(y|ies)|rTokens?|buy crypto|purchase|tokeni[sz]ed)\b|\b(company|US|HK) shares\b/i.test(head);
  const mixedApr = m.aprStable !== undefined && m.aprPct !== undefined && m.aprStable < m.aprPct;
  const stableMoney = !notStable && !mixedApr && (m.minEntry ? STABLE.test(m.minEntry.unit) : (p.category === "earn" || m.aprPct !== undefined) && /\b(USDT|USDC|USD1|FDUSD|stablecoins?)\b/i.test(head));
  const priceRisk = p.category === "earn" || m.aprPct !== undefined || m.minEntry?.kind === "stake" || m.minEntry?.kind === "hold" || m.minEntry?.kind === "buy";
  const stepTxt = [...(stepsEn ?? []), ...(steps ?? [])].join(" ");
  const putsMoney = /\b(deposit|stake|subscribe|hold|buy|lock)\b|внес|депозит|поклад|застейк|купі|купи|тримайте|держите|підпиш|подпиш/iu.test(stepTxt);
  const stableIn = /\b(USDT|USDC|USD1|FDUSD|stablecoins?)\b|стейблко/iu.test(stepTxt) && !/\b(BTC|ETH|SOL|BNB)\b/.test(stepTxt);
  type R = { t: string; c: string; dot: string; need?: boolean };
  const hiR = (x: string): R => ({ t: x, c: "text-rose", dot: "bg-rose" });
  const midR = (x: string): R => ({ t: x, c: "text-amber", dot: "bg-amber", need: true });
  // audit 07.12 (wave 3): colour only for risk (rose high, amber medium); low risk is plain text, the box is neutral
  const lowR = (x: string): R => ({ t: x, c: "text-ink", dot: "bg-ink-3", need: true });
  const greyR = (x: string): R => ({ t: x, c: "text-ink-2", dot: "bg-ink-3", need: true });
  const risk: R = t.futures || lock === "futures" ? hiR(T.hi)
    : t.copy ? hiR(T.copy)
    : t.dual || lock === "dual" ? midR(T.dual)
    : t.transfer ? { ...midR(T.transfer(need)), need: false }
    : lock === "lock" ? midR(T.lock)
    : t.ranking ? midR(T.rank)
    : t.volume || m.minEntry?.kind === "trade" ? midR(T.mid)
    : stableMoney ? lowR(T.lowStable)
    : priceRisk ? midR(T.price)
    : m.noDeposit ? (t.chance ? greyR(T.luck) : lowR(T.lowFree))
    : m.minEntry ? lowR(T.low)
    // the steps put money in: a dollar coin keeps the risk low, any other coin (Bitget "deposit BTC") carries its price
    // audit 17.12: on a referral the deposit in the steps is the invited friend's, not yours — HTX "invite a friend… (реєстрація, внесок, торгівля)" read "Середній: ціна монети може впасти, ніж принесуть відсотки"
    // audit 18.12 (texts): Bybit Holiday Unwrap (a prize pool) read "…ніж принесуть відсотки" — interest only where there is a rate
    : known && putsMoney && p.category !== "referral" ? (stableIn ? lowR(T.lowStable) : midR(p.category === "earn" || m.aprPct !== undefined ? T.price : T.priceDep))
    : known ? (t.chance ? greyR(T.luck) : lowR(T.lowSteps))
    : greyR(T.unknown);
  // a big entry is said once, at the end of the risk line (owner 07.12: "потрібно $X")
  const needTail = risk.need && t.need !== undefined && t.need >= BIG_ENTRY_USD ? T.need(need!) : undefined;

  const end = m.standing ? T.standing : p.startsAt && p.startsAt > now ? T.starts(dateOf(p.startsAt, lang, now)) : p.endsAt ? dateOf(p.endsAt, lang, now) : T.noEnd;
  const row = (label: string, body: React.ReactNode) => (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3"><dt className="shrink-0 text-sm font-normal text-ink-3 sm:w-36">{label}</dt><dd className="min-w-0 text-sm font-bold text-ink [overflow-wrap:anywhere]">{body}</dd></div>
  );
  return (
    <section id={id} data-tour="promo-summary" className="mt-6 rounded-2xl border border-line-2 bg-white/[0.03] p-4 sm:p-5">
      <h2 className="text-base font-bold text-ink">{T.h}</h2>
      <dl className="mt-3 space-y-2.5">
        {row(T.get, <><AutoTerms text={get.charAt(0).toUpperCase() + get.slice(1)} lang={lang} />{form && <span className={`ml-2 inline-block rounded-md px-1.5 py-0.5 text-sm font-bold ${formTone}`}>{form}</span>}</>)}
        {row(T.todo, noData
          ? <span className="text-ink-2">{rules === "full" ? T.rulesBelow : <>{T.siteOnly} · <a href={p.url} target="_blank" rel="noopener" className="text-ink underline decoration-line-2 underline-offset-4 hover:decoration-ink">{T.siteLink} ↗</a></>}</span>
          : todo.length > 1
            ? <ol className="space-y-1">{todo.map((x, i) => <li key={i} className="flex gap-2"><span className="shrink-0 font-mono text-ink-3">{i + 1}.</span><span className="min-w-0"><AutoTerms text={x} lang={lang} /></span></li>)}</ol>
            : <AutoTerms text={todo[0]} lang={lang} />)}
        {row(T.risk, <span className={`inline-flex items-start gap-2 ${risk.c}`}><span className={`mt-1.5 size-2 shrink-0 rounded-full ${risk.dot}`} /><span><AutoTerms text={risk.t} lang={lang} />{needTail && <span> · {needTail}</span>}</span></span>)}
        {row(T.until, <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1"><span className={!p.endsAt && !m.standing ? "text-ink-2" : ""}>{end}</span>{calendar}</span>)}
      </dl>
    </section>
  );
}

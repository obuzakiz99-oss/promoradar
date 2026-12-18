import { catLabel } from "@/lib/catlabel";
import type { Promo } from "@/lib/types";
import type { Dict, Locale } from "@/lib/i18n";
import { compactUsd, fmtLabel, money, num, shortDate, sentenceCase } from "@/lib/format";
import { slugOf, statusOf } from "@/lib/slug";
import { withBase } from "@/lib/base";
import { VenueLogo } from "./VenueLogo";
import { availability, countryName } from "@/lib/countries";
import { CardMenu } from "./CardMenu";
import { LEFT, leftText } from "./rowtext";
import type { Combo } from "@/lib/combos";
import { BIG_ENTRY_USD, needOf, promoLevel, promoTraits, type Traits } from "@/lib/level";
import { titleOf } from "@/lib/titletpl";
import { Badge, type Tone } from "./Badge";
import type { Value } from "@/lib/value";
import { regionName } from "@/lib/regions";
import { venueServesUA } from "@/config/venue-facts";
import { promoScore } from "@/lib/promoscore";

/** "What you'd really get" line (value.ts): expected net $ for one ordinary participant, with how sure it is. */
// audit 25.11 (deep): three different names for one estimate confused beginners — one label + how sure it is
const VAL: Record<Locale, { real: string; high: string; mid: string; low: string; sure: string; apr: string; loss: string; flat: string; cost: (x: string) => string; why: Record<Value["basis"], string> }> = {
  uk: { real: "Реально отримаєте", high: "точно", mid: "приблизно", low: "грубо", sure: "Наскільки точна оцінка", apr: "на $1 000 понад звичайний Earn", loss: "Витрати з'їдають бонус", flat: "Не вигідніше за звичайний Earn", cost: (x) => `мінус комісії/заморозка ≈ ${x}`,
    why: { stated: "сума з правил для мінімальної участі", max: "лише «до …» з правил — більшість отримує менше", chance: "пул ÷ приблизна кількість учасників (шанс)", apr: "дохід за строк акції на $1 000 понад звичайні 5% річних", none: "" } },
  en: { real: "You will really get", high: "sure", mid: "approx.", low: "rough", sure: "How sure the estimate is", apr: "on $1,000 over regular earn", loss: "Costs eat the bonus", flat: "No better than regular earn", cost: (x) => `minus fees/lock-up ≈ ${x}`,
    why: { stated: "amount from the rules for the minimum entry", max: "only an 'up to' figure — most people get less", chance: "pool ÷ rough number of participants (a chance)", apr: "income for the period on $1,000 above a regular 5% a year", none: "" } },
  ru: { real: "Реально получите", high: "точно", mid: "примерно", low: "грубо", sure: "Насколько точна оценка", apr: "на $1 000 сверх обычного Earn", loss: "Расходы съедают бонус", flat: "Не выгоднее обычного Earn", cost: (x) => `минус комиссии/заморозка ≈ ${x}`,
    why: { stated: "сумма из правил для минимального участия", max: "только «до …» из правил — большинство получает меньше", chance: "пул ÷ примерное число участников (шанс)", apr: "доход за срок акции на $1 000 сверх обычных 5% годовых", none: "" } },
};
/** Interest on the amount and term it really applies to (gross, the same maths as the promo page and its FAQ). */
const APR_ON: Record<Locale, (base: string, d: number) => string> = {
  uk: (b, d) => `за ${d} дн. на ${b}`, en: (b, d) => `in ${d} ${d === 1 ? "day" : "days"} on ${b}`, ru: (b, d) => `за ${d} дн. на ${b}`,
};
export function aprExample(v: Value, lang: Locale): { gain: string; on: string; base: string; days: number } | undefined {
  if (v.apr === undefined || v.base === undefined || v.days === undefined || v.apr > 100) return undefined;
  const g = v.base * (v.apr / 100) * (v.days / 365);
  const gain = g >= 1000 ? compactUsd(g, lang) : `$${num(g, lang, g >= 10 ? 0 : 2)}`;
  const base = v.base < 1000 ? `${num(v.base, lang)} USDT` : `$${num(v.base, lang)}`;
  const days = Math.max(1, Math.round(v.days));
  return { gain, on: APR_ON[lang](base, days), base, days };
}

/** Plain-words labels the audit asked for (07.12): moving stocks from a broker is not an "airdrop", a lucky draw is not "up to X per person". */
const TRANSFER_LABEL: Record<Locale, string> = { uk: "Перенесення акцій", en: "Stock transfer", ru: "Перенос акций" };
const DUAL_LABEL: Record<Locale, string> = { uk: "Dual Investment", en: "Dual Investment", ru: "Dual Investment" };
export function honestLabel(label: string, t: Traits, lang: Locale): string { return t.transfer ? TRANSFER_LABEL[lang] : label; }
export function honestTitle(title: string | undefined, t: Traits, lang: Locale): string | undefined {
  if (!title) return title;
  let x = title;
  if (t.transfer) x = x.replace(/^(Аірдроп|Airdrop|Аирдроп)(:\s*(токенізовані акції|tokenized stocks|токенизированные акции))?/u, TRANSFER_LABEL[lang]);
  // Bitget Dual Investment was titled "Застейкайте від 100 USDT" — it is not staking: you may get a coin back instead of USDT
  if (t.dual) x = x.replace(/^(Застейкайте|Stake) (від|from|от) /u, `${DUAL_LABEL[lang]} ${lang === "en" ? "from" : lang === "ru" ? "от" : "від"} `);
  // 17.12: the title says "рекламують до X на 1 людину" now — a draw becomes "шанс виграти X" without the advertising word
  if (t.chance) x = x.replace(/(?:рекламують |рекламируют |advertised )?(?<!\p{L})(?:до|up to) (.+?) (?:на 1 (?:людину|человека)|per person)/u, (_, a) => `${lang === "ru" ? "шанс выиграть" : lang === "en" ? "a chance to win" : "шанс виграти"} ${a}`);
  return x;
}
const WIN: Record<Locale, string> = { uk: "Можна виграти", en: "You can win", ru: "Можно выиграть" };
/** "від $5 000" — what it takes to get anything at all (the smallest deposit / volume / transfer). */
const ENTRY: Record<Locale, { min: (x: string) => string; trade: (x: string) => string; move: (x: string) => string; big: (x: string) => string }> = {
  uk: { min: (x) => `поріг від ${x}`, trade: (x) => `торгувати від ${x}`, move: (x) => `перенести від ${x}`, big: (x) => `Потрібно від ${x}` },
  en: { min: (x) => `entry from ${x}`, trade: (x) => `trade from ${x}`, move: (x) => `move in from ${x}`, big: (x) => `Needs ${x}+` },
  ru: { min: (x) => `порог от ${x}`, trade: (x) => `торговать от ${x}`, move: (x) => `перевести от ${x}`, big: (x) => `Нужно от ${x}` },
};

// audit 07.12 (wave 3, rule 2): colour means something (red = ending / high risk, amber = attention), not a category —
// every category is grey now; the map stays so callers (promo page, Featured, the feed chips) keep working
const GREY = { dot: "#6b7685", text: "text-ink-2" };
export const CAT_STYLE: Record<Promo["category"], { dot: string; text: string }> = {
  airdrop: GREY, competition: GREY, bonus: GREY, earn: GREY, farming: GREY, listing: GREY, referral: GREY, other: GREY,
};

const FRESH: Record<Locale, string> = { uk: "нове для вас", en: "new for you", ru: "новое для вас" };
const GEO_ONLY: Record<Locale, (r: string) => string> = {
  uk: (r) => (r === "region" ? "Лише для окремих регіонів" : `Лише ${regionName(r, "uk")}`), en: (r) => (r === "region" ? "Selected regions only" : `${r} only`), ru: (r) => (r === "region" ? "Только для отдельных регионов" : `Только ${regionName(r, "ru")}`),
};
/** 16.12 (second audit, reward accuracy): who actually gets paid when not everyone does. */
const SEL: Record<Locale, { top: (n: string) => string; first: (n: string) => string; lucky: (n: string) => string; topX: string; firstX: string; luckyX: string; pool: string }> = {
  uk: { top: (n) => `Лише топ-${n} отримують`, first: (n) => `Лише перші ${n} учасників`, lucky: (n) => `${n} випадкових переможців`, topX: "Лише переможці рейтингу", firstX: "Лише перші учасники", luckyX: "Випадкові переможці", pool: "Пул ділиться між усіма" },
  en: { top: (n) => `Only the top ${n} get paid`, first: (n) => `Only the first ${n} participants`, lucky: (n) => `${n} random winners`, topX: "Leaderboard winners only", firstX: "First participants only", luckyX: "Random winners", pool: "Pool shared by everyone" },
  ru: { top: (n) => `Только топ-${n} получают`, first: (n) => `Только первые ${n} участников`, lucky: (n) => `${n} случайных победителей`, topX: "Только победители рейтинга", firstX: "Только первые участники", luckyX: "Случайные победители", pool: "Пул делится между всеми" },
};
const NO_UA: Record<Locale, string> = { uk: "Обмеження для України", en: "Not for Ukraine", ru: "Ограничение для Украины" };
const NOT_IN: Record<Locale, (c: string) => string> = { uk: (c) => `Недоступно: ${c}`, en: (c) => `Not available: ${c}`, ru: (c) => `Недоступно: ${c}` };
const PER_T: Record<Locale, string> = { uk: "Максимум на 1 людину", en: "Max per person", ru: "Максимум на 1 человека" };
/** 0% trading-fee offers (the "0% fees" tab): the saving is the point, so the card says it where the amount would be. */
const ZF: Record<Locale, { label: string; badge: string }> = { uk: { label: "Комісія за торгівлю", badge: "0% комісії" }, en: { label: "Trading fee", badge: "0% fees" }, ru: { label: "Комиссия за торговлю", badge: "0% комиссии" } };
/** ChatGPT review 18.12: the 0–100 score on the card too (the method is on /trust/#score; no score = nothing shown). */
/** ChatGPT review 18.12: Ukraine in 4 states on every card — "no" is the red badge; the other three are this line */
const UA_LINE: Record<Locale, Record<"yes" | "check" | "unknown" | "venue", string>> = {
  uk: { yes: "Україна: ✓ так", check: "Україна: є умови", unknown: "Україна: не вказано", venue: "Україна: біржа працює, акція не уточнює" },
  en: { yes: "Ukraine: ✓ yes", check: "Ukraine: conditions", unknown: "Ukraine: not stated", venue: "Ukraine: exchange serves it, promo doesn't say" },
  ru: { yes: "Украина: ✓ да", check: "Украина: есть условия", unknown: "Украина: не указано", venue: "Украина: биржа работает, акция не уточняет" },
};
/** 19.12 (ChatGPT): a promo only for one partner community — joinable only with that community's referral code */
const COMMUNITY: Record<Locale, (n: string) => string> = {
  uk: (n) => `Лише для спільноти${n ? ` ${n}` : ""}: потрібен їхній реферальний код`,
  en: (n) => `Only for the ${n ? `${n} ` : ""}community: needs their referral code`,
  ru: (n) => `Только для сообщества${n ? ` ${n}` : ""}: нужен их реферальный код`,
};
const SCORE: Record<Locale, string> = { uk: "Оцінка PromoRadar", en: "PromoRadar score", ru: "Оценка PromoRadar" };
const STANDING: Record<Locale, [string, string]> = { uk: ["Діє", "постійно"], en: ["Runs", "ongoing"], ru: ["Действует", "постоянно"] };

const START: Record<Locale, (x: string) => string> = { uk: (x) => `Старт ${x}`, en: (x) => `Starts ${x}`, ru: (x) => `Старт ${x}` };
const POSTED: Record<Locale, (x: string) => string> = { uk: (x) => `Опубліковано ${x}`, en: (x) => `Published ${x}`, ru: (x) => `Опубликовано ${x}` };

/**
 * One promo card (audit 07.12, wave 3: «1 number, 1 line, 1 action»). Logo circle 40px + exchange + our honest title;
 * one grey line (deadline + entry threshold); one main figure on the right (the realistic «≈ $X» when we have it,
 * else «до X» per person / the pool / APR / 0%); at most one badge (can't join > ending > «Потрібно від $X» > region >
 * today's pick); the whole card is one link to the promo page; save / hide live under «⋯». Category, source, payout
 * form, the exchange's own headline and the combo list moved to the promo page (they are all there already).
 */
export function PromoCard({ p, t, lang, now, index, fresh, pin, cc }: { p: Promo; t: Dict; lang: Locale; now: number; index: number; fresh?: boolean; pin?: { tag: string; cls: string }; combos?: Combo[]; cc?: string }) {
  const left = p.endsAt ? p.endsAt - now : undefined;
  const notStarted = p.startsAt && p.startsAt > now;
  const m = p.meta ?? {};
  const isFarm = p.category === "farming" && m.apr !== undefined;
  const isDrop = p.venue.kind === "airdrop";
  const href = withBase(`/${lang}/p/${slugOf(p)}/`);
  const st = statusOf(p, now);
  const lvl = promoLevel(p);
  const tr = promoTraits(p);
  const own = honestTitle(titleOf(p, lang), tr, lang);
  // audit 07.12 (wave 0): the entry threshold on every card ("від $5 000"), with a badge when it is over $1,000
  const need = needOf(p);
  const needTxt = need !== undefined ? (need >= 1e6 ? compactUsd(need, lang) : `$${num(need, lang)}`) : "";
  const entryTxt = need === undefined ? undefined : tr.transfer ? ENTRY[lang].move(needTxt) : m.minEntry?.kind === "trade" || m.value?.act === "trade_spot" || m.value?.act === "trade_futures" ? ENTRY[lang].trade(needTxt) : ENTRY[lang].min(needTxt);
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  // SHOUTING HEADLINES ("YOUR WAVE OF AIRDROPS STARTS NOW!") → sentence case, tickers kept
  // audit 21.11: letters of all scripts count — Latin-only counting took a Ukrainian title with tickers (OKX, USDC-USDT) as SHOUTING
  const calm = (raw: string) => { const s = raw.replace(/[🀀-🫿☀-➿️‍]/gu, "").replace(/\s{2,}/g, " ").trim(); const letters = s.replace(/[^\p{L}]/gu, ""); if (letters.length < 12 || (s.match(/\p{Lu}/gu)?.length ?? 0) / letters.length < 0.7) return s; return sentenceCase(s); };
  const catTxt = m.zeroFee && p.category === "other" ? ZF[lang].badge : honestLabel(catLabel(p, lang, t.cat), tr, lang);

  // audit 07.12 (wave 3): ONE badge, the most decisive first — an ad must say so, can't join, ending, big entry, region,
  // then today's pick (the pin), then «new for you»
  const big = need !== undefined && need > BIG_ENTRY_USD;
  const notIn = !!cc && cc !== "any" && cc !== "UA" && availability(m.geo, cc, p.venue.id) === "no";
  const badge: [string, Tone] | undefined =
    p.sponsored ? [t.card.sponsored, "neutral"]
    // 16.12: with a country picked in the catalog the badge speaks about that country ("Недоступно: Нідерланди")
    : notIn ? [NOT_IN[lang](countryName(cc!, lang)), "danger"]
    : m.geo?.noUA && (!cc || cc === "any" || cc === "UA") ? [NO_UA[lang].replace(/^⚠\s*/, ""), "danger"]
    : st === "ending" && !m.standing ? [cap(t.status.ending), "danger"]
    : big ? [ENTRY[lang].big(needTxt), "warning"]
    : m.geo?.only ? [GEO_ONLY[lang](m.geo.only), "warning"]
    : pin ? [pin.tag, "neutral"]
    : fresh ? [cap(FRESH[lang]), "neutral"]
    : undefined;
  const bigShown = !!badge && big && badge[0] === ENTRY[lang].big(needTxt);
  const score = isFarm || isDrop ? undefined : promoScore(p);
  // the Ukraine line: on uk always; on en/ru only when the reader picked Ukraine in the catalog
  const uaA = isFarm || (cc && cc !== "UA" && cc !== "any") || (lang !== "uk" && cc !== "UA") ? undefined : availability(m.geo, "UA", p.venue.id);
  // 19.12: the promo says nothing about countries, but the exchange's own terms serve Ukraine — say so (config/venue-facts.ts)
  const uaKey = uaA === "unknown" && venueServesUA(p.venue.id) ? "venue" as const : undefined;
  const scoreTone = score ? (score.total >= 70 ? "text-lime" : score.total >= 45 ? "text-ink" : "text-amber") : "";

  // the grey line: when it ends (or starts) + what it takes to get in
  const when = m.standing ? `${STANDING[lang][0]} ${STANDING[lang][1]}`
    : notStarted ? START[lang](shortDate(p.startsAt!, lang))
    : left !== undefined ? LEFT[lang](leftText(left, t.time))
    : p.publishedAt ? POSTED[lang](now - p.publishedAt < 60_000 ? t.time.justNow : `${leftText(now - p.publishedAt, t.time)} ${t.time.ago}`)
    : t.card.ongoing;
  const extra = isFarm ? [m.chain, p.tags.includes("stable") ? (lang === "en" ? "stable" : "стейбл") : ""].filter(Boolean).join(" · ")
    : entryTxt && !bigShown ? entryTxt : "";

  // the one figure: realistic estimate (value.ts) → per person → the pool → APR → 0% fees
  const V = VAL[lang];
  const v = m.value;
  const usd = (x: number) => (x >= 1000 ? compactUsd(x, lang) : `$${x >= 10 ? Math.round(x) : num(x, lang, x >= 1 ? 1 : 2)}`);
  // weekly audit 26.11: "pool ÷ a guessed crowd" and "a quarter of the 'up to'" are guesses — never printed as "you will really get"
  const showVal = !isFarm && v && v.net !== undefined && v.gross !== undefined && v.basis !== "chance" && v.basis !== "max" && !v.unsure;
  type Fig = { label: string; value: string; tone: string; sub?: string; title?: string; val?: boolean; small?: boolean };
  let fig: Fig | undefined;
  if (isFarm) fig = { label: t.card.apr, value: `+${num(m.apr ?? 0, lang)}%`, tone: "text-lime" };
  else if (showVal && v!.net! <= 0) fig = v!.mech === "apr" ? { label: V.real, value: V.flat, tone: "text-ink-2", small: true, val: true } : { label: V.real, value: V.loss, tone: "text-amber", small: true, val: true, title: V.why[v!.basis] };
  else if (showVal) {
    const why = [V.why[v!.basis], v!.cost ? V.cost(usd(v!.cost)) : ""].filter(Boolean).join("; ");
    const sure = v!.conf === "low" ? ` · ${V.low}` : "";
    // audit 07.12: interest is shown as the promo page shows it — the gain on the amount and term it applies to
    const ex = v!.mech === "apr" ? aprExample(v!, lang) : undefined;
    fig = ex ? { label: `${V.real}${sure}`, value: `≈ +${ex.gain}`, sub: ex.on, tone: "text-lime", title: why, val: true }
      : { label: `${V.real}${sure}`, value: `${v!.mech === "apr" ? "+" : "≈ "}${usd(v!.net!)}`, sub: v!.mech === "apr" ? V.apr : undefined, tone: "text-lime", title: why, val: true };
  } else if (m.perUser) fig = { label: tr.chance ? WIN[lang] : PER_T[lang], value: money(m.perUser.amount, m.perUser.unit, lang), sub: m.perUser.usd && !/^USD/.test(m.perUser.unit) ? `≈ ${compactUsd(m.perUser.usd, lang)}` : undefined, tone: "text-lime" };
  else if (p.reward) fig = { label: t.card.pool, value: fmtLabel(p.reward.label, lang), sub: p.reward.usd && !/^USD/.test(p.reward.unit) ? `≈ ${compactUsd(p.reward.usd, lang)}` : undefined, tone: "text-ink" };   // the pool is for everyone — not lime
  else if (m.zeroFee) fig = { label: ZF[lang].label, value: "0%", tone: "text-lime" };

  // not everyone is paid: say who is (top N / first N / random winners / a shared pool) under the figure
  const S = SEL[lang];
  const wn = v?.winners ? num(v.winners, lang) : "";
  const sel = isFarm || !v ? undefined : v.mech === "top_n" ? (wn ? S.top(wn) : S.topX) : v.mech === "first_n" ? (wn ? S.first(wn) : S.firstX)
    : v.mech === "lucky_draw" ? (wn ? S.lucky(wn) : S.luckyX) : v.mech === "pool_share" && !showVal ? S.pool : undefined;

  return (
    <article data-tour="card" data-cat={catTxt} data-pin={pin?.tag} data-lvl={lvl}
      className={`card group relative flex min-w-0 flex-col gap-3 p-4 animate-fade-up has-[[aria-expanded=true]]:z-30 has-[a:focus-visible]:outline has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-lime sm:p-5 ${lvl === "hard" ? "adv" : ""}`}
      style={{ animationDelay: `${Math.min(index, 12) * 35}ms`, ["--tint" as string]: p.venue.color }}
    >
      <div className="flex items-start gap-3">
        <VenueLogo v={p.venue} size={40} />
        <div className="min-w-0 flex-1">
          <div data-card="venue" className="truncate text-sm font-bold text-ink-2">{p.venue.name}</div>
          {/* the whole card is the link (stretched over it); the accessible name is the title */}
          <h3 className="mt-0.5 line-clamp-2 break-words text-base font-bold leading-snug text-ink">
            <a href={href} title={!isFarm && own && (lang === "en" || p.titleOrig) ? calm(p.title) : undefined} className="after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none">
              {isFarm ? p.title : own ?? calm(isDrop ? `${p.title} — Airdrop` : p.title)}
            </a>
          </h3>
        </div>
        <div data-tour="card-actions" className="shrink-0">
          <CardMenu id={p.id} lang={lang} labelAdd={t.saved.add} labelRemove={t.saved.remove} title={isFarm ? p.title : own ?? calm(p.title)} />
        </div>
      </div>

      {badge && <div className="-mt-1 pl-[3.25rem]"><Badge tone={badge[1]}>{badge[0]}</Badge></div>}

      <div data-tour="card-money" className="mt-auto flex items-end justify-between gap-3 pt-1">
        <div className="min-w-0 flex-1">
          <p data-card="line" className="text-sm font-normal leading-snug text-ink-3">
            {when}{extra ? <><span aria-hidden="true"> · </span><span className={!isFarm && need !== undefined && need > BIG_ENTRY_USD ? "text-amber" : ""}>{extra}</span></> : null}
          </p>
          {uaA && uaA !== "no" && <p data-card="ua" className={`mt-1 text-sm ${uaA === "yes" ? "text-lime" : uaA === "check" ? "text-amber" : uaKey === "venue" ? "text-ink-2" : "text-ink-3"}`}>{UA_LINE[lang][uaKey ?? uaA]}</p>}
          {m.community !== undefined && <p data-card="community" className="mt-1 text-sm font-bold text-amber">{COMMUNITY[lang](m.community)}</p>}
          {score && <p data-card="score" className="mt-1 text-sm text-ink-3">{SCORE[lang]}: <span className={`font-bold tabular-nums ${scoreTone}`}>{score.total}</span>/100</p>}
        </div>
        {fig && (
          <div data-val={fig.val ? "" : undefined} title={fig.title} className="shrink-0 text-right">
            <div className="text-sm font-normal text-ink-3">{fig.label}</div>
            <div className={`font-sans font-bold leading-tight tracking-tight tabular-nums ${fig.small ? "text-base" : "text-xl"} ${fig.tone}`}>{fig.value}</div>
            {fig.sub && <div className="text-sm font-normal text-ink-3">{fig.sub}</div>}
            {sel && <div className="text-sm font-normal text-amber">{sel}</div>}
          </div>
        )}
      </div>
    </article>
  );
}

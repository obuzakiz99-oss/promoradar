import { catLabel, kindLabel } from "@/lib/catlabel";
import type { Promo } from "@/lib/types";
import type { Dict, Locale } from "@/lib/i18n";
import { ago, compactUsd, duration, fmtLabel, money, num, shortDate, sentenceCase } from "@/lib/format";
import { slugOf, statusOf } from "@/lib/slug";
import { withBase } from "@/lib/base";
import { VenueLogo } from "./VenueLogo";
import { SaveButton } from "./SaveButton";
import { HideButton } from "./HideButton";
import { ComboPanel } from "./ComboPanel";
import type { Combo } from "@/lib/combos";
import { BIG_ENTRY_USD, LEVEL_CLS, LEVEL_TXT, needOf, promoLevel, promoTraits, type Traits } from "@/lib/level";
import { FORM_BADGE, FORM_CLS } from "@/lib/payout-i18n";
import { titleOf } from "@/lib/titletpl";
import { Badge, type Tone } from "./Badge";
import type { Value } from "@/lib/value";
import { regionName } from "@/lib/regions";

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
export function ValueLine({ v, lang, big }: { v?: Value; lang: Locale; big?: boolean }) {
  if (!v || v.net === undefined || v.gross === undefined) return null;
  // weekly audit 26.11: "pool ÷ a guessed crowd" and "a quarter of the 'up to'" are guesses, not what the rules say — printed as
  // "you will really get ≈ $104" they read as fact (Aster, MEXC Futures League, BTSE). Kept for sorting / hiding, not shown.
  if (v.basis === "chance" || v.basis === "max" || v.unsure) return null;
  const L = VAL[lang];
  const usd = (x: number) => (x >= 1000 ? compactUsd(x, lang) : `$${x >= 10 ? Math.round(x) : num(x, lang, x >= 1 ? 1 : 2)}`);
  const title = [L.why[v.basis], v.cost ? L.cost(usd(v.cost)) : ""].filter(Boolean).join("; ");
  if (v.net <= 0) return v.mech === "apr" ? <div className="mb-2 text-xs font-semibold text-ink-3">{L.flat}</div> : <div title={title} className="mb-2 text-xs font-bold text-amber">{L.loss}</div>;
  const tone = v.conf === "high" ? "text-lime" : v.conf === "mid" ? "text-ink" : "text-ink-2";
  // audit 07.12: Binance "35% for new users on the first 200 USDT for 7 days" read "+$1,2 на $1 000 понад звичайний Earn" here
  // and "≈ $1,34" in its own rules — interest is shown as the promo page shows it: the rate on the amount and term it applies to
  const ex = v.mech === "apr" ? aprExample(v, lang) : undefined;
  if (ex) return (
    <div className="mb-2 flex flex-wrap items-baseline gap-x-1.5 text-xs font-semibold text-ink-3">
      <span>{L.real}</span>
      <span className={`font-mono font-bold ${big ? "text-xl text-lime" : `text-sm ${tone}`}`}>≈ +{ex.gain}</span>
      <span>{ex.on}</span>
      <span aria-label={`${L.sure}: ${L[v.conf]}`} className={`rounded-md px-1.5 py-0.5 text-xs font-bold ${v.conf === "high" ? "bg-lime/10 text-lime" : v.conf === "mid" ? "bg-white/5 text-ink-2" : "bg-white/5 text-ink-3"}`}>{L[v.conf]}</span>
    </div>
  );
  return (
    <div title={title} className="mb-2 flex items-baseline gap-1.5 text-xs font-semibold text-ink-3">
      <span>{L.real}</span>
      <span className={`font-mono font-bold ${big ? "text-xl text-lime" : `text-sm ${tone}`}`}>{v.mech === "apr" ? "+" : "≈ "}{usd(v.net)}</span>
      {v.mech === "apr" && <span>{L.apr}</span>}
      <span aria-label={`${L.sure}: ${L[v.conf]}`} className={`rounded-md px-1.5 py-0.5 text-xs font-bold ${v.conf === "high" ? "bg-lime/10 text-lime" : v.conf === "mid" ? "bg-white/5 text-ink-2" : "bg-white/5 text-ink-3"}`}>{L[v.conf]}</span>
    </div>
  );
}

/** Interest on the amount and term it really applies to (gross, the same maths as the promo page and its FAQ). */
const APR_ON: Record<Locale, (base: string, d: number) => string> = {
  uk: (b, d) => `за ${d} дн. на ${b}`, en: (b, d) => `in ${d} ${d === 1 ? "day" : "days"} on ${b}`, ru: (b, d) => `за ${d} дн. на ${b}`,
};
export function aprExample(v: Value, lang: Locale): { gain: string; on: string; base: string; days: number } | undefined {
  if (v.apr === undefined || v.base === undefined || v.days === undefined || v.apr > 100) return undefined;
  const g = v.base * (v.apr / 100) * (v.days / 365);
  const gain = g >= 1000 ? compactUsd(g, lang) : `$${num(g, lang, g >= 10 ? 0 : 2)}`;
  const base = v.base < 1000 ? `${num(v.base, lang)} USDT` : lang === "en" ? "$1,000" : "$1 000";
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
  if (t.chance) x = x.replace(/(?<!\p{L})до (.+?) на 1 (людину|человека)/u, (_, a) => `${lang === "ru" ? "шанс выиграть" : "шанс виграти"} ${a}`).replace(/\bup to (.+?) per person/, "a chance to win $1");
  return x;
}
const WIN: Record<Locale, string> = { uk: "Можна виграти", en: "You can win", ru: "Можно выиграть" };
/** "від $5 000" — what it takes to get anything at all (the smallest deposit / volume / transfer). */
const ENTRY: Record<Locale, { min: (x: string) => string; trade: (x: string) => string; move: (x: string) => string; big: (x: string) => string }> = {
  uk: { min: (x) => `поріг від ${x}`, trade: (x) => `торгувати від ${x}`, move: (x) => `перенести від ${x}`, big: (x) => `Потрібно від ${x}` },
  en: { min: (x) => `entry from ${x}`, trade: (x) => `trade from ${x}`, move: (x) => `move in from ${x}`, big: (x) => `Needs ${x}+` },
  ru: { min: (x) => `порог от ${x}`, trade: (x) => `торговать от ${x}`, move: (x) => `перевести от ${x}`, big: (x) => `Нужно от ${x}` },
};

// audit 2 (25.11): the combined total uses realistic estimates, never a contest top prize
const realOf = (q: Promo) => (q.meta?.value && q.meta.value.mech !== "apr" && q.meta.value.mech !== "top_n" && q.meta.value.basis !== "chance" && q.meta.value.basis !== "max" && (q.meta.value.net ?? 0) > 0 ? q.meta.value.net : undefined);

export const CAT_STYLE: Record<Promo["category"], { dot: string; text: string }> = {
  airdrop:     { dot: "#c8ff3d", text: "text-lime" },
  competition: { dot: "#ffb547", text: "text-amber" },
  bonus:       { dot: "#3de0c8", text: "text-teal" },
  earn:        { dot: "#5ab8ff", text: "text-sky" },
  farming:     { dot: "#7ee787", text: "text-success" },
  listing:     { dot: "#a38bff", text: "text-violet" },
  referral:    { dot: "#ff6b8b", text: "text-rose" },
  other:       { dot: "#6b7685", text: "text-ink-2" },
};

const Arrow = ({ className = "size-3.5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M5.2 2.8a.8.8 0 0 0 0 1.6h5.27L2.83 12.03a.8.8 0 1 0 1.14 1.14L11.6 5.53v5.27a.8.8 0 0 0 1.6 0V3.6a.8.8 0 0 0-.8-.8H5.2Z" /></svg>
);

function ReqIcon({ k }: { k: string }) {
  const p: Record<string, string> = {
    telegram: "M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6.6 13.2l-4.7-1.5c-1-.3-1-1 .2-1.5L20.5 3c.9-.3 1.6.2 1.4 1.3Z",
    x: "M17.8 3h3.1l-6.8 7.7 8 10.3h-6.3l-4.9-6.4L5.3 21H2.2l7.3-8.3L1.8 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z",
    email: "M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm9 7.2L4.4 7H4v.4l8 5.6 8-5.6V7h-.4L12 12.2Z",
    discord: "M19.3 5.3A17 17 0 0 0 15 4l-.5 1a15.6 15.6 0 0 0-5 0L9 4a17 17 0 0 0-4.3 1.3C2 9.4 1.3 13.4 1.6 17.3A17 17 0 0 0 6.9 20l1.1-1.8-1.7-.8.4-.3a12 12 0 0 0 10.6 0l.4.3-1.7.8 1.1 1.8a17 17 0 0 0 5.3-2.7c.4-4.5-.7-8.5-3.1-12ZM8.7 14.9c-1 0-1.9-1-1.9-2.1s.8-2.1 1.9-2.1 1.9 1 1.9 2.1-.8 2.1-1.9 2.1Zm6.6 0c-1 0-1.9-1-1.9-2.1s.8-2.1 1.9-2.1 1.9 1 1.9 2.1-.8 2.1-1.9 2.1Z",
    kyc: "M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Zm0 6a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Zm0 12c-2-.7-3.7-2.1-4.6-4 1.4-1 3-1.5 4.6-1.5s3.2.5 4.6 1.5c-.9 1.9-2.6 3.3-4.6 4Z",
    phone: "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm0 3v13h10V5H7Zm5 14.2a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z",
  };
  return <svg className="size-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={p[k] ?? p.kyc} /></svg>;
}

const FRESH: Record<Locale, string> = { uk: "нове для вас", en: "new for you", ru: "новое для вас" };
const MORE: Record<Locale, string> = { uk: "Умови та як взяти участь", en: "Rules & how to join", ru: "Условия и как участвовать" };
const PER: Record<Locale, (v: string) => string> = { uk: (v) => `до ${v} на 1 людину`, en: (v) => `up to ${v} per person`, ru: (v) => `до ${v} на 1 человека` };
const GEO_ONLY: Record<Locale, (r: string) => string> = {
  uk: (r) => (r === "region" ? "Лише для окремих регіонів" : `Лише ${regionName(r, "uk")}`), en: (r) => (r === "region" ? "Selected regions only" : `${r} only`), ru: (r) => (r === "region" ? "Только для отдельных регионов" : `Только ${regionName(r, "ru")}`),
};
const NO_UA: Record<Locale, string> = { uk: "Обмеження для України", en: "Not for Ukraine", ru: "Ограничение для Украины" };
const FOR_NEW: Record<Locale, string> = { uk: "Для нових користувачів", en: "New users", ru: "Для новых пользователей" };
const NO_DEP: Record<Locale, string> = { uk: "Без вкладень", en: "No deposit", ru: "Без вложений" };
const PER_T: Record<Locale, string> = { uk: "Максимум на 1 людину", en: "Max per person", ru: "Максимум на 1 человека" };
/** 0% trading-fee offers (the "0% fees" tab): the saving is the point, so the card says it where the amount would be. */
const ZF: Record<Locale, { label: string; badge: string }> = { uk: { label: "Комісія за торгівлю", badge: "0% комісії" }, en: { label: "Trading fee", badge: "0% fees" }, ru: { label: "Комиссия за торговлю", badge: "0% комиссии" } };
const STANDING: Record<Locale, [string, string]> = { uk: ["Діє", "постійно"], en: ["Runs", "ongoing"], ru: ["Действует", "постоянно"] };

export function PromoCard({ p, t, lang, now, index, fresh, pin, combos }: { p: Promo; t: Dict; lang: Locale; now: number; index: number; fresh?: boolean; pin?: { tag: string; cls: string }; combos?: Combo[] }) {
  const cs = CAT_STYLE[p.category];
  const isNew = p.publishedAt > 0 && now - p.publishedAt < 48 * 3600_000;
  // "Join" goes straight to this promo's own page on the exchange (a farm pool's own page for farming)
  const left = p.endsAt ? p.endsAt - now : undefined;
  const urgent = left !== undefined && left < 3 * 86400_000;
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

  // one badge per card (audit 12.11), the most decisive first: can't join → big entry → region → no deposit → new users → payout form
  const badges: Array<[string, string]> = [];
  if (m.geo?.noUA) badges.push([NO_UA[lang].replace(/^⚠\s*/, ""), "danger"]);
  if (need !== undefined && need > BIG_ENTRY_USD) badges.push([ENTRY[lang].big(needTxt), "warning"]);
  if (m.geo?.only) badges.push([GEO_ONLY[lang](m.geo.only), "warning"]);
  if (m.zeroFee && (m.perUser || p.reward)) badges.push([ZF[lang].badge, "success"]);
  if (m.noDeposit && !m.minEntry && !own?.startsWith(NO_DEP[lang]) && pin?.cls !== "success") badges.push([NO_DEP[lang], "success"]);
  if (m.forNew) badges.push([FOR_NEW[lang], "info"]);
  if (m.payout?.form) badges.push([FORM_BADGE[lang][m.payout.form], "neutral"]);
  const badge = badges[0];
  const bigShown = !!badge && need !== undefined && badge[0] === ENTRY[lang].big(needTxt);
  // audit 14.11: "$50 000" in big lime over a grey "≈ $10" read as what a beginner gets — the estimate leads then
  // owner 23.11: the likely amount is the headline number whenever the max is 2x it or more (was 10x)
  const oversell = m.value?.net !== undefined && m.value.net > 0 && (m.perUser?.usd ?? 0) >= 2 * Math.max(1, m.value.net);
  // audit 23.11: "max per person $5 000 · pool for everyone $5 000" — the same figure parsed twice; the pool line goes
  return (
    <article data-tour="card"
      className={`card group relative flex min-w-0 flex-col p-5 animate-fade-up has-[a:focus-visible]:outline has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-lime ${p.sponsored ? "ring-1 ring-lime/40" : ""} ${lvl === "hard" ? "adv" : ""} ${fresh ? "ring-1 ring-lime/60" : ""}`}
      style={{ animationDelay: `${Math.min(index, 12) * 35}ms`, ["--tint" as string]: p.venue.color }}
    >
      {/* solid backing under the tinted badge (owner 13.11: the card border showed through it) */}
      {pin && <span className="absolute -top-3 left-4 z-10 rounded-md bg-surface"><Badge tone={pin.cls as Tone} className="ring-1 ring-current/30">{pin.tag}</Badge></span>}
      {/* header (audit 12.11, phones): logo · name + category · two icon buttons; the status badge sits on the name
          line so the exchange name keeps its width instead of breaking into four lines */}
      <div className="flex items-start gap-3">
        <VenueLogo v={p.venue} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="min-w-0 break-words text-sm font-bold">{p.venue.name}</span>
            <span className="rounded border border-line px-1 py-px font-mono text-xs font-bold tracking-wider text-ink-3">{/* audit 07.12: "CEX" means nothing to a beginner — "біржа" (catlabel.ts) */}{kindLabel(p.venue.kind, lang)}</span>
            {/* one status badge (most important first) */}
            {p.sponsored ? <Badge tone="accent">{t.card.sponsored}</Badge>
              : st === "ending" && !m.standing ? <Badge tone="danger">{cap(t.status.ending)}</Badge>
              : fresh ? <Badge tone="accent">{cap(FRESH[lang])}</Badge>
              : st === "upcoming" ? <Badge tone="info">{cap(t.status.upcoming)}</Badge>
              : isDrop && (m.hot ?? 0) >= 60 ? <Badge tone="warning">{m.hot}°</Badge>
              : isNew ? <Badge tone="accent" variant="outline">{cap(t.card.new)}</Badge>
              : null}
          </div>
          <div className={`mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs font-semibold ${cs.text}`}>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap"><span className="size-1.5 rounded-full" style={{ background: cs.dot }} />{m.zeroFee && p.category === "other" ? ZF[lang].badge : honestLabel(catLabel(p, lang, t.cat), tr, lang)}</span>
            <span className={`nov ml-1 rounded px-1.5 py-px text-xs font-bold ${LEVEL_CLS[lvl]}`} title={LEVEL_TXT[lang][lvl][1]}>{LEVEL_TXT[lang][lvl][0]}</span>
          </div>
        </div>
        <div data-tour="card-actions" className="flex shrink-0 items-center gap-2.5">
          <HideButton id={p.id} lang={lang} />
          <SaveButton id={p.id} labelAdd={t.saved.add} labelRemove={t.saved.remove} />
        </div>
      </div>

      {/* body */}
      {isFarm ? (
        <div className="mt-4">
          <h3 className="break-words font-mono text-[0.98rem] font-bold leading-snug text-ink">
            <a href={href} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none">{p.title}</a>
          </h3>
          <div className="mt-2 flex flex-wrap gap-1.5 text-xs font-semibold text-ink-3">
            {m.chain && <span className="rounded-md bg-white/5 px-1.5 py-0.5">{m.chain}</span>}
            {p.tags.includes("stable") && <span className="rounded-md bg-teal/10 px-1.5 py-0.5 text-teal">{lang === "en" ? "stable" : "стейбл"}</span>}{/* audit 27.11 (night): English "stable" on uk/ru cards */}
          </div>
        </div>
      ) : (
        <>
          {/* our own short title from the parsed facts; the exchange's headline stays below in small type (audit 08.11) */}
          <h3 className="mt-4 line-clamp-2 break-words text-base font-bold leading-snug text-ink">
            <a href={href} title={own && (lang === "en" || p.titleOrig) ? calm(p.title) : undefined} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none">
              {own ?? calm(isDrop ? `${p.title} — Airdrop` : p.title)}
            </a>
          </h3>
          {isDrop && m.actions && (
            <p className="mt-2 line-clamp-1 text-sm leading-snug text-ink-2"><span className="font-semibold text-ink-3">{t.card.actions}: </span>{m.actions}</p>
          )}
        </>
      )}

      {/* who it is for + what is paid — at most 2 badges, one style, no emoji (audit 08.11) */}
      {badge && (
        <div className="mt-2.5 flex flex-wrap gap-1.5 text-xs font-semibold">
          <Badge tone={badge[1] as Tone} variant="outline">{badge[0]}</Badge>
        </div>
      )}

      {/* footer */}
      <div data-tour="card-money" className="mt-auto pt-5">
        {!isFarm && <ValueLine v={m.value} lang={lang} big={oversell} />}
        <div className="flex items-end justify-between gap-3">
          {isFarm ? (
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-ink-3">{t.card.apr}</div>
              <div className="mt-0.5 font-mono text-2xl font-bold tracking-tight text-success">+{num(m.apr ?? 0, lang)}%</div>
              {m.baseApr ? <div className="font-mono text-xs text-ink-3">+{num(m.baseApr, lang)}% {t.card.base}</div> : null}
            </div>
          ) : m.perUser && p.reward ? (
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-ink-3">{tr.chance ? WIN[lang] : PER_T[lang]}</div>
              <div className={`mt-0.5 font-mono font-bold tracking-tight ${oversell ? "text-base text-ink-2" : "text-xl text-lime"}`}>{money(m.perUser.amount, m.perUser.unit, lang)}{m.perUser.usd && !/^USD/.test(m.perUser.unit) ? <span className="text-xs font-semibold text-ink-3"> ≈ {compactUsd(m.perUser.usd, lang)}</span> : null}</div>
              {/* owner 27.11 (beginners): "до 1 000 USDT на людину" next to "фонд 150 тис. на всіх" read as two prizes — the card keeps
                  the per-person figure, the shared pool is on the promo page */}
            </div>
          ) : p.reward ? (
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-ink-3">{t.card.pool}</div>
              <div className="mt-0.5 font-mono text-xl font-bold tracking-tight text-ink">{fmtLabel(p.reward.label, lang)}{p.reward.usd && !/^USD/.test(p.reward.unit) ? <span className="text-xs font-semibold text-ink-3"> ≈ {compactUsd(p.reward.usd, lang)}</span> : null}</div>
              {m.perUser && <div className="mt-0.5 font-mono text-xs font-bold text-lime">{tr.chance ? `${WIN[lang]} ${money(m.perUser.amount, m.perUser.unit, lang)}` : PER[lang](money(m.perUser.amount, m.perUser.unit, lang))}</div>}
            </div>
          ) : m.perUser ? (
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-ink-3">{tr.chance ? WIN[lang] : PER_T[lang]}</div>
              <div className={`mt-0.5 font-mono font-bold tracking-tight ${oversell ? "text-base text-ink-2" : "text-xl text-lime"}`}>{money(m.perUser.amount, m.perUser.unit, lang)}{m.perUser.usd && !/^USD/.test(m.perUser.unit) ? <span className="text-xs font-semibold text-ink-3"> ≈ {compactUsd(m.perUser.usd, lang)}</span> : null}</div>
            </div>
          ) : m.zeroFee ? (
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-ink-3">{ZF[lang].label}</div>
              <div className="mt-0.5 font-mono text-xl font-bold tracking-tight text-lime">0%</div>
            </div>
          ) : isDrop && m.requires?.length ? (
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-ink-3">{t.card.requires}</div>
              <div className="mt-1.5 flex gap-1.5 text-ink-2">
                {m.requires.map((r) => <span key={r} title={t.req[r] ?? r} className="grid size-6 place-items-center rounded-md bg-white/5"><ReqIcon k={r} /></span>)}
              </div>
            </div>
          ) : <div />}

          <div className="text-right text-xs font-semibold">
            {isFarm ? (
              <>
                <div className="text-ink-3">{t.card.tvl}</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-ink">{compactUsd(m.tvlUsd ?? 0, lang)}</div>
              </>
            ) : m.standing ? (
              <>
                <div className="text-ink-3">{STANDING[lang][0]}</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-ink">{STANDING[lang][1]}</div>
              </>
            ) : notStarted ? (
              <>
                <div className="text-ink-3">{t.card.soon}</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-sky">{shortDate(p.startsAt!, lang)}</div>
              </>
            ) : left !== undefined ? (
              <>
                <div className="text-ink-3">{t.card.endsIn}</div>
                <div className={`mt-0.5 font-mono text-sm font-bold ${urgent ? "text-rose" : "text-ink"}`}>{duration(left, t.time)}</div>
              </>
            ) : p.publishedAt ? (
              <>
                <div className="text-ink-3">{t.card.started}</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-ink-2">{ago(now - p.publishedAt, t.time)}</div>
              </>
            ) : (
              <div className="text-ink-3">{t.card.ongoing}</div>
            )}
          </div>
        </div>

        {/* audit 07.12: the threshold once per card — here, unless the "Потрібно від $X" badge above already says it */}
        {entryTxt && !bigShown && !isFarm && <div className={`mt-1.5 font-mono text-xs font-bold ${need! > BIG_ENTRY_USD ? "text-amber" : "text-ink-3"}`}>{entryTxt}</div>}
        {/* stackable with other promos on this exchange (audit 12.11): opens a short list right in the card */}
        {combos && combos.length > 0 && (
          <ComboPanel lang={lang} why={combos[0].why} ownUsd={realOf(p)}
            items={combos.map(({ p: q }) => ({ id: q.id, href: withBase(`/${lang}/p/${slugOf(q)}/`), title: titleOf(q, lang) ?? q.title, usd: realOf(q), left: q.endsAt ? duration(q.endsAt - now, t.time) : undefined }))} />
        )}
        {/* 07.11 user: every link first leads to the short explanation page; the exchange link lives there */}
        <div className="relative z-10 mt-4 grid">
          <a href={href} className="btn btn-ghost">
            {MORE[lang]}
            {/* audit 23.11: "↗" read as an external link — this one opens our own explanation page */}
            <svg className="size-3.5 transition-transform group-hover:translate-x-0.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
          </a>
        </div>
        {m.source && (
          <div className="mt-3 text-xs font-medium text-ink-3">
            {t.card.via}: {m.source}{m.confirmed ? ` · ✓ ${t.card.confirmed}` : ""}
          </div>
        )}
      </div>
    </article>
  );
}

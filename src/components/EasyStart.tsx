import Link from "next/link";
import type { Promo } from "@/lib/types";
import type { Locale } from "@/lib/i18n";
import { isTrulyEasy } from "@/lib/level";
import { geoAllowed } from "@/lib/geo";
import { slugOf } from "@/lib/slug";
import { compactUsd, money, noEmoji, num, shortDate } from "@/lib/format";
import { listTitle } from "@/lib/titletpl";
import { getPromos } from "@/lib/promos";
import { VenueLogo } from "./VenueLogo";
import { AutoTerms } from "./AutoTerms";
import type { EarnOffer } from "@/lib/earn";
import { bestFlexUsdt } from "./EasyEarn";
import { VENUES, venueOf } from "@/config/site";

/**
 * "Найпростіше для новачка" (owner 27.11: "сайт для не розуміючих людей зрозумілий?") — up to 4 easy exchange offers right
 * under the hero, each with one line of what to do. Easy = bonus / Earn on a centralised exchange, already running, open
 * to Ukraine on the uk page, with a real estimate.
 * audit 07.12 (wave 0, truth): the block showed Bitget Dual Investment and a KuCoin promo with a futures step under "no
 * futures, no complicated setups". Now only a sign-up / deposit bonus or a flexible stablecoin Earn whose steps and rules
 * pass isTrulyEasy() (src/lib/level.ts); with none, one honest card: "USDT in flexible Earn". The same block is on /learn/
 * and step 6 of "Старт з нуля" points to it.
 * audit 07.12 (wave 2): «Можна почати сьогодні» — exactly 3 cards, each "what to do → how much → until when", right under
 * the hero (the top of the first card is on the first phone screen). Truly easy promos first; the free places go to the
 * best flexible USDT Earn rates (real exchange data, the same pick as EasyEarn on /learn/) when `offers` is given, and
 * the honest "USDT у гнучкий Earn" card closes the row when there is still room.
 */
const TX: Record<Locale, {
  h: string; sub: string; subEarn: string; subNone: string; upTo: string; get: (x: string) => string; apr: (x: string) => string; how: string;
  doDep: (a: string) => string; doFree: string; doEarn: string; doBonus: string;
  until: (d: string) => string; noEnd: string; noDate: string; per: (x: string) => string; rate: (x: string) => string;
  fbTitle: string; fbText: string; fbGet: string; fbHow: string;
}> = {
  uk: {
    h: "Можна почати сьогодні", upTo: "до ", sub: "Бонуси за реєстрацію чи депозит і гнучкий Earn: без ф'ючерсів, розіграшів і сум понад $1 000.",
    subEarn: "Найпростіший старт — USDT у гнучкий Earn: відсотки щодня, забрати можна будь-коли.",
    subNone: "Зараз немає акцій, які ми можемо чесно назвати простими. Найпростіший крок на старті — покласти USDT у гнучкий Earn.",
    get: (x) => `реально ≈ ${x}`, apr: (x) => `${x}% річних`, how: "Як отримати →",
    doDep: (a) => `Зареєструватися + покласти ${a}`, doFree: "Зареєструватися — без вкладень", doEarn: "Покласти USDT у гнучкий Earn", doBonus: "Зареєструватися + виконати умову бонусу",
    until: (d) => `до ${d}`, noEnd: "постійна, без кінцевої дати", noDate: "строк не вказано", per: (x) => `$1 000 → ≈ +$${x} за місяць`, rate: (x) => `${x}% річних`,
    fbTitle: "Покласти USDT у гнучкий Earn", fbText: "Як депозит у банку: відсотки капають щодня, забрати можна будь-коли. Ставки бірж — на одній сторінці.", fbGet: "забрати можна будь-коли", fbHow: "Порівняти ставки →",
  },
  en: {
    h: "You can start today", upTo: "up to ", sub: "Sign-up or deposit bonuses and flexible Earn: no futures, no lucky draws, nothing over $1,000.",
    subEarn: "The easiest start is USDT in flexible Earn: interest every day, withdraw any time.",
    subNone: "There is no promo right now we can honestly call simple. The easiest first step: put USDT into flexible Earn.",
    get: (x) => `realistic ≈ ${x}`, apr: (x) => `${x}% a year`, how: "How to get it →",
    doDep: (a) => `Sign up + deposit ${a}`, doFree: "Sign up — no deposit", doEarn: "Put USDT into flexible Earn", doBonus: "Sign up + meet the bonus condition",
    until: (d) => `until ${d}`, noEnd: "ongoing, no end date", noDate: "no end date given", per: (x) => `$1,000 → ≈ +$${x} a month`, rate: (x) => `${x}% a year`,
    fbTitle: "Put USDT into flexible Earn", fbText: "Like a bank deposit: interest every day, withdraw any time. Exchange rates side by side on one page.", fbGet: "withdraw any time", fbHow: "Compare rates →",
  },
  ru: {
    h: "Можно начать сегодня", upTo: "до ", sub: "Бонусы за регистрацию или депозит и гибкий Earn: без фьючерсов, розыгрышей и сумм больше $1 000.",
    subEarn: "Самый простой старт — USDT в гибкий Earn: проценты каждый день, забрать можно в любой момент.",
    subNone: "Сейчас нет акций, которые мы можем честно назвать простыми. Самый простой шаг на старте — положить USDT в гибкий Earn.",
    get: (x) => `реально ≈ ${x}`, apr: (x) => `${x}% годовых`, how: "Как получить →",
    doDep: (a) => `Зарегистрироваться + положить ${a}`, doFree: "Зарегистрироваться — без вложений", doEarn: "Положить USDT в гибкий Earn", doBonus: "Зарегистрироваться + выполнить условие бонуса",
    until: (d) => `до ${d}`, noEnd: "постоянная, без даты окончания", noDate: "срок не указан", per: (x) => `$1 000 → ≈ +$${x} в месяц`, rate: (x) => `${x}% годовых`,
    fbTitle: "Положить USDT в гибкий Earn", fbText: "Как депозит в банке: проценты каждый день, забрать можно в любой момент. Ставки бирж — на одной странице.", fbGet: "забрать можно в любой момент", fbHow: "Сравнить ставки →",
  },
};

const CARDS = 3;
const CLOCK = <svg className="size-4 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm.75-12.25a.75.75 0 0 0-1.5 0V10c0 .2.08.39.22.53l2.5 2.5a.75.75 0 1 0 1.06-1.06l-2.28-2.28V5.75Z" clipRule="evenodd" /></svg>;

export async function EasyStart({ promos, lang, now, offers }: { promos: Promo[]; lang: Locale; now: number; offers?: EarnOffer[] }) {
  // the AI steps (all languages) and the English rules — what the promo page shows as "what to do"
  const { faq, details } = await getPromos().catch(() => ({ faq: undefined, details: undefined }));
  const stepsOf = (p: Promo) => { const f = faq?.[p.id]; return f ? [...f.en.steps, ...f.uk.steps, ...f.ru.steps] : []; };
  const rulesOf = (p: Promo) => { const d = details?.[p.id]; return d ? [...d.facts.map((x) => x.text), ...d.blocks.slice(0, 60).map((b) => b.x)] : []; };
  const net = (p: Promo) => p.meta?.value?.net ?? 0;
  const apr = (p: Promo) => (p.meta?.aprStable !== undefined ? Math.min(p.meta.aprStable, p.meta.aprPct ?? Infinity) : p.meta?.aprPct ?? p.meta?.value?.apr);
  const list = promos
    .filter((p) => p.venue.kind === "cex" && !p.sponsored
      && !(p.startsAt && p.startsAt > now) && !(p.endsAt && p.endsAt < now)
      && (lang !== "uk" || geoAllowed(p, "ua")) && !p.meta?.audience
      // audit 27.11 (night): MEXC "Share $10M — win a gold bar" (a lucky draw, conf low) showed as "реально ≈ $417"
      && p.meta?.value?.conf !== "low" && p.meta?.value?.basis !== "chance" && !p.meta?.value?.unsure
      && (p.category === "earn" ? apr(p) !== undefined : net(p) >= 3)
      && isTrulyEasy(p, stepsOf(p), rulesOf(p)))
    .sort((a, b) => Number(!!b.meta?.forNew) - Number(!!a.meta?.forNew) || net(b) - net(a))
    .slice(0, CARDS);
  // free places: the best flexible USDT Earn per exchange (not an exchange whose Earn promo is already a card)
  const taken = new Set(list.filter((p) => p.category === "earn").map((p) => p.venue.id));
  const earn = offers ? bestFlexUsdt(offers).filter((o) => !taken.has(o.exchange)).slice(0, CARDS - list.length) : [];
  const fallback = list.length + earn.length < CARDS;
  const T = TX[lang];
  const doLine = (p: Promo) => {
    const m = p.meta ?? {};
    if (p.category === "earn") return T.doEarn;
    if (m.noDeposit) return T.doFree;
    if (m.minEntry?.kind === "deposit") return T.doDep(money(m.minEntry.amount, m.minEntry.unit === "USD" ? "USD" : m.minEntry.unit, lang));
    return T.doBonus;
  };
  const untilOf = (p: Promo) => (p.endsAt ? T.until(shortDate(p.endsAt, lang)) : p.evergreen ? T.noEnd : T.noDate);
  return (
    <section data-easy="" aria-labelledby="easy-h" className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 md:pt-8">
      <div className="rounded-2xl border border-lime/25 bg-lime/[0.04] p-4 sm:p-6">
        <h2 id="easy-h" className="font-display text-xl font-semibold tracking-tight sm:text-2xl">{T.h}</h2>
        <p className="mt-1 max-w-2xl text-sm text-ink-2"><AutoTerms text={list.length ? T.sub : earn.length ? T.subEarn : T.subNone} lang={lang} /></p>
        {/* what to do → how much → until when; one lime figure per card */}
        <div className="mt-3 grid grid-cols-1 gap-3 sm:mt-4 md:grid-cols-3">
          {list.map((p) => (
            <Link key={p.id} href={`/${lang}/p/${slugOf(p)}`} className="card flex flex-col gap-1.5 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-ink-2"><VenueLogo v={p.venue} size={24} rounded="rounded-md" />{p.venue.name}</div>
              <div className="text-base font-bold leading-snug text-ink"><AutoTerms text={doLine(p)} lang={lang} /></div>
              {/* audit 05.12: an untranslated KuCoin headline showed on /uk/ and /ru/ — the structured title in the reader's language */}
              <div className="line-clamp-2 text-sm leading-snug text-ink-2">{noEmoji(listTitle(p, lang))}</div>
              <div className="font-mono text-base font-bold text-lime">{p.category === "earn" ? T.apr(`${p.meta?.aprUpTo ? T.upTo : ""}${num(apr(p)!, lang)}`) : T.get(compactUsd(net(p), lang))}</div>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-1 text-sm">
                <span className="inline-flex items-center gap-1.5 text-ink-2">{CLOCK}{untilOf(p)}</span>
                <span className="shrink-0 font-bold text-ink-3">{T.how}</span>
              </div>
            </Link>
          ))}
          {earn.map((o) => (
            <Link key={o.exchange} href={`/${lang}/earn/?coin=USDT&type=flexible&ex=${o.exchange}`} className="card flex flex-col gap-1.5 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-ink-2"><VenueLogo v={venueOf(o.exchange)} size={24} rounded="rounded-md" />{VENUES[o.exchange].name}</div>
              <div className="text-base font-bold leading-snug text-ink"><AutoTerms text={T.doEarn} lang={lang} /></div>
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-mono text-base font-bold text-lime">{T.per(num(o.month, lang, 1))}</span>
                <span className="text-sm text-ink-2">{T.rate(num(Math.round(o.rate * 10) / 10, lang, 1))}</span>
              </div>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-1 text-sm">
                <span className="inline-flex items-center gap-1.5 text-ink-2">{CLOCK}{T.fbGet}</span>
                <span className="shrink-0 font-bold text-ink-3">{T.fbHow}</span>
              </div>
            </Link>
          ))}
          {/* nothing (more) honest to offer: the simplest real thing a beginner can do instead of "anything" */}
          {fallback && (
            <Link href={`/${lang}/earn/?coin=USDT&type=flexible`} className="card flex flex-col gap-1.5 p-4">
              <div className="text-base font-bold text-ink"><AutoTerms text={T.fbTitle} lang={lang} /></div>
              <p className="text-sm leading-snug text-ink-2">{T.fbText}</p>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-1 text-sm">
                <span className="inline-flex items-center gap-1.5 text-ink-2">{CLOCK}{T.fbGet}</span>
                <span className="shrink-0 font-bold text-ink-3">{T.fbHow}</span>
              </div>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

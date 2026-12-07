import Link from "next/link";
import type { Promo } from "@/lib/types";
import type { Locale } from "@/lib/i18n";
import { isTrulyEasy } from "@/lib/level";
import { geoAllowed } from "@/lib/geo";
import { slugOf } from "@/lib/slug";
import { compactUsd, money, noEmoji, num } from "@/lib/format";
import { listTitle } from "@/lib/titletpl";
import { getPromos } from "@/lib/promos";
import { VenueLogo } from "./VenueLogo";
import { AutoTerms } from "./AutoTerms";

/**
 * "Найпростіше для новачка" (owner 27.11: "сайт для не розуміючих людей зрозумілий?") — up to 4 easy exchange offers right
 * under the hero, each with one line of what to do. Easy = bonus / Earn on a centralised exchange, already running, open
 * to Ukraine on the uk page, with a real estimate.
 * audit 07.12 (wave 0, truth): the block showed Bitget Dual Investment and a KuCoin promo with a futures step under "no
 * futures, no complicated setups". Now only a sign-up / deposit bonus or a flexible stablecoin Earn whose steps and rules
 * pass isTrulyEasy() (src/lib/level.ts); with none, one honest card: "USDT in flexible Earn". The same block is on /learn/
 * and step 6 of "Старт з нуля" points to it.
 */
const TX: Record<Locale, {
  h: string; sub: string; subNone: string; upTo: string; get: (x: string) => string; apr: (x: string) => string; how: string;
  doDep: (a: string) => string; doFree: string; doEarn: string; doBonus: string;
  fbTitle: string; fbText: string; fbGet: string; fbHow: string;
}> = {
  uk: {
    h: "Найпростіше для новачка", upTo: "до ", sub: "Лише бонуси за реєстрацію чи депозит і гнучкий Earn: без ф'ючерсів, розіграшів і сум понад $1 000.",
    subNone: "Зараз немає акцій, які ми можемо чесно назвати простими. Найпростіший крок на старті — покласти USDT у гнучкий Earn.",
    get: (x) => `реально ≈ ${x}`, apr: (x) => `${x}% річних`, how: "Як отримати →",
    doDep: (a) => `Зареєструватися + покласти ${a}`, doFree: "Зареєструватися — без вкладень", doEarn: "Покласти USDT у гнучкий Earn", doBonus: "Зареєструватися + виконати умову бонусу",
    fbTitle: "Покласти USDT у гнучкий Earn", fbText: "Як депозит у банку: відсотки капають щодня, забрати можна будь-коли. Ставки бірж — на одній сторінці.", fbGet: "забрати можна будь-коли", fbHow: "Порівняти ставки →",
  },
  en: {
    h: "Easiest for beginners", upTo: "up to ", sub: "Only sign-up or deposit bonuses and flexible Earn: no futures, no lucky draws, nothing over $1,000.",
    subNone: "There is no promo right now we can honestly call simple. The easiest first step: put USDT into flexible Earn.",
    get: (x) => `realistic ≈ ${x}`, apr: (x) => `${x}% a year`, how: "How to get it →",
    doDep: (a) => `Sign up + deposit ${a}`, doFree: "Sign up — no deposit", doEarn: "Put USDT into flexible Earn", doBonus: "Sign up + meet the bonus condition",
    fbTitle: "Put USDT into flexible Earn", fbText: "Like a bank deposit: interest every day, withdraw any time. Exchange rates side by side on one page.", fbGet: "withdraw any time", fbHow: "Compare rates →",
  },
  ru: {
    h: "Проще всего для новичка", upTo: "до ", sub: "Только бонусы за регистрацию или депозит и гибкий Earn: без фьючерсов, розыгрышей и сумм больше $1 000.",
    subNone: "Сейчас нет акций, которые мы можем честно назвать простыми. Самый простой шаг на старте — положить USDT в гибкий Earn.",
    get: (x) => `реально ≈ ${x}`, apr: (x) => `${x}% годовых`, how: "Как получить →",
    doDep: (a) => `Зарегистрироваться + положить ${a}`, doFree: "Зарегистрироваться — без вложений", doEarn: "Положить USDT в гибкий Earn", doBonus: "Зарегистрироваться + выполнить условие бонуса",
    fbTitle: "Положить USDT в гибкий Earn", fbText: "Как депозит в банке: проценты каждый день, забрать можно в любой момент. Ставки бирж — на одной странице.", fbGet: "забрать можно в любой момент", fbHow: "Сравнить ставки →",
  },
};

export async function EasyStart({ promos, lang, now }: { promos: Promo[]; lang: Locale; now: number }) {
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
    .slice(0, 4);
  const T = TX[lang];
  const doLine = (p: Promo) => {
    const m = p.meta ?? {};
    if (p.category === "earn") return T.doEarn;
    if (m.noDeposit) return T.doFree;
    if (m.minEntry?.kind === "deposit") return T.doDep(money(m.minEntry.amount, m.minEntry.unit === "USD" ? "USD" : m.minEntry.unit, lang));
    return T.doBonus;
  };
  return (
    <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
      <div className="rounded-2xl border border-lime/25 bg-lime/[0.04] p-5 sm:p-6">
        <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">🌱 {T.h}</h2>
        <p className="mt-1 max-w-2xl text-sm text-ink-2"><AutoTerms text={list.length ? T.sub : T.subNone} lang={lang} /></p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((p) => (
            <Link key={p.id} href={`/${lang}/p/${slugOf(p)}`} className="card flex flex-col gap-2 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-ink"><VenueLogo v={p.venue} size={24} rounded="rounded-md" />{p.venue.name}</div>
              <div className="line-clamp-3 text-sm leading-snug text-ink-2">{/* audit 05.12: an untranslated KuCoin headline ("Class is in session — And holiday rewards are on the menu!") showed on
                  /uk/ and /ru/ — without a translation the structured title in the reader's language is used */}
              {noEmoji(listTitle(p, lang))}</div>
              {/* audit 07.12: one plain line of what to do */}
              <div className="text-sm font-semibold text-ink"><AutoTerms text={doLine(p)} lang={lang} /></div>
              <div className="mt-auto flex items-end justify-between gap-2 pt-1">
                <span className="font-mono text-sm font-bold text-lime">{p.category === "earn" ? T.apr(`${p.meta?.aprUpTo ? T.upTo : ""}${num(apr(p)!, lang)}`) : T.get(compactUsd(net(p), lang))}</span>
                <span className="text-xs font-bold text-ink-3">{T.how}</span>
              </div>
            </Link>
          ))}
          {/* nothing honest to offer: the simplest real thing a beginner can do instead of "anything" */}
          {!list.length && (
            <Link href={`/${lang}/earn/?coin=USDT&type=flexible`} className="card flex flex-col gap-2 p-4 sm:col-span-2">
              <div className="text-base font-bold text-ink"><AutoTerms text={T.fbTitle} lang={lang} /></div>
              <p className="text-sm leading-snug text-ink-2">{T.fbText}</p>
              <div className="mt-auto flex items-end justify-between gap-2 pt-1">
                <span className="text-sm font-bold text-lime">{T.fbGet}</span>
                <span className="text-xs font-bold text-ink-3">{T.fbHow}</span>
              </div>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

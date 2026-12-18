import Link from "next/link";
import type { Dict, Locale } from "@/lib/i18n";
import type { Promo } from "@/lib/types";
import type { Ended } from "@/lib/archive";
import { geoAllowed } from "@/lib/geo";
import { fixWording } from "@/lib/format";
import { venueOf, VENUES } from "@/config/site";
import { VenueLogo } from "@/components/VenueLogo";
import { PromoCard } from "@/components/PromoCard";

const TX = {
  uk: { badge: "Завершилась", lead: "Ця акція вже закінчилась або біржа її зняла. Сторінка лишається, щоб посилання не вели в нікуди.", rules: "Оголошення на сайті біржі", more: (v: string) => `Зараз у ${v}`, all: "Усі акції", venue: (v: string) => `Усі акції ${v}`, none: "Зараз у цієї біржі немає активних акцій." },
  en: { badge: "Ended", lead: "This promo has ended or the exchange took it down. The page stays so shared links still work.", rules: "Announcement on the exchange", more: (v: string) => `Live on ${v} now`, all: "All promos", venue: (v: string) => `All ${v} promos`, none: "This exchange has no live promos right now." },
  ru: { badge: "Завершилась", lead: "Эта акция уже закончилась или биржа её сняла. Страница остаётся, чтобы ссылки не вели в никуда.", rules: "Объявление на сайте биржи", more: (v: string) => `Сейчас у ${v}`, all: "Все акции", venue: (v: string) => `Все акции ${v}`, none: "Сейчас у этой биржи нет активных акций." },
} as const;

// 19.12 (owner): "how did it go" — what we showed while it ran, rules changes, the exchange's own results post
const OUT = {
  uk: { h: "Підсумок акції", ad: "Рекламували", real: "Наша оцінка на людину", rough: "груба", ran: "Була на сайті", ended: "Дата завершення", ch: "Умови змінювалися", chNo: "змін у правилах не помітили", chN: (n: number, d: string) => `${n} раз(и), востаннє ${d}`, pay: "Оголошення біржі про підсумки", payNo: "ще не знайшли — шукаємо в каналі біржі 60 днів після завершення", byName: "знайдено за назвою — перевірте, що це саме ця акція", got: "Скільки реально отримала одна людина, біржі не публікують — ми показуємо лише свою оцінку." },
  en: { h: "How it went", ad: "Advertised", real: "Our per-person estimate", rough: "rough", ran: "On the site", ended: "End date", ch: "Rules changed", chNo: "we saw no changes in the rules", chN: (n: number, d: string) => `${n} time(s), last on ${d}`, pay: "Exchange's results post", payNo: "not found yet — we watch the exchange's channel for 60 days after the end", byName: "matched by name — check that it is this promo", got: "Exchanges don't publish what each person actually got — this is only our estimate." },
  ru: { h: "Итог акции", ad: "Рекламировали", real: "Наша оценка на человека", rough: "грубая", ran: "Была на сайте", ended: "Дата окончания", ch: "Условия менялись", chNo: "изменений в правилах не заметили", chN: (n: number, d: string) => `${n} раз(а), последний ${d}`, pay: "Объявление биржи об итогах", payNo: "пока не нашли — ищем в канале биржи 60 дней после окончания", byName: "найдено по названию — проверьте, что это именно эта акция", got: "Сколько реально получил один человек, биржи не публикуют — мы показываем только свою оценку." },
} as const;
const day = (ts: number, lang: Locale) => new Date(ts).toLocaleDateString(lang === "en" ? "en-GB" : lang === "ru" ? "ru-RU" : "uk-UA", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Kyiv" });

function Outcome({ e, lang }: { e: Ended; lang: Locale }) {
  const O = OUT[lang];
  if (!e.firstSeen) return null;   // recorded before 19.12 — nothing to show
  const rows: Array<[string, React.ReactNode]> = [];
  if (e.ad) rows.push([O.ad, e.ad]);
  if (e.real) rows.push([O.real, <>≈ ${e.real}{e.conf === "low" ? ` (${O.rough})` : ""}</>]);
  rows.push([O.ran, `${day(e.firstSeen, lang)} — ${day(e.lastSeen, lang)}`]);
  if (e.endsAt) rows.push([O.ended, day(e.endsAt, lang)]);
  rows.push([O.ch, e.changes?.length ? <span className="text-amber">{O.chN(e.changes.length, day(e.changes[e.changes.length - 1], lang))}</span> : O.chNo]);
  rows.push([O.pay, e.payout
    ? <><a href={e.payout.url} target="_blank" rel="noopener nofollow" className="font-bold text-ink underline decoration-line-2 underline-offset-4">{e.payout.head || e.payout.url} ↗</a> · {day(e.payout.at, lang)}{e.payout.by === "name" && <span className="block text-ink-3">{O.byName}</span>}</>
    : <span className="text-ink-3">{O.payNo}</span>]);
  return (
    <section className="mt-8 rounded-2xl border border-line bg-white/[0.02] p-5" data-ended="outcome">
      <h2 className="text-base font-bold text-ink">{O.h}</h2>
      <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-[13rem_1fr]">
        {rows.map(([k, v]) => <div key={k} className="contents"><dt className="font-bold text-ink-3">{k}</dt><dd className="text-ink-2">{v}</dd></div>)}
      </dl>
      <p className="mt-3 text-sm text-ink-3">{O.got}</p>
    </section>
  );
}

/** Page of a promo that is no longer live (audit 23.11: these were 404). */
export function EndedPromo({ e, lang, t, live, now }: { e: Ended; lang: Locale; t: Dict; live: Promo[]; now: number }) {
  const T = TX[lang];
  const v = venueOf(e.venue);
  const title = lang === "en" ? e.title : (e.titles[lang] ?? fixWording(e.title, lang));   // an untranslated title still gets «Lucky Draw»
  const same = live.filter((p) => p.venue.id === e.venue && (lang !== "uk" || geoAllowed(p, "ua"))).slice(0, 6);
  return (
    <main className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6">
      <nav className="flex flex-wrap items-center gap-2 text-sm font-bold text-ink-3">
        <Link href={`/${lang}/promos/`} className="inline-flex min-h-10 items-center hover:text-ink">← {T.all}</Link>
      </nav>
      <header className="mt-6 flex flex-col gap-6 md:flex-row md:items-start">
        <VenueLogo v={v} size={56} />
        <div className="min-w-0 flex-1">
          <span className="inline-flex rounded-md bg-white/5 px-2 py-0.5 text-sm font-bold text-ink-3">{/* audit 07.12 (wave 3): 14px badge */}{T.badge}</span>
          <h1 className="mt-2 break-words text-[1.5rem] font-bold leading-snug text-ink-2 sm:text-3xl">{title}</h1>
          <p className="mt-3 max-w-2xl text-ink-2">{T.lead}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            {VENUES[e.venue] && <Link href={`/${lang}/v/${e.venue}`} className="btn btn-primary h-11 px-5">{T.venue(v.name)}</Link>}
            <a href={e.url} target="_blank" rel="noopener nofollow" className="btn btn-ghost h-11 px-5">{T.rules} ↗</a>
          </div>
        </div>
      </header>
      <Outcome e={e} lang={lang} />
      <section className="mt-12">
        <h2 className="text-2xl font-bold tracking-tight">{T.more(v.name)}</h2>
        {same.length ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {same.map((p, i) => <PromoCard key={p.id} p={p} t={t} lang={lang} now={now} index={i} />)}
          </div>
        ) : <p className="mt-3 text-ink-3">{T.none} <Link href={`/${lang}/promos/`} className="font-bold text-ink underline-offset-2 hover:underline">{T.all} →</Link></p>}
      </section>
    </main>
  );
}

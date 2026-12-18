import { alt, withOg } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLocale, type Locale } from "@/lib/i18n";
import { PageHeader } from "@/components/PageHeader";
import { withBase } from "@/lib/base";
import { Footer } from "@/components/Sections";
import { SITE } from "@/config/site";
import { ProModules } from "@/components/ProModules";
import { ProWaitlist } from "@/components/ProWaitlist";
import { adMaxIn, currentDeal } from "@/lib/deal";

/**
 * PRO preview (16.12, second audit §4 + homepage brief §7). PRO does NOT exist yet: no accounts, no payments, no alerts.
 * This page says exactly that — what is free and working today, what PRO is planned to add, and the price hypothesis.
 * The only call to action is following the Telegram channel. Nothing here takes money or pretends to.
 */
type Row = [string, string, string];   // feature · FREE · PRO
const T: Record<Locale, {
  title: string; sub: string; status: string;
  cmpTitle: string; cols: [string, string, string]; rows: Row[];
  priceTitle: string; price: string; priceNote: string; cta: string; ctaNote: string;
}> = {
  uk: {
    title: "PromoRadar PRO", sub: "Персональний радар бонусів для тих, хто не хоче пропустити вигідну акцію.",
    status: "PRO ще в розробці: оплати, акаунтів і сповіщень поки немає. Нижче — що вже працює безкоштовно і що плануємо.",
    cmpTitle: "FREE і PRO", cols: ["Можливість", "FREE", "PRO (план)"],
    rows: [
      ["Усі акції, умови й ризики", "✓", "✓"], ["Вибір країни", "✓", "✓ + лише підтверджені"], ["Збережені акції", "✓ у браузері", "✓ на всіх пристроях"],
      ["Калькулятор", "базовий", "3 сценарії"], ["Календар", "✓", "персональний"], ["Сповіщення", "—", "✓"], ["Персональний радар", "базовий: «Мій радар» у браузері", "✓ + сповіщення"], ["Історія змін умов", "—", "✓"],
    ],
    priceTitle: "Орієнтовна ціна", price: "$9.99 / місяць або $79.99 / рік", priceNote: "Це гіпотеза, PRO ще не продається. Базовий каталог залишиться безкоштовним.",
    cta: "Стежити за запуском у Telegram", ctaNote: "Напишемо в каналі, коли PRO буде готовий.",
  },
  en: {
    title: "PromoRadar PRO", sub: "A personal bonus radar for people who don't want to miss a good promo.",
    status: "PRO is in development: there are no payments, accounts or alerts yet. Below is what already works for free and what is planned.",
    cmpTitle: "FREE vs PRO", cols: ["Feature", "FREE", "PRO (planned)"],
    rows: [
      ["All promos, terms and risks", "✓", "✓"], ["Country filter", "✓", "✓ + confirmed only"], ["Saved promos", "✓ in this browser", "✓ on all devices"],
      ["Calculator", "basic", "3 scenarios"], ["Calendar", "✓", "personal"], ["Alerts", "—", "✓"], ["Personal radar", "basic: \"My radar\" in this browser", "✓ + alerts"], ["Terms change history", "—", "✓"],
    ],
    priceTitle: "Price hypothesis", price: "$9.99 / month or $79.99 / year", priceNote: "A hypothesis — PRO is not on sale. The basic catalog stays free.",
    cta: "Follow the launch on Telegram", ctaNote: "We'll post in the channel when PRO is ready.",
  },
  ru: {
    title: "PromoRadar PRO", sub: "Персональный радар бонусов для тех, кто не хочет пропустить выгодную акцию.",
    status: "PRO ещё в разработке: оплаты, аккаунтов и уведомлений пока нет. Ниже — что уже работает бесплатно и что планируем.",
    cmpTitle: "FREE и PRO", cols: ["Возможность", "FREE", "PRO (план)"],
    rows: [
      ["Все акции, условия и риски", "✓", "✓"], ["Выбор страны", "✓", "✓ + только подтверждённые"], ["Сохранённые акции", "✓ в браузере", "✓ на всех устройствах"],
      ["Калькулятор", "базовый", "3 сценария"], ["Календарь", "✓", "персональный"], ["Уведомления", "—", "✓"], ["Персональный радар", "базовый: «Мой радар» в браузере", "✓ + уведомления"], ["История изменений условий", "—", "✓"],
    ],
    priceTitle: "Ориентировочная цена", price: "$9.99 / месяц или $79.99 / год", priceNote: "Это гипотеза, PRO ещё не продаётся. Базовый каталог останется бесплатным.",
    cta: "Следить за запуском в Telegram", ctaNote: "Напишем в канале, когда PRO будет готов.",
  },
};

type Params = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return withOg({ alternates: alt(lang, "/pro"), title: `${T[lang].title} — ${T[lang].sub}`, description: T[lang].status });
}

const EX: Record<Locale, { title: string; note: string; alertCap: string; alertHead: string; ad: string; real: string; ends: string; ua: string;
  uaVal: Record<"yes" | "conditions" | "unknown", string>; open: string; radarCap: string; radar: Array<[string, string]>; tryFree: string }> = {
  uk: {
    title: "Як це виглядатиме", note: "Приклад на основі поточної «Акції дня». Сповіщень ще немає — це макет, а не працююча функція.",
    alertCap: "Приклад сповіщення в Telegram", alertHead: "Нова акція для вас", ad: "Реклама", real: "Реально", ends: "До", ua: "Україна",
    uaVal: { yes: "доступна", conditions: "з умовами", unknown: "не вказано в правилах" }, open: "Повний розрахунок",
    radarCap: "Приклад налаштувань радара", radar: [["Країна", "Україна"], ["Біржі", "Binance, Bybit, Biconomy"], ["Типи", "Бонуси, треба торгувати"], ["Мінімум реально", "від $10"], ["Ф'ючерси", "так, з малою сумою"]],
    tryFree: "Базова версія вже безкоштовно — «Мій радар»",
  },
  en: {
    title: "What it will look like", note: "An example based on the current «Promo of the day». There are no alerts yet — this is a mock-up, not a working feature.",
    alertCap: "Example Telegram alert", alertHead: "A new promo for you", ad: "Advertised", real: "Realistic", ends: "Until", ua: "Ukraine",
    uaVal: { yes: "available", conditions: "with conditions", unknown: "not stated in the rules" }, open: "Full breakdown",
    radarCap: "Example radar settings", radar: [["Country", "Ukraine"], ["Exchanges", "Binance, Bybit, Biconomy"], ["Types", "Bonuses, trading required"], ["Realistic minimum", "from $10"], ["Futures", "yes, small amounts"]],
    tryFree: "A basic version is free already — \"My radar\"",
  },
  ru: {
    title: "Как это будет выглядеть", note: "Пример на основе текущей «Акции дня». Уведомлений ещё нет — это макет, а не работающая функция.",
    alertCap: "Пример уведомления в Telegram", alertHead: "Новая акция для вас", ad: "Реклама", real: "Реально", ends: "До", ua: "Украина",
    uaVal: { yes: "доступна", conditions: "с условиями", unknown: "не указано в правилах" }, open: "Полный расчёт",
    radarCap: "Пример настроек радара", radar: [["Страна", "Украина"], ["Биржи", "Binance, Bybit, Biconomy"], ["Типы", "Бонусы, нужно торговать"], ["Минимум реально", "от $10"], ["Фьючерсы", "да, с малой суммой"]],
    tryFree: "Базовая версия уже бесплатно — «Мой радар»",
  },
};

export default async function ProPage({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang), L = T[lang];
  const X = EX[lang], deal = currentDeal(Date.now());
  return (
    <>
      <main className="mx-auto max-w-5xl px-4 pb-20 pt-10 sm:px-6">
        <PageHeader lang={lang} title={L.title} sub={L.sub} />
        <p className="mt-6 rounded-2xl border border-amber/30 bg-amber/[0.06] px-4 py-3 text-sm font-bold text-amber">{L.status}</p>

        {/* 17.12 (PRO strategy brief): three audiences + five modules, each says what is free today and what is planned */}
        <ProModules lang={lang} />

        {/* 17.12 (phase 3 brief §4): what an alert and the radar would look like — built from the current hand-checked
            «Акція дня», labelled as an example; nothing here is sent to anyone */}
        {deal && (
          <section className="mt-10" aria-labelledby="ex-h">
            <h2 id="ex-h" className="text-xl font-bold">{X.title}</h2>
            <p className="mt-1 text-sm text-ink-3">{X.note}</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <figure className="rounded-2xl border border-line bg-white/[0.02] p-4">
                <figcaption className="text-sm font-bold text-ink-3">{X.alertCap}</figcaption>
                <div className="mt-3 rounded-xl border border-line bg-black/20 p-4 text-sm leading-relaxed">
                  <div className="font-bold text-ink">🔔 {X.alertHead}</div>
                  <div className="mt-1 text-ink">{deal[lang].title}</div>
                  <div className="mt-2 text-ink-2">{X.ad}: <b>{adMaxIn(deal, lang)}</b> · {X.real}: <b className="text-lime">≈ ${deal.real}</b></div>
                  <div className="text-ink-2">{deal.ends && <>{X.ends}: {new Date(deal.ends).toLocaleDateString(lang === "en" ? "en-GB" : lang === "uk" ? "uk-UA" : "ru-RU", { day: "numeric", month: "long", timeZone: "UTC" })}, {new Date(deal.ends).toISOString().slice(11, 16)} UTC · </>}{X.ua}: {X.uaVal[deal.ua]}</div>
                  <a href={withBase(`/${lang}/deal/`)} className="mt-2 inline-flex min-h-10 items-center font-bold text-lime underline">{X.open} →</a>
                </div>
              </figure>
              <figure className="rounded-2xl border border-line bg-white/[0.02] p-4">
                <figcaption className="text-sm font-bold text-ink-3">{X.radarCap}</figcaption>
                <dl className="mt-3 space-y-2 text-sm">
                  {X.radar.map(([k, v]) => (
                    <div key={k} className="flex flex-wrap justify-between gap-2 rounded-lg border border-line px-3 py-2"><dt className="text-ink-3">{k}</dt><dd className="font-bold text-ink">{v}</dd></div>
                  ))}
                </dl>
                <a href={withBase(`/${lang}/my/#radar`)} className="mt-3 inline-flex min-h-10 items-center text-sm font-bold text-ink underline">{X.tryFree} →</a>
              </figure>
            </div>
          </section>
        )}

        <section className="mt-10">
          <h2 className="text-xl font-bold">{L.cmpTitle}</h2>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
            <table className="w-full text-left text-sm">
              <thead className="text-ink-3"><tr>{L.cols.map((c) => <th key={c} scope="col" className="px-4 py-3 font-bold">{c}</th>)}</tr></thead>
              <tbody className="divide-y divide-line">
                {L.rows.map(([f, a, b]) => (
                  <tr key={f}><th scope="row" className="px-4 py-3 font-normal text-ink">{f}</th><td className="px-4 py-3 text-ink-2">{a}</td><td className="px-4 py-3 font-bold text-ink">{b}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <ProWaitlist lang={lang} />

        <section className="mt-10 rounded-2xl border border-line bg-white/[0.02] p-5">
          <h2 className="text-sm font-bold text-ink-3">{L.priceTitle}</h2>
          <p className="mt-1 text-xl font-bold">{L.price}</p>
          <p className="mt-1 text-sm text-ink-3">{L.priceNote}</p>
          <a href={SITE.telegram} target="_blank" rel="noopener" className="btn btn-primary mt-4 h-12 px-6 text-base">{L.cta} ↗</a>
          <p className="mt-2 text-sm text-ink-3">{L.ctaNote}</p>
        </section>
      </main>
      <Footer t={t} fetchedAt={Date.now()} lang={lang} />
    </>
  );
}

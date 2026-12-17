import { alt, withOg } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLocale, type Locale } from "@/lib/i18n";
import { PageHeader } from "@/components/PageHeader";
import { withBase } from "@/lib/base";
import { Footer } from "@/components/Sections";
import { SITE } from "@/config/site";
import { ProWaitlist } from "@/components/ProWaitlist";
import { currentDeal } from "@/lib/deal";

/**
 * PRO preview (16.12, second audit §4 + homepage brief §7). PRO does NOT exist yet: no accounts, no payments, no alerts.
 * This page says exactly that — what is free and working today, what PRO is planned to add, and the price hypothesis.
 * The only call to action is following the Telegram channel. Nothing here takes money or pretends to.
 */
type Row = [string, string, string];   // feature · FREE · PRO
const T: Record<Locale, {
  title: string; sub: string; status: string; freeTitle: string; free: Array<[string, string, string]>;
  planTitle: string; plan: Array<[string, string]>; cmpTitle: string; cols: [string, string, string]; rows: Row[];
  priceTitle: string; price: string; priceNote: string; cta: string; ctaNote: string;
}> = {
  uk: {
    title: "PromoRadar PRO", sub: "Персональний радар бонусів для тих, хто не хоче пропустити вигідну акцію.",
    status: "PRO ще в розробці: оплати, акаунтів і сповіщень поки немає. Нижче — що вже працює безкоштовно і що плануємо.",
    freeTitle: "Уже працює безкоштовно",
    free: [
      ["Каталог з фільтрами", "Тип акції, біржа, без депозиту, для нових, вибір країни.", "/"],
      ["Збережені акції", "Список «Моє» у вашому браузері, до 300 акцій.", "/my/"],
      ["Мій радар", "Оберіть біржі й типи акцій — бачите нове для вас з минулого візиту.", "/my/#radar"],
      ["Календар дедлайнів", "Нагадування в Google Calendar або iPhone / Outlook.", "/calendar/"],
      ["Калькулятор", "Скільки дасть Earn чи Launchpool на вашу суму.", "/calc/"],
      ["Рейтинг бірж", "Де зараз найбільше акцій і вигоди.", "/exchanges/"],
    ],
    planTitle: "Що плануємо в PRO",
    plan: [
      ["Розумні сповіщення", "Email або Telegram: нова акція для вашої країни, зміна умов, дедлайн збереженої акції."],
      ["Персональний радар", "Вкажіть країну, свої біржі, готовність до депозиту й ризику — бачите лише те, що підходить вам."],
      ["Розширені фільтри", "Мінімальна реальна сума, тип нагороди, рівень ризику, лише підтверджена доступність."],
      ["Історія акцій", "Як змінювались сума й умови акції та коли."],
      ["Розширений калькулятор", "Три сценарії (обережний, базовий, оптимістичний) з комісіями та витратами."],
      ["Обране на всіх пристроях", "Синхронізація збережених акцій між телефоном і комп'ютером."],
    ],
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
    freeTitle: "Already free and working",
    free: [
      ["Catalog with filters", "Promo type, exchange, no deposit, new users, your country.", "/"],
      ["Saved promos", "Your \"My\" list in this browser, up to 300 promos.", "/my/"],
      ["My radar", "Pick exchanges and promo types — see what is new for you since your last visit.", "/my/#radar"],
      ["Deadline calendar", "Reminders in Google Calendar or iPhone / Outlook.", "/calendar/"],
      ["Calculator", "What Earn or a Launchpool pays on your amount.", "/calc/"],
      ["Exchange ranking", "Where the most promos and value are right now.", "/exchanges/"],
    ],
    planTitle: "Planned for PRO",
    plan: [
      ["Smart alerts", "Email or Telegram: a new promo for your country, changed terms, a saved promo's deadline."],
      ["Personal bonus radar", "Set your country, exchanges, deposit and risk preferences — see only what fits you."],
      ["Advanced filters", "Minimum realistic amount, reward type, risk level, confirmed availability only."],
      ["Promotion history", "How a promo's amount and terms changed, and when."],
      ["Advanced calculator", "Three scenarios (conservative, base, optimistic) with fees and costs."],
      ["Watchlist on every device", "Saved promos synced between phone and computer."],
    ],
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
    freeTitle: "Уже работает бесплатно",
    free: [
      ["Каталог с фильтрами", "Тип акции, биржа, без депозита, для новых, выбор страны.", "/"],
      ["Сохранённые акции", "Список «Моё» в вашем браузере, до 300 акций.", "/my/"],
      ["Мой радар", "Выберите биржи и типы акций — видите новое для вас с прошлого визита.", "/my/#radar"],
      ["Календарь дедлайнов", "Напоминания в Google Calendar или iPhone / Outlook.", "/calendar/"],
      ["Калькулятор", "Сколько даст Earn или Launchpool на вашу сумму.", "/calc/"],
      ["Рейтинг бирж", "Где сейчас больше всего акций и выгоды.", "/exchanges/"],
    ],
    planTitle: "Что планируем в PRO",
    plan: [
      ["Умные уведомления", "Email или Telegram: новая акция для вашей страны, изменение условий, дедлайн сохранённой акции."],
      ["Персональный радар", "Укажите страну, свои биржи, готовность к депозиту и риску — видите только то, что подходит вам."],
      ["Расширенные фильтры", "Минимальная реальная сумма, тип награды, уровень риска, только подтверждённая доступность."],
      ["История акций", "Как менялись сумма и условия акции и когда."],
      ["Расширенный калькулятор", "Три сценария (осторожный, базовый, оптимистичный) с комиссиями и расходами."],
      ["Избранное на всех устройствах", "Синхронизация сохранённых акций между телефоном и компьютером."],
    ],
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

        <section className="mt-10">
          <h2 className="text-xl font-bold">{L.planTitle}</h2>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {L.plan.map(([h, b]) => (
              <li key={h} className="card p-5 hover:transform-none">
                <h3 className="text-base font-bold">{h}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-2">{b}</p>
              </li>
            ))}
          </ul>
        </section>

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
                  <div className="mt-2 text-ink-2">{X.ad}: <b>{deal.adMax}</b> · {X.real}: <b className="text-lime">≈ ${deal.real}</b></div>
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

        <section className="mt-10">
          <h2 className="text-xl font-bold">{L.freeTitle}</h2>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {L.free.map(([h, b, href]) => (
              <li key={h}>
                <a href={withBase(`/${lang}${href}`)} className="card block h-full p-5">
                  <span className="block text-base font-bold">{h} →</span>
                  <span className="mt-2 block text-sm leading-relaxed text-ink-2">{b}</span>
                </a>
              </li>
            ))}
          </ul>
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

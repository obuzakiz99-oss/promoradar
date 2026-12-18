import type { Locale } from "@/lib/i18n";
import { withBase } from "@/lib/base";
import { HAS_ALERTS } from "@/lib/tgalerts";

/**
 * PRO strategy brief (17.12): one product, three audiences, five modules. Each module says plainly what already works
 * for free today (with a link) and what PRO is planned to add — nothing planned is described as live.
 */
type Aud = { h: string; who: string; gets: string; href: string };
type Mod = { n: string; h: string; now: string; href?: string; plan: string };
// 18.12: once the alerts bot runs (SITE.alertsBot set), module 02 says what it already does for free
const ALERTS_NOW: Record<Locale, string> = {
  uk: "Telegram-бот: нова акція за налаштуваннями «Мого радару» і нагадування за добу до дедлайну.",
  en: "Telegram bot: a new promo matching your «My radar» settings and a reminder a day before a deadline.",
  ru: "Telegram-бот: новая акция по настройкам «Моего радара» и напоминание за сутки до дедлайна.",
};
const T: Record<Locale, { audT: string; audSub: string; aud: Aud[]; modT: string; nowL: string; planL: string; open: string; mods: Mod[] }> = {
  uk: {
    audT: "Для кого PRO", audSub: "Один продукт — оберіть один або кілька сценаріїв у «Моєму радарі».",
    aud: [
      { h: "Користуюся біржами", who: "Маєте акаунти на 2–5 біржах і хочете не пропускати вигідне там, де вже є.", gets: "Earn, бонуси новачкам, лаунчпули й реферали лише ваших бірж.", href: "/my/#radar" },
      { h: "Шукаю бонуси", who: "Збираєте бонуси без депозиту, роздачі й реферальні винагороди.", gets: "Нове без депозиту, роздачі токенів і те, що скоро закінчується.", href: "/my/#radar" },
      { h: "Торгую", who: "Берете участь у торгових змаганнях і бонусах за обсяг.", gets: "Змагання, ф'ючерсні акції, потрібний обсяг і депозит, реальна оцінка після комісій.", href: "/my/#radar" },
    ],
    modT: "П'ять модулів PRO", nowL: "Уже безкоштовно", planL: "У PRO (план)", open: "Відкрити",
    mods: [
      { n: "01", h: "Персональний радар", now: "Біржі, типи акцій, інтереси, тип участі, країна, нове з минулого візиту, «скоро закінчуються».", href: "/my/#radar", plan: "Налаштування на всіх пристроях і персональні рекомендації." },
      { n: "02", h: "Розумні сповіщення", now: "Поки немає. Дедлайни можна додати в календар.", href: "/calendar/", plan: "Telegram і email: нова акція на ваших біржах, дедлайн, зміна умов, нові бонуси без депозиту." },
      { n: "03", h: "Аналітика акції", now: "Реальна оцінка й рекламний максимум, мінімальний депозит, обсяг, ризик, звірка з офіційними правилами.", href: "/promos/", plan: "Оцінка можливості з поясненням кожного фактора, фільтри за мінімальною реальною сумою." },
      { n: "04", h: "Калькулятор бонусу", now: "Earn і Launchpool на вашу суму, комісії за торговий обсяг у картці акції.", href: "/calc/", plan: "Депозит, обсяг, комісії й чистий результат у трьох сценаріях." },
      { n: "05", h: "Збережені й історія", now: "Збережені акції зі статусом участі, заробітком і дедлайнами в календар; сторінки завершених акцій лишаються на сайті.", href: "/my/", plan: "Історія змін умов кожної акції, архів завершених і нагадування про збережені." },
    ],
  },
  en: {
    audT: "Who PRO is for", audSub: "One product — pick one or several use cases in \"My radar\".",
    aud: [
      { h: "I use exchanges", who: "You have accounts on 2–5 exchanges and don't want to miss good offers there.", gets: "Earn, welcome bonuses, launchpools and referrals on your exchanges only.", href: "/my/#radar" },
      { h: "I hunt bonuses", who: "You collect no-deposit bonuses, airdrops and referral rewards.", gets: "New no-deposit offers, airdrops and what ends soon.", href: "/my/#radar" },
      { h: "I trade", who: "You join trading contests and volume-based rewards.", gets: "Contests, futures promos, the volume and deposit needed, a realistic estimate after fees.", href: "/my/#radar" },
    ],
    modT: "Five PRO modules", nowL: "Free today", planL: "In PRO (planned)", open: "Open",
    mods: [
      { n: "01", h: "Personal radar", now: "Exchanges, promo types, interests, how you take part, country, new since last visit, ending soon.", href: "/my/#radar", plan: "Settings on all your devices and personal recommendations." },
      { n: "02", h: "Smart alerts", now: "Not yet. Deadlines can go to your calendar.", href: "/calendar/", plan: "Telegram and email: a new promo on your exchanges, deadlines, changed terms, new no-deposit bonuses." },
      { n: "03", h: "Promo intelligence", now: "Realistic estimate and advertised maximum, minimum deposit, volume, risk, check against the official rules.", href: "/promos/", plan: "An opportunity score with every factor explained, filters by minimum realistic amount." },
      { n: "04", h: "Bonus calculator", now: "Earn and Launchpool on your amount, trading fees for the volume on each promo page.", href: "/calc/", plan: "Deposit, volume, fees and net result in three scenarios." },
      { n: "05", h: "Watchlist & history", now: "Saved promos with participation status, earnings and calendar deadlines; pages of ended promos stay on the site.", href: "/my/", plan: "History of every change in the terms, an archive of ended promos and reminders for saved ones." },
    ],
  },
  ru: {
    audT: "Для кого PRO", audSub: "Один продукт — выберите один или несколько сценариев в «Моём радаре».",
    aud: [
      { h: "Пользуюсь биржами", who: "У вас аккаунты на 2–5 биржах, и вы не хотите пропускать выгодное там, где уже есть.", gets: "Earn, бонусы новичкам, лаунчпулы и рефералы только ваших бирж.", href: "/my/#radar" },
      { h: "Ищу бонусы", who: "Собираете бонусы без депозита, раздачи и реферальные награды.", gets: "Новое без депозита, раздачи токенов и то, что скоро заканчивается.", href: "/my/#radar" },
      { h: "Торгую", who: "Участвуете в торговых соревнованиях и бонусах за объём.", gets: "Соревнования, фьючерсные акции, нужный объём и депозит, реальная оценка после комиссий.", href: "/my/#radar" },
    ],
    modT: "Пять модулей PRO", nowL: "Уже бесплатно", planL: "В PRO (план)", open: "Открыть",
    mods: [
      { n: "01", h: "Персональный радар", now: "Биржи, типы акций, интересы, тип участия, страна, новое с прошлого визита, «скоро заканчиваются».", href: "/my/#radar", plan: "Настройки на всех устройствах и персональные рекомендации." },
      { n: "02", h: "Умные уведомления", now: "Пока нет. Дедлайны можно добавить в календарь.", href: "/calendar/", plan: "Telegram и email: новая акция на ваших биржах, дедлайн, изменение условий, новые бонусы без депозита." },
      { n: "03", h: "Аналитика акции", now: "Реальная оценка и рекламный максимум, минимальный депозит, объём, риск, сверка с официальными правилами.", href: "/promos/", plan: "Оценка возможности с объяснением каждого фактора, фильтры по минимальной реальной сумме." },
      { n: "04", h: "Калькулятор бонуса", now: "Earn и Launchpool на вашу сумму, комиссии за торговый объём в карточке акции.", href: "/calc/", plan: "Депозит, объём, комиссии и чистый результат в трёх сценариях." },
      { n: "05", h: "Сохранённые и история", now: "Сохранённые акции со статусом участия, заработком и дедлайнами в календарь; страницы завершённых акций остаются на сайте.", href: "/my/", plan: "История изменений условий каждой акции, архив завершённых и напоминания о сохранённых." },
    ],
  },
};

export function ProModules({ lang }: { lang: Locale }) {
  const L0 = T[lang];
  const L = HAS_ALERTS ? { ...L0, mods: L0.mods.map((m) => (m.n === "02" ? { ...m, now: ALERTS_NOW[lang], href: "/my/#radar" } : m)) } : L0;
  return (
    <>
      <section className="mt-10" aria-labelledby="aud-h">
        <h2 id="aud-h" className="text-xl font-bold">{L.audT}</h2>
        <p className="mt-1 text-sm text-ink-3">{L.audSub}</p>
        <ul className="mt-4 grid gap-3 md:grid-cols-3">
          {L.aud.map((a) => (
            <li key={a.h}>
              <a href={withBase(`/${lang}${a.href}`)} data-cta={`aud-${a.h}`} className="card block h-full p-5">
                <span className="block text-base font-bold">{a.h} →</span>
                <span className="mt-2 block text-sm leading-relaxed text-ink-2">{a.who}</span>
                <span className="mt-2 block text-sm leading-relaxed text-ink">{a.gets}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="mod-h">
        <h2 id="mod-h" className="text-xl font-bold">{L.modT}</h2>
        <ol className="mt-4 space-y-3">
          {L.mods.map((m) => (
            <li key={m.n} className="rounded-2xl border border-line bg-white/[0.02] p-4 sm:p-5">
              <h3 className="text-base font-bold"><span className="mr-2 font-mono text-ink-3">{m.n}</span>{m.h}</h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <div className="text-sm font-bold text-lime">{L.nowL}</div>
                  <p className="mt-1 text-sm leading-relaxed text-ink-2">{m.now}</p>
                  {m.href && <a href={withBase(`/${lang}${m.href}`)} className="mt-1 inline-flex min-h-10 items-center text-sm font-bold text-ink underline">{L.open} →</a>}
                </div>
                <div>
                  <div className="text-sm font-bold text-amber">{L.planL}</div>
                  <p className="mt-1 text-sm leading-relaxed text-ink-2">{m.plan}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/lib/i18n";
import { alt, withOg } from "@/lib/seo";
import { SITE } from "@/config/site";
import { PageHeader } from "@/components/PageHeader";
import { Footer } from "@/components/Sections";

/** Landing page for people who come from short videos (owner 03.12): three steps and Telegram instead of the long promo list. Not for search.
 *  audit 07.12: the note said "some links are affiliate" while the footer says there are none (config/refs.json is empty) —
 *  it now says the same as the footer; if referral links are ever added, change both. */
type Params = Promise<{ lang: string }>;

const GO = {
  uk: {
    title: "Бонус біржі: брати чи ні?", sub: "Три прості кроки перед тим, як щось робити на біржі.",
    steps: [
      ["Перевір посилання", "Переконайся, що це справжній сайт біржі, а не підробка.", "Перевірити посилання", "/check"],
      ["Прочитай умови", "Гроші чи ваучер? Який депозит і скільки торгувати? Порахуй комісії.", "Як читати умови бонусу", "/learn/a/exchange-signup-bonus"],
      ["Порівняй бонуси", "Подивися, що діє зараз і скільки отримують найімовірніше.", "Дивитися бонуси", "/bonuses"],
    ],
    tg: "Нові акції — у Telegram", note: "Це не фінансова порада. На біржах можна втратити гроші. Ми не використовуємо реферальних посилань і не отримуємо комісій від бірж.",
  },
  en: {
    title: "Exchange bonus: worth taking?", sub: "Three simple steps before you do anything on an exchange.",
    steps: [
      ["Check the link", "Make sure it is the real exchange site, not a fake one.", "Check a link", "/check"],
      ["Read the terms", "Cash or voucher? What deposit and how much trading? Count the fees.", "How to read bonus terms", "/learn/a/exchange-signup-bonus"],
      ["Compare bonuses", "See what is live now and what people most likely get.", "See bonuses", "/bonuses"],
    ],
    tg: "New promos on Telegram", note: "Not financial advice. You can lose money on exchanges. We use no referral links and take no commissions from exchanges.",
  },
  ru: {
    title: "Бонус биржи: брать или нет?", sub: "Три простых шага перед тем, как что-то делать на бирже.",
    steps: [
      ["Проверь ссылку", "Убедись, что это настоящий сайт биржи, а не подделка.", "Проверить ссылку", "/check"],
      ["Прочитай условия", "Деньги или ваучер? Какой депозит и сколько торговать? Посчитай комиссии.", "Как читать условия бонуса", "/learn/a/exchange-signup-bonus"],
      ["Сравни бонусы", "Посмотри, что действует сейчас и сколько получают вероятнее всего.", "Смотреть бонусы", "/bonuses"],
    ],
    tg: "Новые акции — в Telegram", note: "Это не финансовый совет. На биржах можно потерять деньги. Мы не используем реферальных ссылок и не получаем комиссий от бирж.",
  },
} as const;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { ...withOg({ alternates: alt(lang, "/go"), title: GO[lang].title, description: GO[lang].sub }), robots: { index: false, follow: true } };
}

export default async function GoPage({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang), g = GO[lang];
  return (
    <>
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6">
        <PageHeader lang={lang} title={g.title} sub={g.sub} />
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {g.steps.map(([h, p, cta, href], i) => (
            <li key={href} className="flex flex-col rounded-2xl border border-line bg-white/[0.03] p-5">
              <span aria-hidden className="text-3xl font-bold text-ink-3">{i + 1}</span>{/* audit 07.12 (wave 3): step numbers neutral */}
              <h2 className="mt-2 text-xl font-bold">{h}</h2>
              <p className="mt-2 flex-1 text-ink-2">{p}</p>
              <Link href={`/${lang}${href}`} className={`btn ${i === 0 ? "btn-primary" : "btn-ghost"} mt-5 h-12 px-5 text-base`}>{cta}</Link>
            </li>
          ))}
        </ol>
        <a href={SITE.telegram} target="_blank" rel="noopener" className="btn btn-ghost mt-6 h-12 w-full px-6 text-base sm:w-auto">{g.tg}</a>
        <p className="mt-6 max-w-2xl text-sm text-ink-3">{g.note}</p>
      </main>
      <Footer t={t} fetchedAt={Date.now()} lang={lang} />
    </>
  );
}

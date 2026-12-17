import type { Locale } from "@/lib/i18n";
import { PRO } from "@/config/site";

/**
 * PRO early-access form (conversion brief §4, 17.12). The site is static, so the form posts straight to the owner's
 * Brevo form (Brevo stores the address, sends the double opt-in mail and gives every letter an unsubscribe link).
 * Nothing is shown until `PRO.waitlistUrl` holds that form's address — no dead button.
 * Collected: email (required), exchanges and promo types (optional, free text), the consent tick. Nothing else.
 * Brevo side (owner): a form with EMAIL, OPT_IN and two text attributes EXCHANGES and CATEGORIES, double opt-in on.
 */
const T: Record<Locale, { title: string; sub: string; email: string; ex: string; exPh: string; cats: string; catsPh: string; consent: string; send: string; privacy: string }> = {
  uk: {
    title: "Ранній доступ до PRO", sub: "Залиште email — напишемо, коли запрацюють сповіщення. Оплати зараз немає.",
    email: "Email", ex: "Біржі, які вас цікавлять (необов'язково)", exPh: "Binance, Bybit…",
    cats: "Типи акцій (необов'язково)", catsPh: "бонуси, змагання, Earn…",
    consent: "Погоджуюся отримувати листи про запуск PRO і новини PromoRadar. Відписатися можна в кожному листі.",
    send: "Записатися", privacy: "Зберігаємо лише email і ці відповіді, у сервісі розсилок Brevo. Щоб видалити дані — відпишіться або напишіть нам.",
  },
  en: {
    title: "Early access to PRO", sub: "Leave your email — we'll write when alerts go live. Nothing to pay now.",
    email: "Email", ex: "Exchanges you care about (optional)", exPh: "Binance, Bybit…",
    cats: "Promo types (optional)", catsPh: "bonuses, contests, Earn…",
    consent: "I agree to receive emails about the PRO launch and PromoRadar news. Every email has an unsubscribe link.",
    send: "Join the waitlist", privacy: "We keep only your email and these answers, in the Brevo mailing service. To delete them, unsubscribe or write to us.",
  },
  ru: {
    title: "Ранний доступ к PRO", sub: "Оставьте email — напишем, когда заработают уведомления. Оплаты сейчас нет.",
    email: "Email", ex: "Биржи, которые вас интересуют (необязательно)", exPh: "Binance, Bybit…",
    cats: "Типы акций (необязательно)", catsPh: "бонусы, соревнования, Earn…",
    consent: "Согласен получать письма о запуске PRO и новости PromoRadar. Отписаться можно в каждом письме.",
    send: "Записаться", privacy: "Храним только email и эти ответы, в сервисе рассылок Brevo. Чтобы удалить данные — отпишитесь или напишите нам.",
  },
};

export function ProWaitlist({ lang }: { lang: Locale }) {
  if (!PRO.waitlistUrl) return null;
  const L = T[lang];
  const field = "mt-1 h-11 w-full rounded-xl border border-line bg-white/[0.04] px-3 text-base text-ink placeholder:text-ink-3";
  return (
    <section id="waitlist" aria-labelledby="wl-h" className="mt-10 scroll-mt-20 rounded-2xl border border-lime/30 bg-lime/[0.04] p-5">
      <h2 id="wl-h" className="text-xl font-bold">{L.title}</h2>
      <p className="mt-1 text-sm text-ink-2">{L.sub}</p>
      <form method="POST" action={PRO.waitlistUrl} target="_blank" className="mt-4 grid gap-3 sm:max-w-lg" data-track="waitlist">
        <label className="text-sm font-bold">{L.email}
          <input type="email" name="EMAIL" required autoComplete="email" className={field} />
        </label>
        <label className="text-sm font-bold">{L.ex}
          <input type="text" name="EXCHANGES" maxLength={120} placeholder={L.exPh} className={field} />
        </label>
        <label className="text-sm font-bold">{L.cats}
          <input type="text" name="CATEGORIES" maxLength={120} placeholder={L.catsPh} className={field} />
        </label>
        <label className="flex items-start gap-2 text-sm text-ink-2">
          <input type="checkbox" name="OPT_IN" value="1" required className="mt-1 size-4 shrink-0" />
          <span>{L.consent}</span>
        </label>
        {/* Brevo's own honeypot and form language */}
        <input type="text" name="email_address_check" defaultValue="" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <input type="hidden" name="locale" value={lang === "uk" ? "uk" : lang} />
        <button type="submit" className="btn btn-primary h-12 px-6 text-base sm:justify-self-start">{L.send}</button>
        <p className="text-sm text-ink-3">{L.privacy}</p>
      </form>
    </section>
  );
}

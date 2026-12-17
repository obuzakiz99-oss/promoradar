import type { Locale } from "@/lib/i18n";
import type { Promo } from "@/lib/types";
import type { VerifiedRow } from "@/lib/verified-apply";
import notesRaw from "@/config/verified-notes.json";
import { Icon } from "./Icon";

/**
 * «Що ми звірили з офіційними правилами» (stage 2, 17.12): every hand-checked field with where it comes from —
 * a fact with the quote and date, an estimate with how it was calculated, or "not stated". Says plainly that the check
 * was done by Claude (AI) reading the official page, not confirmed by a person, unless the owner confirmed it.
 */
const NOTES = notesRaw as unknown as Record<string, Partial<Record<Locale, string>> & { how?: Partial<Record<Locale, string>> }>;
type L = {
  title: string; sub: string; subOwner: string; f: Record<string, string>; fact: (d: string) => string; owner: string; est: string;
  conf: Record<string, string>; unknown: string; notStated: string; changed: string; expired: (d: string) => string; quote: string;
  how: string; assume: string; source: string; note: string; complete: (n: number) => string; yes: string; no: string;
  form: Record<string, string>; elig: Record<string, string>; months: string[];
};
const T: Record<Locale, L> = {
  uk: {
    title: "Що ми звірили з офіційними правилами", sub: "Поля нижче вручну звірив Claude (ШІ) з офіційною сторінкою правил біржі. Це не підтвердження людиною — якщо біржа змінить умови, діють її правила.",
    subOwner: "Поля нижче звірено з офіційною сторінкою правил біржі.",
    f: { starts: "Початок", ends: "Завершення", adMax: "Максимум (реклама)", pool: "Загальний фонд", winners: "Скільки людей отримає", rewardForm: "Форма нагороди", minDeposit: "Мінімальний депозит", volume: "Потрібний обсяг торгівлі", kyc: "Верифікація (KYC)", forNew: "Лише для нових", ua: "Україна", eu: "ЄС / ЄЕЗ", us: "США", estimate: "Реальна оцінка" },
    fact: (d) => `Звірено з правилами ${d}`, owner: "Підтверджено власником", est: "Оцінка", conf: { high: "висока впевненість", mid: "середня впевненість", low: "низька впевненість" },
    unknown: "Невідомо", notStated: "правила цього не вказують", changed: "Умови змінилися — перевіряємо", expired: (d) => `Перевірено ${d}, потрібна повторна перевірка`,
    quote: "У правилах", how: "Як рахували", assume: "Припущення", source: "Джерело", note: "Примітка редакції", complete: (n) => `Повнота даних: ${n}%`,
    yes: "так", no: "ні", form: { cash: "гроші / токени", voucher: "купон / бонус (не виводиться)", points: "бали", mixed: "змішано" },
    elig: { available: "доступна", conditions: "є умови", unavailable: "недоступна", unknown: "невідомо", review: "потрібна перевірка" },
    months: ["січ.", "лют.", "бер.", "квіт.", "трав.", "черв.", "лип.", "серп.", "вер.", "жовт.", "лист.", "груд."],
  },
  en: {
    title: "What we checked against the official rules", sub: "The fields below were checked by Claude (AI) against the exchange's official rules page. This is not a confirmation by a person — if the exchange changes the terms, its rules apply.",
    subOwner: "The fields below were checked against the exchange's official rules page.",
    f: { starts: "Starts", ends: "Ends", adMax: "Maximum (advertised)", pool: "Total pool", winners: "How many get paid", rewardForm: "Reward form", minDeposit: "Minimum deposit", volume: "Trading volume needed", kyc: "Verification (KYC)", forNew: "New users only", ua: "Ukraine", eu: "EU / EEA", us: "USA", estimate: "Realistic estimate" },
    fact: (d) => `Checked against the rules ${d}`, owner: "Confirmed by the owner", est: "Estimate", conf: { high: "high confidence", mid: "medium confidence", low: "low confidence" },
    unknown: "Unknown", notStated: "the rules don't say", changed: "Terms changed — re-checking", expired: (d) => `Checked ${d}, needs a re-check`,
    quote: "The rules say", how: "How we calculated", assume: "Assumptions", source: "Source", note: "Editor's note", complete: (n) => `Data completeness: ${n}%`,
    yes: "yes", no: "no", form: { cash: "money / tokens", voucher: "coupon / bonus (not withdrawable)", points: "points", mixed: "mixed" },
    elig: { available: "available", conditions: "has conditions", unavailable: "not available", unknown: "unknown", review: "needs checking" },
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  },
  ru: {
    title: "Что мы сверили с официальными правилами", sub: "Поля ниже вручную сверил Claude (ИИ) с официальной страницей правил биржи. Это не подтверждение человеком — если биржа изменит условия, действуют её правила.",
    subOwner: "Поля ниже сверены с официальной страницей правил биржи.",
    f: { starts: "Начало", ends: "Окончание", adMax: "Максимум (реклама)", pool: "Общий фонд", winners: "Сколько человек получит", rewardForm: "Форма награды", minDeposit: "Минимальный депозит", volume: "Нужный объём торговли", kyc: "Верификация (KYC)", forNew: "Только для новых", ua: "Украина", eu: "ЕС / ЕЭЗ", us: "США", estimate: "Реальная оценка" },
    fact: (d) => `Сверено с правилами ${d}`, owner: "Подтверждено владельцем", est: "Оценка", conf: { high: "высокая уверенность", mid: "средняя уверенность", low: "низкая уверенность" },
    unknown: "Неизвестно", notStated: "правила этого не указывают", changed: "Условия изменились — проверяем", expired: (d) => `Проверено ${d}, нужна повторная проверка`,
    quote: "В правилах", how: "Как считали", assume: "Допущения", source: "Источник", note: "Примечание редакции", complete: (n) => `Полнота данных: ${n}%`,
    yes: "да", no: "нет", form: { cash: "деньги / токены", voucher: "купон / бонус (не выводится)", points: "баллы", mixed: "смешано" },
    elig: { available: "доступна", conditions: "есть условия", unavailable: "недоступна", unknown: "неизвестно", review: "нужна проверка" },
    months: ["янв.", "февр.", "мар.", "апр.", "мая", "июн.", "июл.", "авг.", "сент.", "окт.", "нояб.", "дек."],
  },
};
const ORDER = ["estimate", "adMax", "pool", "winners", "rewardForm", "minDeposit", "volume", "kyc", "forNew", "ua", "eu", "us", "starts", "ends"];
const num = (n: number, lang: Locale) => n.toLocaleString(lang === "en" ? "en-US" : lang === "uk" ? "uk-UA" : "ru-RU", { maximumFractionDigits: 2 });

export function VerifiedFacts({ p, lang }: { p: Promo; lang: Locale }) {
  const v = p.meta?.verified;
  if (!v || !v.rows.length) return null;
  const S = T[lang];
  const day = (iso?: string) => { if (!iso) return ""; const d = new Date(iso); return lang === "en" ? `${S.months[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}` : `${d.getUTCDate()} ${S.months[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
  const time = (iso: string) => { const d = new Date(iso); return `${day(iso)}, ${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")} UTC`; };
  const show = (r: VerifiedRow): string | undefined => {
    const x = r.value;
    if (x === null || x === undefined || x === "unknown" || r.status === "unknown") return undefined;
    if (r.k === "ua" || r.k === "eu" || r.k === "us") return S.elig[String(x)] ?? String(x);
    if (r.k === "rewardForm") return S.form[String(x)] ?? String(x);
    if (r.k === "kyc" || r.k === "forNew") return x === true ? S.yes : S.no;
    if (r.k === "starts" || r.k === "ends") return time(String(x));
    if (typeof x === "number") return r.k === "estimate" ? `≈ $${num(x, lang)}` : `${num(x, lang)}${r.unit ? ` ${r.unit}` : ""}`;
    return String(x);
  };
  const badge = (r: VerifiedRow) => {
    if (r.flags.includes("changed")) return <span className="text-amber">{S.changed}</span>;
    if (r.flags.includes("expired")) return <span className="text-amber">{S.expired(day(r.checked))}</span>;
    if (r.status === "estimate") return <span className="text-ink-2">{S.est} · {S.conf[r.confidence ?? "low"]}</span>;
    if (r.status === "unknown" || show(r) === undefined) return <span className="text-ink-3">{S.unknown}</span>;
    if (r.by === "owner") return <span className="text-lime">{S.owner}</span>;
    return <span className="text-ink-2">{S.fact(day(r.checked))}</span>;
  };
  const rows = [...v.rows].filter((r) => r.k !== "starts" || show(r)).sort((a, b) => ORDER.indexOf(a.k) - ORDER.indexOf(b.k));
  const note = NOTES[p.id]?.[lang];
  const owner = rows.some((r) => r.by === "owner");
  return (
    <section id="checked" className="mt-4 scroll-mt-20 rounded-2xl border border-line bg-white/[0.02] px-4 py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-bold"><Icon name="shield" className="size-4 text-ink-3" /> {S.title}</h2>
        <span className="text-sm text-ink-3">{S.complete(v.completeness)}</span>
      </div>
      <p className="mt-1 text-sm leading-relaxed text-ink-3">{owner ? S.subOwner : S.sub}</p>
      {note && <p className="mt-3 rounded-xl border border-amber/30 bg-amber/[0.05] px-3 py-2 text-sm leading-relaxed text-ink"><b>{S.note}:</b> {note}</p>}
      <dl className="mt-3 divide-y divide-line">
        {rows.map((r) => {
          const val = show(r);
          return (
            <div key={r.k} className="grid gap-1 py-2.5 sm:grid-cols-[13rem_1fr] sm:gap-4">
              <dt className="text-sm text-ink-3">{S.f[r.k] ?? r.k}</dt>
              <dd className="min-w-0 text-sm">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <span className={`font-bold ${val ? "text-ink" : "text-ink-3"}`}>{val ?? S.notStated}</span>
                  <span className="text-xs">{badge(r)}</span>
                </div>
                {r.quote && r.status === "fact" && <p className="mt-1 break-words text-xs italic leading-relaxed text-ink-3">{S.quote}: «{r.quote}»</p>}
                {r.status === "estimate" && (() => { const how = lang === "en" ? (r.methodology ? `${r.methodology}${r.assumptions?.length ? ` ${S.assume}: ${r.assumptions.join("; ")}.` : ""}` : undefined) : NOTES[p.id]?.how?.[lang]; return how ? <p className="mt-1 text-xs leading-relaxed text-ink-3">{S.how}: {how}</p> : null; })()}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

import type { Locale } from "@/lib/i18n";
import type { CondChange } from "@/lib/archive";
import type { FactKey } from "@/lib/details";

const T: Record<Locale, { h: (d: string) => string; what: string; was: string; now: string; check: string; many: (n: number) => string }> = {
  uk: { h: (d) => `Умови змінилися ${d}`, what: "Що змінилось", was: "Було (текст біржі в оригіналі)", now: "Стало", check: "Ми перечитуємо правила біржі приблизно раз на 2 дні й порівнюємо ключові пункти. Перед участю звірте з офіційною сторінкою.", many: (n) => `усього змін помічено: ${n}` },
  en: { h: (d) => `The rules changed on ${d}`, what: "What changed", was: "Before (exchange's wording)", now: "Now", check: "We re-read the exchange's rules about every 2 days and compare the key points. Check the official page before you join.", many: (n) => `changes seen in total: ${n}` },
  ru: { h: (d) => `Условия изменились ${d}`, what: "Что изменилось", was: "Было (текст биржи в оригинале)", now: "Стало", check: "Мы перечитываем правила биржи примерно раз в 2 дня и сравниваем ключевые пункты. Перед участием сверьтесь с официальной страницей.", many: (n) => `всего изменений замечено: ${n}` },
};

/** 24.12 (owner's audit brief 2.4): a live promo whose rules' key points differ from an earlier read says so, with the date. */
export function CondChanged({ c, lang, labels, nowFacts, day }: {
  c: CondChange; lang: Locale; labels: Record<FactKey, string>; nowFacts: Array<{ k: FactKey; text: string }>; day: string;
}) {
  const X = T[lang];
  const now = nowFacts.filter((f) => c.keys.includes(f.k));
  // a fact line often carries its own label ("Період акції: …") — no second one in front of it
  const line = (k: FactKey, text: string) => (/^[^:]{2,40}:/.test(text) ? text : `${labels[k]}: ${text}`);
  return (
    <section id="changed" data-track="cond-changed" className="mt-4 rounded-2xl border border-amber/40 bg-amber/[0.06] p-4 sm:p-5">
      <h2 className="text-base font-bold text-ink">⚠ {X.h(day)}{c.n > 1 && <span className="ml-2 text-sm font-normal text-ink-3">· {X.many(c.n)}</span>}</h2>
      {c.keys.length > 0 && <p className="mt-1 text-sm text-ink-2">{X.what}: {c.keys.map((k) => labels[k].toLowerCase()).join(", ")}</p>}
      {c.keys.length > 0 && (c.was.length > 0 || now.length > 0) && (
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer font-bold text-ink-2">{X.was} → {X.now}</summary>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <div><div className="text-xs font-bold uppercase text-ink-3">{X.was}</div><ul className="mt-1 space-y-1 text-ink-3 line-through decoration-ink-3/40 [overflow-wrap:anywhere]">{c.was.map((f, i) => <li key={i}>{line(f.k, f.text)}</li>)}</ul></div>
            <div><div className="text-xs font-bold uppercase text-ink-3">{X.now}</div><ul className="mt-1 space-y-1 text-ink [overflow-wrap:anywhere]">{now.map((f, i) => <li key={i}>{line(f.k, f.text)}</li>)}</ul></div>
          </div>
        </details>
      )}
      <p className="mt-2 text-sm text-ink-3">{X.check}</p>
    </section>
  );
}

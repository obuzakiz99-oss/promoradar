"use client";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { STALE_MIN, staleText } from "./Updated";

const TX: Record<Locale, { upd: (m: string) => string; fresh: (n: number) => string; justNow: string; min: (n: number) => string; hr: (n: number) => string }> = {
  uk: { upd: (m) => `Оновлено ${m}`, fresh: (n) => `${n} нових за добу`, justNow: "щойно", min: (n) => `${n} хв тому`, hr: (n) => `${n} год тому` },
  en: { upd: (m) => `Updated ${m}`, fresh: (n) => `${n} new in 24 h`, justNow: "just now", min: (n) => `${n} min ago`, hr: (n) => `${n} h ago` },
  ru: { upd: (m) => `Обновлено ${m}`, fresh: (n) => `${n} новых за сутки`, justNow: "только что", min: (n) => `${n} мин назад`, hr: (n) => `${n} ч назад` },
};

/** Minutes since `at` on the reader's clock; null until mounted (the server can't know the reader's time). */
function useAge(at: number, every: number): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const i = setInterval(() => setNow(Date.now()), every); return () => clearInterval(i); }, [every]);
  return now === null ? null : Math.round(Math.max(0, now - at) / 60_000);
}

/**
 * audit 07.12 (wave 2): the hero badge "Оновлюється кожні 30 хвилин" and the freshness line under the stats were merged
 * into one small line at the top of the hero: "● Оновлюється кожні 30 хв · оновлено 4 хв тому · 37 нових за добу".
 * The honesty rule stays (audit 07.12, wave 0): once the last build is older than 2 h on the reader's clock the line turns
 * amber and says only "Дані від <дата>, оновлення затримується" — no "every 30 min" promise next to stale data.
 * The age is shown only after mount (the static HTML can't know the reader's time).
 */
/* audit 07.12 (wave 3): neutral live dot (amber when late). */
export function LiveStatus({ at, newDay, lang, text }: { at: number; newDay: number; lang: Locale; text: string }) {
  const T = TX[lang];
  const age = useAge(at, 30_000);
  const stale = age !== null && age > STALE_MIN;
  if (stale) return (
    <p role="status" className="flex items-center gap-2 text-sm font-bold text-amber">
      <span aria-hidden="true">⚠</span>{staleText(at, lang)}
    </p>
  );
  const late = age !== null && age > 90;
  const ago = age === null ? "" : age < 1 ? T.justNow : age < 90 ? T.min(age) : T.hr(Math.round(age / 60));
  const parts = [text, ...(age !== null ? [T.upd(ago).replace(/^./, (c) => c.toLowerCase())] : []), ...(newDay > 0 ? [T.fresh(newDay)] : [])];
  return (
    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm font-bold text-ink-3">
      <span className="relative flex size-2 shrink-0" aria-hidden="true">
        {!late && <span className="absolute inline-flex size-full animate-ping-slow rounded-full bg-ink-3" />}
        <span className={`relative inline-flex size-2 rounded-full ${late ? "bg-amber" : "bg-ink-2"}`} />
      </span>
      {/* the "·" stays at the end of the part before it, so a wrapped line never starts with a lone dot */}
      {parts.map((x, i) => <span key={i} className="whitespace-nowrap" suppressHydrationWarning>{x}{i < parts.length - 1 && <span aria-hidden="true"> ·</span>}</span>)}
    </p>
  );
}

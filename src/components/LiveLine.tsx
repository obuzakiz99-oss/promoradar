"use client";
import { REFRESH_MIN } from "@/config/refresh";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { STALE_MIN, staleDate, staleText } from "./Updated";

const TX: Record<Locale, { upd: (m: string) => string; fresh: (n: number) => string; next: (m: number) => string; justNow: string; min: (n: number) => string; hr: (n: number) => string }> = {
  uk: { upd: (m) => `Оновлено ${m}`, fresh: (n) => `${n} нових за добу`, next: (m) => `наступне оновлення ≈ через ${m} хв`, justNow: "щойно", min: (n) => `${n} хв тому`, hr: (n) => `${n} год тому` },
  en: { upd: (m) => `Updated ${m}`, fresh: (n) => `${n} new in 24 h`, next: (m) => `next update in ≈ ${m} min`, justNow: "just now", min: (n) => `${n} min ago`, hr: (n) => `${n} h ago` },
  ru: { upd: (m) => `Обновлено ${m}`, fresh: (n) => `${n} новых за сутки`, next: (m) => `следующее обновление ≈ через ${m} мин`, justNow: "только что", min: (n) => `${n} мин назад`, hr: (n) => `${n} ч назад` },
};

/** Minutes since `at` on the reader's clock; null until mounted (the server can't know the reader's time). */
function useAge(at: number, every: number): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const i = setInterval(() => setNow(Date.now()), every); return () => clearInterval(i); }, [every]);
  return now === null ? null : Math.round(Math.max(0, now - at) / 60_000);
}

/** "Updated 4 min ago · 37 new in 24 h · next update in ≈ 26 min" — real numbers from the last build (every 30 min). */
export function LiveLine({ at, newDay, lang }: { at: number; newDay: number; lang: Locale }) {
  const T = TX[lang];
  const age = useAge(at, 30_000);
  const mins = age ?? 0;
  // audit 07.12: past 2 h the hero badge above (LiveKicker) says "оновлення затримується"; this line gives the date, not "79 год тому"
  const ago = mins < 1 ? T.justNow : mins < 90 ? T.min(mins) : mins > STALE_MIN ? staleDate(at, lang) : T.hr(Math.round(mins / 60));
  const next = Math.max(1, REFRESH_MIN - (mins % REFRESH_MIN));
  return (
    <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-ink-3">
      <span className={`size-1.5 rounded-full ${mins > 90 ? "bg-amber" : "bg-lime"}`} />
      <span suppressHydrationWarning>{T.upd(ago)}</span>
      {newDay > 0 && <><span>·</span><span className="text-lime">{T.fresh(newDay)}</span></>}
      {age !== null && mins <= 90 && <><span>·</span><span suppressHydrationWarning>{T.next(next)}</span></>}
    </p>
  );
}

/**
 * The hero badge "Оновлюється кожні 30 хвилин" (audit 07.12): while the data is fresh it keeps the promise; once the
 * last build is older than 2 h on the reader's clock it turns amber and says "Дані від <дата>, оновлення затримується".
 */
export function LiveKicker({ at, lang, text }: { at?: number; lang?: Locale; text: string }) {
  const age = useAge(at ?? 0, 60_000);
  const stale = !!at && !!lang && age !== null && age > STALE_MIN;
  return (
    <span role={stale ? "status" : undefined} className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${stale ? "border-amber/40 bg-amber/10 text-amber" : "border-lime/25 bg-lime/[0.06] text-lime"}`}>
      {stale ? <span aria-hidden="true">⚠</span> : (
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping-slow rounded-full bg-lime" />
          <span className="relative inline-flex size-2 rounded-full bg-lime" />
        </span>
      )}
      {stale ? staleText(at!, lang!) : text}
    </span>
  );
}

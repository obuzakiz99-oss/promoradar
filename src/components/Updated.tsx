"use client";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";

const TXT: Record<Locale, (m: number) => string> = {
  uk: (m) => (m < 1 ? "оновлено щойно" : m < 60 ? `оновлено ${m} хв тому` : `оновлено ${Math.round(m / 60)} год тому`),
  en: (m) => (m < 1 ? "updated just now" : m < 60 ? `updated ${m} min ago` : `updated ${Math.round(m / 60)} h ago`),
  ru: (m) => (m < 1 ? "обновлено только что" : m < 60 ? `обновлено ${m} мин назад` : `обновлено ${Math.round(m / 60)} ч назад`),
};

/**
 * audit 07.12: past this age the data is called late in words, with its date ("оновлено 79 год тому" next to
 * "оновлюється кожні 30 хвилин" read as a broken promise). The site rebuilds every 30 min, so 2 h = several missed runs.
 * The age is counted on the reader's clock against the build time, as before.
 */
export const STALE_MIN = 120;
const STALE: Record<Locale, (d: string) => string> = {
  uk: (d) => `Дані від ${d}, оновлення затримується`,
  en: (d) => `Data from ${d}, the update is delayed`,
  ru: (d) => `Данные от ${d}, обновление задерживается`,
};
/** "4 груд., 18:10" in the reader's own time zone. */
export const staleDate = (at: number, lang: Locale) =>
  new Date(at).toLocaleString(lang === "uk" ? "uk-UA" : lang === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
/** "Дані від 4 груд., 18:10, оновлення затримується". */
export const staleText = (at: number, lang: Locale) => STALE[lang](staleDate(at, lang));

/* audit 07.12 (wave 3): fresh = neutral grey, stale = amber (attention); stays 12px freshness meta */
/** "updated 12 min ago" — green while fresh (site rebuilds every 30 min), amber when the data is getting old. */
export function Updated({ at, lang }: { at: number; lang: Locale }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const i = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(i);
  }, []);
  if (now === null || !at) return null;
  const m = Math.max(0, Math.round((now - at) / 60_000));
  const fresh = m <= 45;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${fresh ? "border-line bg-white/[0.03] text-ink-2" : "border-amber/30 bg-amber/10 text-amber"}`}
      title={new Date(at).toLocaleString()}>
      <span className={`size-1.5 shrink-0 rounded-full ${fresh ? "bg-ink-3" : "bg-amber"}`} />{m > STALE_MIN ? staleText(at, lang) : TXT[lang](m)}
    </span>
  );
}

"use client";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";

const YOURS: Record<Locale, string> = { uk: "ваш час", en: "your time", ru: "ваше время" };

/**
 * 24.12 (owner's audit brief, stage 1 · 1.8): a deadline in UTC alone made people convert it in their head
 * ("25 грудня 04:59 UTC" is 06:59 in Kyiv). The static page keeps UTC; the reader's browser adds its own time
 * next to it, only when its zone is not UTC. Nothing is sent anywhere.
 */
export function LocalTime({ at, lang }: { at: number; lang: Locale }) {
  const [txt, setTxt] = useState<string | null>(null);
  useEffect(() => {
    const d = new Date(at);
    if (d.getTimezoneOffset() === 0) return;
    setTxt(d.toLocaleString(lang === "uk" ? "uk-UA" : lang === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }));
  }, [at, lang]);
  return txt ? <span className="text-ink-2"> ({YOURS[lang]}: {txt})</span> : null;
}

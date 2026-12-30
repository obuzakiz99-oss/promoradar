"use client";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { TOOLS } from "@/lib/i18n-tools";
import { withBase } from "@/lib/base";
import { loadTrack, patchTrack, saveTrack, STATUSES, TRACK_EVT, type Status } from "@/lib/track";
import { toggleSaved, useSaved } from "./SaveButton";
import { Select } from "./Select";

const L: Record<Locale, { label: string; none: string; earned: string; expect: string; mine: string; own: string }> = {
  uk: { label: "Моя участь", none: "Моя участь: не відстежую", earned: "Отримав, $", expect: "Очікую, $", mine: "Усі мої акції", own: "Лише у вашому браузері; суму вводите ви, біржа її не підтверджує." },
  en: { label: "My participation", none: "My participation: not tracking", earned: "Received, $", expect: "Expecting, $", mine: "All my promos", own: "Kept in your browser only; you type the amount, the exchange does not confirm it." },
  ru: { label: "Моё участие", none: "Моё участие: не отслеживаю", earned: "Получил, $", expect: "Жду, $", mine: "Все мои акции", own: "Только в вашем браузере; сумму вводите вы, биржа её не подтверждает." },
};

/**
 * 24.12 (owner's audit brief, stage 2 · 2.2): the tracker lived only on «Моє», so few found it. On a promo page the reader
 * sets their status where they read the rules; choosing one also saves the promo (★), which is what «Моє» lists.
 * "Not tracking" removes the status but leaves the ★ as it was.
 */
export function MyStatus({ id, title, venue, lang }: { id: string; title: string; venue: string; lang: Locale }) {
  const T = TOOLS[lang], X = L[lang];
  const saved = useSaved().includes(id);
  const [status, setStatus] = useState<Status | "none">("none");
  const [earned, setEarned] = useState("");
  useEffect(() => {
    const sync = () => { const t = loadTrack()[id]; setStatus(t?.status ?? "none"); setEarned(t?.earned ? String(t.earned) : ""); };
    sync();
    window.addEventListener(TRACK_EVT, sync); window.addEventListener("storage", sync);
    return () => { window.removeEventListener(TRACK_EVT, sync); window.removeEventListener("storage", sync); };
  }, [id]);
  // a saved promo without a record reads as "saved", like on «Моє»
  const shown: Status | "none" = status === "none" && saved ? "saved" : status;

  const set = (v: Status | "none") => {
    const all = loadTrack();
    if (v === "none") { const { [id]: _drop, ...rest } = all; saveTrack(rest); setStatus("none"); return; }
    saveTrack(patchTrack(all, id, { status: v, title, venue }));
    if (!saved) toggleSaved(id);
    setStatus(v);
  };
  const setAmount = (raw: string) => {
    const n = Number(raw.replace(/[^\d.,]/g, "").replace(",", ".")) || 0;
    saveTrack(patchTrack(loadTrack(), id, { earned: n, title, venue }));
  };

  return (
    <div className="flex flex-wrap items-center gap-2" data-track="my-status">
      <div className="min-w-56">
        <Select label={X.label} value={shown} onChange={set} className="h-12 rounded-xl border border-line bg-surface pl-3 pr-2.5 text-sm font-bold text-ink"
          options={[{ value: "none" as const, label: X.none }, ...STATUSES.map((s) => ({ value: s, label: `${X.label}: ${T.status[s]}` }))]} />
      </div>
      {(shown === "waiting" || shown === "done") && (
        <label className="flex items-center gap-2 text-sm text-ink-3">{shown === "waiting" ? X.expect : X.earned}
          <input inputMode="decimal" value={earned} onChange={(e) => setEarned(e.target.value)} onBlur={(e) => setAmount(e.target.value)}
            className="h-12 w-24 rounded-xl border border-line bg-white/[0.03] px-3 font-mono text-sm text-ink focus:border-lime/50 focus:outline-none" />
        </label>
      )}
      {shown !== "none" && <a href={withBase(`/${lang}/my/`)} className="inline-flex min-h-11 items-center text-sm font-bold text-ink-2 underline hover:text-ink">{X.mine} →</a>}
      {shown !== "none" && <p className="w-full text-sm text-ink-3">{X.own}</p>}
    </div>
  );
}

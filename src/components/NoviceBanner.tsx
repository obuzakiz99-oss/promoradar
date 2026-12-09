"use client";
import { setNovice } from "./NoviceToggle";

/* audit 07.12 (wave 3): neutral banner, 14px on phones too */
/** Thin strip under the header, visible only in novice mode (.nov). */
export function NoviceBanner({ text, link, linkLabel, off }: { text: string; link: string; linkLabel: string; off: string }) {
  return (
    <div className="nov border-b border-line bg-white/[0.03]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-2.5 text-sm font-bold text-ink-2 sm:px-6">
        <span className="min-w-0 flex-1">{text}</span>
        <a href={link} className="font-bold text-ink underline decoration-line-2 underline-offset-4 hover:decoration-ink">{linkLabel}</a>
        <button type="button" onClick={() => setNovice(false)} className="text-ink-3 hover:text-ink">{off}</button>
      </div>
    </div>
  );
}

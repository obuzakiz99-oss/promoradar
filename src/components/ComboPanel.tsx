"use client";
import { useState } from "react";
import { COMBO_UI, COMBO_WHY, type ComboWhy } from "@/lib/combos";
import { Icon } from "./Icon";

export interface ComboItem { id: string; href: string; title: string; usd?: number; left?: string }

const usd = (x: number) => (x >= 1e6 ? `$${+(x / 1e6).toFixed(1)}M` : x >= 1e3 ? `$${+(x / 1e3).toFixed(1)}K` : `$${Math.round(x)}`);

/**
 * "Combine with N more" on a promo card (audit 12.11): opens right inside the card — what is shared, the other
 * promos with their value and time left, the combined total — instead of jumping to another page.
 */
/* audit 07.12 (wave 3): teal retired → neutral panel and toggle; 14px text. */
export function ComboPanel({ items, why, ownUsd, lang }: { items: ComboItem[]; why: ComboWhy; ownUsd?: number; lang: "uk" | "en" | "ru" }) {
  const [open, setOpen] = useState(false);
  const U = COMBO_UI[lang];
  const total = (ownUsd ?? 0) + items.reduce((s, x) => s + (x.usd ?? 0), 0);
  return (
    <div className="relative z-10 mt-3">
      <button type="button" onClick={() => setOpen((x) => !x)} aria-expanded={open}
        className={`inline-flex min-h-8 items-center gap-1.5 rounded-lg border px-2.5 text-sm font-bold transition-colors ${open ? "border-line-2 bg-white/10 text-ink" : "border-line-2 text-ink-2 hover:bg-white/5 hover:text-ink"}`}>
        <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 2 10 5-10 5L2 7l10-5Zm-10 10 10 5 10-5M2 17l10 5 10-5" /></svg>
        {U.btn(items.length)}
        <Icon name="chevronDown" className={`size-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="mt-2 rounded-xl border border-line bg-white/[0.03] p-3">
          <p className="text-sm text-ink-2">{U.lead(COMBO_WHY[lang][why])}</p>
          <ul className="mt-2 space-y-1.5">
            {items.map((x) => (
              <li key={x.id}>
                <a href={x.href} className="group flex items-baseline gap-2 rounded-lg px-1.5 py-1 hover:bg-white/5">
                  <span className="min-w-0 flex-1 text-sm font-bold text-ink group-hover:underline">{x.title}</span>
                  {x.usd ? <span className="shrink-0 font-mono text-sm font-bold text-ink">{usd(x.usd)}</span> : null}
                  {x.left ? <span className="shrink-0 font-mono text-sm text-ink-3">{x.left}</span> : null}
                </a>
              </li>
            ))}
          </ul>
          {total > 0 && <p className="mt-2 text-sm font-bold text-ink">{U.sum(usd(total))}</p>}
          <p className="mt-1 text-sm text-ink-3">{U.check}</p>
        </div>
      )}
    </div>
  );
}

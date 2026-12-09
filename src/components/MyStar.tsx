"use client";
import { useSaved } from "./SaveButton";

/** ★ in the header: my saved promos (/my) with a counter — replaces the "Saved" tab of the list (audit 08.11). */
export function MyStar({ href, label }: { href: string; label: string }) {
  const n = useSaved().length;
  return (
    // audit 07.12 (wave 3): 36px → 44px tap target
    <a href={href} title={label} aria-label={label}
      className="relative grid size-11 place-items-center rounded-xl border border-line bg-white/[0.03] text-base text-amber hover:border-line-2">
      ★
      {n > 0 && <span className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-amber px-1 font-sans text-xs font-bold tabular-nums text-on-accent">{n}</span>}
    </a>
  );
}

"use client";
import type { ReactNode } from "react";
import { ROW_NUM } from "./rowtext";

/**
 * audit 07.12 (wave 3, rules 3/7/12): one row for every data list on a phone (earn, dex, launchpools; the unlocks table and
 * the calendar use the same classes in server HTML). 64–72px tall, a 1px divider, logo circle 40px on the left, the name
 * and ONE grey line in the middle, ONE number on the right — always in the same place and colour (lime = what you get,
 * white = anything else). Details (pros / cons, calculator, chart, links) open on tap: the row is a disclosure button
 * with aria-expanded; the panel is rendered only while open.
 */
export function Chevron({ open }: { open?: boolean }) {
  return (
    <svg className={`size-4 shrink-0 text-ink-3 transition-transform ${open ? "rotate-180" : ""}`} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 7.5 5 5 5-5" /></svg>
  );
}

export function OfferRow({ id, logo, name, badge, line, value, valueSub, tone = "text-lime", open, onToggle, tour, actTour, children }: {
  id: string; logo: ReactNode; name: ReactNode; badge?: ReactNode; line?: ReactNode; value: ReactNode; valueSub?: ReactNode; tone?: string;
  open: boolean; onToggle: () => void; tour?: string; actTour?: string; children?: ReactNode;
}) {
  const panel = `row-${id.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
  return (
    <li data-tour={tour} className={open ? "bg-white/[0.02]" : ""}>
      <button type="button" aria-expanded={open} aria-controls={panel} onClick={onToggle}
        className="flex min-h-16 w-full items-center gap-3 px-1 py-3 text-left hover:bg-white/[0.025] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lime">
        {logo}
        <span className="min-w-24 flex-1">
          <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="min-w-0 break-words font-bold text-ink">{name}</span>
            {badge}
          </span>
          {/* one line, cut with «…» when it does not fit — the full text is in the details and stays readable to screen readers */}
          {line && <span className="mt-0.5 block truncate text-sm font-normal leading-snug text-ink-3">{line}</span>}
        </span>
        {/* the number column never takes more than ~40% — a long note («менше мінімуму…») wraps instead of squeezing the name */}
        <span className="max-w-[40%] shrink-0 text-right">
          <span className={`block ${ROW_NUM} ${tone}`}>{value}</span>
          {valueSub && <span className="block text-sm font-normal text-ink-3">{valueSub}</span>}
        </span>
        <span data-tour={actTour} className="-ml-1"><Chevron open={open} /></span>
      </button>
      <div id={panel} hidden={!open} className="px-1 pb-4">{open ? children : null}</div>
    </li>
  );
}

/** A small badge inside a row: grey by default, amber = attention, rose = high risk / ending (rule 2). */
export function RowTag({ tone = "grey", children }: { tone?: "grey" | "amber" | "rose"; children: ReactNode }) {
  const c = tone === "amber" ? "bg-amber/15 text-amber" : tone === "rose" ? "bg-rose/15 text-rose" : "bg-white/[0.06] text-ink-2";
  return <span className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-xs font-bold leading-4 ${c}`}>{children}</span>;
}

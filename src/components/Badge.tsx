import type { ReactNode } from "react";

/**
 * The one badge (audit 08.11, round 3): soft (tinted fill) or outline × semantic tone. Caption size, sentence case,
 * no emoji — every local badge variant goes through this.
 * audit 07.12 (wave 3): colour = meaning. Only warning (amber) and danger (rose) are coloured; accent / success / info
 * render neutral (lime is reserved for the main action and the main number). 14px text, no tiny chips on phones.
 */
export type Tone = "neutral" | "accent" | "success" | "warning" | "danger" | "info";
const SOFT: Record<Tone, string> = {
  neutral: "bg-white/[0.06] text-ink-2", accent: "bg-white/[0.06] text-ink", success: "bg-white/[0.06] text-ink-2",
  warning: "bg-amber/15 text-amber", danger: "bg-rose/15 text-rose", info: "bg-white/[0.06] text-ink-2",
};
const OUTLINE: Record<Tone, string> = {
  neutral: "border-line-2 text-ink-2", accent: "border-line-2 text-ink", success: "border-line-2 text-ink-2",
  warning: "border-amber/40 text-amber", danger: "border-rose/40 text-rose", info: "border-line-2 text-ink-2",
};

export function Badge({ tone = "neutral", variant = "soft", title, className = "", children }: { tone?: Tone; variant?: "soft" | "outline"; title?: string; className?: string; children: ReactNode }) {
  return (
    <span title={title} className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-sm font-bold leading-5 ${variant === "soft" ? SOFT[tone] : `border ${OUTLINE[tone]}`} ${className}`}>
      {children}
    </span>
  );
}

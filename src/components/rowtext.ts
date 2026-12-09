// audit 07.12 (wave 3): shared bits of the one card / row language — plain module (no "use client"), so server pages
// (unlocks, promo cards rendered on the server) and client boards can both use them.

/** «Залишилось 3 д» — one wording for time left on every card and row (rule 9). */
export const LEFT: Record<"uk" | "en" | "ru", (x: string) => string> = { uk: (x) => `Залишилось ${x}`, en: (x) => `${x} left`, ru: (x) => `Осталось ${x}` };
export function leftText(ms: number, t: { d: string; h: string; m: string }): string {
  const m = Math.max(0, Math.floor(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor(m / 60);
  return d >= 1 ? `${d} ${t.d}` : h >= 1 ? `${h} ${t.h}` : `${m} ${t.m}`;
}

/** A list of rows: 1px dividers, no boxes (rule 7). */
export const ROW_LIST = "divide-y divide-line border-y border-line";
/** The one number on the right of a row: Manrope bold, tabular digits, 18px. */
export const ROW_NUM = "font-sans text-lg font-bold leading-tight tabular-nums";

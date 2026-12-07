/**
 * Page tours (components/SiteTour.tsx). One file per page in this folder, a plain module so server pages can pass the
 * steps of their own language to the client tour (the other pages' texts never reach the browser).
 *
 *  sel     — the `data-tour="…"` value of the element to highlight; no sel = a centred card (intro / outro).
 *            A step whose element is missing or invisible (empty table, phone-only/desktop-only block) is skipped.
 *  title   — 2–5 words.
 *  text    — 1–2 short sentences: what this thing is and what the user does with it.
 *  points  — optional list, «Term — what it means» (bold before the dash), only for a column / number that really needs it.
 * audit 07.12 (wave 2): tours were 7–12 steps with up to 6 points each and newcomers skipped them. Now: ≤ 5 steps per tour
 * (what the page is for, where the main number is, what to click, what the risk is), ≤ 3 points per step (the promo page's
 * four-line "Коротко" summary is the one exception), no steps for obvious UI such as a search box or a sort menu.
 * qa/tour.mjs checks the step and point counts.
 */
export type TL = "uk" | "en" | "ru";
export type TourStep = { sel?: string; title: string; text: string; points?: string[] };
export type Tour = { id: string; name: Record<TL, string>; steps: Record<TL, TourStep[]> };

/** What a server page passes to <SiteTour>. */
export const tourOf = (t: Tour, lang: TL) => ({ id: t.id, name: t.name[lang], steps: t.steps[lang] });

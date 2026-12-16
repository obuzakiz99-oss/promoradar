import type { Promo } from "./types";
import { availability, EEA } from "./countries";

/** "any", an ISO 3166-1 alpha-2 code ("UA", "NL"), or the legacy "ua" / "eu" values older pages stored. */
export type Country = string;

/** A promo stays listed unless the rules say this country can't join (16.12: "unknown" and "check" stay, with a label). */
export function geoAllowed(p: Promo, c: Country): boolean {
  if (!c || c === "any") return true;
  if (c === "eu") { const g = p.meta?.geo; return !g?.noEU && !(g && availability(g, "DE") === "no" && availability(g, "FR") === "no"); }
  return availability(p.meta?.geo, c === "ua" ? "UA" : c.toUpperCase(), p.venue.id) !== "no";
}

/** The reader's country, shared by the catalog, the promo page and the score board (localStorage "pr:cc"). */
export const CC_KEY = "pr:cc";
export function readCountry(fallback: Country): Country {
  try {
    const v = localStorage.getItem(CC_KEY);
    if (v && (v === "any" || /^[A-Z]{2}$/.test(v))) return v;
    const old = localStorage.getItem("pr:country");   // before 16.12: any / ua / eu
    if (old === "ua") return "UA";
    if (old === "any") return "any";
  } catch { /* blocked */ }
  return fallback;
}
export function saveCountry(c: Country) {
  try {
    localStorage.setItem(CC_KEY, c);
    // the score board still groups by any / ua / eu
    localStorage.setItem("pr:country", c === "UA" ? "ua" : EEA.includes(c) ? "eu" : "any");
    window.dispatchEvent(new CustomEvent("pr:cc", { detail: c }));
  } catch { /* blocked */ }
}

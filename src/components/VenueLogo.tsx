"use client";
import { useEffect, useRef, useState } from "react";
import type { Venue } from "@/lib/types";

// audit 07.12 (wave 2, a11y): white letters on light brand colours were 2.7–4.5:1 (axe color-contrast on /v/, launchpools,
// dex) — the monogram takes whichever of white / near-black reads better on the brand colour
const lum = (hex: string) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const c = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
export const readableInk = (bg: string | undefined, ink: string | undefined) => {
  const l = bg ? lum(bg) : null;
  if (l === null) return ink;
  return 1.05 / (l + 0.05) >= (l + 0.05) / 0.05 ? "#ffffff" : "#000000";   // #2f6bff: white 4.49, black 4.67
};

/** Logo through our own cached proxy; the brand-coloured monogram shows until the image has actually loaded. */
/** `alts`: more logo URLs tried in order when the previous one fails (coin icons come from several CDNs). */
export function VenueLogo({ v, size = 36, rounded = "rounded-xl", alts = [] }: { v: Pick<Venue, "name" | "logo" | "color" | "ink" | "monogram">; size?: number; rounded?: string; alts?: string[] }) {
  const [state, setState] = useState<"loading" | "ok" | "fail">("loading");
  const [idx, setIdx] = useState(0);
  const list = [v.logo, ...alts].filter((x): x is string => !!x);
  const fail = () => (idx + 1 < list.length ? (setIdx(idx + 1), setState("loading")) : setState("fail"));
  const ref = useRef<HTMLImageElement>(null);
  // the image may finish (or fail) before hydration attaches the handlers
  useEffect(() => {
    const i = ref.current;
    if (i?.complete) { if (i.naturalWidth > 0) setState("ok"); else fail(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);
  const src = list[idx]; // direct CDN logo (works on static hosting too)
  return (
    <span
      className={`relative grid shrink-0 place-items-center overflow-hidden font-display font-bold ring-1 ring-white/10 ${rounded}`}
      style={{ width: size, height: size, background: v.color, color: readableInk(v.color, v.ink), fontSize: Math.max(12, size * 0.32) }}
      aria-hidden="true"
    >
      {size < 26 ? v.monogram.slice(0, 1) : size < 34 ? v.monogram.slice(0, 2) : v.monogram}
      {src && state !== "fail" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          ref={ref}
          src={src}
          alt=""
          width={size}
          height={size}
          decoding="async"
          // audit 23.11 (tech): 664 KB of unlock logos loaded up front and 16 logos were auto-preloaded in <head>
          loading="lazy"
          fetchPriority="low"
          onLoad={() => setState("ok")}
          onError={fail}
          className={`absolute inset-0 size-full bg-white object-cover transition-opacity duration-300 ${state === "ok" ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </span>
  );
}

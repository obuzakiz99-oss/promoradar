import { compactNum, compactUsd, dec, num } from "@/lib/format";

/** Minimal multi-series SVG line chart (server-rendered, theme-aware via CSS variables). */
export interface Series { name: string; color: string; points: Array<[number, number]> } // [time ms, value]

/**
 * Fewer points for a chart (audit 14.11: snapshots every few minutes made /history/ 515 KB): values rounded to 2 decimals,
 * runs of the same value collapsed to their ends, then at most `max` points spread evenly (first and last kept).
 */
export function thinPoints(pts: Array<[number, number]>, max = 160): Array<[number, number]> {
  const r = pts.map(([t, v]) => [t, Math.round(v * 100) / 100] as [number, number]);
  const k = r.filter((p, i) => i === 0 || i === r.length - 1 || p[1] !== r[i - 1][1] || p[1] !== r[i + 1][1]);
  if (k.length <= max) return k;
  const step = (k.length - 1) / (max - 1);
  return Array.from({ length: max }, (_, i) => k[Math.round(i * step)]);
}

/* audit 07.12 (wave 3): colour = meaning — the first (primary) series is lime, the rest are greys (no teal / sky / violet,
   and no amber / rose, which mean "attention" / "risk"). Toggle a series with ChartPicker to read it alone. */
const PALETTE = ["#c8ff3d", "#eef2f6", "#a6b0bd", "#6b7685", "#d3d9e0", "#8a94a3", "#c2c9d2", "#59636f"];
export const seriesColor = (i: number) => PALETTE[i % PALETTE.length];

export function LineChart({ series, height = 220, unit = "%", locale = "uk-UA", signed = false, legend = true, kind = "pct" }: { series: Series[]; height?: number; unit?: string; locale?: string; signed?: boolean; legend?: boolean; kind?: "pct" | "num" | "usd" }) {
  const all = series.flatMap((s) => s.points);
  if (all.length < 2) return null;
  const W = 720, H = height, L = 4, R = 12, Tp = 16, B = 8;   // labels are HTML now: the plot takes the full width
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  let y0 = Math.min(...ys), y1 = Math.max(...ys);
  if (y1 - y0 < 0.5) { y0 -= 0.5; y1 += 0.5; }
  const pad = (y1 - y0) * 0.08; y0 = signed ? Math.max(-100, Math.min(0, y0 - pad)) : Math.max(0, y0 - pad); y1 = signed ? Math.max(0, y1 + pad) : y1 + pad;   // signed: change in % (can be negative), 0 always visible
  const X = (t: number) => L + ((t - x0) / Math.max(1, x1 - x0)) * (W - L - R);
  const Y = (v: number) => Tp + (1 - (v - y0) / (y1 - y0)) * (H - Tp - B);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((k) => y0 + (y1 - y0) * k);
  // audit 28.11 (texts): uk/ru charts read "$15.7M", "2.8K", "4.79%", "1100277%" — the reader's format, a just-opened pool capped
  const lang = locale.startsWith("en") ? "en" : locale.startsWith("ru") ? "ru" : "uk";
  const short = (v: number) => (v < 0 ? "-" : "") + (Math.abs(v) >= 1e3 ? compactNum(Math.abs(v), lang) : `${Math.round(Math.abs(v))}`);
  const fmt = (v: number) => {
    if (kind === "usd") return v < 0 ? `-${compactUsd(-v, lang)}` : compactUsd(v, lang);
    if (kind !== "pct") return short(v);
    const a = Math.abs(v);
    if (a >= 10_000) return `${v < 0 ? "<-" : ">"}${num(10_000, lang)}`;
    const s = a >= 100 ? num(Math.round(v), lang, 0) : dec(a >= 10 ? v.toFixed(1) : v.toFixed(signed ? 1 : 2), lang); return signed && v > 0 ? `+${s}` : s;
  };
  if (kind !== "pct") unit = "";
  const dates = [x0, x0 + (x1 - x0) / 2, x1];
  return (
    <figure>
      {/* axis labels are HTML over the SVG (audit 14.11: SVG text scaled with the chart and was ~5 px on phones) */}
      <div className="relative pl-12">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={series.map((s) => s.name).join(", ")}>
        {ticks.map((v) => (
          <line key={v} x1={L} x2={W - R} y1={Y(v)} y2={Y(v)} stroke="rgb(255 255 255 / 0.07)" />
        ))}
        {signed && <line x1={L} x2={W - R} y1={Y(0)} y2={Y(0)} stroke="rgb(255 255 255 / 0.35)" strokeDasharray="4 4" />}

        {series.map((s) => (
          <polyline key={s.name} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"
            points={s.points.map(([t, v]) => `${X(t).toFixed(1)},${Y(v).toFixed(1)}`).join(" ")} />
        ))}
      </svg>
        {ticks.map((v) => (
          <span key={v} aria-hidden="true" className="absolute left-0 w-11 -translate-y-1/2 text-right font-mono text-xs leading-none text-ink-3" style={{ top: `${(Y(v) / H) * 100}%` }}>{fmt(v)}{unit}</span>
        ))}
      </div>
      <div aria-hidden="true" className="mt-1 flex justify-between gap-2 pl-12 text-xs text-ink-3">
        {dates.map((t) => <span key={t}>{new Date(t).toLocaleString(locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" })}</span>)}
      </div>
      {legend && <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold text-ink-2">
        {series.map((s) => {
          const last = s.points[s.points.length - 1]?.[1];
          return <span key={s.name} className="flex items-center gap-1.5"><span className="size-2.5 rounded-full" style={{ background: s.color }} />{s.name}{last !== undefined && <span className="font-mono text-ink-3">{fmt(last)}{unit}</span>}</span>;
        })}
      </figcaption>}
    </figure>
  );
}

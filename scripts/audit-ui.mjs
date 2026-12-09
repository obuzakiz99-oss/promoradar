// UI consistency guard (audits 08.11): fails the build when components bypass the design tokens.
// usage: node scripts/audit-ui.mjs      (runs in .github/workflows/pages.yml before `next build`)
//   hard (exit 1): text below 12px — Tailwind classes, CSS font-size, SVG fontSize, inline style fontSize;
//                  raw hex colours in className; arbitrary radii rounded-[…]; icon-only <button> without aria-label
//   soft (counted, to shrink over time): other arbitrary font sizes
//   audit 07.12 (wave 3) — the simplified visual system (docs: promoradar-ux/2026-12-07/03-visual-a11y.md, rules 1–5):
//     hard: font-display (Unbounded) outside <h1> and the logo; weights other than 400 / 700 outside <h1>
//           (font-medium / -semibold / -extrabold / -black); retired category hues (teal / sky / violet); sizes above
//           text-3xl outside <h1>; arbitrary text sizes outside <h1> / logo; a monospace face (JetBrains) anywhere
//     soft: text-xs (12px = footnotes only — keep the number small) and lime uses (one role: main action / main number /
//           active indicator / focus)
//   PENDING files (being rebuilt as the one card / row component) report these wave-3 rules as soft until they land.
import fs from "node:fs";
import path from "node:path";

const files = [];
const walk = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.(tsx|css)$/.test(p)) files.push(p); } };
walk("src");

const px = (v, unit) => (unit === "rem" ? v * 16 : v);
let hard = 0, soft = 0, pending = 0, xs = 0, lime = 0;
const fail = (f, what, why) => { hard++; console.log(`✕ ${f}: ${what} — ${why}`); };
// audit 07.12 (wave 3): the card agent rebuilds these — wave-3 rules are counted, not failed, until they land
const PENDING = /(?!)/;   // wave 3B landed (09.12): no file is exempt any more
// the JSX tag a class string belongs to (the last "<tag" before the match)
const tagAt = (src, i) => { const m = [...src.slice(Math.max(0, i - 1500), i).matchAll(/<([A-Za-z][\w.]*)/g)].pop(); return m ? m[1] : ""; };
const LOGO = /Logo\.tsx$/;
const wave3 = (f, src) => {
  const bad = (what, why) => (PENDING.test(f) ? pending++ : fail(f, what, why));
  const isH1 = (i) => tagAt(src, i) === "h1" || (LOGO.test(f)) || /<LogoMark/.test(src.slice(i, i + 200));
  for (const m of src.matchAll(/\bfont-display\b/g)) if (!isH1(m.index)) bad("font-display", "Unbounded is for h1 only — use font-bold");
  for (const m of src.matchAll(/\bfont-(medium|semibold|extrabold|black)\b/g)) if (!isH1(m.index)) bad(m[0], "two weights: font-normal / font-bold");
  for (const m of src.matchAll(/\b(?:text|bg|border|ring|fill|stroke|from|via|to|outline|decoration|shadow)-(teal|sky|violet)\b/g)) bad(m[0], "retired category hue — neutral (ink / ink-2 / white/5), rose = risk, amber = attention");
  for (const m of src.matchAll(/(?<![\w-])(?:\w+:)?text-(4xl|5xl|6xl|7xl|8xl|9xl)\b/g)) if (!isH1(m.index)) bad(m[0], "type scale 14/16/20/30 — text-3xl is the largest outside h1");
  for (const m of src.matchAll(/text-\[([\d.]+)(px|rem)\]/g)) if (!isH1(m.index)) bad(m[0], "arbitrary text size — use text-sm / base / xl / 3xl");
  xs += (src.match(/\btext-xs\b/g) || []).length;
  lime += (src.match(/\b(?:text|bg|border|ring|outline|from|fill|decoration|shadow|stroke)-lime\b/g) || []).length;
};

for (const f of files) {
  const src = fs.readFileSync(f, "utf8");
  if (/JetBrains|jetbrains-mono/.test(src)) fail(f, "JetBrains Mono", "no monospace face — numbers are Manrope + tabular-nums (font-mono)");
  if (f.endsWith(".css")) {
    for (const m of src.matchAll(/font-size:\s*([\d.]+)(px|rem)/g)) if (px(+m[1], m[2]) < 12) fail(f, m[0], "font-size below 12px");
    continue;
  }
  for (const m of src.matchAll(/text-\[([\d.]+)(px|rem)\]/g)) { if (px(+m[1], m[2]) < 12) fail(f, m[0], "text below 12px — use text-xs"); else soft++; }
  wave3(f, src);
  for (const m of src.matchAll(/fontSize[=:]\s*["{]?\s*([\d.]+)\b/g)) if (+m[1] < 12) fail(f, m[0], "SVG / inline font size below 12px");
  for (const m of src.matchAll(/(?:text|bg|border|ring|fill|stroke)-\[#[0-9a-fA-F]{3,8}\]/g)) fail(f, m[0], "raw hex colour — use a token");
  for (const m of src.matchAll(/rounded-\[[^\]]+\]/g)) fail(f, m[0], "arbitrary radius — use rounded-md / -xl / -2xl / -full");
  // <button …> whose content has no letters (icon / symbol only) and no aria-label
  for (const m of src.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)) {
    const [, attrs, body] = m;
    const text = body.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, "").replace(/\{[^}]*\}/g, (x) => (/[A-Za-zА-Яа-яІіЇїЄє]/.test(x) ? "T" : ""));
    if (!/aria-label/.test(attrs) && !/[A-Za-zА-Яа-яІіЇїЄєҐґ0-9]/.test(text)) fail(f, `<button${attrs.slice(0, 60)}…>`, "icon-only button without aria-label");
  }
}
console.log(`\n${files.length} files · hard problems: ${hard} · other arbitrary font sizes: ${soft}`);
console.log(`wave 3: text-xs (footnotes only) ${xs} · lime uses ${lime} · pending card/row files with old styles ${pending}`);
process.exit(hard ? 1 : 0);

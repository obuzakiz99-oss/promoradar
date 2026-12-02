// Evergreen Instagram cards (no date, no daily rates) for the pre-filled queue.
import { createRequire } from "node:module";
import path from "node:path";
const sharp = createRequire(path.resolve("package.json"))("sharp");
const C = [
  ["q-1203-voucher", "Бонус чи ваучер?", "Ваучер зазвичай не можна вивести. Часто вивести можна лише прибуток, який ви з ним заробили. Гроші на рахунку кращі."],
  ["q-1204-fake", "Фальшивий аірдроп", "Просять seed-фразу? Просять спершу заплатити? Одне «так» — закривайте сторінку."],
  ["q-1205-fees", "Комісія з'їла бонус", "Приклад: бонус $15, але треба наторгувати на $20 000. Комісія 0,1% = $20. Підсумок: мінус $5."],
  ["q-1206-check", "3 питання до бонусу", "1. Це гроші чи ваучер? 2. Чи треба депозит? 3. Чи доступно у вашій країні?"],
];
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const wrap = (s, n) => { const l = [""]; for (const x of s.split(" ")) { const t = (l.at(-1) + " " + x).trim(); if (t.length > n) l.push(x); else l[l.length - 1] = t; } return l; };
for (const [f, t, b] of C) {
  const T = wrap(t, 18), y0 = 330 + T.length * 96 + 60;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" font-family="Segoe UI, Arial, sans-serif"><rect width="1080" height="1350" fill="#0b0d10"/><circle cx="900" cy="200" r="260" fill="none" stroke="#c8ff3d" stroke-opacity=".12" stroke-width="3"/><circle cx="900" cy="200" r="160" fill="none" stroke="#c8ff3d" stroke-opacity=".18" stroke-width="3"/><circle cx="90" cy="130" r="14" fill="#c8ff3d"/><text x="120" y="145" font-size="44" font-weight="700" fill="#e8ecf1">Promo<tspan fill="#c8ff3d">Radar</tspan></text>${T.map((l, i) => `<text x="90" y="${330 + i * 96}" font-size="86" font-weight="800" fill="#fff">${esc(l)}</text>`).join("")}${wrap(b, 32).map((l, i) => `<text x="90" y="${y0 + i * 74}" font-size="52" fill="#e8ecf1">${esc(l)}</text>`).join("")}<text x="90" y="1270" font-size="40" font-weight="700" fill="#e8ecf1">promoradar.xyz</text></svg>`;
  await sharp(Buffer.from(svg)).png().toFile(`social/${f}.png`);
}

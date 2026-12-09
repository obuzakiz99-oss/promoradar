// Weekly card "Скільки бонус дає насправді" (owner 04.12). Same look every week; numbers are typed by hand after reading the official rules.
// Usage: node scripts/truth-card.mjs  → social/truth-<n>.png
import path from "node:path";
import { createRequire } from "node:module";
const sharp = createRequire(path.resolve("package.json"))("sharp");
// Usage: node scripts/truth-card.mjs [n]  (default: the last card)
const CARDS = [
  { n: 1, venue: "Biconomy", promise: "до 2 130 USDT",
    rows: [["Грошима на рахунок", "0 USDT", "усю нагороду дають купонами"], ["Обсяг торгівлі", "38 000 USDT", "за всі рівні нагороди"], ["Ще треба", "депозит і друг", "від 200 USDT + 1 запрошення"]],
    note: "Самі купони вивести не можна, лише прибуток від торгівлі. За правилами біржі, 4–10 грудня 2026." },
  // 09.12: read on ourbit.com/activity/xp-arena/task (phase 2, 9-16 Dec): pool 50,000 USDT shared by XP, 730K XP already issued; new-user tasks need deposit 100 + futures 10,000
  { n: 2, venue: "Ourbit", promise: "3 000 000 USDT",
    rows: [["Пул цього тижня", "50 000 USDT", "ділять усі учасники за очками"], ["Обсяг ф'ючерсів", "10 000 USDT", "і депозит 100 USDT для завдань"], ["Частина призів", "ваучери", "бонуси й бали замість грошей"]],
    note: "3 млн — це всі етапи й змагання за 3 тижні разом. За сторінкою акції Ourbit, 9–16 грудня 2026." },
];
const CARD = CARDS.find((c) => c.n === Number(process.argv[2])) || CARDS.at(-1);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const wrap = (s, n) => { const l = [""]; for (const x of s.split(" ")) { if ((l.at(-1) + " " + x).trim().length > n) l.push(x); else l[l.length - 1] = (l.at(-1) + " " + x).trim(); } return l; };
const W = 1080, H = 1350;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Segoe UI, Arial, sans-serif">
<rect width="${W}" height="${H}" fill="#0b0d10"/>
<circle cx="90" cy="130" r="14" fill="#c8ff3d"/><text x="120" y="145" font-size="44" font-weight="700" fill="#e8ecf1">Promo<tspan fill="#c8ff3d">Radar</tspan></text>
<text x="990" y="145" font-size="36" font-weight="700" fill="#8b95a5" text-anchor="end">№ ${CARD.n}</text>
<rect x="90" y="200" width="900" height="76" rx="38" fill="#c8ff3d"/><text x="540" y="251" font-size="40" font-weight="800" fill="#0b0d10" text-anchor="middle">СКІЛЬКИ БОНУС ДАЄ НАСПРАВДІ</text>
<text x="90" y="370" font-size="44" fill="#8b95a5">${esc(CARD.venue)} обіцяє</text>
<text x="90" y="468" font-size="96" font-weight="800" fill="#ffffff">${esc(CARD.promise)}</text>
${CARD.rows.map(([a, b, c], i) => `<g transform="translate(90, ${530 + i * 190})"><rect width="900" height="166" rx="28" fill="#141821" stroke="#2a3140"/>
<text x="40" y="66" font-size="38" fill="#8b95a5">${esc(a)}</text><text x="40" y="128" font-size="32" fill="#e8ecf1">${esc(c)}</text>
<text x="860" y="76" font-size="52" font-weight="800" fill="${i ? "#e8ecf1" : "#ff6b5e"}" text-anchor="end">${esc(b)}</text></g>`).join("")}
${wrap(CARD.note, 48).map((l, i) => `<text x="90" y="${1150 + i * 46}" font-size="34" fill="#8b95a5">${esc(l)}</text>`).join("")}
<text x="90" y="${H - 60}" font-size="40" font-weight="700" fill="#e8ecf1">promoradar.xyz</text></svg>`;
await sharp(Buffer.from(svg)).png().toFile(`social/truth-${CARD.n}.png`);

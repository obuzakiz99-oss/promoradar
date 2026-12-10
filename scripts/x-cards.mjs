// English image cards for the 4 extra X accounts (posted via Quilko, which takes images only).
// Usage: node scripts/x-cards.mjs  -> social/x-<acct>-<n>.png
import { createRequire } from "node:module";
import path from "node:path";
const sharp = createRequire(path.resolve("package.json"))("sharp");
// [file, accent colour, big number or "", title, body]
const C = [
  ["x-quiet-1", "#3dd6c8", "Paid in?", "8% — but paid in what?", "Some earn offers pay you in their own new token, not USDT. If that token falls 50%, your 8% becomes about 4%."],
  ["x-quiet-2", "#3dd6c8", "$500", "“8% APR” — on how much?", "The top rate often covers only the first $500. Above that you may get 1–2%. Look for the tier table."],
  ["x-quiet-3", "#3dd6c8", "APR ≠ APY", "Two letters, two numbers", "APR is the simple rate. APY adds interest on interest. 10% APR paid daily is about 10.5% APY."],
  ["x-quiet-4", "#3dd6c8", "−3%", "Today’s rate is not a promise", "Flexible earn rates can drop overnight. 6% today can be 3% next week. Check again before you add more."],
  ["x-cortex-1", "#b48cff", "1 hour", "Listing day: the first hour", "Price can jump and fall in minutes, and spreads are wide. Buying the first spike is often buying the top."],
  ["x-cortex-2", "#b48cff", "Snapshot", "Airdrop for holders", "You must hold the coin at the snapshot time. Buying one minute after it gets you nothing."],
  ["x-cortex-3", "#b48cff", "10%", "Low float, big unlocks", "If only 10% of tokens trade now, the rest unlock later and can push the price down. Check the unlock dates."],
  ["x-cortex-4", "#b48cff", "No withdraw", "New coin, closed door", "New coins often open trading before withdrawals. You may not be able to move them out for days."],
  ["x-goblin-1", "#ff6b5e", "Fake app", "The app looks real. It isn’t.", "Copy apps in stores can steal your login. Download only from the link on the exchange’s own website."],
  ["x-goblin-2", "#ff6b5e", "0x7a…3f", "The address looks like yours", "Scammers send $0 from an address that matches yours at the start and end. Never copy an address from your history."],
  ["x-goblin-3", "#ff6b5e", "Approve?", "Signing is not free", "Approving a token lets a contract move it later. Remove old approvals you no longer use."],
  ["x-goblin-4", "#ff6b5e", "8 PM pump", "“Buy now, we pump at 8”", "The group leaders bought first. When you buy, they sell to you at the top."],
  ["x-dayton-1", "#ffb020", "0.3% a day", "Funding fees add up", "Funding of +0.1% every 8 hours costs about 0.3% a day on a long. One week is about 2%."],
  ["x-dayton-2", "#ffb020", "Slippage", "A stop-loss is not a promise", "In a fast drop, a stop-market order can fill well below your price. That gap is slippage."],
  ["x-dayton-3", "#ffb020", "Cross vs isolated", "Which margin risks more?", "Cross margin can use your whole balance to save one trade. Isolated risks only what you put in that trade."],
  ["x-dayton-4", "#ffb020", "$1,000", "Fees are on the full size", "$100 at 10x is a $1,000 position. At 0.05% you pay $0.50 to open and $0.50 to close, win or lose."],
];
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const wrap = (s, n) => { const l = [""]; for (const x of s.split(" ")) { const t = (l.at(-1) + " " + x).trim(); if (t.length > n) l.push(x); else l[l.length - 1] = t; } return l; };
for (const [f, col, big, t, b] of C) {
  const T = wrap(t, 20), y1 = 560 + T.length * 92, bs = Math.min(170, Math.floor(1350 / big.length));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" font-family="Segoe UI, Arial, sans-serif"><rect width="1080" height="1350" fill="#0b0d10"/><circle cx="930" cy="170" r="280" fill="${col}" fill-opacity=".10"/><circle cx="930" cy="170" r="170" fill="none" stroke="${col}" stroke-opacity=".35" stroke-width="4"/><circle cx="90" cy="130" r="14" fill="#c8ff3d"/><text x="120" y="145" font-size="44" font-weight="700" fill="#e8ecf1">Promo<tspan fill="#c8ff3d">Radar</tspan></text><text x="90" y="${bs > 150 ? 420 : 400}" font-size="${bs}" font-weight="900" fill="${col}">${esc(big)}</text>${T.map((l, i) => `<text x="90" y="${560 + i * 92}" font-size="80" font-weight="800" fill="#fff">${esc(l)}</text>`).join("")}${wrap(b, 34).map((l, i) => `<text x="90" y="${y1 + 30 + i * 70}" font-size="50" fill="#e8ecf1">${esc(l)}</text>`).join("")}<text x="90" y="1215" font-size="34" fill="#9aa3ad">Example numbers. Not financial advice.</text><text x="90" y="1275" font-size="40" font-weight="700" fill="#e8ecf1">promoradar.xyz</text></svg>`;
  await sharp(Buffer.from(svg)).png().toFile(`social/${f}.png`);
}
console.log("cards", C.length);

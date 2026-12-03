// Evergreen Instagram cards (no date, no daily rates) for the pre-filled queue.
import { createRequire } from "node:module";
import path from "node:path";
const sharp = createRequire(path.resolve("package.json"))("sharp");
const C = [
  ["q-1207-kyc", "Навіщо біржі твій паспорт?", "KYC — перевірка особи. Без неї більшість бонусів не зарахують, а виведення може бути обмежене. Робіть її лише на офіційному сайті."],
  ["q-1208-terms", "Умови акції за 1 хвилину", "Шукайте 4 слова: хто може, до якої дати, який обсяг, у чому нагорода. Чогось немає? Не поспішайте."],
  ["q-1209-stable", "Що таке стейблкоїн", "Монета, яку тримають біля $1: USDT, USDC. Зручно, але це не вклад у банку: ціна може відійти від $1."],
  ["q-1210-launchpool", "Launchpool: де ризик", "Заробили 2%, а монета, яку ви заблокували, впала на 8%. Підсумок: мінус 6%. Зі стейблкоїном цей ризик менший."],
  ["q-1211-2fa", "Один захист, який ставлять першим", "Увімкніть 2FA через застосунок, не SMS. Нікому не кажіть код: підтримка його ніколи не питає."],
  ["q-1212-dates", "Три дати в кожній акції", "Коли закінчується реєстрація. Коли треба виконати завдання. Коли згорить ваучер. Це часто різні дні."],
  ["q-1213-network", "Не та мережа — мінус гроші", "Перед виведенням звірте мережу на обох сторонах. Спершу надішліть маленьку суму."],
];
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const wrap = (s, n) => { const l = [""]; for (const x of s.split(" ")) { const t = (l.at(-1) + " " + x).trim(); if (t.length > n) l.push(x); else l[l.length - 1] = t; } return l; };
for (const [f, t, b] of C) {
  const T = wrap(t, 18), y0 = 330 + T.length * 96 + 60;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" font-family="Segoe UI, Arial, sans-serif"><rect width="1080" height="1350" fill="#0b0d10"/><circle cx="900" cy="200" r="260" fill="none" stroke="#c8ff3d" stroke-opacity=".12" stroke-width="3"/><circle cx="900" cy="200" r="160" fill="none" stroke="#c8ff3d" stroke-opacity=".18" stroke-width="3"/><circle cx="90" cy="130" r="14" fill="#c8ff3d"/><text x="120" y="145" font-size="44" font-weight="700" fill="#e8ecf1">Promo<tspan fill="#c8ff3d">Radar</tspan></text>${T.map((l, i) => `<text x="90" y="${330 + i * 96}" font-size="86" font-weight="800" fill="#fff">${esc(l)}</text>`).join("")}${wrap(b, 32).map((l, i) => `<text x="90" y="${y0 + i * 74}" font-size="52" fill="#e8ecf1">${esc(l)}</text>`).join("")}<text x="90" y="1270" font-size="40" font-weight="700" fill="#e8ecf1">promoradar.xyz</text></svg>`;
  await sharp(Buffer.from(svg)).png().toFile(`social/${f}.png`);
}

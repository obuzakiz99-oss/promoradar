import type { Tour } from "./types";

/** /launchpools/: live Launchpool / GemPool pools (components/LaunchpoolBoard.tsx).
 *  audit 07.12 (wave 2): 10 steps → 5. Tabs, stats, sort, announcement links, archive and exchange stats were dropped; the risk
 *  (the new token's price) got its own closing step. */
export const LAUNCHPOOLS_TOUR: Tour = {
  id: "launchpools",
  name: { uk: "Launchpool", en: "Launchpool", ru: "Launchpool" },
  steps: {
    uk: [
      { title: "Що таке Launchpool", text: "Біржа роздає новий токен тим, хто тримає (стейкає) у неї певні монети, наприклад USDT чи BNB. Тут усі активні пули бірж і скільки ви на них заробите." },
      { sel: "launchpools-calc", title: "Ваша сума", text: "Введіть, скільки готові покласти, — у кожному пулі з'явиться ваш прибуток у доларах." },
      { sel: "launchpools-cols", title: "Рядок пулу", text: "Один рядок — одна монета для стейку в одному пулі.", points: ["APR — скільки відсотків на рік дає біржа; він падає, коли в пул заходять нові люди", "Ваш прибуток — скільки отримаєте з вашою сумою до кінця пулу", "Мін. / Макс. — скільки може покласти одна людина"] },
      { sel: "launchpools-actions", title: "Плюси, ризики, умови", text: "Тут вирішуйте, чи заходити: ✓ — плюси, ✕ — ризики. «Умови» відкриває сторінку пулу з кроками участі." },
      { title: "Головний ризик", text: "Нагороду платять новим токеном, а він часто дешевшає вже в перші дні. Продавайте нагороди регулярно або дивіться «Калькулятор хеджу» в меню «Ще»." },
    ],
    en: [
      { title: "What a Launchpool is", text: "An exchange gives out a new token to people who hold (stake) certain coins with it, such as USDT or BNB. Here are all live exchange pools and what you would earn in them." },
      { sel: "launchpools-calc", title: "Your amount", text: "Type how much you are ready to put in and every pool shows your profit in dollars." },
      { sel: "launchpools-cols", title: "A pool row", text: "One row is one stake coin in one pool.", points: ["APR — the yearly percentage the exchange pays; it falls as new people join the pool", "Your profit — what you get with your amount until the pool ends", "Min / Max — how much one person can put in"] },
      { sel: "launchpools-actions", title: "Pros, risks, rules", text: "This is where you decide whether to join: ✓ are pros, ✕ are risks. “Rules” opens the pool page with the steps to join." },
      { title: "The main risk", text: "The reward is paid in the new token, and it often gets cheaper in the first days. Sell rewards as they come, or see the “Hedge calculator” under “More”." },
    ],
    ru: [
      { title: "Что такое Launchpool", text: "Биржа раздаёт новый токен тем, кто держит (стейкает) у неё определённые монеты, например USDT или BNB. Здесь все активные пулы бирж и сколько вы на них заработаете." },
      { sel: "launchpools-calc", title: "Ваша сумма", text: "Введите, сколько готовы положить, — в каждом пуле появится ваша прибыль в долларах." },
      { sel: "launchpools-cols", title: "Строка пула", text: "Одна строка — одна монета для стейка в одном пуле.", points: ["APR — сколько процентов в год даёт биржа; он падает, когда в пул заходят новые люди", "Ваша прибыль — сколько получите с вашей суммой до конца пула", "Мин. / Макс. — сколько может положить один человек"] },
      { sel: "launchpools-actions", title: "Плюсы, риски, условия", text: "Здесь решайте, заходить ли: ✓ — плюсы, ✕ — риски. «Условия» открывает страницу пула с шагами участия." },
      { title: "Главный риск", text: "Награду платят новым токеном, а он часто дешевеет уже в первые дни. Продавайте награды регулярно или смотрите «Калькулятор хеджа» в меню «Ещё»." },
    ],
  },
};

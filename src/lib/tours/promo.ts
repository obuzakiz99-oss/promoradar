import type { Tour } from "./types";

/** Promo page /p/[slug]/ (app/[lang]/p/[slug]/page.tsx, SummaryTiles, EarnCalc).
 *  Blocks that some promos lack (skipped): promo-summary is the "Коротко" block (PromoTldr), or the "What it is / Risks / How to join"
 *  card on DeFi pools; promo-steps (not on DeFi pools), promo-calc.
 *  audit 07.12 (wave 2): 10 steps → 5: what the page is, the four-line summary (amount / what to do / risk / until when), the
 *  steps, the calculator and the join button. Title tags, "can be combined", full terms, FAQ and share were dropped. */
export const PROMO_TOUR: Tour = {
  id: "promo",
  name: { uk: "Сторінка акції", en: "Promo page", ru: "Страница акции" },
  steps: {
    uk: [
      { title: "Сторінка акції", text: "Тут усе про одну акцію простими словами. Повні правила біржі — нижче на сторінці." },
      { sel: "promo-summary", title: "Коротко", text: "Головне про акцію в чотирьох рядках — читайте це першим.", points: ["Скільки — одна цифра: що реально отримає одна людина (або «шанс виграти», якщо це розіграш)", "Що зробити — перші кроки з правил біржі", "Ризик — з самих кроків: ф'ючерси, поріг входу, бонус, який не можна вивести", "До коли — дата кінця і кнопки нагадування в календарі"] },
      { sel: "promo-steps", title: "Що зробити", text: "Покроковий план за правилами біржі — виконуйте по черзі. Якщо є крок «натисніть Join / Register», обсяг торгівлі до нього не рахується." },
      { sel: "promo-calc", title: "Скільки отримаю я", text: "Введіть свою суму — порахуємо нагороду за умовами акції і комісію біржі за цей обсяг." },
      { sel: "promo-actions", title: "Взяти участь", text: "«Взяти участь ↗» відкриває акцію на сайті біржі. ★ зберігає її в «Збережені», щоб не загубити." },
    ],
    en: [
      { title: "Promo page", text: "Everything about one promo in plain words. The exchange’s full rules are further down the page." },
      { sel: "promo-summary", title: "In short", text: "The key facts in four lines — read this first.", points: ["How much — one figure: what one person realistically gets (or “a chance to win” for a draw)", "What to do — the first steps from the exchange’s rules", "Risk — taken from the steps themselves: futures, an entry threshold, a bonus you can’t withdraw", "Until when — the end date and calendar reminder buttons"] },
      { sel: "promo-steps", title: "What to do", text: "A step-by-step plan from the exchange’s rules — follow it in order. If there is a “press Join / Register” step, trading volume before it does not count." },
      { sel: "promo-calc", title: "What would I get", text: "Enter your amount and we work out the reward from the promo’s rules, plus the exchange fee for that volume." },
      { sel: "promo-actions", title: "Join", text: "“Join ↗” opens the promo on the exchange’s site. The ★ saves it to “Saved” so you don’t lose it." },
    ],
    ru: [
      { title: "Страница акции", text: "Здесь всё об одной акции простыми словами. Полные правила биржи — ниже на странице." },
      { sel: "promo-summary", title: "Коротко", text: "Главное об акции в четырёх строках — читайте это первым.", points: ["Сколько — одна цифра: что реально получит один человек (или «шанс выиграть», если это розыгрыш)", "Что сделать — первые шаги из правил биржи", "Риск — из самих шагов: фьючерсы, порог входа, бонус, который нельзя вывести", "До когда — дата окончания и кнопки напоминания в календаре"] },
      { sel: "promo-steps", title: "Что сделать", text: "Пошаговый план по правилам биржи — выполняйте по очереди. Если есть шаг «нажмите Join / Register», объём торговли до него не учитывается." },
      { sel: "promo-calc", title: "Сколько получу я", text: "Введите свою сумму — посчитаем награду по условиям акции и комиссию биржи за этот объём." },
      { sel: "promo-actions", title: "Участвовать", text: "«Участвовать ↗» открывает акцию на сайте биржи. ★ сохраняет её в «Сохранённые», чтобы не потерять." },
    ],
  },
};

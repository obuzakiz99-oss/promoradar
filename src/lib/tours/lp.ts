import type { Tour } from "./types";

/** /lp/<slug>/: one Launchpool project (app/[lang]/lp/[slug]/page.tsx).
 *  audit 07.12 (wave 2): 9 steps → 5. The stake-coin cards, charts, step list and "how Launchpool works" were dropped. */
export const LP_TOUR: Tour = {
  id: "lp",
  name: { uk: "Сторінка пулу", en: "Pool page", ru: "Страница пула" },
  steps: {
    uk: [
      { title: "Сторінка одного пулу", text: "Усе про один Launchpool: що стейкати, скільки заробите і в чому ризики. Зверху — статус: «Триває», «Скоро» або «Пул завершено»." },
      { sel: "lp-facts", title: "Головні факти", text: "Дати пулу, фонд нагород і скільки людей уже в пулі. Що більше учасників, то менша ваша частка." },
      { sel: "lp-cta", title: "Взяти участь", text: "Кнопка відкриває пул на сайті біржі. Покрокова інструкція для цієї біржі — нижче на сторінці." },
      { sel: "lp-calc", title: "Скільки можна заробити", text: "Оцінка до кінця пулу для $100, $1 000 і максимуму за поточним річним відсотком (APR). Він падає, коли в пул заходять нові люди, тож реальний дохід зазвичай менший." },
      { sel: "lp-pros", title: "Плюси й мінуси", text: "Чесний розбір пулу: що добре (✓) і чого остерігатися (✕), насамперед падіння ціни нового токена." },
    ],
    en: [
      { title: "One pool’s page", text: "Everything about one Launchpool: what to stake, what you earn and the risks. At the top: the status — “Live”, “Soon” or “Pool ended”." },
      { sel: "lp-facts", title: "Key facts", text: "The pool’s dates, the reward fund and how many people are in already. The more participants, the smaller your share." },
      { sel: "lp-cta", title: "Join", text: "The button opens the pool on the exchange’s site. A step-by-step guide for this exchange is further down the page." },
      { sel: "lp-calc", title: "How much you can earn", text: "An estimate until the pool ends for $100, $1,000 and the maximum at the current yearly rate (APR). It falls as new people join, so real income is usually lower." },
      { sel: "lp-pros", title: "Pros and cons", text: "An honest breakdown of the pool: what is good (✓) and what to watch out for (✕), above all the new token’s price falling." },
    ],
    ru: [
      { title: "Страница одного пула", text: "Всё об одном Launchpool: что стейкать, сколько заработаете и в чём риски. Сверху — статус: «Идёт», «Скоро» или «Пул завершён»." },
      { sel: "lp-facts", title: "Главные факты", text: "Даты пула, фонд наград и сколько людей уже в пуле. Чем больше участников, тем меньше ваша доля." },
      { sel: "lp-cta", title: "Участвовать", text: "Кнопка открывает пул на сайте биржи. Пошаговая инструкция для этой биржи — ниже на странице." },
      { sel: "lp-calc", title: "Сколько можно заработать", text: "Оценка до конца пула для $100, $1 000 и максимума по текущему годовому проценту (APR). Он падает, когда в пул заходят новые люди, так что реальный доход обычно меньше." },
      { sel: "lp-pros", title: "Плюсы и минусы", text: "Честный разбор пула: что хорошо (✓) и чего остерегаться (✕), прежде всего падения цены нового токена." },
    ],
  },
};

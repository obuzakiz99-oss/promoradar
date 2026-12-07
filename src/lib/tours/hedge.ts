import type { Tour } from "./types";

/** /hedge/ — the Launchpool hedge calculator (components/HedgeCalculator.tsx). Every target always renders.
 *  audit 07.12 (wave 2): 8 steps → 5. The two input steps (8 points) were dropped: leverage is explained at the liquidation
 *  price, funding at the result; the closing risk card moved into the result step. */
export const HEDGE_TOUR: Tour = {
  id: "hedge",
  name: { uk: "Калькулятор хеджу", en: "Hedge calculator", ru: "Калькулятор хеджа" },
  steps: {
    uk: [
      { title: "Що рахує калькулятор", text: "Монету кладете в Launchpool, а на ф'ючерсах відкриваєте шорт — ставку на падіння ціни — на ту саму кількість. Якщо ціна впаде, шорт це компенсує, і лишається дохід пулу." },
      { sel: "hedge-pick", title: "Виберіть пул", text: "Ціна, APR, строк і комісії підставляться самі. «Свої параметри» — якщо хочете ввести все вручну." },
      { sel: "hedge-plan", title: "План", text: "Кроки з вашими цифрами: скільки купити, скільки покласти в пул, де і з яким плечем відкрити шорт. Плече, фандинг і комісії можна змінити в полях вище." },
      { sel: "hedge-liq", title: "Ціна ліквідації", text: "При цій ціні біржа примусово закриє шорт, і гроші на ньому згорять. Що більше плече, то ближче ліквідація; червоний рядок — запас менший за 15%." },
      { sel: "hedge-result", title: "Результат", text: "Скільки лишиться за весь строк після всіх витрат. Рахуємо за поточним APR пулу, а він падає, коли в пул заходять інші.", points: ["Фандинг — плата між покупцями й продавцями ф'ючерсів кожні кілька годин: плюс — платять вам, мінус — ви", "Чистий APR — дохід на всі гроші, разом із запасом під шорт"] },
    ],
    en: [
      { title: "What the calculator does", text: "You put a coin in a Launchpool and open a short — a bet that the price falls — for the same amount on futures. If the price drops, the short makes up for it and you keep the pool’s income." },
      { sel: "hedge-pick", title: "Pick a pool", text: "Price, APR, term and fees fill in by themselves. “Custom” lets you type everything yourself." },
      { sel: "hedge-plan", title: "Plan", text: "The steps with your figures: how much to buy, how much to put in the pool, where and at what leverage to open the short. Leverage, funding and fees can be changed in the fields above." },
      { sel: "hedge-liq", title: "Liquidation price", text: "At this price the exchange force-closes the short and the money in it is gone. Higher leverage brings liquidation closer; a red line means the buffer is under 15%." },
      { sel: "hedge-result", title: "Result", text: "What is left for the whole term after all costs. We use the pool’s current APR, and it falls as others join the pool.", points: ["Funding — a payment between futures buyers and sellers every few hours: plus means you are paid, minus means you pay", "Net APR — income on all your money, including the margin for the short"] },
    ],
    ru: [
      { title: "Что считает калькулятор", text: "Монету кладёте в Launchpool, а на фьючерсах открываете шорт — ставку на падение цены — на то же количество. Если цена упадёт, шорт это компенсирует, и остаётся доход пула." },
      { sel: "hedge-pick", title: "Выберите пул", text: "Цена, APR, срок и комиссии подставятся сами. «Свои параметры» — если хотите ввести всё вручную." },
      { sel: "hedge-plan", title: "План", text: "Шаги с вашими цифрами: сколько купить, сколько положить в пул, где и с каким плечом открыть шорт. Плечо, фандинг и комиссии можно изменить в полях выше." },
      { sel: "hedge-liq", title: "Цена ликвидации", text: "При этой цене биржа принудительно закроет шорт, и деньги на нём сгорят. Чем больше плечо, тем ближе ликвидация; красная строка — запас меньше 15%." },
      { sel: "hedge-result", title: "Результат", text: "Сколько останется за весь срок после всех расходов. Считаем по текущему APR пула, а он падает, когда в пул заходят другие.", points: ["Фандинг — плата между покупателями и продавцами фьючерсов каждые несколько часов: плюс — платят вам, минус — вы", "Чистый APR — доход на все деньги, вместе с запасом под шорт"] },
    ],
  },
};

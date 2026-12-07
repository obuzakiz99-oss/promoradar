import type { Tour } from "./types";

/** /earn/: exchange Earn / Savings rates per coin (components/EarnBoard.tsx).
 *  audit 07.12 (wave 2): 10 steps → 5. Tabs, sources, product-type and exchange filters were dropped; the closing tip (stablecoins
 *  vs other coins) moved into the last step. */
export const EARN_TOUR: Tour = {
  id: "earn",
  name: { uk: "Відсотки на біржі (Earn)", en: "Exchange interest (Earn)", ru: "Проценты на бирже (Earn)" },
  steps: {
    uk: [
      { title: "Навіщо ця сторінка", text: "Earn — це відсотки, які біржа платить за те, що ваші монети лежать у неї. Тут ставки великих бірж в одній таблиці." },
      { sel: "earn-coin", title: "Оберіть монету", text: "За замовчуванням — USDT. Іншу монету знайдіть у полі «Інша монета…»." },
      { sel: "earn-calc", title: "Ваша сума", text: "Введіть суму — у таблиці з'явиться, скільки ви заробите за місяць і за рік." },
      { sel: "earn-cols", title: "Рядок ставки", text: "Нагорі — найкраща звичайна ставка.", points: ["APR — скільки відсотків на рік; «до X%» — підвищена ставка, зазвичай лише на невелику суму", "Гнучкий — забрати можна будь-коли; фіксований — гроші заблоковані на строк", "Для нових користувачів — лише для нових акаунтів біржі"] },
      { sel: "earn-actions", title: "Умови й ризики", text: "Кнопка розгортає плюси й ризики ставки, «Відкрити ↗» веде на біржу. Стейблкоїни (USDT, USDC) тримають ціну, а інші монети можуть подешевшати сильніше, ніж принесуть відсотки." },
    ],
    en: [
      { title: "What this page is for", text: "Earn is the interest an exchange pays for keeping your coins with it. Here the rates of big exchanges are in one table." },
      { sel: "earn-coin", title: "Pick a coin", text: "USDT by default. Find any other coin in the “Other coin…” box." },
      { sel: "earn-calc", title: "Your amount", text: "Type an amount and the table shows what you earn per month and per year." },
      { sel: "earn-cols", title: "A rate row", text: "The best regular rate is on top.", points: ["APR — the percentage per year; “up to X%” is a boosted rate, usually on a small amount only", "Flexible — withdraw any time; fixed — the money is locked for a term", "New users — only for new accounts on the exchange"] },
      { sel: "earn-actions", title: "Terms & risks", text: "The button opens the pros and risks of the rate, “Open ↗” goes to the exchange. Stablecoins (USDT, USDC) hold their price, while other coins can lose more than the interest brings." },
    ],
    ru: [
      { title: "Зачем эта страница", text: "Earn — это проценты, которые биржа платит за то, что ваши монеты лежат у неё. Здесь ставки крупных бирж в одной таблице." },
      { sel: "earn-coin", title: "Выберите монету", text: "По умолчанию — USDT. Другую монету найдите в поле «Другая монета…»." },
      { sel: "earn-calc", title: "Ваша сумма", text: "Введите сумму — в таблице появится, сколько вы заработаете за месяц и за год." },
      { sel: "earn-cols", title: "Строка ставки", text: "Сверху — лучшая обычная ставка.", points: ["APR — сколько процентов в год; «до X%» — повышенная ставка, обычно только на небольшую сумму", "Гибкий — забрать можно в любой момент; фиксированный — деньги заблокированы на срок", "Для новых пользователей — только для новых аккаунтов биржи"] },
      { sel: "earn-actions", title: "Условия и риски", text: "Кнопка раскрывает плюсы и риски ставки, «Открыть ↗» ведёт на биржу. Стейблкоины (USDT, USDC) держат цену, а другие монеты могут подешеветь сильнее, чем принесут проценты." },
    ],
  },
};

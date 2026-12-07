import type { Tour } from "./types";

/** /dex/: DEX & DeFi pools from DefiLlama (components/DexBoard.tsx).
 *  audit 07.12 (wave 2): 10 steps → 5. Tabs, scale stats, protocol types, sort and "show more" were dropped. */
export const DEX_TOUR: Tour = {
  id: "dex",
  name: { uk: "DeFi-пули", en: "DeFi pools", ru: "DeFi-пулы" },
  steps: {
    uk: [
      { title: "Навіщо ця сторінка", text: "DeFi-пули — дохід поза біржами: ви вносите монети зі свого гаманця в протокол і отримуєте частку комісій і нагород. Тут тисячі пулів з усіх мереж." },
      { sel: "dex-filters", title: "Фільтри", text: "Звузьте список до того, що вам підходить.", points: ["Лише стейблкоїни — без ризику ціни монети", "Мін. TVL — ховає малі пули; TVL — скільки грошей лежить у пулі", "Без ризику IL — без непостійних втрат, коли ціни двох монет у пулі розходяться"] },
      { sel: "dex-amount", title: "Ваша сума", text: "Введіть суму — біля кожного пулу з'явиться заробіток за місяць і за рік." },
      { sel: "dex-cols", title: "Рядок пулу", text: "Один рядок — один пул: монети, протокол і мережа.", points: ["APY — дохідність за рік разом із відсотками на відсотки", "Сер. 30д — середній APY за місяць: дуже високий APY рідко тримається довго", "TVL — більше грошей у пулі зазвичай означає надійніший пул"] },
      { sel: "dex-actions", title: "Умови й ризики", text: "Тут плюси й ризики пулу і кнопка «Перейти на …» — на сайт протоколу. Вкладайте лише через офіційний сайт і лише те, що готові втратити." },
    ],
    en: [
      { title: "What this page is for", text: "DeFi pools are income outside exchanges: you deposit coins from your own wallet into a protocol and earn a share of fees and rewards. Here are thousands of pools across all chains." },
      { sel: "dex-filters", title: "Filters", text: "Narrow the list to what suits you.", points: ["Stables only — no risk from the coin’s price", "Min TVL — hides small pools; TVL is how much money sits in a pool", "No IL risk — no impermanent loss, which happens when the prices of a pool’s two coins drift apart"] },
      { sel: "dex-amount", title: "Your amount", text: "Type an amount and every pool shows what you earn per month and per year." },
      { sel: "dex-cols", title: "A pool row", text: "One row is one pool: the coins, the protocol and the chain.", points: ["APY — yearly yield, counting interest on interest", "30d avg — the month’s average APY: a very high APY rarely lasts", "TVL — more money in a pool usually means a sturdier pool"] },
      { sel: "dex-actions", title: "Terms & risks", text: "The pool’s pros and risks and a “Go to …” button to the protocol’s site. Only deposit through the official site and only what you can afford to lose." },
    ],
    ru: [
      { title: "Зачем эта страница", text: "DeFi-пулы — доход вне бирж: вы вносите монеты со своего кошелька в протокол и получаете долю комиссий и наград. Здесь тысячи пулов во всех сетях." },
      { sel: "dex-filters", title: "Фильтры", text: "Сузьте список до того, что вам подходит.", points: ["Только стейблы — без риска цены монеты", "Мин. TVL — скрывает мелкие пулы; TVL — сколько денег лежит в пуле", "Без IL-риска — без непостоянных потерь, когда цены двух монет в пуле расходятся"] },
      { sel: "dex-amount", title: "Ваша сумма", text: "Введите сумму — у каждого пула появится заработок за месяц и за год." },
      { sel: "dex-cols", title: "Строка пула", text: "Одна строка — один пул: монеты, протокол и сеть.", points: ["APY — доходность за год с учётом процентов на проценты", "Ср. 30д — средний APY за месяц: очень высокий APY редко держится долго", "TVL — больше денег в пуле обычно значит надёжнее пул"] },
      { sel: "dex-actions", title: "Условия и риски", text: "Здесь плюсы и риски пула и кнопка «Перейти на …» — на сайт протокола. Вкладывайте только через официальный сайт и только то, что готовы потерять." },
    ],
  },
};

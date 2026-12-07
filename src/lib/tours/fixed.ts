import type { Tour } from "./types";

/** /fixed/: Pendle PT markets on stablecoins (app/[lang]/fixed/page.tsx).
 *  audit 07.12 (wave 2): 7 steps → 5. Tabs and the search / filter row were dropped. */
export const FIXED_TOUR: Tour = {
  id: "fixed",
  name: { uk: "Фіксована дохідність", en: "Fixed yield", ru: "Фиксированная доходность" },
  steps: {
    uk: [
      { title: "Що таке фіксована дохідність", text: "У протоколі Pendle можна купити PT-токен стейблкоїна зі знижкою, а в дату погашення обміняти його на повну вартість. Тому дохідність відома наперед." },
      { sel: "fixed-guide", title: "Інструкція", text: "Ще не купували PT — почніть звідси: як підключити гаманець, вибрати ринок і купити." },
      { sel: "fixed-row", title: "Рядок ринку", text: "Один рядок — один PT-токен; клік відкриває його на Pendle.", points: ["Фікс. APY — річна дохідність, якщо тримати до погашення", "Погашення — дата, коли PT обміняють на повну вартість", "Ліквідність — скільки грошей у ринку: що більше, то легше продати без втрат"] },
      { sel: "fixed-note", title: "Головний ризик", text: "Фіксується лише дохідність, а не сам стейблкоїн: якщо він втратить прив'язку до долара, PT теж подешевшає. Продати до погашення можна, але за ринковою ціною." },
      { title: "Як обрати", text: "Для першого разу беріть ринок із великою ліквідністю і строком, на який гроші вам точно не знадобляться." },
    ],
    en: [
      { title: "What fixed yield is", text: "On Pendle you can buy a stablecoin’s PT token at a discount and swap it for the full value at maturity. That is why the yield is known in advance." },
      { sel: "fixed-guide", title: "Guide", text: "Never bought a PT? Start here: how to connect a wallet, pick a market and buy." },
      { sel: "fixed-row", title: "A market row", text: "One row is one PT token; click it to open it on Pendle.", points: ["Fixed APY — the yearly yield if you hold to maturity", "Maturity — the date the PT is swapped for its full value", "Liquidity — money in the market: the more, the easier to sell without a loss"] },
      { sel: "fixed-note", title: "The main risk", text: "Only the yield is fixed, not the stablecoin itself: if it loses its dollar peg, the PT falls too. You can sell before maturity, but at the market price." },
      { title: "How to choose", text: "For a first try, take a market with large liquidity and a term during which you surely won’t need the money." },
    ],
    ru: [
      { title: "Что такое фиксированная доходность", text: "В протоколе Pendle можно купить PT-токен стейблкоина со скидкой, а в дату погашения обменять его на полную стоимость. Поэтому доходность известна заранее." },
      { sel: "fixed-guide", title: "Инструкция", text: "Ещё не покупали PT — начните отсюда: как подключить кошелёк, выбрать рынок и купить." },
      { sel: "fixed-row", title: "Строка рынка", text: "Одна строка — один PT-токен; клик открывает его на Pendle.", points: ["Фикс. APY — годовая доходность, если держать до погашения", "Погашение — дата, когда PT обменяют на полную стоимость", "Ликвидность — сколько денег в рынке: чем больше, тем легче продать без потерь"] },
      { sel: "fixed-note", title: "Главный риск", text: "Фиксируется только доходность, а не сам стейблкоин: если он потеряет привязку к доллару, PT тоже подешевеет. Продать до погашения можно, но по рыночной цене." },
      { title: "Как выбрать", text: "Для первого раза берите рынок с большой ликвидностью и сроком, на который деньги вам точно не понадобятся." },
    ],
  },
};

import type { Tour } from "./types";

/** /t/ — the coin index (components/TokenIndex.tsx).
 *  audit 07.12 (wave 2): 6 steps → 4. The three group steps became one (the first group's heading); the tile keeps 3 points. */
export const TOKENS_TOUR: Tour = {
  id: "tokens",
  name: { uk: "За монетою", en: "By coin", ru: "По монете" },
  steps: {
    uk: [
      { title: "Акції за монетою", text: "Усе навколо однієї монети: в яких акціях її роздають, де дають за стейк і де на неї найвищі відсотки. Зручно, якщо монета у вас уже є." },
      { sel: "tokens-search", title: "Пошук монети", text: "Введіть тікер, наприклад SOL або USDT." },
      { sel: "tokens-promos", title: "Групи монет", text: "Спершу монети, які зараз роздають в акціях, нижче — лише з Launchpool і лише з Earn." },
      { sel: "tokens-tile", title: "Плитка монети", text: "Натисніть, щоб відкрити сторінку монети.", points: ["N акцій — скільки акцій роздають цю монету", "N Launchpool — у скількох пулах її дають або приймають", "Earn до X% — найвища звичайна ставка відсотків на біржі"] },
    ],
    en: [
      { title: "Promos by coin", text: "Everything around one coin: which promos give it away, where it is paid for staking and where it earns the most interest. Handy if you already hold the coin." },
      { sel: "tokens-search", title: "Find a coin", text: "Type a ticker, say SOL or USDT." },
      { sel: "tokens-promos", title: "Coin groups", text: "First the coins given away in promos right now, then those with only a Launchpool or only Earn." },
      { sel: "tokens-tile", title: "Coin tile", text: "Tap to open the coin’s page.", points: ["N promos — how many promos give this coin away", "N Launchpool — how many pools pay it or accept it", "Earn up to X% — the best regular interest rate on an exchange"] },
    ],
    ru: [
      { title: "Акции по монете", text: "Всё вокруг одной монеты: в каких акциях её раздают, где дают за стейк и где на неё самые высокие проценты. Удобно, если монета у вас уже есть." },
      { sel: "tokens-search", title: "Поиск монеты", text: "Введите тикер, например SOL или USDT." },
      { sel: "tokens-promos", title: "Группы монет", text: "Сначала монеты, которые сейчас раздают в акциях, ниже — только с Launchpool и только с Earn." },
      { sel: "tokens-tile", title: "Плитка монеты", text: "Нажмите, чтобы открыть страницу монеты.", points: ["N акций — сколько акций раздают эту монету", "N Launchpool — в скольких пулах её дают или принимают", "Earn до X% — самая высокая обычная ставка процентов на бирже"] },
    ],
  },
};

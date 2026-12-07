import type { Tour } from "./types";

/** /zero-fees/: where to trade with no trading fee (app/[lang]/zero-fees/page.tsx; cards = components/PromoCard.tsx).
 *  audit 07.12 (wave 2): 7 steps → 5. The card's money block and save / hide buttons were dropped (the home tour covers them). */
export const ZEROFEES_TOUR: Tour = {
  id: "zerofees",
  name: { uk: "0% комісії", en: "0% fees", ru: "0% комиссии" },
  steps: {
    uk: [
      { title: "Для чого ця сторінка", text: "Біржі й DEX, які зараз не беруть комісію за торгівлю. Якщо торгуєте часто, це пряма економія." },
      { sel: "zerofees-standing", title: "Постійно", text: "Нуль комісій без дати завершення: діє, доки біржа його не скасує." },
      { sel: "zerofees-campaigns", title: "На час", text: "Нуль лише до кінця кампанії; першими стоять ті, що закінчуються раніше." },
      { sel: "card", title: "Картка пропозиції", text: "Позначка під заголовком підкаже обмеження, наприклад «Для нових користувачів». Натисніть картку, щоб побачити, на які пари діє нуль." },
      { sel: "zerofees-tips", title: "На що звернути увагу", text: "0% часто лише на окремі пари або тільки для лімітних заявок, а різниця між ціною купівлі й продажу буває більшою. Обсяг на таких парах зазвичай не йде в змагання." },
    ],
    en: [
      { title: "What this page is for", text: "Exchanges and DEXs that currently charge no trading fee. If you trade often, that is a direct saving." },
      { sel: "zerofees-standing", title: "Ongoing", text: "Zero fees with no end date: they stay until the exchange cancels them." },
      { sel: "zerofees-campaigns", title: "Time-limited", text: "Zero fees only until the campaign ends; the ones ending soonest come first." },
      { sel: "card", title: "Offer card", text: "The tag under the title flags limits, such as “New users”. Tap the card to see which pairs are fee-free." },
      { sel: "zerofees-tips", title: "What to check", text: "0% often covers only some pairs or only limit orders, and the gap between buy and sell prices can be wider. Volume on such pairs usually doesn’t count toward competitions." },
    ],
    ru: [
      { title: "Для чего эта страница", text: "Биржи и DEX, которые сейчас не берут комиссию за торговлю. Если торгуете часто, это прямая экономия." },
      { sel: "zerofees-standing", title: "Постоянно", text: "Ноль комиссий без даты окончания: действует, пока биржа его не отменит." },
      { sel: "zerofees-campaigns", title: "На время", text: "Ноль только до конца кампании; первыми идут те, что заканчиваются раньше." },
      { sel: "card", title: "Карточка предложения", text: "Пометка под заголовком подскажет ограничения, например «Для новых пользователей». Нажмите карточку, чтобы увидеть, на какие пары действует ноль." },
      { sel: "zerofees-tips", title: "На что обратить внимание", text: "0% часто только на отдельные пары или только для лимитных заявок, а разница между ценой покупки и продажи бывает больше. Объём на таких парах обычно не идёт в соревнования." },
    ],
  },
};

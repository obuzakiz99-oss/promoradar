import type { Tour } from "./types";

/** /unlocks/: token unlock calendar (app/[lang]/unlocks/page.tsx, CalAdd.tsx).
 *  audit 07.12 (wave 2): 10 steps → 5. Tabs, the "how to read" toggle, the search row and the source line were dropped. */
export const UNLOCKS_TOUR: Tour = {
  id: "unlocks",
  name: { uk: "Розблокування токенів", en: "Token unlocks", ru: "Разблокировки токенов" },
  steps: {
    uk: [
      { title: "Що таке розблокування", text: "Розблокування (розлок) — день, коли монети команди чи інвесторів виходять на ринок. Багато нових монет — ризик продажів, тому ціна часто слабшає ще до дати." },
      { sel: "unlocks-big", title: "Великі розлоки", text: "Найбільші розлоки найближчим часом. Натисніть картку, щоб відкрити сторінку монети." },
      { sel: "unlocks-table", title: "Таблиця розлоків", text: "~50 найближчих розлоків.", points: ["Скільки — сума в доларах за поточною ціною", "Тиск — розлок у % від вартості всіх монет в обігу: від 1% помітно, від 5% дуже багато", "Кому — інвестори й отримувачі аірдропів продають частіше, ніж казна проєкту"] },
      { sel: "unlocks-impact", title: "Як вплине на ціну", text: "Наша груба оцінка від «Слабкий» до «Сильний»; наведіть, щоб побачити чому. Це не прогноз: ринок часто враховує розлок заздалегідь." },
      { sel: "unlocks-cal", title: "Нагадування", text: "Кнопка з календариком нагадає за добу до розлоку, щоб ви встигли вирішити, тримати монету чи ні." },
    ],
    en: [
      { title: "What an unlock is", text: "An unlock is the day the team’s or investors’ coins reach the market. Lots of new coins mean a risk of selling, so the price often weakens before the date." },
      { sel: "unlocks-big", title: "Big unlocks", text: "The largest unlocks coming up. Tap a card to open the coin’s page." },
      { sel: "unlocks-table", title: "Unlock table", text: "The ~50 nearest unlocks.", points: ["Amount — USD at the current price", "Pressure — the unlock as % of the value of all coins in circulation: from 1% noticeable, from 5% a lot", "To whom — investors and airdrop recipients sell more often than a project treasury"] },
      { sel: "unlocks-impact", title: "Likely price impact", text: "Our rough estimate from “Low” to “Strong”; hover to see why. It is not a forecast: markets often price an unlock in ahead of time." },
      { sel: "unlocks-cal", title: "Reminder", text: "The calendar button reminds you a day before the unlock, so you have time to decide whether to keep the coin." },
    ],
    ru: [
      { title: "Что такое разблокировка", text: "Разблокировка (разлок) — день, когда монеты команды или инвесторов выходят на рынок. Много новых монет — риск продаж, поэтому цена часто слабеет ещё до даты." },
      { sel: "unlocks-big", title: "Большие разлоки", text: "Самые крупные разлоки в ближайшее время. Нажмите карточку, чтобы открыть страницу монеты." },
      { sel: "unlocks-table", title: "Таблица разлоков", text: "~50 ближайших разлоков.", points: ["Сколько — сумма в долларах по текущей цене", "Давление — разлок в % от стоимости всех монет в обороте: от 1% заметно, от 5% очень много", "Кому — инвесторы и получатели аирдропов продают чаще, чем казна проекта"] },
      { sel: "unlocks-impact", title: "Как повлияет на цену", text: "Наша грубая оценка от «Слабое» до «Сильное»; наведите, чтобы увидеть почему. Это не прогноз: рынок часто учитывает разлок заранее." },
      { sel: "unlocks-cal", title: "Напоминание", text: "Кнопка с календариком напомнит за сутки до разлока, чтобы вы успели решить, держать монету или нет." },
    ],
  },
};

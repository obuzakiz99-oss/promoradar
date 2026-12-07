import type { Tour } from "./types";

/** /history/ — Launchpool history & insights (app/[lang]/history/page.tsx, ChartPicker, InsightsSections).
 *  May be absent (skipped): history-drop-chart (no snapshots yet), history-curve (< 10 pools), history-after (no data).
 *  audit 07.12 (wave 2): 9 steps → 5. The live-pool table, per-exchange table, list of all pools and the Gate decay table were
 *  dropped: the chart, the typical curve, the 3-month totals and "tokens after the pool" answer the page's two questions. */
export const HISTORY_TOUR: Tour = {
  id: "history",
  name: { uk: "Історія Launchpool", en: "Launchpool history", ru: "История Launchpool" },
  steps: {
    uk: [
      { title: "Навіщо ця сторінка", text: "Тут видно, як швидко падає річний відсоток (APR) пулу після старту і що буває з токеном після Launchpool. Дані — наші знімки кожні ~30 хвилин і архіви бірж." },
      { sel: "history-drop-chart", title: "Як падає APR зараз", text: "Живі пули: зміна APR у відсотках від першого значення, яке ми побачили. Нижче нуля — APR упав." },
      { sel: "history-curve", title: "Типова крива", text: "Яка частка стартового APR лишається через N годин після відкриття пулу; ×0,5 — упав удвічі. Так видно, чи варто заходити в пул, що йде вже кілька днів." },
      { sel: "history-stats", title: "Launchpool за 3 місяці", text: "Підсумки всіх пулів за 90 днів: скільки їх було, типовий фінальний APR і скільки днів зазвичай триває пул." },
      { sel: "history-after", title: "Токени після Launchpool", text: "Що стало з ціною токена через 7, 30 і 90 днів після пулу: зелене — подорожчав, червоне — подешевшав. Звідси видно, чи продавати нагороду одразу." },
    ],
    en: [
      { title: "What this page is for", text: "How fast a pool’s yearly rate (APR) falls after it starts, and what happens to the token after a Launchpool. Data: our snapshots every ~30 minutes and the exchanges’ archives." },
      { sel: "history-drop-chart", title: "How APR is falling now", text: "Live pools: APR change in percent of the first value we saw. Below zero means the APR dropped." },
      { sel: "history-curve", title: "Typical curve", text: "What share of the starting APR is left N hours after a pool opens; ×0.5 means it halved. It shows whether a pool that has run for days is still worth joining." },
      { sel: "history-stats", title: "Launchpools over 3 months", text: "Totals for every pool in the last 90 days: how many there were, the typical final APR and how many days a pool usually runs." },
      { sel: "history-after", title: "Tokens after a Launchpool", text: "What the token’s price did 7, 30 and 90 days after the pool: green went up, red went down. This tells you whether to sell the reward right away." },
    ],
    ru: [
      { title: "Зачем эта страница", text: "Здесь видно, как быстро падает годовой процент (APR) пула после старта и что бывает с токеном после Launchpool. Данные — наши снимки каждые ~30 минут и архивы бирж." },
      { sel: "history-drop-chart", title: "Как падает APR сейчас", text: "Живые пулы: изменение APR в процентах от первого значения, которое мы увидели. Ниже нуля — APR упал." },
      { sel: "history-curve", title: "Типичная кривая", text: "Какая доля стартового APR остаётся через N часов после открытия пула; ×0,5 — упал вдвое. Так видно, стоит ли заходить в пул, который идёт уже несколько дней." },
      { sel: "history-stats", title: "Launchpool за 3 месяца", text: "Итоги всех пулов за 90 дней: сколько их было, типичный финальный APR и сколько дней обычно идёт пул." },
      { sel: "history-after", title: "Токены после Launchpool", text: "Что стало с ценой токена через 7, 30 и 90 дней после пула: зелёное — подорожал, красное — подешевел. Отсюда видно, продавать ли награду сразу." },
    ],
  },
};

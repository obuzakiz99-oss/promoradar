import type { Tour } from "./types";

/** Home page: the promo feed (components/PromoExplorer.tsx, PromoCard.tsx).
 *  audit 07.12 (wave 2): 12 steps → 5. Search, sort, filters and promo-type chips are plain UI and were dropped; the hero's
 *  radar and stats are not used (the hero is being reworked and the tour is offered only after the reader scrolls past it). */
export const HOME_TOUR: Tour = {
  id: "home",
  name: { uk: "Головна: усі акції", en: "Home: all promos", ru: "Главная: все акции" },
  steps: {
    uk: [
      { title: "Що таке PromoRadar", text: "Ми щодня збираємо акції криптобірж і рахуємо, скільки на них реально отримає звичайна людина. Ось як цим користуватися." },
      { sel: "sections", title: "Розділи акцій", text: "Усі акції, роздачі токенів (аірдропи), торгівля без комісії й пошук за монетою. Оберіть те, що вам зараз потрібно." },
      { sel: "card", title: "Картка акції", text: "Одна картка — одна акція; позначки під заголовком кажуть, для кого вона. Натисніть картку, щоб побачити умови простими словами, кроки участі й ризики." },
      { sel: "card-money", title: "Скільки можна отримати", text: "Тут головна цифра картки. Якщо є рядок «Реально отримаєте ≈ $…», це наша оцінка для звичайного учасника після комісій і витрат.", points: ["Максимум на 1 людину — стеля за правилами, до неї доходять небагато", "Поріг від $… / торгувати від $… — скільки треба вкласти чи наторгувати"] },
      { sel: "nav", title: "Інші розділи", text: "Відсотки на біржі, розблокування токенів і поради новачкам — у меню. На кожній сторінці є кнопка «Як користуватися сторінкою»." },
    ],
    en: [
      { title: "What PromoRadar is", text: "Every day we collect crypto exchange promos and work out what an ordinary person really gets from them. Here is how to use it." },
      { sel: "sections", title: "Promo sections", text: "All promos, token giveaways (airdrops), fee-free trading and a search by coin. Pick what you need right now." },
      { sel: "card", title: "Promo card", text: "One card is one promo; the tags under the title say who it is for. Tap the card for the terms in plain words, the steps to join and the risks." },
      { sel: "card-money", title: "What you can get", text: "The card’s main number is here. A “You will really get ≈ $…” line is our estimate for an ordinary participant after fees and costs.", points: ["Max per person — the cap in the rules, few people reach it", "Entry from $… / trade from $… — how much you need to put in or trade"] },
      { sel: "nav", title: "Other sections", text: "Exchange interest, token unlocks and tips for beginners are in the menu. Every page has a “How to use this page” button." },
    ],
    ru: [
      { title: "Что такое PromoRadar", text: "Мы каждый день собираем акции криптобирж и считаем, сколько на них реально получит обычный человек. Вот как этим пользоваться." },
      { sel: "sections", title: "Разделы акций", text: "Все акции, раздачи токенов (аирдропы), торговля без комиссии и поиск по монете. Выберите то, что вам сейчас нужно." },
      { sel: "card", title: "Карточка акции", text: "Одна карточка — одна акция; пометки под заголовком говорят, для кого она. Нажмите карточку, чтобы увидеть условия простыми словами, шаги участия и риски." },
      { sel: "card-money", title: "Сколько можно получить", text: "Здесь главная цифра карточки. Если есть строка «Реально получите ≈ $…», это наша оценка для обычного участника после комиссий и затрат.", points: ["Максимум на 1 человека — потолок по правилам, до него доходят немногие", "Порог от $… / торговать от $… — сколько нужно вложить или наторговать"] },
      { sel: "nav", title: "Другие разделы", text: "Проценты на бирже, разблокировки токенов и советы новичкам — в меню. На каждой странице есть кнопка «Как пользоваться страницей»." },
    ],
  },
};

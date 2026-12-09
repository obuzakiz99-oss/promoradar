import type { Tour } from "./types";

/** /sales/: public token sales and pre-IPO tokens (app/[lang]/sales/page.tsx).
 *  audit 07.12 (wave 2): 9 steps → 5 (tabs, sale groups and the name cell dropped); owner 09.12: the pre-IPO step is back (6). */
export const SALES_TOUR: Tour = {
  id: "sales",
  name: { uk: "Токен-сейли", en: "Token sales", ru: "Токен-сейлы" },
  steps: {
    uk: [
      { title: "Що таке токен-сейл", text: "Публічний продаж нового токена до початку торгів: Launchpad бірж, Binance Wallet, IDO. Приватні раунди й «пресейли» ми не показуємо: серед них багато шахрайства." },
      { sel: "sales-how", title: "Як узяти участь", text: "Перевірте умови (KYC — перевірка особи, ліміти), заздалегідь покладіть гроші на біржу чи в гаманець і подайте заявку, поки відкрита підписка." },
      { sel: "sales-risk", title: "Ризик", text: "Після лістингу ціна може впасти нижче ціни продажу. Вкладайте лише те, що готові втратити." },
      { sel: "sales-preipo", title: "Pre-IPO токени", text: "Токени, прив'язані до акцій компанії ще до її виходу на біржу. Один блок — одна компанія, усередині всі біржі, де токен є зараз. Це не самі акції, а токен біржі, що відстежує їхню ціну.", points: ["Підписка — купівля за ціною розміщення", "Торгівля — токен уже можна купити чи продати", "Акція — промо з нагородою в цьому токені"] },
      { sel: "sales-time", title: "Строки й гроші", text: "Скільки часу лишилось (жовтим — менше 2 днів) і масштаб продажу.", points: ["Збирають — скільки проєкт хоче залучити", "Оцінка проєкту (FDV) — вартість усіх токенів за ціною сейлу: що вона вища, то дорожче ви купуєте"] },
      { sel: "sales-actions", title: "Нагадування й деталі", text: "Кнопка з календариком нагадає за годину до старту. «Деталі» відкриває умови продажу." },
    ],
    en: [
      { title: "What a token sale is", text: "A public sale of a new token before trading starts: exchange Launchpads, Binance Wallet, IDOs. We leave out private rounds and “presales”: many of them are scams." },
      { sel: "sales-how", title: "How to take part", text: "Check the rules (KYC is an identity check; limits), put the money on the exchange or in a wallet in advance and apply while the subscription is open." },
      { sel: "sales-risk", title: "Risk", text: "After the listing the price can drop below the sale price. Only put in what you can afford to lose." },
      { sel: "sales-preipo", title: "Pre-IPO tokens", text: "Tokens tied to a company's shares before it goes public. One block per company, inside every exchange that has the token now. These are not the shares themselves but an exchange token tracking their price.", points: ["Subscription — buy at the offer price", "Trading — the token can already be bought or sold", "Promo — a promo paid in this token"] },
      { sel: "sales-time", title: "Timing and money", text: "Time left (amber when under 2 days) and the size of the sale.", points: ["Raising — how much the project wants to raise", "Project valuation (FDV) — the value of all tokens at the sale price: the higher it is, the more you pay"] },
      { sel: "sales-actions", title: "Reminder and details", text: "The calendar button reminds you an hour before the start. “Details” opens the terms of the sale." },
    ],
    ru: [
      { title: "Что такое токен-сейл", text: "Публичная продажа нового токена до начала торгов: Launchpad бирж, Binance Wallet, IDO. Приватные раунды и «пресейлы» мы не показываем: среди них много мошенничества." },
      { sel: "sales-how", title: "Как участвовать", text: "Проверьте условия (KYC — проверка личности, лимиты), заранее положите деньги на биржу или в кошелёк и подайте заявку, пока открыта подписка." },
      { sel: "sales-risk", title: "Риск", text: "После листинга цена может упасть ниже цены продажи. Вкладывайте только то, что готовы потерять." },
      { sel: "sales-preipo", title: "Pre-IPO токены", text: "Токены, привязанные к акциям компании ещё до её выхода на биржу. Один блок — одна компания, внутри все биржи, где токен есть сейчас. Это не сами акции, а токен биржи, отслеживающий их цену.", points: ["Подписка — покупка по цене размещения", "Торговля — токен уже можно купить или продать", "Акция — промо с наградой в этом токене"] },
      { sel: "sales-time", title: "Сроки и деньги", text: "Сколько времени осталось (жёлтым — меньше 2 дней) и масштаб продажи.", points: ["Собирают — сколько проект хочет привлечь", "Оценка проекта (FDV) — стоимость всех токенов по цене сейла: чем она выше, тем дороже вы покупаете"] },
      { sel: "sales-actions", title: "Напоминание и детали", text: "Кнопка с календариком напомнит за час до старта. «Детали» открывает условия продажи." },
    ],
  },
};

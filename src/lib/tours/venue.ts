import type { Tour } from "./types";

/** /v/<exchange>/ — one exchange (app/[lang]/v/[id]/page.tsx, VenuePayout.tsx, PromoExplorer.tsx, PromoCard.tsx).
 *  venue-noauto shows only for exchanges we can't read automatically (skipped elsewhere).
 *  audit 07.12 (wave 2): 7 steps → 5. The feed's tools (4 points) and the other-venues links were dropped. */
export const VENUE_TOUR: Tour = {
  id: "venue",
  name: { uk: "Сторінка біржі", en: "Exchange page", ru: "Страница биржи" },
  steps: {
    uk: [
      { title: "Сторінка біржі", text: "Усе про одну біржу: її активні акції і як вона виплачує нагороди." },
      { sel: "venue-head", title: "Біржа", text: "Перша кнопка веде на офіційний сайт біржі. «Як взяти участь» — покрокова інструкція для неї (є не для всіх)." },
      { sel: "venue-noauto", title: "Дані з затримкою", text: "Ця біржа не дає читати свої акції автоматично, тож тут їх може бути менше. Повний список — на її офіційній сторінці, кнопка справа." },
      { sel: "venue-payout", title: "Як платить біржа", text: "Чи будуть це живі гроші і коли.", points: ["Ваучер, бонус, бали — не живі гроші: їх зазвичай можна лише використати на біржі", "Типова виплата — за скільки днів після кінця акції приходить нагорода", "Забирати вручну — нагороду треба забрати самому на сайті біржі"] },
      { sel: "card-money", title: "Скільки можна отримати", text: "Головна цифра картки; рядок «Реально отримаєте ≈ $…», де він є, — наша оцінка для звичайного учасника після витрат. Натисніть картку — відкриються умови й кроки участі." },
    ],
    en: [
      { title: "Exchange page", text: "Everything about one exchange: its live promos and how it pays rewards." },
      { sel: "venue-head", title: "The exchange", text: "The first button opens the exchange’s official site. “How to join” is a step-by-step guide for it (not for all)." },
      { sel: "venue-noauto", title: "Data with a delay", text: "This exchange doesn’t let its promos be read automatically, so fewer may show here. The full list is on its official page, the button on the right." },
      { sel: "venue-payout", title: "How the exchange pays", text: "Is it real money, and when.", points: ["Voucher, bonus, points — not real money: usually you can only use them on the exchange", "Typical payout — how many days after the promo ends the reward arrives", "Claim manually — you have to claim the reward yourself on the exchange’s site"] },
      { sel: "card-money", title: "What you can get", text: "The card’s main number; a “You will really get ≈ $…” line, where there is one, is our estimate for an ordinary participant after costs. Tap a card for the terms and steps to join." },
    ],
    ru: [
      { title: "Страница биржи", text: "Всё об одной бирже: её активные акции и как она выплачивает награды." },
      { sel: "venue-head", title: "Биржа", text: "Первая кнопка ведёт на официальный сайт биржи. «Как участвовать» — пошаговая инструкция для неё (есть не для всех)." },
      { sel: "venue-noauto", title: "Данные с задержкой", text: "Эта биржа не даёт читать свои акции автоматически, поэтому здесь их может быть меньше. Полный список — на её официальной странице, кнопка справа." },
      { sel: "venue-payout", title: "Как платит биржа", text: "Будут ли это живые деньги и когда.", points: ["Ваучер, бонус, баллы — не живые деньги: обычно их можно только использовать на бирже", "Типичная выплата — через сколько дней после конца акции приходит награда", "Забирать вручную — награду нужно забрать самому на сайте биржи"] },
      { sel: "card-money", title: "Сколько можно получить", text: "Главная цифра карточки; строка «Реально получите ≈ $…», где она есть, — наша оценка для обычного участника после затрат. Нажмите карточку — откроются условия и шаги участия." },
    ],
  },
};

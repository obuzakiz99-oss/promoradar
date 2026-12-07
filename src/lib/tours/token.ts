import type { Tour } from "./types";

/** /t/<coin>/ — one coin across all exchanges (app/[lang]/t/[sym]/page.tsx). Empty sections are not rendered → skipped.
 *  audit 07.12 (wave 2): 8 steps → 5. Price header, "stake the coin" pools and related coins were dropped. */
export const TOKEN_TOUR: Tour = {
  id: "token",
  name: { uk: "Сторінка монети", en: "Coin page", ru: "Страница монеты" },
  steps: {
    uk: [
      { title: "Сторінка монети", text: "Усе про одну монету з усіх бірж: акції, Launchpool і відсотки Earn. Якого розділу немає, того зараз просто немає." },
      { sel: "token-unlock", title: "Наступний розлок", text: "Коли й на яку суму розблокуються нові монети команди чи інвесторів. Великий розлок часто тисне на ціну." },
      { sel: "token-promos", title: "Акції з цією монетою", text: "Акції, де нагорода — ця монета. Рядок «Реально отримаєте ≈ $…» на картці — наша оцінка для звичайного учасника." },
      { sel: "token-lpreward", title: "Launchpool: отримати монету", text: "Пули, де цю монету нараховують за стейк інших монет. Натисніть, щоб відкрити сторінку пулу." },
      { sel: "token-earn", title: "Відсотки Earn", text: "Де монета приносить відсотки за зберігання на біржі; найвища ставка першою.", points: ["гнучкий — можна забрати будь-коли", "фікс. N дн. — гроші заблоковані на N днів", "для нових — лише для нових акаунтів біржі"] },
    ],
    en: [
      { title: "Coin page", text: "Everything about one coin across all exchanges: promos, Launchpools and Earn interest. If a section is missing, there is simply nothing like it right now." },
      { sel: "token-unlock", title: "Next unlock", text: "When and for how much the team’s or investors’ coins unlock next. A big unlock often weighs on the price." },
      { sel: "token-promos", title: "Promos paying this coin", text: "Promos whose reward is this coin. A “You will really get ≈ $…” line on a card is our estimate for an ordinary participant." },
      { sel: "token-lpreward", title: "Launchpool: earn the coin", text: "Pools that pay this coin for staking other coins. Tap to open the pool’s page." },
      { sel: "token-earn", title: "Earn interest", text: "Where the coin earns interest for being kept on an exchange; the best rate first.", points: ["flexible — withdraw any time", "fixed N d — the money is locked for N days", "new users — only for new accounts on the exchange"] },
    ],
    ru: [
      { title: "Страница монеты", text: "Всё об одной монете со всех бирж: акции, Launchpool и проценты Earn. Какого раздела нет, того сейчас просто нет." },
      { sel: "token-unlock", title: "Следующий разлок", text: "Когда и на какую сумму разблокируются новые монеты команды или инвесторов. Крупный разлок часто давит на цену." },
      { sel: "token-promos", title: "Акции с этой монетой", text: "Акции, где награда — эта монета. Строка «Реально получите ≈ $…» на карточке — наша оценка для обычного участника." },
      { sel: "token-lpreward", title: "Launchpool: получить монету", text: "Пулы, где эту монету начисляют за стейк других монет. Нажмите, чтобы открыть страницу пула." },
      { sel: "token-earn", title: "Проценты Earn", text: "Где монета приносит проценты за хранение на бирже; самая высокая ставка первой.", points: ["гибкий — можно забрать в любой момент", "фикс. N дн. — деньги заблокированы на N дней", "для новых — только для новых аккаунтов биржи"] },
    ],
  },
};

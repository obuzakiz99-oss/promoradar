import type { Tour } from "./types";

/** /calendar/: promo and Launchpool starts / ends for the next 45 days (components/CalendarBoard.tsx).
 *  audit 07.12 (wave 2): 8 steps → 4. Tabs, day headings and "more days" were dropped; the closing tip moved into "add to calendar". */
export const CALENDAR_TOUR: Tour = {
  id: "calendar",
  name: { uk: "Календар акцій", en: "Promo calendar", ru: "Календарь акций" },
  steps: {
    uk: [
      { title: "Для чого календар", text: "По днях: що стартує і що закінчується найближчі 45 днів — акції бірж і пули Launchpool. Щоб не пропустити старт чи останній день участі." },
      { sel: "calendar-utc", title: "Час — за UTC", text: "У Києві взимку це +2 години, улітку +3: подія о 12:00 UTC взимку — це 14:00 за Києвом." },
      { sel: "calendar-row", title: "Подія", text: "Натисніть назву, щоб відкрити умови на PromoRadar.", points: ["Старт (синім) — можна долучатися", "Кінець (жовтим) — останній момент участі, після нього нічого не зарахують"] },
      { sel: "calendar-add", title: "Додати в календар", text: "Кнопка додає подію в Google Calendar або в календар iPhone / Outlook з нагадуванням за 2 години. Додайте «Кінець» акцій, у яких берете участь." },
    ],
    en: [
      { title: "What the calendar is for", text: "Day by day: what starts and ends in the next 45 days — exchange promos and Launchpool pools. So you don’t miss a start or the last day to take part." },
      { sel: "calendar-utc", title: "Times are UTC", text: "Convert to your own time zone: for example, 12:00 UTC is 14:00 in Kyiv in winter and 15:00 in summer." },
      { sel: "calendar-row", title: "An event", text: "Tap the title to open the terms on PromoRadar.", points: ["Starts (blue) — you can join", "Ends (amber) — the last moment to take part; nothing counts after it"] },
      { sel: "calendar-add", title: "Add to calendar", text: "The button adds the event to Google Calendar or to iPhone / Outlook calendar with a reminder 2 hours ahead. Add the “Ends” of the promos you take part in." },
    ],
    ru: [
      { title: "Для чего календарь", text: "По дням: что стартует и что заканчивается в ближайшие 45 дней — акции бирж и пулы Launchpool. Чтобы не пропустить старт или последний день участия." },
      { sel: "calendar-utc", title: "Время — по UTC", text: "В Киеве зимой это +2 часа, летом +3: событие в 12:00 UTC зимой — это 14:00 по Киеву." },
      { sel: "calendar-row", title: "Событие", text: "Нажмите название, чтобы открыть условия на PromoRadar.", points: ["Старт (синим) — можно участвовать", "Конец (жёлтым) — последний момент участия, после него ничего не засчитают"] },
      { sel: "calendar-add", title: "Добавить в календарь", text: "Кнопка добавляет событие в Google Calendar или в календарь iPhone / Outlook с напоминанием за 2 часа. Добавьте «Конец» акций, в которых участвуете." },
    ],
  },
};

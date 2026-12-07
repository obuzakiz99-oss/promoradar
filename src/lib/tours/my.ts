import type { Tour } from "./types";

/** /my/ — saved promos (components/MyBoard.tsx). Empty list → only my-empty is rendered; with promos → the rest.
 *  audit 07.12 (wave 2): 5 steps → 4. The filter / sort step (5 points) was dropped; totals and the row lost their point lists. */
export const MY_TOUR: Tour = {
  id: "my",
  name: { uk: "Збережені акції", en: "Saved promos", ru: "Сохранённые акции" },
  steps: {
    uk: [
      { title: "Збережені акції", text: "Акції, які ви позначили зірочкою ★, з вашим статусом і заробітком. Список зберігається лише в цьому браузері: на іншому пристрої його не буде." },
      { sel: "my-empty", title: "Поки порожньо", text: "Натисніть ★ на картці акції чи на її сторінці, і вона з'явиться тут." },
      { sel: "my-stats", title: "Підсумки", text: "Скільки всього заробили і в скількох акціях берете участь. «Дедлайни в календар» дає файл із нагадуванням за день до кінця кожної акції." },
      { sel: "my-row", title: "Рядок акції", text: "Позначте статус, впишіть, скільки заробили, і нотатку для себе. ✕ прибирає акцію зі списку." },
    ],
    en: [
      { title: "Saved promos", text: "Promos you marked with the ★, with your status and earnings. The list is kept in this browser only: it won’t be on another device." },
      { sel: "my-empty", title: "Empty for now", text: "Tap ★ on a promo card or on its page and it appears here." },
      { sel: "my-stats", title: "Totals", text: "How much you have earned in total and how many promos you have joined. “Deadlines to calendar” gives a file with a reminder a day before each promo ends." },
      { sel: "my-row", title: "A promo row", text: "Set the status, type what you earned and a note for yourself. ✕ removes the promo from the list." },
    ],
    ru: [
      { title: "Сохранённые акции", text: "Акции, которые вы отметили звёздочкой ★, с вашим статусом и заработком. Список хранится только в этом браузере: на другом устройстве его не будет." },
      { sel: "my-empty", title: "Пока пусто", text: "Нажмите ★ на карточке акции или на её странице, и она появится здесь." },
      { sel: "my-stats", title: "Итоги", text: "Сколько всего заработали и в скольких акциях участвуете. «Дедлайны в календарь» даёт файл с напоминанием за день до конца каждой акции." },
      { sel: "my-row", title: "Строка акции", text: "Отметьте статус, впишите, сколько заработали, и заметку для себя. ✕ убирает акцию из списка." },
    ],
  },
};

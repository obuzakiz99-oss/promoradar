import type { Tour } from "./types";

/** /learn/ — the beginner hub (components/LearnProgress.tsx LearnCards). The tour explains the section, not crypto.
 *  audit 07.12 (wave 2): 6 steps → 5. The 6-point list of pages was dropped: the cards describe themselves. */
export const LEARN_TOUR: Tour = {
  id: "learn",
  name: { uk: "Новачкам", en: "Beginners", ru: "Новичкам" },
  steps: {
    uk: [
      { title: "Розділ «Новачкам»", text: "Основи: як купити першу криптовалюту, як брати участь в акціях і як не потрапити до шахраїв. Розділи йдуть від простого до складнішого." },
      { sel: "learn-progress", title: "Ваш прогрес", text: "Скільки розділів ви вже пройшли. Прогрес зберігається в цьому браузері." },
      { sel: "learn-next", title: "Наступний крок", text: "Картка з позначкою «Наступний крок» — те, що варто відкрити зараз." },
      { sel: "learn-check", title: "«Це справжня біржа?»", text: "Вставте посилання з чату чи реклами — перевіримо, чи це офіційний сайт біржі. Робіть це щоразу, перш ніж вводити пароль або переказувати гроші." },
      { title: "З чого почати", text: "Ніколи не купували криптовалюту — відкрийте «Старт з нуля». Уже маєте акаунт на біржі — «Підібрати мені» покаже, що взяти." },
    ],
    en: [
      { title: "The “Beginners” section", text: "The basics: how to buy your first crypto, how to join promos and how not to fall for scammers. The pages go from simple to harder." },
      { sel: "learn-progress", title: "Your progress", text: "How many pages you have done. Progress is kept in this browser." },
      { sel: "learn-next", title: "Next step", text: "The card tagged “Next step” is the one to open now." },
      { sel: "learn-check", title: "“Is it the real exchange?”", text: "Paste a link from a chat or an ad and we check whether it is the exchange’s official site. Do it every time before typing a password or sending money." },
      { title: "Where to start", text: "Never bought crypto — open “Start from zero”. Already have an exchange account — “Pick for me” shows what to take." },
    ],
    ru: [
      { title: "Раздел «Новичкам»", text: "Основы: как купить первую криптовалюту, как участвовать в акциях и как не попасться мошенникам. Разделы идут от простого к сложному." },
      { sel: "learn-progress", title: "Ваш прогресс", text: "Сколько разделов вы уже прошли. Прогресс хранится в этом браузере." },
      { sel: "learn-next", title: "Следующий шаг", text: "Карточка с пометкой «Следующий шаг» — то, что стоит открыть сейчас." },
      { sel: "learn-check", title: "«Это настоящая биржа?»", text: "Вставьте ссылку из чата или рекламы — проверим, официальный ли это сайт биржи. Делайте это каждый раз, прежде чем вводить пароль или переводить деньги." },
      { title: "С чего начать", text: "Никогда не покупали криптовалюту — откройте «Старт с нуля». Уже есть аккаунт на бирже — «Подобрать мне» покажет, что взять." },
    ],
  },
};

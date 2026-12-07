import type { Tour } from "./types";

/** /drops/: exchange airdrops and giveaways grouped by type (app/[lang]/drops/page.tsx, lib/drops.ts).
 *  audit 07.12 (wave 2): 7 steps → 5. The 6-point list of quick links and "show more" were dropped; the closing advice was split
 *  between the quick links (where to start) and the how-to step (never enter a seed phrase). */
export const DROPS_TOUR: Tour = {
  id: "drops",
  name: { uk: "Аірдропи", en: "Airdrops", ru: "Аирдропы" },
  steps: {
    uk: [
      { title: "Що на цій сторінці", text: "Усі способи, якими біржі роздають токени, крім Launchpool і Earn. Для кожного типу роздачі пояснено, як заробити і чим ризикуєте." },
      { sel: "drops-jump", title: "Типи роздач", text: "Кнопки ведуть до розділів, число — скільки там акцій. Новачкам найпростіше почати зі «Стейблкоїни без вкладень»: гроші вкладати не треба." },
      { sel: "drops-head", title: "Складність", text: "Біля назви розділу — складність. «Просто» підходить новачкам, «Для досвідчених» — можна втратити більше, ніж заробити." },
      { sel: "drops-list", title: "Акції розділу", text: "Натисніть рядок — відкриються умови, кроки й оцінка, скільки реально можна отримати." },
      { sel: "drops-how", title: "Як заробити і ризик", text: "Інструкція саме для цього типу роздачі і що може піти не так. Ніколи не вводьте seed-фразу (слова-ключ від гаманця) на сайтах «claim»." },
    ],
    en: [
      { title: "What is on this page", text: "Every way exchanges give tokens away besides Launchpool and Earn. Each type of giveaway explains how to earn from it and what you risk." },
      { sel: "drops-jump", title: "Types of giveaways", text: "The buttons jump to sections; the number is how many promos are there. Beginners are best off starting with “Stablecoins with no deposit”: no money in." },
      { sel: "drops-head", title: "Difficulty", text: "Next to the section name is its difficulty. “Easy” suits beginners; “Advanced” means you can lose more than you earn." },
      { sel: "drops-list", title: "Promos in the section", text: "Tap a row to open the terms, the steps and our estimate of what you can really get." },
      { sel: "drops-how", title: "How to earn and the risk", text: "A guide for this exact type of giveaway and what can go wrong. Never enter a seed phrase (the key words to your wallet) on “claim” sites." },
    ],
    ru: [
      { title: "Что на этой странице", text: "Все способы, которыми биржи раздают токены, кроме Launchpool и Earn. Для каждого типа раздачи объяснено, как заработать и чем рискуете." },
      { sel: "drops-jump", title: "Типы раздач", text: "Кнопки ведут к разделам, число — сколько там акций. Новичкам проще всего начать со «Стейблкоины без вложений»: деньги вкладывать не нужно." },
      { sel: "drops-head", title: "Сложность", text: "Рядом с названием раздела — сложность. «Просто» подходит новичкам, «Для опытных» — можно потерять больше, чем заработать." },
      { sel: "drops-list", title: "Акции раздела", text: "Нажмите строку — откроются условия, шаги и оценка, сколько реально можно получить." },
      { sel: "drops-how", title: "Как заработать и риск", text: "Инструкция именно для этого типа раздачи и что может пойти не так. Никогда не вводите seed-фразу (слова-ключ от кошелька) на сайтах «claim»." },
    ],
  },
};

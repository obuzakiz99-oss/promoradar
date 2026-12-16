import type { Locale } from "./i18n";

export type LegalSlug = "about" | "trust" | "privacy" | "terms" | "api";
type Doc = { title: string; sub: string; blocks: Array<[string, string]> };

export const LEGAL_NAV: Record<Locale, Array<[LegalSlug, string]>> = {
  uk: [["about", "Про нас"], ["trust", "Центр довіри"], ["privacy", "Конфіденційність"], ["terms", "Умови використання"], ["api", "API"]],
  en: [["about", "About"], ["trust", "Trust Center"], ["privacy", "Privacy"], ["terms", "Terms of use"], ["api", "API"]],
  ru: [["about", "О нас"], ["trust", "Центр доверия"], ["privacy", "Конфиденциальность"], ["terms", "Условия использования"], ["api", "API"]],
};


export const LEGAL: Record<Locale, Record<Exclude<LegalSlug, "api">, Doc>> = {
  uk: {
    about: { title: "Про PromoRadar", sub: "Агрегатор промоакцій криптобірж і DeFi-протоколів: Launchpool, Earn, airdrop, змагання, бонуси — в одному місці.", blocks: [
      ["Що ми робимо", "Кожні 30 хвилин автоматично збираємо акції з офіційних джерел бірж і протоколів: їхніх API, оголошень, офіційних Telegram-каналів і блогів, а також відкриті дані DefiLlama. Рахуємо APR, прибуток, ризики і показуємо все в одному форматі."],
      ["Незалежність", "Ми не є біржею і не зберігаємо ваші кошти. Ми не використовуємо реферальних посилань і не отримуємо комісій від бірж — порядок акцій у списках залежить лише від їхньої вигоди для вас."],
      ["Точність", "Дані беруться автоматично і оновлюються кожні 30 хвилин, тож можуть відставати від біржі або містити помилки джерела. Перед участю завжди перевіряйте умови на сторінці організатора — посилання є біля кожної акції."],
      ["Зв'язок", `Помилки, пропозиції, нові джерела акцій — пишіть у Telegram @Arturkagtr (t.me/Arturkagtr)`],
    ] },
    privacy: { title: "Конфіденційність", sub: "Коротко: ми не збираємо ваших персональних даних і не маємо акаунтів.", blocks: [
      ["Які дані ми зберігаємо", "Жодних на наших серверах. Збережені акції (★), ваш трекер, вибрана країна і мова зберігаються лише у вашому браузері (localStorage) і нікуди не передаються. Їх можна видалити, очистивши дані сайту в браузері."],
      ["Хостинг", "Сайт розміщено на GitHub Pages. GitHub як хостинг може технічно обробляти IP-адреси відвідувачів для безпеки й роботи сервісу — див. GitHub Privacy Statement. Трафік проходить через Cloudflare (захист від атак і кеш), який так само технічно бачить IP-адреси — див. Cloudflare Privacy Policy."],
      ["Файли cookie та аналітика", "Ми не використовуємо cookie та рекламні трекери. Для підрахунку відвідувань працюють GoatCounter і Cloudflare Web Analytics: вони не ставлять cookie, не зберігають IP-адреси й не збирають персональних даних — лише загальні числа (сторінка, країна, браузер, звідки прийшли) і знеособлені лічильники дій на сайті: які кнопки й фільтри натискають, що шукають у пошуку, переходи на біржі. Ця статистика не публічна."],
      ["Зовнішні сайти", "Посилання ведуть на сайти бірж і протоколів — у них свої правила конфіденційності."],
      ["Зв'язок", `Питання щодо даних: hello@promoradar.xyz`],
    ] },
    trust: { title: "Центр довіри", sub: "Звідки беруться дані на PromoRadar, як ми їх перевіряємо і чого вони не гарантують.", blocks: [
      ["Як працює PromoRadar", "Кожні 30 хвилин сайт сам перезбирається: забирає нові акції з офіційних джерел, перечитує правила вже відомих і прибирає завершені. На кожній акції — посилання на офіційну сторінку біржі, щоб ви могли звірити умови."],
      ["Джерела даних", "Лише офіційні джерела бірж і протоколів: їхні публічні API, сторінки оголошень, офіційні Telegram-канали та блоги, а також відкриті дані DefiLlama. Ми не обходимо CAPTCHA, логіни чи інші технічні обмеження сайтів."],
      ["Як ми перевіряємо акції", "Кожна акція проходить автоматичні перевірки: дати початку й завершення, текст «акцію завершено» у правилах, дублікати, лотереї та роздачі, тип винагороди (гроші, ваучер, бонус), поріг входу і обмеження за країнами. ШІ читає правила, щоб оцінити, скільки реально отримає одна людина, — це оцінка, і на сайті вона так і позначена. Ручну перевірку ми робимо для найбільших і найновіших акцій, але не для кожної."],
      ["Чого ми не приховуємо", "Якщо правила не кажуть, для яких країн акція, ми пишемо «Невідомо», а не «доступно». Якщо тип винагороди не вказано — «невідомо». Ми не показуємо рекламну суму як гарантовану виплату: торговий ваучер — це не гроші, які можна вивести."],
      ["Що ми ховаємо", "Завершені акції, лотереї та розіграші, акції з очікуваною вигодою менше $15 на людину, новини без винагороди і дублікати. Платні розміщення завжди позначені як реклама."],
      ["Оновлення та помилки", "Дані можуть відставати від біржі до 30 хвилин, а біржі змінюють умови без попередження. На кожній сторінці акції є кнопка «Повідомити про помилку»: оберіть, що не так, і ми виправимо."],
      ["Партнерські посилання", "Зараз сайт не використовує реферальних посилань і не отримує комісій від бірж. Якщо вони з'являться, кожне таке посилання буде прямо позначене, а порядок акцій не залежатиме від комісій."],
      ["Ризики", "Це не фінансова порада. Криптовалюти та торгівля з плечем можуть призвести до повної втрати коштів. Не обходьте регіональні обмеження через VPN: біржа може не виплатити нагороду або заблокувати акаунт."],
    ] },
    terms: { title: "Умови використання", sub: "Користуючись сайтом, ви погоджуєтесь з цими умовами.", blocks: [
      ["Не фінансова порада", "Уся інформація має довідковий характер і не є інвестиційною, фінансовою чи податковою порадою. Рішення ви ухвалюєте самостійно."],
      ["Ризики", "Криптовалюти, DeFi і торгівля з плечем пов'язані з високим ризиком, аж до повної втрати коштів. APR — це оцінка біржі на момент оновлення, а не гарантований дохід."],
      ["Умови акцій", "Акції проводять біржі та протоколи; умови встановлюють і змінюють вони. Ми не відповідаємо за виплати, зміну правил, регіональні обмеження чи дії третіх сторін."],
      ["Реферальні посилання", "Зараз сайт не використовує реферальних посилань. Якщо вони з'являться, ми прямо позначимо це біля кожного такого посилання."],
      ["Обмеження відповідальності", "Сайт надається «як є». Ми не гарантуємо безперервну роботу, точність і повноту даних і не несемо відповідальності за збитки від їх використання."],
      ["Зміни", "Умови можуть оновлюватися; актуальна версія завжди на цій сторінці."],
    ] },
  },
  en: {
    about: { title: "About PromoRadar", sub: "An aggregator of crypto exchange and DeFi promos: Launchpools, Earn, airdrops, competitions, bonuses — in one place.", blocks: [
      ["What we do", "Every 30 minutes we automatically collect promos from official sources: exchange and protocol APIs, announcements, official Telegram channels and blogs, plus DefiLlama open data. We calculate APR, profit and risks and show everything in one format."],
      ["Independence", "We're not an exchange and never hold your funds. We use no referral links and take no commissions from exchanges — the order of promos depends only on their value to you."],
      ["Accuracy", "Data is collected automatically and can lag the exchange by a few minutes or contain source errors. Always check the terms on the organiser's page before joining — every promo links to it."],
      ["Contact", `Bugs, ideas, new promo sources — message @Arturkagtr on Telegram (t.me/Arturkagtr)`],
    ] },
    privacy: { title: "Privacy", sub: "In short: we collect no personal data and have no accounts.", blocks: [
      ["What we store", "Nothing on our servers. Saved promos (★), your tracker, chosen country and language live only in your browser (localStorage) and are never sent anywhere. Clear the site's data in your browser to remove them."],
      ["Hosting", "The site is hosted on GitHub Pages. As the host, GitHub may technically process visitors' IP addresses for security and operation — see the GitHub Privacy Statement. Traffic passes through Cloudflare (attack protection and caching), which likewise technically sees IP addresses — see the Cloudflare Privacy Policy."],
      ["Cookies and analytics", "We use no cookies or ad trackers. Visits are counted with GoatCounter and Cloudflare Web Analytics: they set no cookies, store no IP addresses and collect no personal data — only totals (page, country, browser, referrer) and anonymous action counters: which buttons and filters are used, what is searched for on the site, clicks through to exchanges. These stats are not public."],
      ["External sites", "Links lead to exchange and protocol sites, which have their own privacy policies."],
      ["Contact", `Data questions: hello@promoradar.xyz`],
    ] },
    trust: { title: "Trust Center", sub: "Where PromoRadar's data comes from, how we check it, and what it does not guarantee.", blocks: [
      ["How PromoRadar works", "Every 30 minutes the site rebuilds itself: it collects new promos from official sources, re-reads the rules of known ones and removes the ones that ended. Every promo links to the exchange's official page so you can check the terms."],
      ["Data sources", "Official sources only: public exchange and protocol APIs, announcement pages, official Telegram channels and blogs, plus DefiLlama open data. We do not bypass CAPTCHAs, logins or other technical limits."],
      ["How we check promos", "Every promo goes through automatic checks: start and end dates, \"has ended\" text in the rules, duplicates, raffles and giveaways, reward type (cash, voucher, bonus), entry threshold and country restrictions. AI reads the rules to estimate what one person is likely to get; that is an estimate and the site labels it as one. We check the biggest and newest promos by hand, not every one."],
      ["What we don't hide", "If the rules don't say which countries can join, we show \"Unknown\", not \"available\". If the reward type is not stated, it says unknown. We never show the advertised amount as a guaranteed payout: a trading voucher is not withdrawable cash."],
      ["What we filter out", "Ended promos, raffles and lucky draws, promos worth under $15 per person, news without a reward, and duplicates. Paid placements are always labelled as ads."],
      ["Updates and errors", "Data can lag the exchange by up to 30 minutes, and exchanges change terms without notice. Every promo page has a \"Report incorrect information\" button: pick what is wrong and we will fix it."],
      ["Affiliate disclosure", "The site currently uses no referral links and takes no commissions from exchanges. If that changes, every such link will be clearly marked, and the order of promos will not depend on commissions."],
      ["Risk disclaimer", "This is not financial advice. Crypto and leveraged trading can lose all of your money. Do not use a VPN to get around regional limits: the exchange can withhold the reward or block the account."],
    ] },
    terms: { title: "Terms of use", sub: "By using the site you agree to these terms.", blocks: [
      ["Not financial advice", "All information is for reference only and is not investment, financial or tax advice. You make your own decisions."],
      ["Risks", "Crypto, DeFi and leveraged trading carry high risk, up to a total loss of funds. APR is the exchange's estimate at refresh time, not guaranteed income."],
      ["Promo terms", "Promos are run by exchanges and protocols, which set and change the terms. We're not responsible for payouts, rule changes, regional restrictions or third-party actions."],
      ["Referral links", "The site currently uses no referral links. If that changes, every such link will be clearly marked."],
      ["Limitation of liability", "The site is provided 'as is'. We don't guarantee uninterrupted operation or the accuracy and completeness of data, and aren't liable for losses from using it."],
      ["Changes", "These terms may be updated; the current version is always on this page."],
    ] },
  },
  ru: {
    about: { title: "О PromoRadar", sub: "Агрегатор промоакций криптобирж и DeFi-протоколов: Launchpool, Earn, airdrop, соревнования, бонусы — в одном месте.", blocks: [
      ["Что мы делаем", "Каждые 30 минут автоматически собираем акции из официальных источников бирж и протоколов: их API, анонсов, официальных Telegram-каналов и блогов, а также открытые данные DefiLlama. Считаем APR, прибыль, риски и показываем всё в одном формате."],
      ["Независимость", "Мы не биржа и не храним ваши средства. Мы не используем реферальных ссылок и не получаем комиссий от бирж — порядок акций зависит только от их выгоды для вас."],
      ["Точность", "Данные собираются автоматически и могут отставать от биржи на несколько минут или содержать ошибки источника. Перед участием всегда проверяйте условия на странице организатора — ссылка есть у каждой акции."],
      ["Связь", `Ошибки, предложения, новые источники акций — пишите в Telegram @Arturkagtr (t.me/Arturkagtr)`],
    ] },
    privacy: { title: "Конфиденциальность", sub: "Коротко: мы не собираем ваших персональных данных и не имеем аккаунтов.", blocks: [
      ["Какие данные мы храним", "Никаких на наших серверах. Сохранённые акции (★), ваш трекер, выбранная страна и язык хранятся только в вашем браузере (localStorage) и никуда не передаются. Удалить их можно, очистив данные сайта в браузере."],
      ["Хостинг", "Сайт размещён на GitHub Pages. GitHub как хостинг может технически обрабатывать IP-адреса посетителей для безопасности и работы сервиса — см. GitHub Privacy Statement. Трафик проходит через Cloudflare (защита от атак и кеш), который так же технически видит IP-адреса — см. Cloudflare Privacy Policy."],
      ["Cookie и аналитика", "Мы не используем cookie и рекламные трекеры. Посещения считают GoatCounter и Cloudflare Web Analytics: они не ставят cookie, не хранят IP-адреса и не собирают персональные данные — только общие числа (страница, страна, браузер, откуда пришли) и обезличенные счётчики действий на сайте: какие кнопки и фильтры нажимают, что ищут в поиске, переходы на биржи. Эта статистика не публичная."],
      ["Внешние сайты", "Ссылки ведут на сайты бирж и протоколов — у них свои правила конфиденциальности."],
      ["Связь", `Вопросы о данных: hello@promoradar.xyz`],
    ] },
    trust: { title: "Центр доверия", sub: "Откуда берутся данные на PromoRadar, как мы их проверяем и чего они не гарантируют.", blocks: [
      ["Как работает PromoRadar", "Каждые 30 минут сайт сам пересобирается: забирает новые акции из официальных источников, перечитывает правила уже известных и убирает завершённые. У каждой акции — ссылка на официальную страницу биржи, чтобы вы могли сверить условия."],
      ["Источники данных", "Только официальные источники бирж и протоколов: их публичные API, страницы объявлений, официальные Telegram-каналы и блоги, а также открытые данные DefiLlama. Мы не обходим CAPTCHA, логины и другие технические ограничения сайтов."],
      ["Как мы проверяем акции", "Каждая акция проходит автоматические проверки: даты начала и окончания, текст «акция завершена» в правилах, дубликаты, лотереи и раздачи, тип награды (деньги, ваучер, бонус), порог входа и ограничения по странам. ИИ читает правила, чтобы оценить, сколько реально получит один человек, — это оценка, и на сайте она так и помечена. Вручную мы проверяем самые крупные и новые акции, но не каждую."],
      ["Чего мы не скрываем", "Если правила не говорят, для каких стран акция, мы пишем «Неизвестно», а не «доступно». Если тип награды не указан — «неизвестно». Мы не показываем рекламную сумму как гарантированную выплату: торговый ваучер — это не деньги, которые можно вывести."],
      ["Что мы скрываем", "Завершённые акции, лотереи и розыгрыши, акции с ожидаемой выгодой меньше $15 на человека, новости без награды и дубликаты. Платные размещения всегда помечены как реклама."],
      ["Обновления и ошибки", "Данные могут отставать от биржи до 30 минут, а биржи меняют условия без предупреждения. На каждой странице акции есть кнопка «Сообщить об ошибке»: выберите, что не так, и мы исправим."],
      ["Партнёрские ссылки", "Сейчас сайт не использует реферальных ссылок и не получает комиссий от бирж. Если они появятся, каждая такая ссылка будет прямо помечена, а порядок акций не будет зависеть от комиссий."],
      ["Риски", "Это не финансовый совет. Криптовалюты и торговля с плечом могут привести к полной потере средств. Не обходите региональные ограничения через VPN: биржа может не выплатить награду или заблокировать аккаунт."],
    ] },
    terms: { title: "Условия использования", sub: "Пользуясь сайтом, вы соглашаетесь с этими условиями.", blocks: [
      ["Не финансовый совет", "Вся информация носит справочный характер и не является инвестиционным, финансовым или налоговым советом. Решения вы принимаете самостоятельно."],
      ["Риски", "Криптовалюты, DeFi и торговля с плечом связаны с высоким риском, вплоть до полной потери средств. APR — это оценка биржи на момент обновления, а не гарантированный доход."],
      ["Условия акций", "Акции проводят биржи и протоколы; условия устанавливают и меняют они. Мы не отвечаем за выплаты, изменение правил, региональные ограничения или действия третьих лиц."],
      ["Реферальные ссылки", "Сейчас сайт не использует реферальных ссылок. Если они появятся, мы явно отметим каждую такую ссылку."],
      ["Ограничение ответственности", "Сайт предоставляется «как есть». Мы не гарантируем бесперебойную работу, точность и полноту данных и не несём ответственности за убытки от их использования."],
      ["Изменения", "Условия могут обновляться; актуальная версия всегда на этой странице."],
    ] },
  },
};

export const API_DOC: Record<Locale, { title: string; sub: string; note: string; cols: [string, string] }> = {
  uk: { title: "Відкрите API", sub: "Усі дані сайту доступні як JSON — безкоштовно, без ключа. Оновлюються кожні 30 хвилин.", note: "Будь ласка, вказуйте PromoRadar як джерело і не запитуйте частіше, ніж раз на 5 хвилин.", cols: ["Адреса", "Що всередині"] },
  en: { title: "Open API", sub: "All site data is available as JSON — free, no key. Refreshed every 30 minutes.", note: "Please credit PromoRadar as the source and don't poll more often than every 5 minutes.", cols: ["Endpoint", "Contents"] },
  ru: { title: "Открытое API", sub: "Все данные сайта доступны как JSON — бесплатно, без ключа. Обновляются каждые 30 минут.", note: "Пожалуйста, указывайте PromoRadar как источник и не запрашивайте чаще раза в 5 минут.", cols: ["Адрес", "Что внутри"] },
};

export const API_ENDPOINTS: Array<{ path: string; desc: Record<Locale, string> }> = [
  { path: "/api/promos.json", desc: { uk: "Усі акції: біржа, тип, винагорода, дати, посилання", en: "All promos: venue, type, reward, dates, link", ru: "Все акции: биржа, тип, награда, даты, ссылка" } },
  { path: "/api/pools.json", desc: { uk: "Launchpool: пули, APR, ліміти, ціни, хедж-дані", en: "Launchpools: pools, APR, caps, prices, hedge data", ru: "Launchpool: пулы, APR, лимиты, цены, хедж-данные" } },
  { path: "/api/earn.json", desc: { uk: "Ставки Earn бірж за монетами", en: "Exchange Earn rates by coin", ru: "Ставки Earn бирж по монетам" } },
  { path: "/api/dex.json", desc: { uk: "Пули DEX і DeFi (DefiLlama): TVL, APY, тип", en: "DEX & DeFi pools (DefiLlama): TVL, APY, type", ru: "Пулы DEX и DeFi (DefiLlama): TVL, APY, тип" } },
  { path: "/api/funding.json", desc: { uk: "Фандинг ф'ючерсів на 5 біржах, річний, і різниця між ними", en: "Perp funding on 5 exchanges, annualised, and the spread", ru: "Фандинг фьючерсов на 5 биржах, годовой, и разница между ними" } },
  { path: "/api/fixed.json", desc: { uk: "Фіксована дохідність Pendle PT на стейблкоїнах", en: "Pendle PT fixed yields on stablecoins", ru: "Фиксированная доходность Pendle PT на стейблкоинах" } },
  { path: "/rss-uk.xml", desc: { uk: "RSS нових акцій (також -en, -ru)", en: "RSS of new promos (also -en, -ru)", ru: "RSS новых акций (также -en, -ru)" } },
];

import type { Locale } from "./i18n";
import { AFF } from "./disclosure";

export type LegalSlug = "about" | "trust" | "privacy" | "terms" | "api";
type Doc = { title: string; sub: string; blocks: Array<[string, string]> };

export const LEGAL_NAV: Record<Locale, Array<[LegalSlug, string]>> = {
  uk: [["about", "Про нас"], ["trust", "Центр довіри"], ["privacy", "Конфіденційність"], ["terms", "Умови використання"], ["api", "API"]],
  en: [["about", "About"], ["trust", "Trust Center"], ["privacy", "Privacy"], ["terms", "Terms of use"], ["api", "API"]],
  ru: [["about", "О нас"], ["trust", "Центр доверия"], ["privacy", "Конфиденциальность"], ["terms", "Условия использования"], ["api", "API"]],
};


export const LEGAL: Record<Locale, Record<Exclude<LegalSlug, "api">, Doc>> = {
  uk: {
    about: { title: "Про PromoRadar", sub: "Знаходимо акції криптобірж і показуємо, скільки на них реально можна отримати — до того, як ви витратите час і гроші.", blocks: [
      ["Наша місія", "Біржі рекламують «до $5 000», а більшість учасників отримує в рази менше або не отримує нічого. Ми хочемо, щоб людина бачила реальну суму, умови й ризики до участі, а не після."],
      ["Для кого PromoRadar", "Для новачків, яким потрібна проста перша акція без пасток, і для досвідчених користувачів, які не хочуть щодня перечитувати оголошення десятків бірж. Сайт працює українською, англійською та російською."],
      ["Чим допомагає", "Збираємо акції бірж і DeFi-протоколів в одному місці; показуємо ймовірну суму на одну людину, поріг входу, KYC, тип нагороди (гроші чи ваучер) і доступність у вашій країні; нагадуємо про дедлайни через календар; рахуємо дохідність Earn і Launchpool."],
      ["Що ви бачите в кожній акції", "Ми розділяємо чотири різні цифри, які біржі часто змішують: реальна винагорода — скільки ймовірно отримає одна людина; максимум — найбільше, що можна отримати на одну людину; загальний фонд — сума на всіх учасників; розіграш — шанс на приз, а не гарантована виплата. Окремо пишемо, чим платять (гроші, ваучер чи токени), скільки людей отримають нагороду і чи потрібен KYC."],
      ["Звідки дані", "Понад 20 криптобірж і DeFi-протоколів: їхні API, сторінки оголошень, офіційні Telegram-канали й блоги, а також відкриті дані DefiLlama. Список оновлюється кожні 30 хвилин; акції, що закінчились, і явні дублікати ховаємо автоматично."],
      ["Чого ми не робимо", "Ми не біржа, не зберігаємо кошти й не просимо доступу до ваших акаунтів. Не збираємо персональних даних — збережені акції та вибрана країна лишаються у вашому браузері. Не радимо обходити обмеження бірж через VPN і не даємо фінансових порад: рішення про участь — ваше."],
      ["Як сайт розвивається", "Зараз усе на сайті безкоштовне. Реклами немає; якщо з'явиться — буде прямо позначена. Плануємо PromoRadar PRO зі сповіщеннями й персональним радаром — що саме і чому, описано тут: https://promoradar.xyz/uk/pro/ — базовий каталог залишиться безкоштовним."],
      ["Як ми перевіряємо", "Джерела, автоматичні перевірки, що ми ховаємо і що позначаємо «невідомо» — детально в Центрі довіри: https://promoradar.xyz/uk/trust/"],
      ["Незалежність", AFF.uk.independence],
      ["Контакти", "Помилка в акції — кнопка «Повідомити про помилку» на її сторінці. Пропозиції та співпраця: Telegram https://t.me/Arturkagtr або hello@promoradar.xyz. Новини сайту: https://t.me/promoradarapp"],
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
      ["Як ми рахуємо реальну суму", "ШІ лише виписує з правил факти: як видають нагороду, найменшу нагороду, максимум на людину, загальний фонд, кількість переможців і що треба зробити. Саму суму рахує код за однаковими для всіх акцій правилами. Фіксований бонус або рівні — найменша нагорода, яку отримує кожен, хто виконав умову; якщо відомо лише «до $X» — чверть від цього, не більше $250, з низькою впевненістю. Спільний фонд, рейтинг чи змагання — фонд, поділений на типову кількість учасників на цій біржі (від 2 000 до 30 000 людей); для рейтингів — лише п'ята частина від середнього, а для поділу за обсягом — чверть, бо більшу частину забирають великі трейдери. Це шанс, а не гарантія, і на сайті так і позначено. «Перші N учасників» — нагорода, помножена на шанс устигнути. Реферальні — половина нагороди за одного друга, не більше $50. Earn — скільки $1 000 заробить за місяць понад звичайні 5% річних."],
      ["Що віднімаємо і чого не рахуємо", "Від суми віднімаємо витрати на участь: комісію за обов'язковий торговий обсяг (0,1% на споті, 0,05% на ф'ючерсах) або 5% річних, які ваші гроші заробили б деінде, поки заблоковані. Ваучери й купони рахуємо як 40% номіналу, змішані нагороди — 70%, бали — 30%, пробні кошти — 10%, бо їх не можна просто вивести. Суму не рахуємо зовсім, якщо для участі треба $20 000 і більше, якщо акція лише для VIP, якщо ставка Earn понад 100% або в нестабільній монеті. Тоді пишемо «суму не оцінено», а не нуль. Рейтинг бірж бере лише цю реальну оцінку, а не рекламні максимуми, і ніколи не враховує партнерські посилання."],
      ["Чого ми не приховуємо", "Якщо правила не кажуть, для яких країн акція, ми пишемо «Невідомо», а не «доступно». Якщо тип винагороди не вказано — «невідомо». Ми не показуємо рекламну суму як гарантовану виплату: торговий ваучер — це не гроші, які можна вивести."],
      ["Що ми ховаємо", "Завершені акції, лотереї та розіграші, акції, де вигода точно менша за $10 на людину, новини без винагороди і дублікати. Платні розміщення завжди позначені як реклама."],
      ["Оновлення та помилки", "Дані можуть відставати від біржі до 30 хвилин, а біржі змінюють умови без попередження. На кожній сторінці акції є кнопка «Повідомити про помилку»: оберіть, що не так, і ми виправимо."],
      ["Партнерські посилання", AFF.uk.trust],
      ["Ризики", "Це не фінансова порада. Криптовалюти та торгівля з плечем можуть призвести до повної втрати коштів. Не обходьте регіональні обмеження через VPN: біржа може не виплатити нагороду або заблокувати акаунт."],
    ] },
    terms: { title: "Умови використання", sub: "Користуючись сайтом, ви погоджуєтесь з цими умовами.", blocks: [
      ["Не фінансова порада", "Уся інформація має довідковий характер і не є інвестиційною, фінансовою чи податковою порадою. Рішення ви ухвалюєте самостійно."],
      ["Ризики", "Криптовалюти, DeFi і торгівля з плечем пов'язані з високим ризиком, аж до повної втрати коштів. APR — це оцінка біржі на момент оновлення, а не гарантований дохід."],
      ["Умови акцій", "Акції проводять біржі та протоколи; умови встановлюють і змінюють вони. Ми не відповідаємо за виплати, зміну правил, регіональні обмеження чи дії третіх сторін."],
      ["Реферальні посилання", AFF.uk.terms],
      ["Обмеження відповідальності", "Сайт надається «як є». Ми не гарантуємо безперервну роботу, точність і повноту даних і не несемо відповідальності за збитки від їх використання."],
      ["Зміни", "Умови можуть оновлюватися; актуальна версія завжди на цій сторінці."],
    ] },
  },
  en: {
    about: { title: "About PromoRadar", sub: "We find crypto exchange promos and show what they are really worth — before you spend time or money on them.", blocks: [
      ["Our mission", "Exchanges advertise \"up to $5,000\", while most participants get far less or nothing. We want people to see the real amount, conditions and risks before they join, not after."],
      ["Who PromoRadar is for", "Beginners looking for a simple first promo without traps, and experienced users who don't want to re-read dozens of exchange announcements every day. The site works in English, Ukrainian and Russian."],
      ["How it helps", "Exchange and DeFi promos in one place; the likely amount per person, entry threshold, KYC, reward type (cash or voucher) and availability in your country; deadline reminders through the calendar; Earn and Launchpool yields."],
      ["What you see on every promo", "We separate four figures that exchanges often blur: the real reward — what one person is likely to get; the maximum — the most one person can get; the total pool — the amount for all participants; a draw — a chance of a prize, not a guaranteed payout. We also say how rewards are paid (cash, voucher or tokens), how many people get rewarded and whether KYC is needed."],
      ["Where the data comes from", "More than 20 crypto exchanges and DeFi protocols: their APIs, announcement pages, official Telegram channels and blogs, plus DefiLlama open data. The list refreshes every 30 minutes; ended promos and obvious duplicates are hidden automatically."],
      ["What we don't do", "We're not an exchange, we never hold funds and never ask for access to your accounts. We collect no personal data — saved promos and your country stay in your browser. We don't advise using a VPN to get around exchange restrictions and we don't give financial advice: joining is your decision."],
      ["Where the site is going", "Everything on the site is free today. There are no ads; if they appear, they will be clearly labelled. We're planning PromoRadar PRO with alerts and a personal radar — what and why is described here: https://promoradar.xyz/en/pro/ — the basic catalog stays free."],
      ["How we check promos", "Sources, automatic checks, what we filter out and what we mark \"unknown\" — in detail in the Trust Center: https://promoradar.xyz/en/trust/"],
      ["Independence", AFF.en.independence],
      ["Contact", "Wrong promo details — use \"Report incorrect information\" on the promo page. Ideas and partnerships: Telegram https://t.me/Arturkagtr or hello@promoradar.xyz. Site news: https://t.me/promoradarapp"],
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
      ["How we count the realistic amount", "AI only copies facts from the rules: how the reward is given, the smallest reward, the most one person can get, the total pool, the number of winners and what you must do. The amount itself is computed by code, with the same rules for every promo. A fixed bonus or tiers: the smallest reward everyone who qualifies gets; if only \"up to $X\" is known, a quarter of it, at most $250, with low confidence. A shared pool, ranking or competition: the pool divided by the usual crowd on that exchange (2,000 to 30,000 people); for rankings only a fifth of the average, and a quarter for volume-based splits, because big traders take most of it. That is a chance, not a guarantee, and the site labels it so. \"First N participants\": the reward times the chance to be in time. Referrals: half of one friend's reward, at most $50. Earn: what $1,000 earns in a month above a regular 5% a year."],
      ["What we subtract and what we don't count", "We subtract what it costs to take part: fees on the required trading volume (0.1% spot, 0.05% futures) or the 5% a year your money would have earned elsewhere while locked. Vouchers and coupons count as 40% of face value, mixed rewards 70%, points 30%, trial funds 10%, because you cannot simply withdraw them. We give no amount at all when taking part needs $20,000 or more, when the promo is VIP-only, or when an Earn rate is over 100% or paid in a volatile coin. Then the site says \"not estimated\", never zero. The exchange ranking uses only this realistic estimate, never advertised maximums, and never counts partner links."],
      ["What we don't hide", "If the rules don't say which countries can join, we show \"Unknown\", not \"available\". If the reward type is not stated, it says unknown. We never show the advertised amount as a guaranteed payout: a trading voucher is not withdrawable cash."],
      ["What we filter out", "Ended promos, raffles and lucky draws, promos surely worth under $10 per person, news without a reward, and duplicates. Paid placements are always labelled as ads."],
      ["Updates and errors", "Data can lag the exchange by up to 30 minutes, and exchanges change terms without notice. Every promo page has a \"Report incorrect information\" button: pick what is wrong and we will fix it."],
      ["Affiliate disclosure", AFF.en.trust],
      ["Risk disclaimer", "This is not financial advice. Crypto and leveraged trading can lose all of your money. Do not use a VPN to get around regional limits: the exchange can withhold the reward or block the account."],
    ] },
    terms: { title: "Terms of use", sub: "By using the site you agree to these terms.", blocks: [
      ["Not financial advice", "All information is for reference only and is not investment, financial or tax advice. You make your own decisions."],
      ["Risks", "Crypto, DeFi and leveraged trading carry high risk, up to a total loss of funds. APR is the exchange's estimate at refresh time, not guaranteed income."],
      ["Promo terms", "Promos are run by exchanges and protocols, which set and change the terms. We're not responsible for payouts, rule changes, regional restrictions or third-party actions."],
      ["Referral links", AFF.en.terms],
      ["Limitation of liability", "The site is provided 'as is'. We don't guarantee uninterrupted operation or the accuracy and completeness of data, and aren't liable for losses from using it."],
      ["Changes", "These terms may be updated; the current version is always on this page."],
    ] },
  },
  ru: {
    about: { title: "О PromoRadar", sub: "Находим акции криптобирж и показываем, сколько на них реально можно получить — до того, как вы потратите время и деньги.", blocks: [
      ["Наша миссия", "Биржи рекламируют «до $5 000», а большинство участников получает в разы меньше или ничего. Мы хотим, чтобы человек видел реальную сумму, условия и риски до участия, а не после."],
      ["Для кого PromoRadar", "Для новичков, которым нужна простая первая акция без ловушек, и для опытных пользователей, которые не хотят каждый день перечитывать объявления десятков бирж. Сайт работает на украинском, английском и русском."],
      ["Чем помогает", "Собираем акции бирж и DeFi-протоколов в одном месте; показываем вероятную сумму на одного человека, порог входа, KYC, тип награды (деньги или ваучер) и доступность в вашей стране; напоминаем о дедлайнах через календарь; считаем доходность Earn и Launchpool."],
      ["Что вы видите в каждой акции", "Мы разделяем четыре разные цифры, которые биржи часто смешивают: реальная награда — сколько вероятно получит один человек; максимум — больше всего, что можно получить на одного человека; общий фонд — сумма на всех участников; розыгрыш — шанс на приз, а не гарантированная выплата. Отдельно пишем, чем платят (деньги, ваучер или токены), сколько людей получат награду и нужен ли KYC."],
      ["Откуда данные", "Более 20 криптобирж и DeFi-протоколов: их API, страницы объявлений, официальные Telegram-каналы и блоги, а также открытые данные DefiLlama. Список обновляется каждые 30 минут; закончившиеся акции и явные дубликаты скрываем автоматически."],
      ["Чего мы не делаем", "Мы не биржа, не храним средства и не просим доступа к вашим аккаунтам. Не собираем персональных данных — сохранённые акции и выбранная страна остаются в вашем браузере. Не советуем обходить ограничения бирж через VPN и не даём финансовых советов: решение об участии — ваше."],
      ["Как развивается сайт", "Сейчас всё на сайте бесплатно. Рекламы нет; если появится — будет прямо помечена. Планируем PromoRadar PRO с уведомлениями и персональным радаром — что именно и зачем, описано здесь: https://promoradar.xyz/ru/pro/ — базовый каталог останется бесплатным."],
      ["Как мы проверяем", "Источники, автоматические проверки, что мы скрываем и что помечаем «неизвестно» — подробно в Центре доверия: https://promoradar.xyz/ru/trust/"],
      ["Независимость", AFF.ru.independence],
      ["Контакты", "Ошибка в акции — кнопка «Сообщить об ошибке» на её странице. Предложения и сотрудничество: Telegram https://t.me/Arturkagtr или hello@promoradar.xyz. Новости сайта: https://t.me/promoradarapp"],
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
      ["Как мы считаем реальную сумму", "ИИ только выписывает из правил факты: как выдают награду, наименьшую награду, максимум на человека, общий фонд, число победителей и что нужно сделать. Саму сумму считает код по одинаковым для всех акций правилам. Фиксированный бонус или уровни — наименьшая награда, которую получает каждый, кто выполнил условие; если известно только «до $X» — четверть от этого, не больше $250, с низкой уверенностью. Общий фонд, рейтинг или соревнование — фонд, поделённый на обычное число участников на этой бирже (от 2 000 до 30 000 человек); для рейтингов — лишь пятая часть от среднего, а для раздела по объёму — четверть, потому что большую часть забирают крупные трейдеры. Это шанс, а не гарантия, и на сайте так и помечено. «Первые N участников» — награда, умноженная на шанс успеть. Реферальные — половина награды за одного друга, не больше $50. Earn — сколько $1 000 заработает за месяц сверх обычных 5% годовых."],
      ["Что вычитаем и чего не считаем", "Из суммы вычитаем затраты на участие: комиссию за обязательный торговый объём (0,1% на споте, 0,05% на фьючерсах) или 5% годовых, которые ваши деньги заработали бы в другом месте, пока заблокированы. Ваучеры и купоны считаем как 40% номинала, смешанные награды — 70%, баллы — 30%, пробные средства — 10%, потому что их нельзя просто вывести. Сумму не считаем совсем, если для участия нужно $20 000 и больше, если акция только для VIP, если ставка Earn выше 100% или в нестабильной монете. Тогда пишем «сумма не оценена», а не ноль. Рейтинг бирж берёт только эту реальную оценку, а не рекламные максимумы, и никогда не учитывает партнёрские ссылки."],
      ["Чего мы не скрываем", "Если правила не говорят, для каких стран акция, мы пишем «Неизвестно», а не «доступно». Если тип награды не указан — «неизвестно». Мы не показываем рекламную сумму как гарантированную выплату: торговый ваучер — это не деньги, которые можно вывести."],
      ["Что мы скрываем", "Завершённые акции, лотереи и розыгрыши, акции, где выгода точно меньше $10 на человека, новости без награды и дубликаты. Платные размещения всегда помечены как реклама."],
      ["Обновления и ошибки", "Данные могут отставать от биржи до 30 минут, а биржи меняют условия без предупреждения. На каждой странице акции есть кнопка «Сообщить об ошибке»: выберите, что не так, и мы исправим."],
      ["Партнёрские ссылки", AFF.ru.trust],
      ["Риски", "Это не финансовый совет. Криптовалюты и торговля с плечом могут привести к полной потере средств. Не обходите региональные ограничения через VPN: биржа может не выплатить награду или заблокировать аккаунт."],
    ] },
    terms: { title: "Условия использования", sub: "Пользуясь сайтом, вы соглашаетесь с этими условиями.", blocks: [
      ["Не финансовый совет", "Вся информация носит справочный характер и не является инвестиционным, финансовым или налоговым советом. Решения вы принимаете самостоятельно."],
      ["Риски", "Криптовалюты, DeFi и торговля с плечом связаны с высоким риском, вплоть до полной потери средств. APR — это оценка биржи на момент обновления, а не гарантированный доход."],
      ["Условия акций", "Акции проводят биржи и протоколы; условия устанавливают и меняют они. Мы не отвечаем за выплаты, изменение правил, региональные ограничения или действия третьих лиц."],
      ["Реферальные ссылки", AFF.ru.terms],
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

import { SITE } from "@/config/site";
import type { Locale } from "@/lib/i18n";
import { ldJson } from "@/lib/ldjson";
import { SEO_META } from "@/lib/seo-meta";

/**
 * "Часті запитання" under a section page (SEO 03.12): the pages were mostly lists, /bonuses/ had ~100 words. Evergreen answers, no
 * rates or sums that go out of date. The same text is printed for people and for Google (FAQPage + breadcrumbs).
 */
type Id = "bonuses" | "launchpools" | "earn" | "drops" | "check";
const H: Record<Locale, { h: string; home: string }> = { uk: { h: "Часті запитання", home: "Акції" }, en: { h: "Frequently asked questions", home: "Promos" }, ru: { h: "Частые вопросы", home: "Акции" } };
const QA: Record<Locale, Record<Id, Array<[string, string]>>> = {
  uk: {
    bonuses: [
      ["Як отримати бонус за реєстрацію на біржі?", "Зазвичай потрібно зареєструватися, пройти перевірку особи (KYC) і виконати завдання: поповнити рахунок або зробити угоду. Точні кроки є на сторінці кожної акції."],
      ["Чи потрібен промокод?", "Залежить від акції: деякі біржі дають бонус лише за посиланням або кодом, деякі без них. Дивіться умови акції до реєстрації, бо після неї код зазвичай уже не додати."],
      ["Чому я не отримаю «до 5 000 USDT»?", "Це зазвичай сума за всі завдання разом. Останні можуть вимагати великого депозиту або обсягу торгівлі, тому ми окремо оцінюємо, скільки реально отримає звичайна людина."],
      ["Бонус можна вивести?", "Гроші на спотовому рахунку зазвичай можна. Ваучер або ф'ючерсний бонус найчастіше ні: вивести можна лише прибуток, а торгівля може дати й збиток."],
    ],
    launchpools: [
      ["Що таке лаунчпул (Launchpool)?", "Ви блокуєте монету на біржі на кілька днів, а за це отримуєте новий токен. Свою монету потім забираєте назад."],
      ["Який ризик у Launchpool?", "Монета, яку ви заблокували, може подешевшати сильніше, ніж ви заробите. У пулах зі стейблкоїнами цей ризик менший."],
      ["Чому APR швидко падає?", "Нагорода ділиться між усіма учасниками. Чим більше людей заходить, тим менша частка кожного, тому APR на старті майже завжди вищий."],
    ],
    earn: [
      ["Що таке Earn на біржі?", "Ви кладете монети на спеціальний рахунок, а біржа платить відсоток. У гнучкому Earn гроші можна забрати будь-коли, у фіксованому вони заблоковані на строк."],
      ["Це безпечно, як депозит у банку?", "Ні. Гроші зберігає біржа, державної гарантії вкладу немає, а ставка може змінитися будь-коли."],
      ["Чому на біржі пишуть вищу ставку?", "Високий відсоток часто діє лише на невелику суму або для нових користувачів. Ми показуємо базову ставку й окремо пишемо, на яку суму діє бонусна."],
    ],
    drops: [
      ["Що таке аірдроп?", "Безкоштовна роздача токенів: за те, що ви тримаєте монету, виконали завдання або користувалися проєктом."],
      ["Як не потрапити на фальшивий аірдроп?", "Справжній аірдроп ніколи не просить seed-фразу. Якщо просять її або оплату наперед, закривайте сторінку. Посилання беріть лише з офіційного сайту."],
      ["Чи треба щось платити?", "За аірдроп біржі зазвичай ні. Але в деяких акціях треба тримати монету, а її ціна може впасти."],
    ],
    check: [
      ["Як відрізнити справжній сайт біржі від підробки?", "Дивіться на адресу: шахраї міняють одну літеру або додають слово до назви. Вставте посилання вище, і ми порівняємо його з офіційними адресами бірж."],
      ["Ви зберігаєте посилання, які я перевіряю?", "Ні. Перевірка працює у вашому браузері, нікуди нічого не надсилається."],
      ["Що робити, якщо посилання фальшиве?", "Не вводьте пароль, код 2FA чи seed-фразу й не підключайте гаманець. Якщо вже ввели пароль, одразу змініть його на офіційному сайті й напишіть у підтримку."],
    ],
  },
  en: {
    bonuses: [
      ["How do I get an exchange sign-up bonus?", "Usually you sign up, verify your identity (KYC) and finish tasks: make a deposit or a trade. The exact steps are on each promo page."],
      ["Do I need a promo code?", "It depends on the promo: some exchanges give the bonus only with a link or code, others do not need one. Read the terms before you sign up, because a code usually cannot be added later."],
      ["Why won't I get \"up to 5,000 USDT\"?", "That is usually the sum of all tasks together. The last ones can need a large deposit or trading volume, so we estimate separately what a regular person can really get."],
      ["Can I withdraw the bonus?", "Cash on a spot account, usually yes. A voucher or futures bonus mostly not: only the profit can be withdrawn, and trading can also lose money."],
    ],
    launchpools: [
      ["What is a Launchpool?", "You lock a coin on an exchange for a few days and get a new token for it. Then you take your coin back."],
      ["What is the risk of a Launchpool?", "The coin you locked can lose more value than you earn. Stablecoin pools carry less of this risk."],
      ["Why does the APR drop fast?", "The reward is split between everyone who joins. The more people come in, the smaller each share, so the APR is almost always higher at the start."],
    ],
    earn: [
      ["What is exchange Earn?", "You put coins into a special account and the exchange pays interest. With flexible Earn you can take the money any time, with fixed Earn it is locked for a term."],
      ["Is it as safe as a bank deposit?", "No. The exchange holds the money, there is no state deposit guarantee, and the rate can change any time."],
      ["Why does the exchange show a higher rate?", "A high rate often applies only to a small amount or to new users. We show the base rate and say separately what amount the bonus rate covers."],
    ],
    drops: [
      ["What is an airdrop?", "A free token giveaway: for holding a coin, finishing tasks or using a project."],
      ["How do I avoid a fake airdrop?", "A real airdrop never asks for your seed phrase. If someone asks for it, or for payment first, close the page. Take links only from the official site."],
      ["Do I have to pay anything?", "For an exchange airdrop, usually not. But some promos need you to hold a coin, and its price can fall."],
    ],
    check: [
      ["How do I tell a real exchange site from a fake?", "Look at the address: scammers change one letter or add a word to the name. Paste the link above and we compare it with the exchanges' official addresses."],
      ["Do you store the links I check?", "No. The check runs in your browser and nothing is sent anywhere."],
      ["What if the link is fake?", "Do not enter your password, 2FA code or seed phrase and do not connect a wallet. If you already typed your password, change it on the official site right away and contact support."],
    ],
  },
  ru: {
    bonuses: [
      ["Как получить бонус за регистрацию на бирже?", "Обычно нужно зарегистрироваться, пройти проверку личности (KYC) и выполнить задания: пополнить счёт или сделать сделку. Точные шаги есть на странице каждой акции."],
      ["Нужен ли промокод?", "Зависит от акции: некоторые биржи дают бонус только по ссылке или коду, некоторые без них. Смотрите условия до регистрации, потому что после неё код обычно уже не добавить."],
      ["Почему я не получу «до 5 000 USDT»?", "Это обычно сумма за все задания вместе. Последние могут требовать большого депозита или объёма торговли, поэтому мы отдельно оцениваем, сколько реально получит обычный человек."],
      ["Бонус можно вывести?", "Деньги на спотовом счёте обычно можно. Ваучер или фьючерсный бонус чаще всего нет: вывести можно только прибыль, а торговля может дать и убыток."],
    ],
    launchpools: [
      ["Что такое лаунчпул (Launchpool)?", "Вы блокируете монету на бирже на несколько дней и получаете за это новый токен. Свою монету потом забираете обратно."],
      ["Какой риск у Launchpool?", "Монета, которую вы заблокировали, может подешеветь сильнее, чем вы заработаете. В пулах со стейблкоинами этот риск меньше."],
      ["Почему APR быстро падает?", "Награда делится между всеми участниками. Чем больше людей заходит, тем меньше доля каждого, поэтому APR на старте почти всегда выше."],
    ],
    earn: [
      ["Что такое Earn на бирже?", "Вы кладёте монеты на специальный счёт, а биржа платит процент. В гибком Earn деньги можно забрать в любой момент, в фиксированном они заблокированы на срок."],
      ["Это безопасно, как вклад в банке?", "Нет. Деньги хранит биржа, государственной гарантии вклада нет, а ставка может измениться в любой момент."],
      ["Почему на бирже пишут более высокую ставку?", "Высокий процент часто действует только на небольшую сумму или для новых пользователей. Мы показываем базовую ставку и отдельно пишем, на какую сумму действует бонусная."],
    ],
    drops: [
      ["Что такое аирдроп?", "Бесплатная раздача токенов: за то, что вы держите монету, выполнили задание или пользовались проектом."],
      ["Как не попасть на фальшивый аирдроп?", "Настоящий аирдроп никогда не просит seed-фразу. Если просят её или оплату вперёд, закрывайте страницу. Ссылки берите только с официального сайта."],
      ["Нужно ли что-то платить?", "За аирдроп биржи обычно нет. Но в некоторых акциях нужно держать монету, а её цена может упасть."],
    ],
    check: [
      ["Как отличить настоящий сайт биржи от подделки?", "Смотрите на адрес: мошенники меняют одну букву или добавляют слово к названию. Вставьте ссылку выше, и мы сравним её с официальными адресами бирж."],
      ["Вы сохраняете ссылки, которые я проверяю?", "Нет. Проверка работает в вашем браузере, никуда ничего не отправляется."],
      ["Что делать, если ссылка фальшивая?", "Не вводите пароль, код 2FA или seed-фразу и не подключайте кошелёк. Если уже ввели пароль, сразу смените его на официальном сайте и напишите в поддержку."],
    ],
  },
};

export function SeoFaq({ lang, id }: { lang: Locale; id: Id }) {
  const qa = QA[lang][id], base = `https://${SITE.domain}`;
  const ld = [
    { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: lang, mainEntity: qa.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: H[lang].home, item: `${base}/${lang}/` },
      { "@type": "ListItem", position: 2, name: SEO_META[lang][id][0], item: `${base}/${lang}/${id}/` },
    ] },
  ];
  return (
    <section className="mt-16 max-w-3xl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
      <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">{H[lang].h}</h2>
      <div className="mt-4 space-y-3">
        {qa.map(([q, a]) => (
          <details key={q} className="card p-4 hover:transform-none">
            <summary className="cursor-pointer font-bold text-ink">{q}</summary>
            <p className="mt-2 leading-relaxed text-ink-2">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

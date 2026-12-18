"""PromoRadar personal Telegram alerts (18.12, owner: "Зроби сам тут").

The site has no accounts: «Мій радар» puts the reader's settings into the bot link (t.me/<bot>?start=<payload>,
format in src/lib/tgalerts.ts). This bot keeps them on the server, reads the site's public feed
(https://promoradar.xyz/api/promos.json) every few minutes and sends each reader the NEW promos that fit their
settings, with the same rules as «Мій радар» (exchanges, types, how to take part, interests, country).
A promo page's «Telegram» link asks for a reminder a day before that promo ends.

Python 3 standard library only. Runs on the relay server (server/setup.sh adds a systemd unit) or anywhere else.
Env: PR_ALERTS_TOKEN (BotFather token, required), PR_SITE (default https://promoradar.xyz), ALERTS_DIR (state + log,
default ~/pralerts), ALERTS_EVERY (feed check, seconds, default 600).
State (ALERTS_DIR/state.json) holds Telegram chat ids and settings — it stays on this machine, never in the repo.
`python3 alerts_bot.py --selftest` checks the decoding and matching without Telegram or the network.
"""
import html, json, os, sys, time, urllib.error, urllib.parse, urllib.request

if sys.stdout: sys.stdout.reconfigure(encoding='utf-8')
TOKEN = os.environ.get('PR_ALERTS_TOKEN', '').strip()
SITE = os.environ.get('PR_SITE', 'https://promoradar.xyz').rstrip('/')
D = os.path.expanduser(os.environ.get('ALERTS_DIR') or '~/pralerts')
EVERY = int(os.environ.get('ALERTS_EVERY') or 600)
STATE = os.path.join(D, 'state.json')
DAY = 86400_000
WAIT_TR = 90 * 60_000     # uk/ru readers: wait this long for the translated title, then send the original
KEEP_SEEN = 30 * DAY      # a promo that left the feed is remembered this long (no resend if it comes back)
MAX_ONE = 3               # more new promos than this for one reader in one check → one digest message

# ------------------------------------------------------------------ same as src/lib/slug.ts and src/lib/tgalerts.ts
def fnv(s):
    h = 0x811c9dc5
    b = s.encode('utf-16-le')                       # JS charCodeAt = UTF-16 code units
    for i in range(0, len(b), 2):
        h ^= b[i] | (b[i + 1] << 8)
        h = (h * 0x01000193) & 0xffffffff
    d, o = '0123456789abcdefghijklmnopqrstuvwxyz', ''
    while True:
        h, r = divmod(h, 36)
        o = d[r] + o
        if not h: return o

def kebab(s):
    import re, unicodedata
    s = re.sub('[\u0300-\u036f]', '', unicodedata.normalize('NFKD', s)).lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')[:64].rstrip('-')

def slug_of(p):
    t, v = p.get('titleOrig') or p['title'], p['venue']
    text = t if t.lower().startswith(v['name'].lower()) else f"{v['name']} {t}"
    return f"{fnv(p['id'])}-{kebab(text + ' airdrop' if v['kind'] == 'airdrop' else text) or 'promo'}"

venue_code = lambda vid: fnv(vid).rjust(3, '0')[-3:]
CATS = ['bonus', 'competition', 'airdrop', 'earn', 'referral', 'listing', 'other']
PARTS = ['all', 'noDeposit', 'noTrade', 'deposit', 'trade']
AIMS = ['exchange', 'hunter', 'trader']
LANGS = {'u': 'uk', 'e': 'en', 'r': 'ru'}

def decode(payload):
    """'s…' → ('radar', prefs) · 'r…' → ('remind', (lang, promo hash)) · anything else → (None, None)."""
    p = payload or ''
    if len(p) >= 8 and p[0] == 's' and p[1] in LANGS:
        try:
            cats, part, aims = int(p[2:4], 16), int(p[4]), int(p[5])
        except ValueError:
            return None, None
        cc, rest = p[6:8], p[8:]
        return 'radar', {
            'lang': LANGS[p[1]],
            'cats': [c for i, c in enumerate(CATS) if cats >> i & 1],
            'part': PARTS[part] if part < len(PARTS) else 'all',
            'aims': [a for i, a in enumerate(AIMS) if aims >> i & 1],
            'cc': cc if cc.isalpha() and cc.isupper() else 'any',
            'venues': [rest[i:i + 3] for i in range(0, len(rest) - 2, 3)],   # venue codes
        }
    if len(p) >= 3 and p[0] == 'r' and p[1] in LANGS:
        return 'remind', (LANGS[p[1]], p[2:])
    return None, None

# ------------------------------------------------------------------ same rules as «Мій радар» (src/components/MyRadar.tsx)
def need_of(p):
    m = p.get('meta') or {}
    act = (m.get('value') or {}).get('act')
    if m.get('noDeposit'): return 'none'
    if p['category'] == 'competition' or (m.get('minEntry') or {}).get('kind') == 'trade' or act in ('trade', 'trade_spot', 'trade_futures'): return 'trade'
    if m.get('minEntry') or act in ('deposit', 'stake', 'hold', 'buy') or p['category'] == 'earn': return 'deposit'
    if act in ('none', 'register'): return 'none'
    return 'unknown'

def fits(need, part):
    return (part == 'all' or (part == 'noDeposit' and need == 'none') or (part == 'noTrade' and need in ('none', 'deposit'))
            or (part == 'deposit' and need == 'deposit') or (part == 'trade' and need == 'trade'))

def aim_fits(p, a, now):
    if a == 'exchange': return p['category'] in ('earn', 'bonus', 'referral', 'airdrop')
    if a == 'hunter': return need_of(p) == 'none' or p['category'] in ('bonus', 'airdrop', 'referral') or bool(p.get('endsAt') and p['endsAt'] - now < 7 * DAY)
    return p['category'] == 'competition' or bool((p.get('meta') or {}).get('futures')) or need_of(p) == 'trade'

def geo_ok(p, cc, feed):
    """src/lib/countries.ts availability() !== "no" (regions given only by name are left to the promo page)."""
    if cc == 'any': return True
    if cc in (feed.get('restricted') or {}).get(p['venue']['id'], []): return False
    g = (p.get('meta') or {}).get('geo')
    if not g: return True
    if cc in (g.get('ex') or []) or (g.get('noUA') and cc == 'UA') or (g.get('noEU') and cc in (feed.get('eea') or [])): return False
    if g.get('inc'): return cc in g['inc']
    return True

def radar_promo(p):
    return not p.get('sponsored') and p['category'] != 'farming'

def matches(p, u, now, feed):
    return (radar_promo(p)
            and (not u['venues'] or venue_code(p['venue']['id']) in u['venues'])
            and (not u['cats'] or p['category'] in u['cats'])
            and fits(need_of(p), u['part'])
            and (not u['aims'] or any(aim_fits(p, a, now) for a in u['aims']))
            and geo_ok(p, u['cc'], feed)
            and not (p.get('endsAt') and p['endsAt'] <= now))

# ------------------------------------------------------------------ texts
T = {
    'uk': {
        'hello': 'Привіт! Я надсилаю нові акції криптобірж з PromoRadar — лише ті, що підходять саме вам.\n\nОберіть біржі й типи акцій у «Моєму радарі» на сайті й натисніть «Отримувати в Telegram». Або отримуйте все підряд (до кількох повідомлень на день).',
        'site': '⚙️ Налаштувати на сайті', 'all': '📬 Отримувати все',
        'saved': '✅ Готово! Надсилатиму нові акції за вашими налаштуваннями:', 'allx': 'усі', 'anyc': 'будь-яка',
        'ex': 'Біржі', 'types': 'Типи', 'part': 'Участь', 'aims': 'Інтереси', 'country': 'Країна',
        'change': 'Змінити: «Мій радар» на сайті → «Отримувати в Telegram». Пауза — /pause, видалити все — /stop.',
        'none': 'Ви ще не підписані. Налаштуйте «Мій радар» на сайті або надішліть /start.',
        'paused': '⏸ Пауза. Продовжити — /resume.', 'resumed': '▶️ Знову надсилаю нові акції.',
        'stopped': 'Готово: ваші налаштування й нагадування видалено. Повернутися — /start.',
        'help': 'Команди:\n/settings — мої налаштування\n/pause — пауза\n/resume — продовжити\n/stop — видалити мої дані',
        'rem_ok': '⏰ Нагадаю за добу до кінця акції ({date} UTC):', 'rem_soon': '⏰ Ця акція закінчується вже {date} UTC — менше ніж за добу:',
        'rem_none': 'Не знайшов цієї акції серед активних — можливо, вона вже закінчилась.', 'rem_nodl': 'У цієї акції немає дати завершення — нагадати нема про що.',
        'rem': '⏰ <b>Завтра закінчується</b> ({date} UTC):', 'digest': '🆕 Нові акції для вас: {n}', 'more': 'і ще {n} — у «Моєму радарі»',
        'until': 'до {date}', 'left': 'ще {n} дн.', 'cta': 'Умови й покроково →', 'unknown': 'Не розумію. /help — список команд.',
        'parts': {'all': 'будь-яка', 'noDeposit': 'без депозиту', 'noTrade': 'без торгівлі', 'deposit': 'з депозитом', 'trade': 'з торговим обсягом'},
        'aimn': {'exchange': 'користуюся біржами', 'hunter': 'шукаю бонуси', 'trader': 'торгую'},
        'catn': {'bonus': 'бонуси', 'competition': 'змагання', 'airdrop': 'роздачі', 'earn': 'Earn', 'referral': 'реферальні', 'listing': 'нові монети', 'other': 'інше'},
        'months': ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'],
        'cmds': [('settings', 'Мої налаштування'), ('pause', 'Пауза'), ('resume', 'Продовжити'), ('stop', 'Видалити мої дані')],
    },
    'en': {
        'hello': "Hi! I send new crypto exchange promos from PromoRadar — only the ones that fit you.\n\nPick exchanges and promo types in «My radar» on the site and tap «Get them in Telegram». Or get everything (up to a few messages a day).",
        'site': '⚙️ Set up on the site', 'all': '📬 Get everything',
        'saved': "✅ Done! I'll send new promos matching your settings:", 'allx': 'all', 'anyc': 'any',
        'ex': 'Exchanges', 'types': 'Types', 'part': 'Taking part', 'aims': 'Interests', 'country': 'Country',
        'change': 'To change: «My radar» on the site → «Get them in Telegram». Pause — /pause, delete everything — /stop.',
        'none': "You're not subscribed yet. Set up «My radar» on the site or send /start.",
        'paused': '⏸ Paused. Continue — /resume.', 'resumed': '▶️ Sending new promos again.',
        'stopped': 'Done: your settings and reminders are deleted. Come back — /start.',
        'help': 'Commands:\n/settings — my settings\n/pause — pause\n/resume — continue\n/stop — delete my data',
        'rem_ok': "⏰ I'll remind you a day before this promo ends ({date} UTC):", 'rem_soon': '⏰ This promo ends {date} UTC — less than a day from now:',
        'rem_none': "Couldn't find this promo among the active ones — it may have ended.", 'rem_nodl': 'This promo has no end date — nothing to remind about.',
        'rem': '⏰ <b>Ends tomorrow</b> ({date} UTC):', 'digest': '🆕 New promos for you: {n}', 'more': 'and {n} more in «My radar»',
        'until': 'until {date}', 'left': '{n} days left', 'cta': 'Rules & steps →', 'unknown': "I don't understand. /help — the commands.",
        'parts': {'all': 'any', 'noDeposit': 'no deposit', 'noTrade': 'no trading', 'deposit': 'with a deposit', 'trade': 'with trading volume'},
        'aimn': {'exchange': 'I use exchanges', 'hunter': 'I hunt bonuses', 'trader': 'I trade'},
        'catn': {'bonus': 'bonuses', 'competition': 'contests', 'airdrop': 'airdrops', 'earn': 'Earn', 'referral': 'referral', 'listing': 'new coins', 'other': 'other'},
        'months': ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        'cmds': [('settings', 'My settings'), ('pause', 'Pause'), ('resume', 'Continue'), ('stop', 'Delete my data')],
    },
    'ru': {
        'hello': 'Привет! Я присылаю новые акции криптобирж с PromoRadar — только те, что подходят именно вам.\n\nВыберите биржи и типы акций в «Моём радаре» на сайте и нажмите «Получать в Telegram». Или получайте всё подряд (до нескольких сообщений в день).',
        'site': '⚙️ Настроить на сайте', 'all': '📬 Получать всё',
        'saved': '✅ Готово! Буду присылать новые акции по вашим настройкам:', 'allx': 'все', 'anyc': 'любая',
        'ex': 'Биржи', 'types': 'Типы', 'part': 'Участие', 'aims': 'Интересы', 'country': 'Страна',
        'change': 'Изменить: «Мой радар» на сайте → «Получать в Telegram». Пауза — /pause, удалить всё — /stop.',
        'none': 'Вы ещё не подписаны. Настройте «Мой радар» на сайте или отправьте /start.',
        'paused': '⏸ Пауза. Продолжить — /resume.', 'resumed': '▶️ Снова присылаю новые акции.',
        'stopped': 'Готово: ваши настройки и напоминания удалены. Вернуться — /start.',
        'help': 'Команды:\n/settings — мои настройки\n/pause — пауза\n/resume — продолжить\n/stop — удалить мои данные',
        'rem_ok': '⏰ Напомню за сутки до конца акции ({date} UTC):', 'rem_soon': '⏰ Эта акция заканчивается уже {date} UTC — меньше чем через сутки:',
        'rem_none': 'Не нашёл этой акции среди активных — возможно, она уже закончилась.', 'rem_nodl': 'У этой акции нет даты окончания — напоминать не о чем.',
        'rem': '⏰ <b>Завтра заканчивается</b> ({date} UTC):', 'digest': '🆕 Новые акции для вас: {n}', 'more': 'и ещё {n} — в «Моём радаре»',
        'until': 'до {date}', 'left': 'ещё {n} дн.', 'cta': 'Условия и пошагово →', 'unknown': 'Не понимаю. /help — список команд.',
        'parts': {'all': 'любое', 'noDeposit': 'без депозита', 'noTrade': 'без торговли', 'deposit': 'с депозитом', 'trade': 'с торговым объёмом'},
        'aimn': {'exchange': 'пользуюсь биржами', 'hunter': 'ищу бонусы', 'trader': 'торгую'},
        'catn': {'bonus': 'бонусы', 'competition': 'соревнования', 'airdrop': 'раздачи', 'earn': 'Earn', 'referral': 'реферальные', 'listing': 'новые монеты', 'other': 'другое'},
        'months': ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
        'cmds': [('settings', 'Мои настройки'), ('pause', 'Пауза'), ('resume', 'Продолжить'), ('stop', 'Удалить мои данные')],
    },
}
EMO = {'bonus': '🎁', 'competition': '🏆', 'airdrop': '🪂', 'earn': '🏦', 'referral': '👥', 'listing': '🆕', 'other': '🔥'}
esc = lambda s: html.escape(str(s), quote=False)

def day(ms, lang, hm=False):
    t = time.gmtime(ms / 1000)
    m = T[lang]['months'][t.tm_mon - 1]
    d = f'{m} {t.tm_mday}' if lang == 'en' else f'{t.tm_mday} {m}'
    return d + (f', {t.tm_hour:02d}:{t.tm_min:02d}' if hm else '')

def title_of(p, feed, lang):
    t = ((feed.get('titles') or {}).get(lang) or {}).get(p['id']) or p['title']
    v = p['venue']['name']
    return t[len(v) + 1:].strip() if t.lower().startswith(v.lower() + ':') else t   # "Binance: Binance: …" → once

def link(p, lang):
    return f"{SITE}/{lang}/p/{slug_of(p)}/"

def card(p, feed, lang, now):
    L = T[lang]
    lines = [f"{EMO.get(p['category'], '🔥')} <b>{esc(p['venue']['name'])}</b>: {esc(title_of(p, feed, lang))}"]
    r = (p.get('reward') or {}).get('label')
    if r: lines.append(f'💰 {esc(r)}')
    if p.get('endsAt'):
        left = max(0, (p['endsAt'] - now) // DAY)
        lines.append('⏳ ' + L['until'].format(date=day(p['endsAt'], lang)) + (f" ({L['left'].format(n=left)})" if left else ''))
    lines.append(f'<a href="{link(p, lang)}">{L["cta"]}</a>')
    return '\n'.join(lines)

def summary(u, feed):
    L = T[u['lang']]
    names = sorted({p['venue']['name'] for p in feed.get('promos', []) if venue_code(p['venue']['id']) in u['venues']}) if feed else []
    ex = ', '.join(names) if names else (L['allx'] if not u['venues'] else f"{len(u['venues'])}")
    return '\n'.join([
        f"• {L['ex']}: {esc(ex)}",
        f"• {L['types']}: {', '.join(L['catn'][c] for c in u['cats']) or L['allx']}",
        f"• {L['part']}: {L['parts'][u['part']]}",
        *([f"• {L['aims']}: {', '.join(L['aimn'][a] for a in u['aims'])}"] if u['aims'] else []),
        f"• {L['country']}: {L['anyc'] if u['cc'] == 'any' else u['cc']}",
    ])

# ------------------------------------------------------------------ Telegram + state
def log(*a):
    os.makedirs(D, exist_ok=True)
    with open(os.path.join(D, 'alerts.log'), 'a', encoding='utf-8') as f:
        f.write(time.strftime('%Y-%m-%d %H:%M:%S ') + ' '.join(map(str, a)) + '\n')

class Gone(Exception):
    """The reader blocked the bot or deleted the chat."""

def tg(method, _timeout=40, **params):
    data = json.dumps(params).encode('utf-8')
    req = urllib.request.Request(f'https://api.telegram.org/bot{TOKEN}/{method}', data=data, headers={'Content-Type': 'application/json'})
    for _ in range(3):
        try:
            with urllib.request.urlopen(req, timeout=_timeout) as r:
                return json.load(r).get('result')
        except urllib.error.HTTPError as e:
            body = {}
            try: body = json.load(e)
            except Exception: pass
            if e.code == 429:
                time.sleep(int((body.get('parameters') or {}).get('retry_after', 5)) + 1); continue
            if e.code == 403 or (e.code == 400 and 'chat not found' in str(body.get('description', ''))):
                raise Gone()
            log('telegram', method, e.code, body.get('description'))
            return None
        except Exception as e:   # network: try again a little later
            log('telegram', method, 'net', type(e).__name__); time.sleep(3)
    return None

def send(chat, text, buttons=None):
    params = {'chat_id': chat, 'text': text, 'parse_mode': 'HTML', 'link_preview_options': {'is_disabled': True}}
    if buttons: params['reply_markup'] = {'inline_keyboard': buttons}
    tg('sendMessage', **params)
    time.sleep(0.05)   # well under Telegram's 30 messages a second

def load():
    try:
        with open(STATE, encoding='utf-8') as f: s = json.load(f)
    except FileNotFoundError:
        s = {}
    s.setdefault('offset', 0); s.setdefault('users', {}); s.setdefault('seen', {}); s.setdefault('rem', [])
    return s

def save(s):
    os.makedirs(D, exist_ok=True)
    tmp = STATE + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f: json.dump(s, f, ensure_ascii=False)
    os.replace(tmp, STATE)

def get_feed():
    req = urllib.request.Request(f'{SITE}/api/promos.json', headers={'User-Agent': 'PromoRadar-alerts/1.0'})
    with urllib.request.urlopen(req, timeout=30) as r:
        f = json.load(r)
    if not isinstance(f.get('promos'), list) or not f['promos']:
        raise ValueError('empty feed')
    return f

# ------------------------------------------------------------------ the work
def check_feed(s, feed, now):
    """New promos → readers whose settings fit; due reminders. The first run only records what exists."""
    first = not s['seen']
    ids = {p['id'] for p in feed['promos']}
    for p in feed['promos']:
        e = s['seen'].setdefault(p['id'], {'first': now, 'done': list(LANGS.values()) if first else []})
        e['last'] = now
    for pid in [k for k, e in s['seen'].items() if k not in ids and now - e.get('last', now) > KEEP_SEEN]:
        del s['seen'][pid]
    if first:
        log('first run: recorded', len(ids), 'promos, nothing sent'); return

    by_id = {p['id']: p for p in feed['promos']}
    ready = {}   # lang → promos ready for that language (translated title, or waited long enough)
    for lang in LANGS.values():
        ready[lang] = [by_id[i] for i, e in s['seen'].items() if i in by_id and lang not in e['done']
                       and (lang == 'en' or i in ((feed.get('titles') or {}).get(lang) or {}) or now - e['first'] > WAIT_TR)]
    sent = 0
    for chat, u in list(s['users'].items()):
        if u.get('paused'): continue
        mine = sorted((p for p in ready[u['lang']] if matches(p, u, now, feed)), key=lambda p: -p.get('publishedAt', 0))
        if not mine: continue
        try:
            if len(mine) <= MAX_ONE:
                for p in mine: send(chat, card(p, feed, u['lang'], now))
            else:
                L = T[u['lang']]
                rows = [f"• <b>{esc(p['venue']['name'])}</b>: <a href=\"{link(p, u['lang'])}\">{esc(title_of(p, feed, u['lang']))}</a>" for p in mine[:10]]
                if len(mine) > 10: rows.append(L['more'].format(n=len(mine) - 10))
                send(chat, L['digest'].format(n=len(mine)) + '\n\n' + '\n'.join(rows))
            sent += len(mine)
        except Gone:
            forget(s, chat)
    for lang, ps in ready.items():
        for p in ps: s['seen'][p['id']]['done'].append(lang)

    keep = []
    for r in s['rem']:
        p = by_id.get(r['id'])
        if not p or not p.get('endsAt') or p['endsAt'] <= now:
            if p is None and now - r.get('set', now) < 2 * DAY: keep.append(r)   # may be a feed blip — give it a day
            continue
        if p['endsAt'] - now <= DAY:
            try: send(r['chat'], T[r['lang']]['rem'].format(date=day(p['endsAt'], r['lang'], True)) + '\n\n' + card(p, feed, r['lang'], now))
            except Gone: pass
            continue
        keep.append(r)
    s['rem'] = keep
    if sent: log('sent', sent, 'alerts')

def forget(s, chat):
    s['users'].pop(chat, None)
    s['rem'] = [r for r in s['rem'] if r['chat'] != chat]

def lang_of(msg, s, chat):
    if chat in s['users']: return s['users'][chat]['lang']
    lc = ((msg.get('from') or {}).get('language_code') or '')[:2]
    return 'uk' if lc == 'uk' else 'ru' if lc == 'ru' else 'en'

def on_update(s, up, feed, now):
    if 'callback_query' in up:
        q = up['callback_query']; chat = str(q['message']['chat']['id'])
        tg('answerCallbackQuery', callback_query_id=q['id'])
        if q.get('data') == 'all':
            lang = lang_of(q, s, chat)
            s['users'][chat] = {'lang': lang, 'cats': [], 'part': 'all', 'aims': [], 'cc': 'any', 'venues': [], 'since': now}
            send(chat, T[lang]['saved'] + '\n' + summary(s['users'][chat], feed) + '\n\n' + T[lang]['change'])
        return
    msg = up.get('message') or {}
    if (msg.get('chat') or {}).get('type') != 'private': return   # private chats only
    chat, text = str(msg['chat']['id']), (msg.get('text') or '').strip()
    lang = lang_of(msg, s, chat)
    L = T[lang]
    cmd, _, arg = text.partition(' ')
    cmd = cmd.split('@')[0].lower()
    if cmd == '/start':
        kind, val = decode(arg.strip())
        if kind == 'radar':
            val['since'] = now
            s['users'][chat] = val
            L = T[val['lang']]
            send(chat, L['saved'] + '\n' + summary(val, feed) + '\n\n' + L['change'])
        elif kind == 'remind':
            rlang, h = val
            L = T[rlang]
            p = next((p for p in (feed or {}).get('promos', []) if fnv(p['id']) == h), None)
            if not p or (p.get('endsAt') and p['endsAt'] <= now): send(chat, L['rem_none'])
            elif not p.get('endsAt'): send(chat, L['rem_nodl'])
            else:
                soon = p['endsAt'] - now <= DAY
                send(chat, L['rem_soon' if soon else 'rem_ok'].format(date=day(p['endsAt'], rlang, True)) + '\n\n' + card(p, feed, rlang, now))
                if not soon:
                    s['rem'] = [r for r in s['rem'] if not (r['chat'] == chat and r['id'] == p['id'])]
                    s['rem'].append({'chat': chat, 'id': p['id'], 'lang': rlang, 'set': now})
        else:
            send(chat, L['hello'], [[{'text': L['site'], 'url': f'{SITE}/{lang}/my/#radar'}], [{'text': L['all'], 'callback_data': 'all'}]])
    elif cmd == '/settings':
        u = s['users'].get(chat)
        send(chat, (L['saved'] + '\n' + summary(u, feed) + '\n\n' + L['change']) if u else L['none'])
    elif cmd == '/pause':
        if chat in s['users']: s['users'][chat]['paused'] = True; send(chat, L['paused'])
        else: send(chat, L['none'])
    elif cmd == '/resume':
        if chat in s['users']: s['users'][chat].pop('paused', None); send(chat, L['resumed'])
        else: send(chat, L['none'])
    elif cmd == '/stop':
        forget(s, chat); send(chat, L['stopped'])
    elif cmd == '/help':
        send(chat, L['help'])
    else:
        send(chat, L['unknown'])

def main():
    if not TOKEN: print('PR_ALERTS_TOKEN is not set'); sys.exit(1)
    me = tg('getMe')
    if not me: print('Telegram: the token does not work (see alerts.log)'); sys.exit(1)
    print(f"alerts bot @{me['username']} — state in {STATE}")
    tg('deleteWebhook')
    for lang, L in T.items():
        tg('setMyCommands', commands=[{'command': c, 'description': d} for c, d in L['cmds']], **({'language_code': lang} if lang != 'en' else {}))
    s, feed, last = load(), None, 0
    while True:
        now = int(time.time() * 1000)
        if now - last >= EVERY * 1000:
            last = now
            try:
                feed = get_feed(); check_feed(s, feed, now); save(s)
            except Exception as e:
                log('feed', type(e).__name__, e)
        ups = tg('getUpdates', _timeout=60, timeout=25, offset=s['offset'], allowed_updates=['message', 'callback_query']) or []
        for up in ups:
            s['offset'] = up['update_id'] + 1
            try:
                if feed is None: feed = get_feed()
                on_update(s, up, feed, int(time.time() * 1000))
            except Gone:
                pass
            except Exception as e:
                log('update', type(e).__name__, e)
        if ups: save(s)

# ------------------------------------------------------------------ offline check
def selftest():
    assert fnv('binance') == fnv('binance') and venue_code('binance') == fnv('binance').rjust(3, '0')[-3:]
    kind, u = decode('su090' + '1UA' + venue_code('bybit') + venue_code('binance'))
    assert kind == 'radar' and u['lang'] == 'uk' and u['cats'] == ['bonus', 'earn'] and u['part'] == 'all' and u['aims'] == ['exchange'] and u['cc'] == 'UA', u
    assert u['venues'] == [venue_code('bybit'), venue_code('binance')]
    assert decode('se0000xx')[1]['cc'] == 'any' and decode('re1abc') == ('remind', ('en', '1abc')) and decode('hello') == (None, None)
    now = 1_800_000_000_000
    feed = {'restricted': {'mexc': ['UA']}, 'eea': ['DE'], 'promos': []}
    p = {'id': 'bybit:x', 'title': 'Bybit: deposit bonus', 'category': 'bonus', 'venue': {'id': 'bybit', 'name': 'Bybit', 'kind': 'cex'}, 'meta': {'value': {'act': 'deposit'}}, 'endsAt': now + 3 * DAY}
    assert matches(p, u, now, feed)
    assert not matches({**p, 'category': 'competition'}, u, now, feed)                       # type not chosen
    assert not matches({**p, 'venue': {'id': 'mexc', 'name': 'MEXC', 'kind': 'cex'}}, u, now, feed)   # exchange not chosen
    assert not matches({**p, 'meta': {'geo': {'ex': ['UA']}}}, u, now, feed)                 # not for Ukraine
    assert not matches({**p, 'endsAt': now - 1}, u, now, feed)                               # ended
    assert not matches({**p, 'category': 'farming'}, {**u, 'cats': []}, now, feed)
    assert fits('none', 'noDeposit') and not fits('unknown', 'noDeposit') and fits('deposit', 'noTrade')
    assert not geo_ok({**p, 'venue': {'id': 'mexc'}}, 'UA', feed) and geo_ok(p, 'any', feed)
    print('selftest OK')

if __name__ == '__main__':
    selftest() if '--selftest' in sys.argv else main()

// Kayto Kid — Telegram control bot (buttons only, no external dependencies).
// Token:  TELEGRAM_TOKEN=xxxx in the .env file  (get it from @BotFather).
// Admin:  TELEGRAM_ADMINS=123456789,987654321 (optional). If empty, the first person who presses /start becomes admin.
// Control from WhatsApp:  .tgon / .tgoff / .tgstatus   (Arabic: .تشغيل_تلجرام / .ايقاف_تلجرام / .حالة_تلجرام)

import fs from 'fs'
import path from 'path'
import { isOpen as installOpen, setOpen as setInstallOpen } from '../utils/installAccess.js'

const API = 'https://api.telegram.org'
const STATE_FILE = path.join(process.cwd(), 'data', 'telegram.json')

// ───────────────────────── state ─────────────────────────
let state = { enabled: true, offset: 0, admins: [], users: {}, openLink: false }
try { state = { ...state, ...JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')) } } catch {}
function save() {
  try {
    fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true })
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2))
  } catch {}
}

const runtime = { running: false, abort: null, loop: null, botName: '', lastError: '', sessions: new Map(), pendingMain: null }
const token = () => String(process.env.TELEGRAM_TOKEN || '').trim()
const envAdmins = () => String(process.env.TELEGRAM_ADMINS || '').split(',').map(v => v.trim()).filter(Boolean)
const isAdmin = id => envAdmins().includes(String(id)) || state.admins.includes(String(id))
const cfg = () => global.settings || {}
const botName = () => cfg().botname || 'Kayto Kid'
const dev = () => cfg().developer || { name: '', number: '22242203253' }

// ───────────────────────── texts ─────────────────────────
const T = {
  ar: {
    welcome: n => `✦ أهلاً بك في لوحة تحكم *${n}*\n\nاختر من الأزرار بالأسفل 👇`,
    link: '🔗 ربط رقم واتساب', session: '📱 جلستي', status: '📊 حالة البوت', admin: '🛠 لوحة المطور',
    channel: '📢 القناة', developer: '👨‍💻 المطور', lang: '🌐 English', back: '⬅️ رجوع', cancel: '❌ إلغاء', menu: '🏠 القائمة',
    enterNumber: (m, d) => `📲 *${m === 'main' ? 'ربط رقم البوت الرئيسي' : 'ربط رقمك'}*\n\nأدخل رقم واتساب مع مفتاح الدولة بدون + أو أصفار.\nمثال: \`22242203253\`\nأو أرسل الرقم مباشرة كرسالة 💬\n\nالرقم: \`${d || '—'}\``,
    badNumber: '⚠️ الرقم غير صحيح (من 8 إلى 15 رقماً).',
    pairing: c => `✅ *كود الربط:*\n\n\`${c}\`\n\nافتح واتساب ← الأجهزة المرتبطة ← ربط جهاز ← *الربط برقم الهاتف* ثم أدخل الكود.\n⏳ صالح لدقائق قليلة.`,
    waiting: '⏳ جاري طلب كود الربط ...',
    failed: e => `❌ تعذر الربط: ${e}`,
    online: '🟢 تم الاتصال بنجاح! البوت يعمل الآن على رقمك.',
    sOnline: '🟢 متصل', sStopped: '🔴 متوقف', sNone: '⚪ لا توجد جلسة', sPairing: '🟡 بانتظار الربط', sConnecting: '🟡 جاري الاتصال',
    start: '▶️ تشغيل', stop: '⏹ إيقاف', del: '🗑 حذف الجلسة', refresh: '🔄 تحديث',
    notAllowed: '🚫 هذه الميزة للمطور فقط.', linkClosed: '🔒 الربط مغلق حالياً. تواصل مع المطور.',
    mainStatus: (st, up, mem, subs, max, who) => `📊 *حالة البوت*\n\nواتساب: ${st}\nالرقم: ${who || '—'}\nالجلسات الفرعية: ${subs}/${max}\nمدة التشغيل: ${up}\nالذاكرة: ${mem} MB`,
    adminPanel: '🛠 *لوحة المطور*', linkMain: '📟 ربط الرقم الرئيسي', subs: '📋 الجلسات', restart: '🔄 إعادة تشغيل البوت',
    openLinkOn: '🔓 الربط للجميع: مفعّل', openLinkOff: '🔒 الربط للجميع: معطّل', sure: 'هل أنت متأكد؟', yes: '✅ نعم', 
    restarting: '♻️ جاري إعادة التشغيل ...', noSubs: 'لا توجد جلسات فرعية.', subsTitle: n => `📋 *الجلسات النشطة* (${n})`,
    mainNeeded: '⚠️ رقم واتساب الرئيسي غير مربوط. اضغط الزر لربطه.', mainOk: '✅ رقم البوت الرئيسي مربوط بالفعل.',
    adminSet: '👑 تم تعيينك مطوراً (أول مستخدم).',
    mainCode: c => `✅ *كود ربط الرقم الرئيسي:*\n\n\`${c}\`\n\nواتساب ← الأجهزة المرتبطة ← ربط جهاز ← الربط برقم الهاتف.`,
    mainOnline: '🟢 البوت الرئيسي متصل الآن.'
  },
  en: {
    welcome: n => `✦ Welcome to the *${n}* control panel\n\nPick an option below 👇`,
    link: '🔗 Link WhatsApp number', session: '📱 My session', status: '📊 Bot status', admin: '🛠 Admin panel',
    channel: '📢 Channel', developer: '👨‍💻 Developer', lang: '🌐 العربية', back: '⬅️ Back', cancel: '❌ Cancel', menu: '🏠 Menu',
    enterNumber: (m, d) => `📲 *${m === 'main' ? 'Link the main bot number' : 'Link your number'}*\n\nEnter your WhatsApp number with country code, no + or zeros.\nExample: \`22242203253\`\nOr just send the number as a message 💬\n\nNumber: \`${d || '—'}\``,
    badNumber: '⚠️ Invalid number (8 to 15 digits).',
    pairing: c => `✅ *Pairing code:*\n\n\`${c}\`\n\nOpen WhatsApp → Linked devices → Link a device → *Link with phone number* and enter the code.\n⏳ Valid for a few minutes.`,
    waiting: '⏳ Requesting pairing code ...',
    failed: e => `❌ Could not link: ${e}`,
    online: '🟢 Connected! The bot is now running on your number.',
    sOnline: '🟢 Online', sStopped: '🔴 Stopped', sNone: '⚪ No session', sPairing: '🟡 Waiting for pairing', sConnecting: '🟡 Connecting',
    start: '▶️ Start', stop: '⏹ Stop', del: '🗑 Delete session', refresh: '🔄 Refresh',
    notAllowed: '🚫 Developer only.', linkClosed: '🔒 Linking is closed right now. Contact the developer.',
    mainStatus: (st, up, mem, subs, max, who) => `📊 *Bot status*\n\nWhatsApp: ${st}\nNumber: ${who || '—'}\nSub-sessions: ${subs}/${max}\nUptime: ${up}\nMemory: ${mem} MB`,
    adminPanel: '🛠 *Admin panel*', linkMain: '📟 Link main number', subs: '📋 Sessions', restart: '🔄 Restart bot',
    openLinkOn: '🔓 Open linking: ON', openLinkOff: '🔒 Open linking: OFF', sure: 'Are you sure?', yes: '✅ Yes',
    restarting: '♻️ Restarting ...', noSubs: 'No sub-sessions.', subsTitle: n => `📋 *Active sessions* (${n})`,
    mainNeeded: '⚠️ The main WhatsApp number is not linked. Tap the button to link it.', mainOk: '✅ The main number is already linked.',
    adminSet: '👑 You are now the admin (first user).',
    mainCode: c => `✅ *Main number pairing code:*\n\n\`${c}\`\n\nWhatsApp → Linked devices → Link a device → Link with phone number.`,
    mainOnline: '🟢 Main bot is online.'
  }
}
const langOf = id => (state.users[id]?.lang === 'en' ? 'en' : 'ar')
const t = id => T[langOf(id)]

// ───────────────────────── Telegram API ─────────────────────────
async function api(method, body = {}, signal) {
  const res = await fetch(`${API}/bot${token()}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal
  })
  const json = await res.json().catch(() => ({}))
  if (!json.ok) throw new Error(json.description || `HTTP ${res.status}`)
  return json.result
}

async function showMsg(chatId, messageId, text, keyboard) {
  const payload = { chat_id: chatId, text, parse_mode: 'Markdown', reply_markup: { inline_keyboard: keyboard } }
  if (messageId) {
    try { return await api('editMessageText', { ...payload, message_id: messageId }) } catch (e) {
      if (/not modified/i.test(e.message)) return
    }
  }
  return api('sendMessage', payload)
}

const show = showMsg
const btn = (text, data) => ({ text, callback_data: data })
const url = (text, link) => ({ text, url: link })

// ───────────────────────── helpers ─────────────────────────
async function getConnection() {
  const { default: Connection } = await import('../utils/connection.js')
  return Connection
}
async function mainConn() {
  try { return await (await getConnection()).conn } catch { return null }
}
async function manager() { return import('../utils/botsManager.js') }

function fmtUptime(s) {
  const d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60
  return `${d ? d + 'd ' : ''}${h}h ${m}m`
}
const fmtCode = c => (c && c.length === 8 ? `${c.slice(0, 4)}-${c.slice(4)}` : c)
const jidOf = n => `${n}@s.whatsapp.net`

async function notifyAdmins(text, keyboard) {
  if (!runtime.running) return
  for (const id of new Set([...envAdmins(), ...state.admins])) {
    try { await api('sendMessage', { chat_id: id, text, parse_mode: 'Markdown', reply_markup: keyboard ? { inline_keyboard: keyboard } : undefined }) } catch {}
  }
}

// ───────────────────────── screens ─────────────────────────
function menuKeyboard(uid) {
  const x = t(uid)
  const rows = []
  if (isAdmin(uid) || installOpen()) rows.push([btn(x.link, 'link')])
  rows.push([btn(x.session, 'session'), btn(x.status, 'status')])
  if (isAdmin(uid)) rows.push([btn(x.admin, 'admin')])
  const row = []
  if (cfg().channelUrl) row.push(url(x.channel, cfg().channelUrl))
  row.push(url(x.developer, `https://wa.me/${dev().number}`))
  rows.push(row)
  rows.push([btn(x.lang, 'lang')])
  return rows
}
const home = (chat, mid, uid) => show(chat, mid, t(uid).welcome(botName()), menuKeyboard(uid))

function keypad(uid, mode) {
  const x = t(uid)
  const k = n => btn(String(n), `k:${n}`)
  return [
    [k(1), k(2), k(3)], [k(4), k(5), k(6)], [k(7), k(8), k(9)],
    [btn('⌫', 'k:del'), k(0), btn('✅', 'k:ok')],
    [btn(x.cancel, 'cancel')]
  ]
}
const showKeypad = (chat, mid, uid) => {
  const s = runtime.sessions.get(String(uid))
  return show(chat, mid, t(uid).enterNumber(s.mode, s.digits ? '+' + s.digits : ''), keypad(uid, s.mode))
}

async function statusText(uid) {
  const x = t(uid)
  const conn = await mainConn()
  const bm = await manager().catch(() => null)
  const Connection = await getConnection().catch(() => null)
  const max = global.settings?.connection?.maxSubbots ?? 0
  const who = conn?.user?.id ? String(conn.user.id).split(':')[0].split('@')[0] : ''
  const st = conn?.user ? x.sOnline : x.sStopped
  return x.mainStatus(st, fmtUptime(process.uptime()), Math.round(process.memoryUsage().rss / 1048576), Connection?.conns?.size ?? 0, max, who)
}

async function sessionScreen(chat, mid, uid) {
  const x = t(uid)
  const number = state.users[uid]?.number
  if (!number) {
    return show(chat, mid, `${x.sNone}`, [
      ...(isAdmin(uid) || installOpen() ? [[btn(x.link, 'link')]] : []), [btn(x.menu, 'home')]
    ])
  }
  const { webSubbotInfo } = await manager()
  const info = webSubbotInfo(jidOf(number))
  const label = { online: x.sOnline, stopped: x.sStopped, none: x.sNone, pairing: x.sPairing, connecting: x.sConnecting }[info.state] || info.state
  const rows = []
  if (info.state === 'stopped') rows.push([btn(x.start, 's:start')])
  if (info.state === 'online' || info.state === 'connecting' || info.state === 'pairing') rows.push([btn(x.stop, 's:stop')])
  if (info.saved || info.state !== 'none') rows.push([btn(x.del, 's:del')])
  else rows.push([btn(x.link, 'link')])
  rows.push([btn(x.refresh, 'session'), btn(x.menu, 'home')])
  return show(chat, mid, `📱 *+${number}*\n${label}`, rows)
}

async function adminScreen(chat, mid, uid) {
  const x = t(uid)
  const conn = await mainConn()
  const linked = !!conn?.authState?.creds?.registered
  const rows = []
  if (!linked) rows.push([btn(x.linkMain, 'a:main')])
  rows.push([btn(x.subs, 'a:subs'), btn(x.status, 'status')])
  rows.push([btn(installOpen() ? x.openLinkOn : x.openLinkOff, 'a:open')])
  rows.push([btn(x.restart, 'a:restart')])
  rows.push([btn(x.menu, 'home')])
  return show(chat, mid, `${x.adminPanel}\n\n${linked ? x.mainOk : x.mainNeeded}`, rows)
}

// ───────────────────────── linking ─────────────────────────
async function submitNumber(chat, mid0, uid, s) {
  const x = t(uid)
  const number = s.digits
  runtime.sessions.delete(String(uid))
  let mid = mid0
  const show = async (c, id, text, kb) => {
    const r = await showMsg(c, id || mid, text, kb)
    if (!mid && r?.message_id) mid = r.message_id
    return r
  }

  if (s.mode === 'main') {
    if (runtime.pendingMain) {
      runtime.pendingMain.resolve(number)
      runtime.pendingMain = null
      return show(chat, mid, x.waiting, [[btn(x.menu, 'home')]])
    }
    return show(chat, mid, x.mainOk, [[btn(x.menu, 'home')]])
  }

  await show(chat, mid, x.waiting, [[btn(x.cancel, 'abort')]])
  const bm = await manager()
  const jid = jidOf(number)
  try {
    await bm.webSubbotConnect(jid, 'pairing', true)
    state.users[uid] = { ...(state.users[uid] || {}), number }
    save()
  } catch (e) {
    return show(chat, mid, x.failed(e.message || e), [[btn(x.menu, 'home')]])
  }

  // poll until a code appears, then until the device is linked
  let shown = false
  for (let i = 0; i < 90; i++) {
    await new Promise(r => setTimeout(r, 2000))
    const info = bm.webSubbotInfo(jid)
    if (info.state === 'pairing' && info.pairing?.code && !shown) {
      shown = true
      await show(chat, mid, x.pairing(fmtCode(info.pairing.code)), [[btn(x.cancel, 'abort')]])
    } else if (info.state === 'pairing' && info.pairing?.failed) {
      return show(chat, mid, x.failed(info.pairing.error), [[btn(x.menu, 'home')]])
    } else if (info.state === 'online') {
      return show(chat, mid, x.online, [[btn(x.session, 'session')], [btn(x.menu, 'home')]])
    } else if (info.state === 'none' && shown) {
      return show(chat, mid, x.failed('expired'), [[btn(x.menu, 'home')]])
    }
  }
}

// Called by connection.js when the MAIN number has to be paired.
function askPairingPhone() {
  if (!runtime.running) return null
  return new Promise((resolve, reject) => {
    runtime.pendingMain = { resolve, reject }
    const x = T.ar
    notifyAdmins(`${T.ar.mainNeeded}\n${T.en.mainNeeded}`, [[btn('📟 ' + T.ar.linkMain.slice(2) + ' | Link main number', 'a:main')]])
  })
}
function onPairingCode(code) {
  notifyAdmins(`${T.ar.mainCode(code)}\n\n${T.en.mainCode(code)}`)
}
function onBotOpen() { notifyAdmins(`${T.ar.mainOnline} / ${T.en.mainOnline}`) }

// ───────────────────────── updates ─────────────────────────
async function onMessage(msg) {
  const uid = String(msg.from?.id)
  if (msg.chat?.type !== 'private') return
  if (!envAdmins().length && !state.admins.length) {
    state.admins.push(uid); save()
    await api('sendMessage', { chat_id: msg.chat.id, text: t(uid).adminSet }).catch(() => {})
  }
  state.users[uid] = { ...(state.users[uid] || {}), name: msg.from?.first_name || '' }

  // a number sent directly as a message (instead of using the keypad)
  const raw = String(msg.text || '').trim()
  const typed = raw.replace(/[\s\-().+]/g, '')
  if (/^[+\d\s\-().]+$/.test(raw) && /^\d{8,15}$/.test(typed)) {
    const pending = runtime.sessions.get(uid)
    const mode = pending?.mode || (runtime.pendingMain && isAdmin(uid) ? 'main' : 'sub')
    if (mode === 'main' ? isAdmin(uid) : (isAdmin(uid) || installOpen())) {
      return submitNumber(msg.chat.id, null, uid, { mode, digits: typed })
    }
  }
  runtime.sessions.delete(uid)
  // buttons only: any message (including /start) just opens the menu
  await home(msg.chat.id, null, uid)
  if (runtime.pendingMain && isAdmin(uid)) {
    await api('sendMessage', { chat_id: msg.chat.id, text: t(uid).mainNeeded, reply_markup: { inline_keyboard: [[btn(t(uid).linkMain, 'a:main')]] } }).catch(() => {})
  }
}

async function onCallback(q) {
  const uid = String(q.from.id)
  const chat = q.message.chat.id
  const mid = q.message.message_id
  const data = q.data || ''
  const x = t(uid)
  const admin = isAdmin(uid)
  if (data !== 'k:ok') api('answerCallbackQuery', { callback_query_id: q.id }).catch(() => {})

  if (data === 'home' || data === 'cancel') { runtime.sessions.delete(uid); return home(chat, mid, uid) }
  if (data === 'lang') { state.users[uid] = { ...(state.users[uid] || {}), lang: langOf(uid) === 'ar' ? 'en' : 'ar' }; save(); return home(chat, mid, uid) }
  if (data === 'status') return show(chat, mid, await statusText(uid), [[btn(x.refresh, 'status')], [btn(x.menu, 'home')]])
  if (data === 'session') return sessionScreen(chat, mid, uid)

  if (data === 'link') {
    if (!admin && !installOpen()) return show(chat, mid, x.linkClosed, [[btn(x.menu, 'home')]])
    runtime.sessions.set(uid, { mode: 'sub', digits: '' })
    return showKeypad(chat, mid, uid)
  }

  if (data.startsWith('k:')) {
    const s = runtime.sessions.get(uid)
    if (!s) return home(chat, mid, uid)
    const key = data.slice(2)
    if (key === 'del') s.digits = s.digits.slice(0, -1)
    else if (key === 'ok') {
      if (!/^\d{8,15}$/.test(s.digits)) { await api('answerCallbackQuery', { callback_query_id: q.id, text: x.badNumber, show_alert: true }).catch(() => {}); return }
      api('answerCallbackQuery', { callback_query_id: q.id }).catch(() => {})
      return submitNumber(chat, mid, uid, s)
    } else if (s.digits.length < 15) s.digits += key
    return showKeypad(chat, mid, uid)
  }

  if (data === 'abort') {
    const number = state.users[uid]?.number
    if (number) { const bm = await manager(); bm.webSubbotAbort(jidOf(number)) }
    return home(chat, mid, uid)
  }

  if (data.startsWith('s:')) {
    const number = state.users[uid]?.number
    if (!number) return home(chat, mid, uid)
    const bm = await manager()
    const jid = jidOf(number)
    try {
      if (data === 's:start') await bm.webSubbotStart(jid, true)
      if (data === 's:stop') bm.webSubbotStop(jid)
      if (data === 's:del') { bm.webSubbotDelete(jid); delete state.users[uid].number; save() }
    } catch (e) { return show(chat, mid, x.failed(e.message || e), [[btn(x.menu, 'home')]]) }
    await new Promise(r => setTimeout(r, 1500))
    return sessionScreen(chat, mid, uid)
  }

  if (data.startsWith('a:')) {
    if (!admin) return show(chat, mid, x.notAllowed, [[btn(x.menu, 'home')]])
    if (data === 'a:main') {
      runtime.sessions.set(uid, { mode: 'main', digits: '' })
      return showKeypad(chat, mid, uid)
    }
    if (data === 'a:subs') {
      const Connection = await getConnection()
      const list = [...Connection.conns.keys()].map(j => '• +' + String(j).split('@')[0].split(':')[0])
      return show(chat, mid, list.length ? `${x.subsTitle(list.length)}\n\n${list.join('\n')}` : x.noSubs, [[btn(x.back, 'admin')]])
    }
    if (data === 'a:open') { setInstallOpen(!installOpen()) }
    if (data === 'a:restart') {
      return show(chat, mid, x.sure, [[btn(x.yes, 'a:restart:yes'), btn(x.cancel, 'admin')]])
    }
    if (data === 'a:restart:yes') {
      await show(chat, mid, x.restarting, [])
      state.offset = lastUpdateId + 1; save()       // do not replay this button after restart
      setTimeout(() => (typeof process.send === 'function' ? process.send('reset') : process.exit(1)), 800)
      return
    }
  }
  if (data === 'admin') {
    if (!admin) return show(chat, mid, x.notAllowed, [[btn(x.menu, 'home')]])
    return adminScreen(chat, mid, uid)
  }
  if (data === 'a:open') return adminScreen(chat, mid, uid)
}

// ───────────────────────── polling loop ─────────────────────────
let lastUpdateId = state.offset - 1

async function poll() {
  while (runtime.running) {
    const ctrl = new AbortController()
    runtime.abort = ctrl
    try {
      const updates = await api('getUpdates', { offset: state.offset, timeout: 30, allowed_updates: ['message', 'callback_query'] }, ctrl.signal)
      runtime.lastError = ''
      for (const u of updates) {
        lastUpdateId = u.update_id
        state.offset = u.update_id + 1
        save()
        try {
          if (u.callback_query) await onCallback(u.callback_query)
          else if (u.message) await onMessage(u.message)
        } catch (e) { runtime.lastError = e.message }
      }
    } catch (e) {
      if (!runtime.running) break
      runtime.lastError = e.message
      if (/unauthorized|not found/i.test(e.message)) { runtime.running = false; break }  // bad token
      await new Promise(r => setTimeout(r, 5000))
    }
  }
}

// ───────────────────────── public control ─────────────────────────
export async function start() {
  if (runtime.running) return { ok: true, message: 'already running' }
  if (!token()) return { ok: false, message: 'TELEGRAM_TOKEN is missing in .env' }
  try {
    const me = await api('getMe')
    runtime.botName = '@' + me.username
    await api('deleteWebhook', { drop_pending_updates: false }).catch(() => {})
    await api('setMyCommands', { commands: [{ command: 'start', description: 'Menu | القائمة' }] }).catch(() => {})
  } catch (e) {
    runtime.lastError = e.message
    return { ok: false, message: e.message }
  }
  runtime.running = true
  state.enabled = true; save()
  runtime.loop = poll()
  return { ok: true, message: runtime.botName }
}

export async function stop() {
  const was = runtime.running
  runtime.running = false
  try { runtime.abort?.abort() } catch {}
  state.enabled = false; save()
  return { ok: true, message: was ? 'stopped' : 'already stopped' }
}

export function status() {
  return { running: runtime.running, tokenSet: !!token(), bot: runtime.botName, admins: envAdmins().length + state.admins.length, lastError: runtime.lastError }
}

const api_ = { start, stop, status, askPairingPhone, onPairingCode, onBotOpen }
global.telegramBot = api_
global.tgAskPairingPhone = askPairingPhone
global.onPairingCode = onPairingCode
global.onBotOpenTelegram = onBotOpen

if (cfg().telegram?.enabled !== false && state.enabled !== false && token()) {
  start().then(r => console.log(`Telegram ${r.ok ? '✓ ' + r.message : '✗ ' + r.message}`))
} else if (!token()) {
  console.log('Telegram: set TELEGRAM_TOKEN in .env to enable the Telegram control bot')
}

export default api_

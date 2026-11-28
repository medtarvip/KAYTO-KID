// Install (link) a WhatsApp number as a bot session — from WhatsApp, same as the Telegram panel.
//   .install [number]        get a pairing code            (Arabic: .تنصيب [الرقم])
//   .install status          session state                  (.تنصيب حالة)
//   .install start | stop    start / stop the session       (.تنصيب تشغيل | ايقاف)
//   .install delete          delete the session             (.تنصيب حذف)
//   .install open | close    owner: allow everyone / owner only  (.تنصيب فتح | اغلاق)
// Everyone can install by default. The owner can restrict it with ".install close" (and reopen with ".install open").
import { isOpen, setOpen } from '../../lib/utils/installAccess.js'
import { resolveNumber } from '../../lib/utils/calldirect.js'

const digits = v => String(v || '').replace(/\D/g, '')
const fmt = c => (c && c.length === 8 ? `${c.slice(0, 4)}-${c.slice(4)}` : c)
const sleep = ms => new Promise(r => setTimeout(r, ms))

let handler = async (m, { conn, args, isOwner }) => {
  const bm = await import('../../lib/utils/botsManager.js')
  const a0 = (args[0] || '').toLowerCase()

  if (['open', 'فتح', 'close', 'اغلاق', 'إغلاق'].includes(a0)) {
    if (!isOwner) throw 'للمطور فقط | Owner only'
    const open = ['open', 'فتح'].includes(a0)
    setOpen(open)
    return m.reply(open ? '🔓 التنصيب مفتوح للجميع | Installing is open to everyone' : '🔒 التنصيب للمطور فقط | Installing is owner-only')
  }

  if (!isOwner && !isOpen()) throw '🔒 التنصيب مغلق حالياً، تواصل مع المطور.\nInstalling is closed right now; contact the developer.'

  // which number? owner may name any number; everyone else only their own
  const named = digits(args.find(x => /^\+?\d{8,15}$/.test(x)))
  const own = await resolveNumber(m, conn)
  const number = (isOwner || !own) ? (named || own) : own   // if the bot cannot see your number, type it: .install 2224...

  if (!number) throw 'اكتب رقمك مع مفتاح الدولة، مثال: .تنصيب 22242203253\nSend your number with country code, e.g. .install 22242203253'
  const jid = `${number}@s.whatsapp.net`

  if (['status', 'حالة'].includes(a0)) {
    const info = bm.webSubbotInfo(jid)
    const label = { online: '🟢 متصل | online', stopped: '🔴 متوقف | stopped', none: '⚪ لا توجد جلسة | no session', pairing: '🟡 بانتظار الربط | pairing', connecting: '🟡 جاري الاتصال | connecting' }[info.state] || info.state
    return m.reply(`📱 +${number}\n${label}`)
  }
  if (['start', 'تشغيل'].includes(a0)) { await bm.webSubbotStart(jid, true); return m.reply('▶️ جاري التشغيل | Starting...') }
  if (['stop', 'ايقاف', 'إيقاف'].includes(a0)) { bm.webSubbotStop(jid); return m.reply('⏹ تم الإيقاف | Stopped') }
  if (['delete', 'حذف'].includes(a0)) { bm.webSubbotDelete(jid); return m.reply('🗑 تم حذف الجلسة | Session deleted') }

  // install: request a pairing code
  await m.reply('⏳ جاري طلب كود الربط ... | Requesting pairing code ...')
  try { await bm.webSubbotConnect(jid, 'pairing', true) } catch (e) {
    const msg = String(e?.message || e)
    if (/already have a session/i.test(msg)) throw `⚠️ يوجد جلسة محفوظة لهذا الرقم.\nشغّلها: .تنصيب تشغيل\nأو احذفها وأعد التنصيب: .تنصيب حذف\n\nA session already exists. Start it: .install start — or delete it and retry: .install delete`
    throw `❌ ${msg}`
  }

  let shown = false
  for (let i = 0; i < 90; i++) {
    await sleep(2000)
    const info = bm.webSubbotInfo(jid)
    if (info.state === 'pairing' && info.pairing?.code && !shown) {
      shown = true
      const code = info.pairing.code
      const body = `✅ *كود الربط | Pairing code:*\n\n\`${fmt(code)}\`\n\nواتساب ← الأجهزة المرتبطة ← ربط جهاز ← الربط برقم الهاتف، ثم أدخل الكود.\nWhatsApp → Linked devices → Link a device → Link with phone number.`
      try {
        await conn.sendButton(m.chat, { text: body, footer: global.settings?.botname || '', nativeFlow: [{ text: '📋 Copy Code', copy: code }] }, m)
      } catch {
        await m.reply(body)
      }
    } else if (info.state === 'pairing' && info.pairing?.failed) {
      throw `❌ ${info.pairing.error}`
    } else if (info.state === 'online') {
      return m.reply('🟢 تم الاتصال! البوت يعمل الآن على رقمك | Connected! The bot is now running on your number.')
    } else if (info.state === 'none' && shown) {
      return m.reply('⌛ انتهت صلاحية الكود، أعد المحاولة | Code expired, try again.')
    }
  }
}

handler.help = ['install', 'install <number>', 'install status|start|stop|delete']
handler.tags = ['main']
handler.command = ['install']
handler.description = 'Install (link) your WhatsApp number as a bot session'
handler.platform = { whatsapp: true, discord: false }

export default handler

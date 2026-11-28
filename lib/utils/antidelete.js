// When someone deletes a message ("delete for everyone"), the bot sends a copy to its own chat ("Message yourself").
// Control (owner):  .antidelete on|off|status   (Arabic: .منع_الحذف تشغيل|ايقاف|حالة)
// Works only for messages the bot saw while it was running (they are kept in its message store).
import fs from 'fs'
import path from 'path'

const FILE = path.join(process.cwd(), 'data', 'antidelete.json')
const DEFAULTS = { enabled: false, groups: true, private: true }

export function loadCfg() {
  try { return { ...DEFAULTS, ...JSON.parse(fs.readFileSync(FILE, 'utf8')) } } catch { return { ...DEFAULTS } }
}
export function saveCfg(cfg) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true })
  fs.writeFileSync(FILE, JSON.stringify(cfg, null, 2))
}


// ───────── own cache (independent from the bot's 30-messages-per-chat store) ─────────
// While anti-delete is ON, every incoming message (text, and media up to 16 MB) is kept for 24 hours,
// so it can still be sent to you after the sender deletes it (WhatsApp removes deleted media from its servers).
const CACHE = new Map()                          // messageId -> entry
const MEDIA_DIR = path.join(process.cwd(), 'data', 'antidelete-cache')
const MAX_ENTRIES = 3000
const MAX_MEDIA_BYTES = 16 * 1024 * 1024
const MAX_DISK_BYTES = 200 * 1024 * 1024
const TTL_MS = 24 * 60 * 60 * 1000
const MEDIA = { imageMessage: 'image', videoMessage: 'video', audioMessage: 'audio', documentMessage: 'document', stickerMessage: 'sticker' }
let diskBytes = 0

try { fs.rmSync(MEDIA_DIR, { recursive: true, force: true }) } catch {}   // leftovers from a previous run

function drop(id) {
  const e = CACHE.get(id)
  if (!e) return
  CACHE.delete(id)
  if (e.file) { try { fs.unlinkSync(e.file) } catch {} diskBytes = Math.max(0, diskBytes - (e.size || 0)) }
}
function sweep() {
  const now = Date.now()
  for (const [id, e] of CACHE) if (now - e.ts > TTL_MS) drop(id)
  while (CACHE.size > MAX_ENTRIES || diskBytes > MAX_DISK_BYTES) { const first = CACHE.keys().next().value; if (!first) break; drop(first) }
}
setInterval(sweep, 30 * 60 * 1000).unref?.()

/** Call for every incoming message (handler.js). Cheap when anti-delete is off. */
export async function cacheIncoming(conn, m) {
  try {
    if (!loadCfg().enabled || !m?.key?.id || m.key.fromMe || m.mtype === 'protocolMessage') return
    const id = m.key.id
    const mediaType = MEDIA[m.mtype]
    const content = m.msg
    const entry = { id, chat: m.chat || m.key.remoteJid, sender: m.sender || m.key.participant, mtype: m.mtype, text: m.text || content?.caption || '', ts: Date.now() }
    CACHE.set(id, entry)
    sweep()
    if (mediaType && content) {
      const size = Number(content.fileLength?.toString?.() ?? content.fileLength ?? 0)
      if (size && size > MAX_MEDIA_BYTES) return
      entry.media = { type: mediaType, mimetype: content.mimetype, fileName: content.fileName, ptt: !!content.ptt, caption: content.caption || '' }
      conn.downloadM(content, mediaType, {}).then(buf => {
        if (!buf?.length || buf.length > MAX_MEDIA_BYTES || !CACHE.has(id)) return
        fs.mkdirSync(MEDIA_DIR, { recursive: true })
        entry.file = path.join(MEDIA_DIR, id.replace(/[^\w-]/g, '_') + '.bin')
        fs.writeFileSync(entry.file, buf)
        entry.size = buf.length
        diskBytes += buf.length
        sweep()
      }).catch(() => {})
    }
  } catch {}
}

async function sendFromCache(conn, selfJid, entry) {
  const mm = entry.media
  if (mm && entry.file && fs.existsSync(entry.file)) {
    const buf = fs.readFileSync(entry.file)
    const base = mm.type === 'sticker' ? { sticker: buf }
      : mm.type === 'audio' ? { audio: buf, mimetype: mm.mimetype || 'audio/ogg; codecs=opus', ptt: mm.ptt }
      : mm.type === 'document' ? { document: buf, mimetype: mm.mimetype, fileName: mm.fileName || 'file' }
      : { [mm.type]: buf, mimetype: mm.mimetype, caption: mm.caption }
    await conn.sendMessage(selfJid, base)
    return true
  }
  if (entry.text) { await conn.sendMessage(selfJid, { text: entry.text }); return true }
  return false
}

/** conn: the socket (this inside deleteUpdate). key: key of the deleted message. */
export async function forwardDeleted(conn, key) {
  const cfg = loadCfg()
  if (!cfg.enabled || key.fromMe) return
  const chatJid = key.remoteJid
  if (!chatJid || chatJid === 'status@broadcast' || chatJid.endsWith('@newsletter')) return
  const isGroup = chatJid.endsWith('@g.us')
  if ((isGroup && !cfg.groups) || (!isGroup && !cfg.private)) return

  const entry = CACHE.get(key.id)
  const msg = entry ? null : (conn.loadMessage(chatJid, key.id) || conn.loadMessage(key.id))
  if (!entry && !msg?.message) return

  const self = conn.user?.jid || conn.user?.id
  if (!self) return
  const selfJid = String(self).replace(/:\d+@/, '@')

  const sender = String(key.participant || entry?.sender || msg?.key?.participant || chatJid).replace(/@.*$/, '').replace(/:\d+$/, '')
  let where = 'خاص | Private'
  if (isGroup) { try { where = (await conn.groupMetadata(chatJid))?.subject || 'Group' } catch { where = 'Group' } }
  const when = new Date().toLocaleString('en-GB', { hour12: false })

  const header =
    `🗑 *رسالة محذوفة | Deleted message*\n` +
    `👤 +${sender}\n` +
    `💬 ${where}\n` +
    `🕒 ${when}`
  await conn.sendMessage(selfJid, { text: header })
  if (entry) {
    const ok = await sendFromCache(conn, selfJid, entry).catch(e => (console.error('antidelete:', e?.message || e), false))
    drop(key.id)
    if (ok) return
    const fallback = conn.loadMessage(chatJid, key.id) || conn.loadMessage(key.id)
    if (fallback?.message) await conn.copyNForward(selfJid, fallback).catch(() => {})
    return
  }
  await conn.copyNForward(selfJid, msg).catch(e => console.error('antidelete:', e?.message || e))
}

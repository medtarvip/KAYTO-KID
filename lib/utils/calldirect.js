// "Direct call" switch for the TV feature.
//   ON  → the bot calls the person who asked for a channel (instead of sending a call link)
//   OFF → the bot sends the call link (default)
// Commands (owner):  .calauon / .calouoff   (also .callon / .calloff, Arabic: .تشغيل_الاتصال / .ايقاف_الاتصال)
import fs from 'fs'
import path from 'path'
import { spawn } from 'child_process'

const FILE = path.join(process.cwd(), 'data', 'calldirect.json')
const BLACK = path.join(process.cwd(), 'data', 'tv-black.mp4')

export function isOn() {
  try { return !!JSON.parse(fs.readFileSync(FILE, 'utf8')).enabled } catch { return false }
}
export function setOn(v) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true })
  fs.writeFileSync(FILE, JSON.stringify({ enabled: !!v }, null, 2))
  return !!v
}

/** Phone number of the person to call, or '' when it cannot be resolved (e.g. hidden @lid id). */
export function numberOf(m) {
  const jid = String(m?.sender || '')
  return jid.endsWith('@s.whatsapp.net') ? jid.replace(/@.*$/, '').replace(/:\d+$/, '').replace(/\D/g, '') : ''
}

const cleanNumber = jid => String(jid || '').replace(/@.*$/, '').replace(/:\d+$/, '').replace(/\D/g, '')
const isPn = j => typeof j === 'string' && j.endsWith('@s.whatsapp.net')
const isLid = j => typeof j === 'string' && j.endsWith('@lid')

/** Phone number of the sender, also when WhatsApp shows them as a hidden @lid id. '' if it cannot be found. */
export async function resolveNumber(m, conn) {
  const key = m?.key || {}
  const pn = [m?.sender, key.senderPn, key.participantPn, key.participantAlt, key.remoteJidAlt, key.participant].find(isPn)
  if (pn) return cleanNumber(pn)
  if (!m?.isGroup && isPn(m?.chat) && !key.fromMe) return cleanNumber(m.chat)
  const lid = [m?.sender, key.senderLid, key.participant, key.participantAlt, key.remoteJidAlt].find(isLid)
  if (lid) {
    try {
      const { resolveLidToNumber } = await import('./simple.js')
      const found = await resolveLidToNumber(lid, conn, m.chat)
      if (found) return cleanNumber(found)
    } catch {}
  }
  return ''
}

/** A 2-second black video used only to open the call as a VIDEO call; the TV stream replaces it. */
export async function ensureBlackClip() {
  if (fs.existsSync(BLACK) && fs.statSync(BLACK).size > 0) return BLACK
  fs.mkdirSync(path.dirname(BLACK), { recursive: true })
  await new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', ['-y', '-f', 'lavfi', '-i', 'color=c=black:s=320x240:r=15', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono',
      '-t', '2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', BLACK], { stdio: 'ignore' })
    const timer = setTimeout(() => { p.kill('SIGKILL'); reject(new Error('ffmpeg timeout')) }, 30000)
    p.on('error', e => { clearTimeout(timer); reject(e) })
    p.on('close', code => { clearTimeout(timer); code === 0 ? resolve() : reject(new Error('ffmpeg exited with ' + code)) })
  })
  return BLACK
}

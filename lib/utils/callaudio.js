// When someone calls the bot on WhatsApp, answer and play an audio clip in the call, then hang up.
// Control (owner):  .callaudio on|off|status   ·   reply to an audio with  .setcallaudio
// Arabic:  .صوت_المكالمة تشغيل|ايقاف|حالة   ·   .ضبط_صوت_المكالمة (بالرد على مقطع صوتي)
import fs from 'fs'
import path from 'path'

const FILE = path.join(process.cwd(), 'data', 'callaudio.json')
const AUDIO_DIR = path.join(process.cwd(), 'data')

export function loadCfg() {
  try { return { enabled: false, audio: '', loop: false, ...JSON.parse(fs.readFileSync(FILE, 'utf8')) } } catch { return { enabled: false, audio: '', loop: false } }
}
export function saveCfg(cfg) {
  fs.mkdirSync(AUDIO_DIR, { recursive: true })
  fs.writeFileSync(FILE, JSON.stringify(cfg, null, 2))
}
export function saveAudio(buffer, ext = '.mp3') {
  fs.mkdirSync(AUDIO_DIR, { recursive: true })
  const p = path.join(AUDIO_DIR, 'call-audio' + ext)
  fs.writeFileSync(p, buffer)
  return p
}

let attachedTo = null
let detach = null

async function attach(conn) {
  if (!conn || attachedTo === conn) return
  detach?.(); detach = null
  const { default: Voip } = await import('hiro/voip')
  conn.voipInstance ||= new Voip(conn, { voipLogLevel: 'warn' })
  const voip = conn.voipInstance
  await voip.listen()
  attachedTo = conn
  detach = voip.onIncoming(async call => {
    const cfg = loadCfg()
    if (!cfg.enabled || call.isGroup || !call.canAccept) return
    if (!cfg.audio || !fs.existsSync(cfg.audio)) return
    try {
      await new Promise(r => setTimeout(r, 1500))               // let it ring a moment
      await voip.accept(call.callId, cfg.audio, undefined, { autoEndCall: !cfg.loop, loop: !!cfg.loop })
    } catch (e) {
      console.error('callaudio:', e?.message || e)
    }
  })
}

export async function startCallAudio() {
  const { default: Connection } = await import('./connection.js')
  const run = async () => { try { await attach(await Connection.conn) } catch (e) { console.error('callaudio attach:', e?.message || e) } }
  Connection.onConnectionUpdate(({ connection }) => { if (connection === 'open') run() })
  run()
}

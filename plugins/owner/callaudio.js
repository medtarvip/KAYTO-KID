import { loadCfg, saveCfg, saveAudio } from '../../lib/utils/callaudio.js'

let handler = async (m, { command, args }) => {
  const cfg = loadCfg()

  if (command === 'setcallaudio') {
    const q = m.quoted
    if (!q || !/^(audio|video)/.test(q.mimetype || '')) throw 'ردّ على مقطع صوتي بهذا الأمر.\nReply to an audio clip with this command.'
    const buf = await q.download()
    if (!buf) throw 'Failed to download the audio.'
    const ext = /ogg|opus/.test(q.mimetype) ? '.ogg' : /mp4|video/.test(q.mimetype) ? '.mp4' : /wav/.test(q.mimetype) ? '.wav' : '.mp3'
    cfg.audio = saveAudio(buf, ext)
    saveCfg(cfg)
    return m.reply('✅ تم حفظ صوت المكالمة | Call audio saved.\nفعّله: .callaudio on')
  }

  const a = (args[0] || '').toLowerCase()
  if (['on', 'تشغيل', 'تفعيل'].includes(a)) {
    if (!cfg.audio) throw 'اضبط الصوت أولاً: ردّ على مقطع صوتي بـ .setcallaudio\nSet the audio first: reply to an audio with .setcallaudio'
    cfg.enabled = true; saveCfg(cfg)
    return m.reply('✅ سيرد البوت على المكالمات ويشغّل المقطع | Auto-answer with audio: ON')
  }
  if (['off', 'ايقاف', 'تعطيل'].includes(a)) {
    cfg.enabled = false; saveCfg(cfg)
    return m.reply('⏹ تم الإيقاف | Auto-answer: OFF')
  }
  if (['loop', 'تكرار'].includes(a)) {
    cfg.loop = !cfg.loop; saveCfg(cfg)
    return m.reply(`🔁 تكرار | Loop: ${cfg.loop ? 'ON' : 'OFF'}`)
  }
  return m.reply(`📞 *Call audio*\nالحالة | Status: ${cfg.enabled ? '🟢 ON' : '🔴 OFF'}\nالصوت | Audio: ${cfg.audio ? '✅' : '❌'}\nتكرار | Loop: ${cfg.loop ? 'ON' : 'OFF'}\n\n.callaudio on | off | loop | status\n.setcallaudio (reply to audio)`)
}

handler.help = ['callaudio', 'setcallaudio']
handler.tags = ['owner']
handler.command = ['callaudio', 'setcallaudio']
handler.description = 'Answer incoming calls and play an audio clip'
handler.platform = { whatsapp: { permission: ['rowner'] }, discord: false }

export default handler

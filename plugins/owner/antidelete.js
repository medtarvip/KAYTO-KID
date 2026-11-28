import { loadCfg, saveCfg } from '../../lib/utils/antidelete.js'

let handler = async (m, { args }) => {
  const cfg = loadCfg()
  const a = (args[0] || '').toLowerCase()

  if (['on', 'تشغيل', 'تفعيل'].includes(a)) {
    cfg.enabled = true; saveCfg(cfg)
    return m.reply('✅ تم التشغيل: أي رسالة تُحذف ستصلك نسخة منها في محادثة البوت مع نفسه.\nON: deleted messages are sent to the bot\'s own chat.')
  }
  if (['off', 'ايقاف', 'تعطيل'].includes(a)) {
    cfg.enabled = false; saveCfg(cfg)
    return m.reply('⏹ تم الإيقاف | OFF')
  }
  if (['groups', 'المجموعات'].includes(a)) { cfg.groups = !cfg.groups; saveCfg(cfg); return m.reply(`👥 المجموعات | Groups: ${cfg.groups ? 'ON' : 'OFF'}`) }
  if (['private', 'الخاص'].includes(a)) { cfg.private = !cfg.private; saveCfg(cfg); return m.reply(`👤 الخاص | Private: ${cfg.private ? 'ON' : 'OFF'}`) }

  return m.reply(
    `🗑 *Anti-delete*\nالحالة | Status: ${cfg.enabled ? '🟢 ON' : '🔴 OFF'}\n` +
    `المجموعات | Groups: ${cfg.groups ? 'ON' : 'OFF'}\nالخاص | Private: ${cfg.private ? 'ON' : 'OFF'}\n\n` +
    `.antidelete on | off | groups | private`
  )
}

handler.help = ['antidelete']
handler.tags = ['owner']
handler.command = ['antidelete']
handler.description = 'Send deleted messages to the bot\'s own chat'
handler.platform = { whatsapp: { permission: ['rowner'] }, discord: false }

export default handler

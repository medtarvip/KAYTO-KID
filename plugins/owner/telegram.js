// Control the Telegram bot from WhatsApp (owner only).
//   .tgon / .تشغيل_تلجرام      start the Telegram bot
//   .tgoff / .ايقاف_تلجرام     stop the Telegram bot
//   .tgstatus / .حالة_تلجرام   show its status
// The token goes in the .env file:  TELEGRAM_TOKEN=123456:ABC...   (from @BotFather)

let handler = async (m, { conn, command, usedPrefix }) => {
  const tg = global.telegramBot
  if (!tg) throw 'Telegram module is not loaded.'

  if (command === 'tgon') {
    const r = await tg.start()
    if (!r.ok) {
      return m.reply(
        `❌ ${r.message}\n\n` +
        `🔑 ضع التوكن في ملف *.env* هكذا:\n\`TELEGRAM_TOKEN=123456:ABCDEF\`\nثم أعد تشغيل البوت.\n\n` +
        `Put the token in the *.env* file:\n\`TELEGRAM_TOKEN=123456:ABCDEF\` then restart the bot.`
      )
    }
    return m.reply(`✅ تم تشغيل بوت تلجرام | Telegram bot started\n${r.message}`)
  }

  if (command === 'tgoff') {
    const r = await tg.stop()
    return m.reply(`⏹ بوت تلجرام: ${r.message === 'stopped' ? 'تم الإيقاف' : 'متوقف مسبقاً'} | Telegram bot ${r.message}`)
  }

  const s = tg.status()
  return m.reply(
    `📡 *Telegram*\n` +
    `الحالة | Status: ${s.running ? '🟢 يعمل | running' : '🔴 متوقف | stopped'}\n` +
    `البوت | Bot: ${s.bot || '-'}\n` +
    `التوكن | Token: ${s.tokenSet ? '✅' : '❌ (TELEGRAM_TOKEN في .env)'}\n` +
    `المطورون | Admins: ${s.admins}` +
    (s.lastError ? `\n⚠️ ${s.lastError}` : '')
  )
}

handler.help = ['tgon', 'tgoff', 'tgstatus']
handler.tags = ['owner']
handler.command = ['tgon', 'tgoff', 'tgstatus']
handler.description = 'Start / stop / check the Telegram control bot'
handler.platform = { whatsapp: { permission: ['rowner'] }, discord: false }

export default handler

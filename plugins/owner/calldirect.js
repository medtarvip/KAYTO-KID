import { isOn, setOn } from '../../lib/utils/calldirect.js'

let handler = async (m, { command }) => {
  if (/on$/i.test(command)) {
    setOn(true)
    return m.reply('✅ تم التشغيل: البوت سيتصل بك مباشرة عند طلب قناة تلفاز بدل إرسال الرابط.\nON: the bot will call you directly instead of sending the call link.')
  }
  setOn(false)
  return m.reply('⏹ تم الإيقاف: سيرسل البوت رابط المكالمة.\nOFF: the bot will send the call link.')
}

handler.help = ['calauon', 'calouoff']
handler.tags = ['owner']
handler.command = ['calauon', 'calouoff', 'callon', 'calloff']
handler.description = 'TV and play: call me directly (ON) or send the call link (OFF)'
handler.platform = { whatsapp: { permission: ['rowner'] }, discord: false }

export default handler

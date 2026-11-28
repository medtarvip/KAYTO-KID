// Nano Banana image generation / editing (Google Gemini image model).
//   .nano <description>            create an image          (Arabic: .نانو <الوصف>  /  .انشاء_صورة <الوصف>)
//   reply to an image + .nano <what to change>   edit that image
// Key: AI_KEYS in .env (same Gemini keys the AI uses). Model: GEMINI_IMAGE_MODEL (default gemini-2.5-flash-image).
// Without a key it falls back to the free web service already bundled in the project (less reliable, create-only).

const MODEL = () => (process.env.GEMINI_IMAGE_MODEL || 'gemini-2.5-flash-image').trim()

async function geminiImage(keys, prompt, source) {
  const parts = []
  if (source) parts.push({ inlineData: { mimeType: source.mime, data: source.buffer.toString('base64') } })
  parts.push({ text: prompt })
  let lastErr = 'no key worked'
  for (const key of keys) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL()}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseModalities: ['IMAGE', 'TEXT'] } }),
      signal: AbortSignal.timeout(120000)
    }).catch(e => ({ ok: false, status: 0, json: async () => ({ error: { message: e.message } }) }))
    const json = await res.json().catch(() => ({}))
    if (!res.ok) { lastErr = json?.error?.message || `HTTP ${res.status}`; if ([400, 404].includes(res.status)) break; continue }
    const out = json?.candidates?.[0]?.content?.parts || []
    const img = out.find(p => p.inlineData?.data || p.inline_data?.data)
    const data = img?.inlineData?.data || img?.inline_data?.data
    if (data) return { buffer: Buffer.from(data, 'base64'), text: out.find(p => p.text)?.text || '' }
    lastErr = out.find(p => p.text)?.text || json?.promptFeedback?.blockReason || 'the model returned no image'
  }
  throw new Error(lastErr)
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
  const prompt = (text || '').trim()
  if (!prompt) throw `اكتب وصف الصورة، مثال:\n${usedPrefix}${command} قطة برتقالية ترتدي نظارة\n\nللتعديل: ردّ على صورة واكتب ما تريد تغييره.\nDescribe the image, e.g. ${usedPrefix}${command} an orange cat in sunglasses. To edit: reply to an image.`

  const q = m.quoted
  let source = null
  if (q && /^image/.test(q.mimetype || '')) {
    const buffer = await q.download()
    if (buffer) source = { buffer, mime: q.mimetype }
  }

  await m.reply('🎨 جاري إنشاء الصورة ... | Creating the image ...')

  let keys = []
  try { keys = (await import('../../lib/package/ai/mcp.js')).getApiKeys() } catch {}

  let result
  try {
    if (keys.length) result = await geminiImage(keys, prompt, source)
    else {
      if (source) throw new Error('تعديل الصور يحتاج مفتاح Gemini في AI_KEYS | Editing needs a Gemini key in AI_KEYS')
      const urls = await global.scraper?.nano?.nanobanana?.(prompt)
      if (!urls?.length) throw new Error('no result')
      const res = await fetch(urls[0])
      result = { buffer: Buffer.from(await res.arrayBuffer()), text: '' }
    }
  } catch (e) {
    throw `❌ تعذر إنشاء الصورة | Could not create the image:\n${e.message || e}`
  }

  await conn.sendMessage(m.chat, { image: result.buffer, caption: `🍌 ${prompt}${result.text ? '\n\n' + result.text : ''}`.slice(0, 900) }, { quoted: m })
}

handler.help = ['nano <description>', 'nanobanana <description>']
handler.tags = ['ai']
handler.command = ['nano', 'nanobanana']
handler.description = 'Create or edit images with Nano Banana'
handler.platform = { whatsapp: true, discord: false }

export default handler

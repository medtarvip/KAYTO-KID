import { existsSync, readFileSync } from 'fs'
import { join } from 'path'

const tv = {
  playlistUrl: 'https://iptv-org.github.io/iptv/index.m3u',
  // Extra playlists merged into the main list (Arabic + kids channels: MBC, Spacetoon, Baraem, Jeem ...)
  extraPlaylists: [
    'https://iptv-org.github.io/iptv/languages/ara.m3u',
    'https://iptv-org.github.io/iptv/categories/kids.m3u'
  ],
  // Your own channels: put an .m3u file here (see data/tv-channels.m3u). It is merged and has priority.
  customFile: join(process.cwd(), 'data', 'tv-channels.m3u'),
  playlistTtlMs: 6 * 60 * 60 * 1000,
  playlistTimeoutMs: 30 * 1000,
  probeTimeoutMs: 15 * 1000,
  maxNameLength: 70,
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:152.0) Gecko/20100101 Firefox/152.0'
}

function squash(value) {
  return String(value).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')
}

function parsePlaylist(text) {
  const channels = []
  let info = null
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim()
    if (line.startsWith('#EXTINF')) {
      info = line
    } else if (info !== null && /^https?:\/\//i.test(line)) {
      const name = info.slice(info.lastIndexOf(',') + 1).trim() || 'Unknown'
      const tvgId = /tvg-id="([^"]*)"/i.exec(info)?.[1] || ''
      const country = /\.([a-z]{2})@/i.exec(tvgId)?.[1]?.toLowerCase()
        || /tvg-country="([a-z]{2})"/i.exec(info)?.[1]?.toLowerCase()
        || 'xx'
      channels.push({ name: name.slice(0, tv.maxNameLength), key: squash(name), country, url: line })
      info = null
    }
  }
  return channels
}

async function fetchPlaylist(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': tv.userAgent, Accept: '*/*' },
    redirect: 'follow',
    signal: AbortSignal.timeout(tv.playlistTimeoutMs)
  }).catch(() => null)
  if (!res?.ok) return null
  return parsePlaylist(await res.text())
}

function readCustom() {
  try {
    if (!existsSync(tv.customFile)) return []
    return parsePlaylist(readFileSync(tv.customFile, 'utf8')).map(c => ({ ...c, custom: true }))
  } catch {
    return []
  }
}

async function loadChannels() {
  const cached = global.waTvPlaylist
  if (cached && Date.now() - cached.at < tv.playlistTtlMs) return cached.channels
  const [main, ...extras] = await Promise.all([tv.playlistUrl, ...tv.extraPlaylists].map(fetchPlaylist))
  const custom = readCustom()
  if (!main && !custom.length && !extras.some(Boolean)) throw new Error('Failed to load the channel list. Try again later.')

  // merge: custom first, then main list, then extras; drop duplicate stream urls
  const seen = new Set()
  const channels = []
  for (const list of [custom, main || [], ...extras.map(e => e || [])]) {
    for (const channel of list) {
      if (seen.has(channel.url)) continue
      seen.add(channel.url)
      channels.push(channel)
    }
  }
  if (!channels.length) throw new Error('The channel list is empty.')
  global.waTvPlaylist = { at: Date.now(), channels }
  return channels
}

function channelVersion() {
  return global.waTvPlaylist?.at || 0
}

function pickChannel(version, index) {
  const cached = global.waTvPlaylist
  if (!cached || String(cached.at) !== String(version)) throw new Error('This list has expired. Send the TV list again.')
  const channel = cached.channels[Number(index)]
  if (!channel) throw new Error('Channel not found in the list.')
  return channel
}

function findChannel(channels, query) {
  const wanted = squash(query)
  if (!wanted) return null
  return channels.find(channel => channel.key === wanted)
    || channels.find(channel => channel.key.startsWith(wanted))
    || channels.find(channel => channel.key.includes(wanted))
    || null
}

async function resolveChannel(query) {
  if (/^https?:\/\/\S+$/i.test(query)) return { name: query.slice(0, tv.maxNameLength), key: '', country: 'xx', url: query }
  const channel = findChannel(await loadChannels(), query)
  if (!channel) throw new Error(`No channel found for "${query}".`)
  return channel
}

async function probeStream(url) {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': tv.userAgent, Accept: '*/*' },
      redirect: 'follow',
      signal: AbortSignal.timeout(tv.probeTimeoutMs)
    })
    try {
      await res.body?.cancel()
    } catch {}
    return res.ok
  } catch {
    return false
  }
}

// Popular Arabic + kids channels (matched by name against the loaded lists)
const FEATURED = {
  mbc: /\bmbc\b/i,
  kids: /(space\s?toon|سبيس\s?تون|baraem|براعم|jeem|جيم|cartoon\s?network|majid|ماجد|toyor|طيور|karameesh|كراميش|nickelodeon|nick\s?jr|disney)/i,
  arab: /(mbc|rotana|روتانا|al\s?jazeera|الجزيرة|al\s?arabiya|العربية|sky\s?news\s?arabia|dubai|دبي|abu\s?dhabi|ابوظبي|أبوظبي|saudi|السعودية|kuwait|الكويت|qatar|قطر|oman|عمان|bahrain|البحرين|al\s?mauritaniya|mauritani|موريتان|chinguetty|شنقيط|almahdara|المحظرة|nile|النيل|cbc|ontv|al\s?hayah|الحياة|ten\s?tv|lbc|mtv\s?lebanon|al\s?mayadeen|الميادين|aljadeed|الجديد|jordan|الاردن|الأردن|iraq|العراق|syria|سوريا|libya|ليبيا|tunisia|تونس|algeria|الجزائر|morocco|المغرب|2m|medi\s?1|sudan|السودان|palestin|فلسطين|yemen|اليمن)/i
}

function filterFeatured(channels, kind) {
  const re = FEATURED[kind]
  if (!re) return []
  return channels.map((channel, index) => ({ channel, index })).filter(({ channel }) => re.test(channel.name))
}

export { filterFeatured, FEATURED, loadChannels, channelVersion, pickChannel, resolveChannel, probeStream }

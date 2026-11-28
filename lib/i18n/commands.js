// Arabic <-> English command aliases.
// Every command works in both languages: ".menu" and ".قائمة" run the same plugin.
// Format:  english command : [arabic aliases...]  (first Arabic alias is the one shown in the menu)
// Arabic names use "_" instead of spaces because a command is a single word.

const AR = {
  // ── Main / الرئيسية
  menu: ['قائمة', 'الاوامر', 'القائمة'],
  help: ['مساعدة'],
  owner: ['المطور', 'المالك'],
  creator: ['الصانع'],
  ping: ['بينج', 'سرعة_البوت'],
  speed: ['سرعة'],
  speedtest: ['اختبار_السرعة'],
  profile: ['ملفي', 'بروفايل'],
  userinfo: ['معلومات_المستخدم', 'معلومات'],
  avatar: ['صورة_البروفايل', 'افاتار'],
  invite: ['دعوة', 'اضافة_بوت'],
  addbot: ['ضيف_بوت'],
  register: ['تسجيل'],
  daftar: ['سجلني'],
  connect: ['ربط'],
  install: ['تنصيب', 'تثبيت'],
  enable: ['تفعيل', 'تشغيل'],
  disable: ['تعطيل', 'ايقاف'],
  upch: ['رفع_قناة'],
  statsch: ['احصائيات_القناة'],
  statusch: ['حالة_القناة'],

  // ── TV / تلفاز
  tv: ['تلفاز', 'قنوات', 'تلفزيون'],
  tvpick: ['اختيار_قناة'],

  // ── AI / ذكاء اصطناعي
  ai: ['ذكاء', 'ذكاء_اصطناعي'],
  nano: ['نانو', 'انشاء_صورة', 'انشئ_صورة'],
  nanobanana: ['نانو_بنانا'],
  gpt: ['جي_بي_تي'],
  chatgpt: ['شات_جي_بي_تي'],
  deepseek: ['ديب_سيك'],
  deepai: ['ديب_اي'],
  bing: ['بينج_ذكاء'],
  bingimage: ['صورة_بينج'],
  bingimg: ['صورة_ذكاء'],
  pollination: ['رسم_ذكاء'],
  notrack: ['بدون_تتبع'],
  notrackai: ['ذكاء_بدون_تتبع'],
  aicheck: ['فحص_ذكاء'],

  // ── Downloader / تحميل
  yta: ['صوت_يوتيوب'],
  ytaudio: ['اغنية_يوتيوب'],
  ytmp3: ['يوتيوب_mp3'],
  ytv: ['فيديو_يوتيوب'],
  ytvideo: ['يوتيوب_فيديو'],
  ytmp4: ['يوتيوب_mp4'],
  ytvd: ['مكالمة_يوتيوب'],
  ytau: ['مكالمة_صوتية'],
  yts: ['بحث_يوتيوب'],
  ytsearch: ['ابحث_يوتيوب'],
  tiktok: ['تيك_توك', 'تيكتوك'],
  tt: ['تيك'],
  tiktokaudio: ['صوت_تيك_توك'],
  ttaudio: ['صوت_تيك'],
  ig: ['انستا', 'انستغرام'],
  instagram: ['انستجرام'],
  igdl: ['تحميل_انستا'],
  fb: ['فيس'],
  facebook: ['فيسبوك'],
  fbdl: ['تحميل_فيسبوك'],
  twitter: ['تويتر'],
  x: ['اكس'],
  spotify: ['سبوتيفاي'],
  soundcloud: ['ساوند_كلاود'],
  scdl: ['تحميل_ساوند'],
  mediafire: ['ميديافاير'],
  mf: ['ميديا'],
  gdrive: ['جوجل_درايف'],
  gd: ['درايف'],
  apkpure: ['تطبيق', 'تحميل_تطبيق'],
  apk: ['apk_تحميل'],
  pinterest: ['بنترست'],
  pint: ['بنت'],
  reddit: ['ريديت'],
  redditdl: ['تحميل_ريديت'],
  threads: ['ثريدز'],
  threadsdl: ['تحميل_ثريدز'],
  sfile: ['اس_فايل'],
  animein: ['انمي'],
  shinigami: ['مانجا'],

  // ── Internet / انترنت
  lyrics: ['كلمات', 'كلمات_اغنية'],
  igstalk: ['حساب_انستا'],
  stalkig: ['تجسس_انستا'],
  discordstalk: ['حساب_ديسكورد'],
  dcstalk: ['ديسكورد'],
  robloxstalk: ['حساب_روبلوكس'],
  robstalk: ['روبلوكس'],

  // ── Sticker / ملصقات
  sticker: ['ملصق', 'ستيكر'],
  stiker: ['ملصق_صورة'],
  swm: ['ملصق_بعلامة'],
  setwm: ['علامة_الملصق'],
  wm: ['علامة'],
  telestick: ['ملصق_تلجرام'],
  stele: ['ستيكر_تلجرام'],
  stickerly: ['ستيكرلي'],

  // ── Canvas
  brat: ['براات'],
  bratvid: ['فيديو_براات'],
  quotes: ['اقتباس', 'اقتباسات'],

  // ── Tools / ادوات
  toimg: ['الى_صورة'],
  tovideo: ['الى_فيديو'],
  tovn: ['الى_بصمة'],
  toptt: ['الى_رسالة_صوتية'],
  tomp3: ['الى_صوت'],
  toaudio: ['الى_اوديو'],
  hd: ['تحسين_الصورة', 'جودة'],
  upscale: ['تكبير'],
  removebg: ['ازالة_الخلفية'],
  ocr: ['استخراج_النص'],
  tourl: ['الى_رابط'],
  upload: ['رفع'],
  ssweb: ['لقطة_موقع'],
  shorturl: ['اختصار_رابط'],
  tinyurl: ['رابط_قصير'],
  resize: ['تغيير_الحجم'],
  stabilize: ['تثبيت_الفيديو'],
  readviewonce: ['قراءة_مرة_واحدة'],
  rvo: ['كشف_مرة_واحدة'],
  delete: ['حذف_رسالة'],
  say: ['قل'],
  react: ['تفاعل'],
  fetch: ['جلب'],
  get: ['احصل'],
  getexif: ['بيانات_الصورة'],
  wink: ['تجميل'],
  iloveimg: ['تعديل_صورة'],
  ilimg: ['تعديل'],
  inboxkitten: ['ايميل_مؤقت'],
  ampro: ['الايت_موشن'],
  amrefresh: ['تحديث_الايت_موشن'],
  imgmotion: ['حركة_الصورة'],
  crm: ['نسخ_ترحيل'],
  spr: ['سبر'],
  addvn: ['اضافة_بصمة'],
  addmsg: ['اضافة_رد'],
  addvideo: ['اضافة_فيديو'],
  addaudio: ['اضافة_صوت'],
  addimg: ['اضافة_صورة'],
  addsticker: ['اضافة_ملصق'],
  addgif: ['اضافة_متحركة'],
  delvn: ['حذف_بصمة'],
  delmsg: ['حذف_رد'],
  delvideo: ['حذف_فيديو'],
  delaudio: ['حذف_صوت'],
  delimg: ['حذف_صورة'],
  delsticker: ['حذف_ملصق'],
  delgif: ['حذف_متحركة'],
  listvn: ['قائمة_البصمات'],
  listmsg: ['قائمة_الردود'],
  listvideo: ['قائمة_الفيديو'],
  listaudio: ['قائمة_الصوت'],
  listimg: ['قائمة_الصور'],
  liststicker: ['قائمة_الملصقات'],
  listgif: ['قائمة_المتحركة'],

  // ── Group / مجموعات
  add: ['اضافة', 'اضف'],
  kick: ['طرد', 'اطرد'],
  ban: ['حظر'],
  unban: ['الغاء_الحظر'],
  mute: ['كتم'],
  unmute: ['الغاء_الكتم'],
  promote: ['ترقية', 'رفع_ادمن'],
  prefix: ['بادئة'],
  nickname: ['لقب'],
  nick: ['كنية'],
  slowmode: ['الوضع_البطيء'],
  slow: ['بطيء'],
  link: ['رابط', 'رابط_المجموعة'],
  linkgroup: ['رابط_القروب'],
  linkgrup: ['رابط_الجروب'],
  serverlink: ['رابط_السيرفر'],
  serverinfo: ['معلومات_المجموعة'],
  groupinfo: ['معلومات_القروب'],
  grupinfo: ['معلومات_الجروب'],
  infogroup: ['معلومات_المجموعه'],
  infogrup: ['عن_المجموعة'],
  infogc: ['عن_القروب'],
  lock: ['قفل'],
  unlock: ['فتح_القفل'],
  close: ['اغلاق'],
  open: ['فتح'],
  group: ['مجموعة'],
  setwelcome: ['ضبط_الترحيب'],
  setbye: ['ضبط_الوداع'],
  access: ['صلاحيات'],
  allow: ['سماح'],
  disallow: ['منع'],
  resetaccess: ['اعادة_الصلاحيات'],
  fakemsg: ['رسالة_مزيفة'],
  simulate: ['محاكاة'],

  // ── Owner / المطور
  restart: ['اعادة_تشغيل', 'ريستارت'],
  backup: ['نسخة_احتياطية'],
  migratedb: ['نقل_قاعدة_البيانات'],
  grep: ['بحث_في_الملفات'],
  setbotpp: ['صورة_البوت'],
  sw: ['حالة', 'رفع_حالة'],
  upsw: ['نشر_حالة'],
  swhd: ['حالة_عالية_الجودة'],
  gitpush: ['رفع_جيت'],
  gitstats: ['احصائيات_جيت'],
  voipcall: ['اتصال'],
  voipgroup: ['اتصال_مجموعة'],
  voiproom: ['غرفة_اتصال'],
  voiplink: ['رابط_اتصال'],
  voipjoin: ['انضمام_اتصال'],
  voipend: ['انهاء_اتصال'],

  // ── Telegram control / تحكم تلجرام
  tgon: ['تشغيل_تلجرام'],
  tgoff: ['ايقاف_تلجرام'],
  tgstatus: ['حالة_تلجرام'],
  antidelete: ['منع_الحذف'],
  calauon: ['تشغيل_الاتصال'],
  calouoff: ['ايقاف_الاتصال'],
  callaudio: ['صوت_المكالمة'],
  setcallaudio: ['ضبط_صوت_المكالمة'],
}

const toEn = new Map()   // arabic -> english
const toAr = new Map()   // english -> first arabic
for (const [en, list] of Object.entries(AR)) {
  list.forEach((ar, i) => {
    toEn.set(ar.toLowerCase(), en)
    if (i === 0 && !toAr.has(en)) toAr.set(en, ar)
  })
}

/** Normalise an Arabic command word (strip tashkeel / tatweel, unify alef/yaa/taa-marbuta). */
export function normalizeArabic(word) {
  return String(word || '')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .toLowerCase()
}

const normalized = new Map()
for (const [ar, en] of toEn) normalized.set(normalizeArabic(ar), en)

/** "قائمة" -> "menu". Returns the English command, or the original word if it is not an Arabic alias. */
export function resolveCommand(word) {
  const w = String(word || '').toLowerCase()
  return toEn.get(w) || normalized.get(normalizeArabic(w)) || w
}

/** "menu" -> "قائمة" (or '' if there is no Arabic name). */
export function arabicOf(english) {
  return toAr.get(String(english || '').toLowerCase()) || ''
}

export const arabicAliases = AR

global.resolveCommand = resolveCommand
global.arabicOf = arabicOf
export default { resolveCommand, arabicOf, arabicAliases }

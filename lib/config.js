import { mkdirSync } from "fs"
import { join } from "path"
import scraper from "./scrapers/index.js"

const more = String.fromCharCode(8206)
global.readmore = more.repeat(4001)
process.env.TMPDIR = process.cwd() + "/data/tmp"
if (process.platform === "win32") {
    const tmpDir = join(process.cwd(), "data", "tmp")
    mkdirSync(tmpDir, { recursive: true })
    process.env.TMP = process.env.TEMP = tmpDir
}
global.scraper = scraper

const DEFAULT_OWNER = "22242203253"
const DEVELOPER_NAME = "ℳℰ𝒟   𝒯𝒜ℛ"

function resolveOwners() {
    const raw = (process.env.OWNER || DEFAULT_OWNER).split(",").map(v => v.trim().replace(/[^0-9]/g, "")).filter(Boolean)
    return raw.map((v, i) => [v, i === 0 ? DEVELOPER_NAME : "", true])
}

function resolveMods() {
    return !!process.env.MODERATOR ? process.env.MODERATOR.split(",").map(v => v.trim()).filter(Boolean) : [""]
}

export function refreshOwnersAndMods() {
    global.settings.owner = resolveOwners()
    global.settings.mods = resolveMods()
}

global.settings = {
    botname: "𝑲𝒂𝒚𝒕𝒐 𝑲𝒊𝒅",
    developer: { name: DEVELOPER_NAME, number: "22242203253" },
    channelUrl: "https://whatsapp.com/channel/0029Vb8pXI9AInPbwdJ1mi3o",
    botImage: "https://cdn.zass.in/oikCl5b86l.jpg",
    credit: "Based on HIROBOT by HirooSy — https://github.com/HirooSy/HIROBOT",
    telegram: { enabled: true },
    bot: { whatsapp: true, discord: false },
    owner: resolveOwners(),
    mods: resolveMods(),
    website: {
        icon: "https://files.catbox.moe/imxgh6.png",
        thumbnail: "https://cdn.savedly.net/mmspebwh",
        description: "Kayto Kid — WhatsApp bot with AI, live TV channels, Telegram control panel and a web panel. بوت واتساب مع ذكاء اصطناعي وقنوات تلفزيونية ولوحة تحكم عبر تلجرام."
    },
    font: {
        source: "https://github.com/HirooSy/HirooSy/raw/refs/heads/main/arial.ttf",
    },
    
    ai: { 
        thinking: true, 
        autoheal: false,
        outsideProjectAccess: { read: true, write: false },
        loadStore: true,
        limitHistory: 50,
        voice: "man voice like, kinda slow, very heavy, flat."
        /** Voice config
         • default gemini voice: input number 0-100 ( <50 male, >50 — female)
         • voice prompt: input any text
        **/
        },
    
    connection: {
        loadhistory: true,
        type: "sql", // multi, sql, single
        browser: ['Windows', 'Firefox', '10.0.22631'],
        paircode: "KAYTOKID",
        // رقم البوت (مع مفتاح الدولة بدون +) مثال: "22242203253" — إن وضعته هنا لن يُسأل عنه عند التشغيل
        // Bot number (country code, no +). If set, no number prompt at startup. (.env BOT_NUMBER overrides it)
        number: "380680065445",
        qr: false,
        maxSubbots: 100,
    },
    
    system: {
        online: true,
        autoTyping: false,
        autoRead: true, 
        OnlyRespondTo: "all", // all, group, dm, status
        queue: true,
        noPrefix: false,
        prefix: [".", "/", "!"],
        cooldown: 3000,
        autoReactStatus: [ false, ["🖤", "❤️"] ],
        didyoumean: true,
        autoblocknumber: ['265', '234'],
        },
    
    tier: {
        0: { name: "✧✧✧✧✧", limitCapacity: 10 },
        1: { name: "✦✧✧✧✧", expRequired: 10000, limitCapacity: 15 },
        2: { name: "✦✦✧✧✧", expRequired: 10000, limitCapacity: 20 },
        3: { name: "✦✦✦✧✧", expRequired: 20000, limitCapacity: 30 },
        4: { name: "✦✦✦✦✧", expRequired: 50000, limitCapacity: 40 },
        5: { name: "✦✦✦✦✦", expRequired: 100000, limitCapacity: 50 }
      },
    sticker_wm: ["𝑲𝒂𝒚𝒕𝒐 𝑲𝒊𝒅", "ℳℰ𝒟   𝒯𝒜ℛ"],
    msg: {
        rowner: 'This command is only for developer bot',
        owner: 'This command is only for bot owners',
        mods: 'This command is only for bot moderators.',
        premium: 'This command is only for premium users.',
        group: 'This command can only be used in group chat.',
        private: 'This command can only be used in private chat',
        admin: 'This command can only be used by the admin group.',
        botAdmin: 'This command can only be used if the bot is an admin.',
        restrict: 'Restrict is disabled in this chat',
        unreg: 'Sorry User, You can only use this command after registering to the bot database.'
        }
   }
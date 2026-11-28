// Shared by the WhatsApp .install command and the Telegram bot: may ordinary users link their own number?
// Default = YES (open). The owner can close it with .install close / the Telegram admin button.
import fs from 'fs'
import path from 'path'
const FILE = path.join(process.cwd(), 'data', 'install.json')
function read() { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')) } catch { return {} } }
export const isOpen = () => read().open !== false   // default: open for everyone
export function setOpen(v) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true })
  fs.writeFileSync(FILE, JSON.stringify({ ...read(), open: !!v }, null, 2))
  return !!v
}

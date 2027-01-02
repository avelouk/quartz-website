// Pictures in articles: their real size (so the page doesn't jump while they load), and a light copy of the heavy ones.
import { createHash } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const WIDEST = 1344 // twice the text column, for sharp screens
const HEAVY = 100_000 // bytes

export interface Picture {
  width: number
  height: number
  /** cut out, with a transparent background: it gets no edge */
  cut: boolean
  /** the light copy: its address and its file */
  light?: { address: string; file: string }
}
const known = new Map<string, Promise<Picture | null>>()
/** null: not something we can measure, like an svg. It is then shown as it is. */
export function picture(file: string, cache: URL): Promise<Picture | null> {
  const key = file + fs.statSync(file).mtimeMs
  if (!known.has(key))
    known.set(
      key,
      read(file, cache).catch(() => null),
    )
  return known.get(key)!
}
async function read(file: string, cache: URL): Promise<Picture | null> {
  if (!/\.(png|jpe?g|webp|avif|gif)$/i.test(file)) return null
  const data = fs.readFileSync(file),
    image = sharp(data),
    { autoOrient, hasAlpha, pages = 1 } = await image.metadata() // phone photos are often stored sideways
  const cut = hasAlpha && !(await image.stats()).isOpaque
  const width = Math.min(WIDEST, autoOrient.width),
    height = Math.round((width * autoOrient.height) / autoOrient.width)
  if (data.length < HEAVY || pages > 1) return { width, height, cut } // an animation stays as it is: a light copy would stand still
  const name = `${path.parse(file).name.replace(/[^\w-]+/g, "-")}-${createHash("sha256").update(data).digest("hex").slice(0, 8)}.webp`,
    to = path.join(fileURLToPath(cache), "pictures", name)
  if (!fs.existsSync(to)) {
    fs.mkdirSync(path.dirname(to), { recursive: true })
    const part = `${to}.${process.pid}`
    await sharp(data).autoOrient().resize({ width, withoutEnlargement: true }).webp({ quality: 84, smartSubsample: true }).toFile(part)
    fs.renameSync(part, to)
  }
  return { width, height, cut, ...(fs.statSync(to).size < data.length && { light: { address: "/pictures/" + name, file: to } }) }
}

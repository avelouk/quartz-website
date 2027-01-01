// What gets published from content/, with the same rules Quartz had:
// - nothing in private/ or templates/, nothing that starts with a dot, nothing git ignores
// - notes with any `draft` value are skipped (vault.ts)
// - every other file is published unchanged: pictures, the resume, /maps/* and /something-of-isaac/
// scripts/test-rules.mjs checks all of this before each deploy.
import type { AstroIntegration } from "astro"
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

export const CONTENT_DIR = path.resolve(process.env.CONTENT_DIR ?? "content")
const EXCLUDED = new Set(["private", "templates", "@eaDir"])

/** Paths of all publishable files, relative to content/. Asks git, so .gitignore counts. */
export function listFiles(): string[] {
  const ask = (...which: string[]) =>
    execFileSync("git", ["ls-files", "-z", ...which, "--exclude-standard", "."], { cwd: CONTENT_DIR, encoding: "utf8", maxBuffer: 1 << 26 })
      .split("\0")
      .filter(Boolean)
  const ignoredButTracked = new Set(ask("--cached", "--ignored"))
  return [...new Set(ask("--cached", "--others"))].filter(
    (f) =>
      !ignoredButTracked.has(f) &&
      !f.split("/").some((part) => part.startsWith(".") || EXCLUDED.has(part)) &&
      fs.existsSync(path.join(CONTENT_DIR, f)),
  )
}
/** Same addresses as Quartz. */
export const slugify = (rel: string) => rel.replace(/\s/g, "-").replace(/%/g, "-percent").replace(/\?/g, "-q").replace(/#/g, "")

/** Everything next to the pages themselves. vault.ts writes this list, the code below serves it (npm run dev) or copies it (npm run build). */
export interface Extras {
  /** address → file on this computer */
  files: Record<string, string>
  /** old address → where it leads now (aliases, folder pages, tag pages) */
  redirects: Record<string, string>
}
const listAt = (cache: URL, dev: boolean) => path.join(fileURLToPath(cache), `extras-${dev ? "dev" : "build"}.json`) // the local server and a build can run side by side
export function saveExtras(cache: URL, dev: boolean, extras: Extras) {
  const to = listAt(cache, dev)
  fs.mkdirSync(path.dirname(to), { recursive: true })
  fs.writeFileSync(to + ".new", JSON.stringify(extras))
  fs.renameSync(to + ".new", to) // in one go, so nobody reads half a file
}
const readExtras = (cache: URL, dev: boolean): Extras => JSON.parse(fs.readFileSync(listAt(cache, dev), "utf8"))

const TYPES: Record<string, string> = {
  ".html": "text/html",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".mp4": "video/mp4",
  ".mp3": "audio/mpeg",
}
const movedPage = (to: string) =>
  `<!DOCTYPE html><meta charset="utf-8"><title>Moved</title><meta name="robots" content="noindex"><link rel="canonical" href="${encodeURI(to)}"><meta http-equiv="refresh" content="0; url=${encodeURI(to)}">`

export const contentFiles = (): AstroIntegration => {
  let cache: URL
  return {
    name: "content-files",
    hooks: {
      // the local server loads the converter once, so a change to it needs a restart (a build always has the latest)
      "astro:config:setup": ({ addWatchFile }) => {
        for (const f of ["files.ts", "obsidian.ts", "pictures.ts", "vault.ts"]) addWatchFile(new URL(f, import.meta.url))
      },
      "astro:config:done": ({ config }) => {
        cache = config.cacheDir
      },
      "astro:server:setup": ({ server }) => {
        server.middlewares.use((req, res, next) => {
          let url: string
          try {
            url = decodeURI((req.url ?? "/").split("?")[0])
          } catch {
            return next()
          }
          const { files } = readExtras(cache, true),
            file = files[url] ?? files[url + ".html"] ?? files[url.replace(/\/?$/, "/index.html")]
          if (!file || !fs.existsSync(file)) return next()
          res.setHeader("Content-Type", TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream")
          fs.createReadStream(file).pipe(res)
        })
      },
      "astro:build:done": ({ dir, logger }) => {
        const root = fileURLToPath(dir),
          { files, redirects } = readExtras(cache, false)
        const write = (address: string, save: (to: string) => void) => {
          const to = path.join(root, address)
          if (!to.startsWith(root)) throw new Error(`${address} points outside the site`)
          fs.mkdirSync(path.dirname(to), { recursive: true })
          save(to)
        }
        for (const [address, file] of Object.entries(files))
          write(address, (to) => {
            if (fs.existsSync(to)) throw new Error(`${address} exists twice: once as a page and once in content/`)
            fs.copyFileSync(file, to)
          })
        for (const [from, target] of Object.entries(redirects))
          write(from + (from.endsWith("/") ? "index.html" : ".html"), (to) => {
            if (!fs.existsSync(to)) fs.writeFileSync(to, movedPage(target))
          })
        logger.info(`${Object.keys(files).length} files copied and ${Object.keys(redirects).length} old addresses redirected`)
      },
    },
  }
}

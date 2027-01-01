// What gets published from content/, with the same rules Quartz had:
// - nothing in private/ or templates/, nothing that starts with a dot, nothing git ignores
// - notes with any `draft` value are skipped (vault.ts)
// - every other file is published unchanged: pictures, the resume, /maps/* and /something-of-isaac/
// scripts/test-rules.mjs checks all of this before each deploy.
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

export const CONTENT_DIR = path.resolve(process.env.CONTENT_DIR ?? "content")
const EXCLUDED = new Set(["private", "templates", "@eaDir"])

/** Paths of all publishable files, relative to content/. Asks git, so .gitignore counts. */
export function listFiles() {
  const out = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard", "."], { cwd: CONTENT_DIR, encoding: "utf8", maxBuffer: 1 << 26 })
  const ignoredButTracked = new Set(execFileSync("git", ["ls-files", "-z", "--cached", "--ignored", "--exclude-standard", "."], { cwd: CONTENT_DIR, encoding: "utf8", maxBuffer: 1 << 26 }).split("\0"))
  return [...new Set(out.split("\0"))].filter((f) => f && !ignoredButTracked.has(f)
    && !f.split("/").some((part) => part.startsWith(".") || EXCLUDED.has(part)) && fs.existsSync(path.join(CONTENT_DIR, f)))
}
/** Same addresses as Quartz. */
export const slugify = (rel) => rel.replace(/\s/g, "-").replace(/%/g, "-percent").replace(/\?/g, "-q").replace(/#/g, "")
const published = () => new Map(listFiles().filter((f) => !f.endsWith(".md")).map((f) => ["/" + slugify(f), path.join(CONTENT_DIR, f)]))

/** Filled by vault.ts: old address -> where it leads now (aliases, folder pages, tag pages). */
export const redirects = (globalThis.__redirects ??= new Map()) // global: Astro loads this file twice

const TYPES = { ".html": "text/html", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".svg": "image/svg+xml", ".pdf": "application/pdf" }
export const contentFiles = () => ({
  name: "content-files",
  hooks: {
    // the local server loads the converter once, so a change to it needs a restart (a new build always has the latest)
    "astro:config:setup": ({ addWatchFile }) => { for (const f of ["obsidian.ts", "vault.ts"]) addWatchFile(new URL(f, import.meta.url)) },
    "astro:server:setup": ({ server }) => {
      server.middlewares.use((req, res, next) => {
        let url; try { url = decodeURI((req.url ?? "/").split("?")[0]) } catch { return next() }
        const all = published()
        const file = [url, url + ".html", url.replace(/\/?$/, "/index.html")].map((u) => all.get(u)).find(Boolean)
        if (!file) return next()
        res.setHeader("Content-Type", TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream")
        fs.createReadStream(file).pipe(res)
      })
    },
    "astro:build:done": ({ dir, logger }) => {
      const root = decodeURI(dir.pathname), all = published()
      for (const [url, file] of all) {
        const to = path.join(root, url)
        if (fs.existsSync(to)) throw new Error(`${url} exists twice: once as a page and once in content/`)
        fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(file, to)
      }
      let n = 0
      for (const [from, target] of redirects) {
        const to = path.join(root, from.endsWith("/") ? from + "index.html" : from + ".html")
        if (!to.startsWith(root) || fs.existsSync(to)) continue
        fs.mkdirSync(path.dirname(to), { recursive: true }); n++
        fs.writeFileSync(to, `<!DOCTYPE html><meta charset="utf-8"><title>Moved</title><meta name="robots" content="noindex"><link rel="canonical" href="${encodeURI(target)}"><meta http-equiv="refresh" content="0; url=${encodeURI(target)}">`)
      }
      logger.info(`${all.size} files copied and ${n} redirects written from ${CONTENT_DIR}`)
    },
  },
})

// Where the notes live, and the files next to them that are published as they are:
// pictures, the resume, /maps/* and /something-of-isaac/.
import fs from "node:fs"
import path from "node:path"

export const CONTENT_DIR = path.resolve(process.env.CONTENT_DIR ?? "content")
const SKIP = new Set([".obsidian", ".DS_Store", "templates", "private", "@eaDir"])

export const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  SKIP.has(e.name) ? [] : e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])
/** Same address rules as Quartz had, so old links keep working. */
export const slugify = (rel) => rel.split(path.sep).join("/").replace(/\s/g, "-").replace(/%/g, "-percent").replace(/\?/g, "-q").replace(/#/g, "")
const published = () => new Map(walk(CONTENT_DIR).filter((f) => !f.endsWith(".md")).map((f) => ["/" + slugify(path.relative(CONTENT_DIR, f)), f]))

const TYPES = { ".html": "text/html", ".png": "image/png", ".jpg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".svg": "image/svg+xml", ".pdf": "application/pdf" }
export const contentFiles = () => ({
  name: "content-files",
  hooks: {
    "astro:server:setup": ({ server }) => {
      server.middlewares.use((req, res, next) => {
        const url = decodeURI((req.url ?? "/").split("?")[0]), all = published()
        const file = [url, url + ".html", url.replace(/\/?$/, "/index.html")].map((u) => all.get(u)).find(Boolean)
        if (!file) return next()
        res.setHeader("Content-Type", TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream")
        fs.createReadStream(file).pipe(res)
      })
    },
    "astro:build:done": ({ dir, logger }) => {
      const all = published()
      for (const [url, file] of all) {
        const to = path.join(dir.pathname, url)
        if (fs.existsSync(to)) throw new Error(`${url} exists twice: once as a page and once in content/`)
        fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(file, to)
      }
      logger.info(`${all.size} files copied from ${CONTENT_DIR}`)
    },
  },
})

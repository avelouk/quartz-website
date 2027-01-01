// Turns the Obsidian notes in content/ into pages, following Quartz's rules.
import type { Loader } from "astro/loaders"
import matter from "gray-matter"
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import sharp from "sharp"
import { after, before, embed, minutes } from "./obsidian"
import { CONTENT_DIR, listFiles, redirects, slugify } from "./files.mjs"

/** The day a note was first published, and the day its text last changed. Moving the file or touching a line or two (a tag, the summary) doesn't count as a change. */
const history = (file: string) => {
  const days: string[] = []; let edited: string | undefined
  try {
    const log = execFileSync("git", ["log", "--follow", "--numstat", "--format=@%cs", "--", path.basename(file)], { cwd: path.dirname(file), encoding: "utf8" })
    for (const part of log.split("@").slice(1)) { const [day, ...rest] = part.trim().split("\n"), m = rest.join("").match(/^(\d+)\t(\d+)/); days.push(day); if (!edited && m && +m[1] + +m[2] > 2) edited = day }
  } catch {}
  return { created: days.at(-1) ?? fs.statSync(file).birthtime.toLocaleDateString("sv"), edited }
}
/** A date typed into the note's properties. It wins over git. */
const typed = (...v: unknown[]) => { for (const d of v) if (d) { const t = new Date(d as string); if (+t) return t.toISOString().slice(0, 10) } }
/** "a, b" or a list, as Quartz accepts both */
const list = (v: unknown): string[] => (v == null ? [] : Array.isArray(v) ? v : String(v).split(",")).filter((x) => x != null).map((x) => String(x).trim()).filter(Boolean)

/** Gives every picture its real size, so the page doesn't jump while it loads, and a thin edge unless it's cut out (transparent). */
const sizes = new Map<string, Promise<{ w: number; h: number; cut: boolean } | null>>()
const size = (file: string) => {
  const key = file + fs.statSync(file).mtimeMs
  if (!sizes.has(key)) sizes.set(key, (async () => {
    const m = await sharp(file).metadata(), turned = (m.orientation ?? 1) > 4 // phone photos are often stored sideways
    return { w: (turned ? m.height : m.width)!, h: (turned ? m.width : m.height)!, cut: !!m.hasAlpha && !(await sharp(file).stats()).isOpaque }
  })().catch(() => null))
  return sizes.get(key)!
}
async function pictures(html: string, files: Map<string, string>) {
  const found = [...new Set([...html.matchAll(/<img src="(\/[^"]+)"/g)].map((m) => m[1]))], real = new Map(await Promise.all(found.map(async (u) => [u, files.has(u) ? await size(files.get(u)!) : null] as const)))
  return html.replace(/<img src="(\/[^"]+)"([^>]*)>/g, (all, src, rest) => {
    const r = real.get(src); if (!r) return all
    const w = +(rest.match(/ width="(\d+)"/)?.[1] ?? r.w), own = / height="/.test(rest)
    return `<img src="${src}"${rest.replace(/ width="\d+"/, "")} width="${w}"${own ? "" : ` height="${Math.round(w * r.h / r.w)}"`}${r.cut ? ' class="cut"' : ""}>`
  })
}

export function vault(): Loader {
  return {
    name: "vault",
    async load({ store, renderMarkdown, watcher, logger }) {
      const sync = async () => {
        const files = listFiles(), all = files.filter((f) => f.endsWith(".md")).map((rel) => {
          const file = path.join(CONTENT_DIR, rel), { data, content } = matter(fs.readFileSync(file, "utf8"), {})
          return { rel, file, data, content, name: path.basename(rel, ".md"), slug: slugify(rel.replace(/\.md$/, "")).replace(/(^|\/)_?index$/, "") } // a folder's index note is the folder's page
        })
        // Any draft value hides the note, also "yes" or "false", exactly like Quartz. The root index is the house itself.
        const notes = all.filter((n) => !n.data.draft && n.slug !== "")
        const link = new Map<string, string>()
        const name = (key: string, slug: string) => { if (!link.has(key.toLowerCase())) link.set(key.toLowerCase(), "/" + encodeURI(slug)) }
        for (const f of files) if (!f.endsWith(".md")) { name(path.basename(f), slugify(f)); name(f, slugify(f)) }
        for (const n of notes) { name(n.name, n.slug); name(n.rel.replace(/\.md$/, ""), n.slug) }
        const find = (t: string) => link.get(t.trim().replace(/\.md$/, "").toLowerCase())

        const shown = new Map(files.map((f) => ["/" + encodeURI(slugify(f)), path.join(CONTENT_DIR, f)]))
        const pages = new Map<string, { title: string; html: string }>(), done = new Map<string, Awaited<ReturnType<typeof renderMarkdown>>>()
        for (const n of notes) {
          const rendered = await renderMarkdown(before(n.content, find)); rendered.html = await pictures(after(rendered.html), shown)
          done.set(n.slug, rendered); pages.set("/" + encodeURI(n.slug), { title: String(n.data.title ?? n.name), html: rendered.html })
        }
        store.clear(); redirects.clear() // only now, so a page opened while this runs still finds its note
        for (const n of notes) {
          const tags = [...new Set(list(n.data.tags ?? n.data.tag))]
          const rendered = done.get(n.slug)!, d = n.data, git = history(n.file), created = typed(d.created, d.date) ?? git.created
          rendered.html = embed(rendered.html, (href) => pages.get(href), ["/" + encodeURI(n.slug)])
          const edited = typed(d.updated, d.modified, d.lastmod) ?? git.edited
          const summary = typeof d.description === "string" ? d.description.trim() : ""
          store.set({ id: n.slug, data: { title: String(d.title ?? n.name), summary, tags, created, edited: edited && edited > created ? edited : undefined, minutes: minutes(rendered.html) }, rendered })
          for (const a of list(n.data.aliases ?? n.data.alias)) redirects.set("/" + path.posix.join(path.posix.dirname(n.slug), slugify(a)), "/" + n.slug)
          if (typeof n.data.permalink === "string") redirects.set("/" + n.data.permalink.replace(/^\//, ""), "/" + n.slug)
          // Quartz had a page per folder and per tag; those addresses now lead to the house
          for (let d = path.posix.dirname(n.slug); d !== "."; d = path.posix.dirname(d)) if (!redirects.has(`/${d}/`)) redirects.set(`/${d}/`, "/")
          if (/(^|\/)_?index\.md$/.test(n.rel)) redirects.set(`/${n.slug}/`, "/" + n.slug)
          for (const t of tags) redirects.set("/tags/" + slugify(t), "/")
        }
        redirects.set("/tags/", "/")
        logger.info(`${notes.length} notes published, ${all.length - notes.length} skipped (drafts and the old homepage), from ${CONTENT_DIR}`)
      }
      await sync()
      if (watcher) {
        watcher.add(CONTENT_DIR)
        const on = (f: string) => { if (f.startsWith(CONTENT_DIR) && f.endsWith(".md")) sync() }
        watcher.on("change", on); watcher.on("add", on); watcher.on("unlink", on)
      }
    },
  }
}

// Turns the Obsidian notes in content/ into pages, following Quartz's rules.
import type { Loader } from "astro/loaders"
import matter from "gray-matter"
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { CONTENT_DIR, listFiles, redirects, slugify } from "./files.mjs"

/** Last change of a note: its git date, or the file's own date if it was never committed. */
const changed = (file: string) => {
  try { const d = execFileSync("git", ["log", "-1", "--format=%cI", "--", path.basename(file)], { cwd: path.dirname(file), encoding: "utf8" }).trim(); if (d) return new Date(d) } catch {}
  return fs.statSync(file).mtime
}
/** The day the text itself last changed. Moving the file or touching a line or two (a tag, a link) doesn't count. */
const edited = (file: string) => {
  try {
    const log = execFileSync("git", ["log", "--follow", "--numstat", "--format=@%cs", "--", path.basename(file)], { cwd: path.dirname(file), encoding: "utf8" })
    for (const part of log.split("@").slice(1)) { const [day, ...rest] = part.trim().split("\n"), m = rest.join("").match(/^(\d+)\t(\d+)/); if (m && +m[1] + +m[2] > 2) return day }
  } catch {}
}
/** "a, b" or a list, as Quartz accepts both */
const list = (v: unknown): string[] => (v == null ? [] : Array.isArray(v) ? v : String(v).split(",")).filter((x) => x != null).map((x) => String(x).trim()).filter(Boolean)
const anchor = (h: string) => "#" + h.replace(/^#+/, "").trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s/g, "-")
/** Runs on the text only, never inside code. */
const outsideCode = (md: string, fn: (s: string) => string) => md.split(/(^```[\s\S]*?^```|`[^`\n]+`)/m).map((s, i) => (i % 2 ? s : fn(s))).join("")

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

        const convert = (raw: string) => outsideCode(raw.replace(/%%[\s\S]*?%%/g, ""), (s) => s
          .replace(/(!?)\[\[([^[\]|#]+)?(#[^[\]|]+)?(?:\|([^[\]]*))?\]\]/g, (_, embed, target = "", head = "", label) => {
            const href = target ? find(target) : ""
            if (embed && href && /\.(png|jpe?g|gif|webp|svg|avif)$/i.test(href)) return `<img src="${href}" alt="" loading="lazy"${/^\d+/.test(label ?? "") ? ` width="${parseInt(label)}"` : ""}>`
            const text = label ?? (target || head.replace(/^#+/, ""))
            if (href === undefined) return embed ? "" : text // not published: no link, and nothing embedded
            return `[${text}](${href}${head ? anchor(head) : ""})`
          })
          .replace(/(\]\()(?![a-z]+:|\/|#|<)([^)\s]+)(\))/gi, (m, a, t, z) => { // [text](file.md) and [text](assets/file.pdf)
            const [p, h] = decodeURI(t).split("#"), href = find(p) ?? find(path.basename(p))
            return href ? a + href + (h ? anchor(h) : "") + z : m
          })
          .replace(/==([^=\n]+)==/g, "<mark>$1</mark>")
          .replace(/^> *\[!\w+\][+-]?[ \t]*(.*)$/gm, (_, t) => (t.trim() ? `> **${t.trim()}**\n>` : ">")))

        store.clear(); redirects.clear()
        for (const n of notes) {
          const tags = [...new Set(list(n.data.tags ?? n.data.tag))]
          const rendered = await renderMarkdown(convert(n.content))
          rendered.html = rendered.html.replace(/<a href="https?:\/\/(?!avelouk\.com)/g, (m) => m.replace("<a ", '<a target="_blank" rel="noopener" '))
          store.set({ id: n.slug, data: { title: String(n.data.title ?? n.name), tags, changed: changed(n.file), edited: edited(n.file) }, rendered })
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

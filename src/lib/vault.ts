// Reads the Obsidian notes in content/ and turns Obsidian syntax into plain markdown.
import type { Loader } from "astro/loaders"
import matter from "gray-matter"
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { CONTENT_DIR, slugify, walk } from "./files.mjs"

/** Last change of a note: its git date, or the file's own date if it was never committed. */
const changed = (file: string) => {
  try { const d = execFileSync("git", ["log", "-1", "--format=%cI", "--", path.basename(file)], { cwd: path.dirname(file), encoding: "utf8" }).trim(); if (d) return new Date(d) } catch {}
  return fs.statSync(file).mtime
}

export function vault(): Loader {
  return {
    name: "vault",
    async load({ store, renderMarkdown, watcher, logger }) {
      const sync = async () => {
        const files = walk(CONTENT_DIR)
        const images = new Map(files.filter((f) => /\.(png|jpe?g|gif|webp|svg|pdf)$/i.test(f))
          .map((f) => [path.basename(f), "/" + encodeURI(slugify(path.relative(CONTENT_DIR, f)))]))
        const notes = files.filter((f) => f.endsWith(".md")).map((file) => {
          const { data, content } = matter(fs.readFileSync(file, "utf8"))
          const name = path.basename(file, ".md")
          return { name, data, content, file, slug: slugify(path.relative(CONTENT_DIR, file).replace(/\.md$/, "")) }
        }).filter((n) => String(n.data.draft) !== "true" && n.name !== "_index")
        const slugs = new Map(notes.map((n) => [n.name.toLowerCase(), n.slug]))

        const convert = (md: string) => md
          .replace(/!\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g, (_, f, w) => {
            const src = images.get(f.trim())
            return src ? `<img src="${src}" alt="" loading="lazy"${/^\d+$/.test(w ?? "") ? ` width="${w}"` : ""}>` : ""
          })
          .replace(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]/g, (_, t, label) => {
            const href = images.get(t.trim()) ?? (slugs.has(t.trim().toLowerCase()) ? "/" + slugs.get(t.trim().toLowerCase()) : null)
            return href ? `[${label ?? t}](${href})` : (label ?? t) // a link to a note that isn't published is plain text
          })
          .replace(/^> \[!\w+\][+-]?\s*(.*)$/gm, "> **$1**")

        store.clear()
        for (const n of notes) {
          const tags = ([] as string[]).concat(n.data.tags ?? []).filter(Boolean)
          store.set({ id: n.slug, data: { title: n.data.title ?? n.name, tags, changed: changed(n.file) }, rendered: await renderMarkdown(convert(n.content)) })
        }
        logger.info(`${notes.length} notes from ${CONTENT_DIR}`)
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

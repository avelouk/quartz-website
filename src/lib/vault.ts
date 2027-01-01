// The notes in content/ → pages. Reads every note, converts it (obsidian.ts), and lists all files and old addresses that belong to the site (files.ts).
import type { Loader } from "astro/loaders"
import matter from "gray-matter"
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { bundledLanguages, codeToHast } from "shiki"
import { all, embed, minutes, parse, textOf, toHtml, type Element, type Find, type Root, type Warn } from "./obsidian.ts"
import { CONTENT_DIR, listFiles, saveExtras, slugify, type Extras } from "./files.ts"
import { picture } from "./pictures.ts"

interface Note {
  rel: string
  file: string
  slug: string
  title: string
  tags: string[]
  data: Record<string, unknown>
  text: string
}

/** "a, b" or a list, as Quartz accepts both */
const list = (v: unknown): string[] =>
  (v == null ? [] : Array.isArray(v) ? v : String(v).split(","))
    .filter((x) => x != null)
    .map((x) => String(x).trim())
    .filter(Boolean)
const address = (slug: string) => "/" + encodeURI(slug)

function readNote(rel: string): Note {
  const file = path.join(CONTENT_DIR, rel)
  try {
    const { data, content } = matter(fs.readFileSync(file, "utf8"), {}) // {}: without it, gray-matter remembers a broken note as an empty one
    const slug = slugify(rel.replace(/\.md$/, "")).replace(/(^|\/)_?index$/, "") // a folder's index note is the folder's page
    return {
      rel,
      file,
      slug,
      title: String(data.title ?? path.basename(rel, ".md")),
      tags: [...new Set(list(data.tags ?? data.tag))],
      data,
      text: content,
    }
  } catch (e) {
    throw new Error(`"${rel}": its properties (the part between the --- lines) can't be read. ${(e as Error).message}`)
  }
}

/** How a link finds its note or file: by name or by path, in any case, with or without .md. */
function finder(files: string[], notes: Note[]): Find {
  const known = new Map<string, string>(),
    name = (key: string, to: string) => {
      if (!known.has(key.toLowerCase())) known.set(key.toLowerCase(), to)
    }
  for (const f of files)
    if (!f.endsWith(".md")) {
      name(path.basename(f), address(slugify(f)))
      name(f, address(slugify(f)))
    }
  for (const n of notes) {
    name(path.basename(n.rel, ".md"), address(n.slug))
    name(n.rel.replace(/\.md$/, ""), address(n.slug))
  }
  const find = (target: string) => known.get(target.trim().replace(/\.md$/, "").toLowerCase())
  return (target) => find(target) ?? find(path.posix.basename(target))
}

/** The day a note was first published, and the day its text last changed. Moving the file or touching a line or two (a tag, the summary) doesn't count as a change. */
function history(file: string) {
  const days: string[] = []
  let edited: string | undefined
  try {
    const log = execFileSync("git", ["log", "--follow", "--numstat", "--format=@%cs", "--", path.basename(file)], {
      cwd: path.dirname(file),
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    })
    for (const commit of log.split(/^@/m).slice(1)) {
      const [day, ...rest] = commit.trim().split("\n"),
        [, added = 0, removed = 0] = rest.join("").match(/^(\d+)\t(\d+)/) ?? []
      days.push(day)
      if (+added + +removed > 2) edited ??= day
    }
  } catch {
    /* not in git yet */
  }
  return { created: days.at(-1) ?? fs.statSync(file).birthtime.toLocaleDateString("sv"), edited }
}
/** Dates typed into the note's properties win over git. */
function dates({ data, file }: Note) {
  const typed = (...names: string[]) => {
    for (const n of names) {
      const t = new Date((data[n] as string) || NaN)
      if (+t) return t.toISOString().slice(0, 10)
    }
  }
  const git = history(file),
    created = typed("created", "date") ?? git.created,
    edited = typed("updated", "modified", "lastmod") ?? git.edited
  return { created, edited: edited && edited > created ? edited : undefined }
}

/** Colours the code blocks. */
async function colourCode(tree: Root) {
  await Promise.all(
    all(tree, (e) => e.tagName === "pre").map(async (pre) => {
      const code = pre.children.find((c): c is Element => c.type === "element" && c.tagName === "code")
      if (!code) return
      const said = (code.properties.className as string[] | undefined)?.find((c) => c.startsWith("language-"))?.slice(9) ?? ""
      const root = (await codeToHast(textOf(code).replace(/\n$/, ""), {
        lang: said in bundledLanguages ? said : "text",
        theme: "github-dark",
      })) as Root
      Object.assign(pre, root.children[0])
    }),
  )
}
/** Gives every picture its size, and swaps heavy ones for their light copy. */
async function sizePictures(tree: Root, extras: Extras, cache: URL) {
  await Promise.all(
    all(tree, (e) => e.tagName === "img").map(async ({ properties: p }) => {
      const file = extras.files[decodeURI(String(p.src))],
        real = file && (await picture(file, cache))
      if (!real) return
      const width = (p.width as number | undefined) ?? real.width
      Object.assign(p, {
        width,
        height: p.height ?? Math.round((width * real.height) / real.width),
        ...(real.cut && { className: ["cut"] }),
      })
      if (real.light) {
        p.src = real.light.address
        extras.files[real.light.address] = real.light.file
      }
    }),
  )
}

/** Addresses of the old Quartz site that have no page of their own any more, and the ones a note asks for. */
function oldAddresses(notes: Note[]) {
  const to: Record<string, string> = { "/tags/": "/" }
  for (const { slug, tags, data } of notes) {
    for (const alias of list(data.aliases ?? data.alias)) to["/" + path.posix.join(path.posix.dirname(slug), slugify(alias))] = "/" + slug
    if (typeof data.permalink === "string") to["/" + data.permalink.replace(/^\//, "")] = "/" + slug
    for (let d = path.posix.dirname(slug); d !== "."; d = path.posix.dirname(d)) to[`/${d}/`] ??= "/"
    for (const t of tags) to["/tags/" + slugify(t)] = "/"
  }
  for (const { rel, slug } of notes) if (/(^|\/)_?index\.md$/.test(rel)) to[`/${slug}/`] = "/" + slug
  return to
}

export function vault(): Loader {
  return {
    name: "vault",
    async load({ store, watcher, logger, config }) {
      const sync = async () => {
        const files = listFiles(),
          written = files.filter((f) => f.endsWith(".md")).map(readNote)
        // Any draft value hides the note, also "yes" or "false", exactly like Quartz. The root index is the house itself.
        const notes = written.filter((n) => !n.data.draft && n.slug !== ""),
          find = finder(files, notes)
        const extras: Extras = {
          files: Object.fromEntries(files.filter((f) => !f.endsWith(".md")).map((f) => ["/" + slugify(f), path.join(CONTENT_DIR, f)])),
          redirects: oldAddresses(notes),
        }

        const pages = new Map<string, { title: string; tree: Root; warn: Warn }>()
        await Promise.all(
          notes.map(async (n) => {
            const warn: Warn = (problem) => logger.warn(`"${n.rel}": ${problem}`),
              tree = parse(n.text, find, warn)
            await Promise.all([colourCode(tree), sizePictures(tree, extras, config.cacheDir)])
            pages.set(address(n.slug), { title: n.title, tree, warn })
          }),
        )
        for (const [at, { tree, warn }] of pages)
          for (const { properties: p } of all(tree, (e) => e.tagName === "a")) {
            // links to a heading that was renamed
            const [to, id] = String(p.href ?? "").split("#"),
              target = pages.get(to || at)
            if (id && target && !all(target.tree, (e) => e.properties.id === decodeURIComponent(id)).length)
              warn(`a link leads to "#${decodeURIComponent(id)}", but there is no such heading${to ? ` in "${target.title}"` : ""}`)
          }

        saveExtras(config.cacheDir, !!watcher, extras)
        const entries = notes.map((n) => {
          const tree = embed(pages.get(address(n.slug))!.tree, (a) => pages.get(a), [address(n.slug)]),
            { description } = n.data
          return {
            id: n.slug,
            data: {
              title: n.title,
              summary: typeof description === "string" ? description.trim() : "",
              tags: n.tags,
              ...dates(n),
              minutes: minutes(tree),
            },
            rendered: { html: toHtml(tree) },
          }
        })
        store.clear()
        entries.forEach((e) => store.set(e)) // all at once, so a page opened meanwhile always finds its note
        logger.info(
          `${notes.length} notes published, ${written.length - notes.length} skipped (drafts and the old homepage), from ${CONTENT_DIR}`,
        )
      }
      await sync() // a broken note stops a build here, and the live site stays as it was
      if (!watcher) return

      // While writing: Obsidian saves every few seconds, so wait for a short pause, and never run twice at once
      let wait: NodeJS.Timeout | undefined,
        running = Promise.resolve()
      watcher.add(CONTENT_DIR)
      watcher.on("all", (_, file) => {
        if (!file.startsWith(CONTENT_DIR)) return
        clearTimeout(wait)
        wait = setTimeout(() => {
          running = running.then(sync).catch((e: Error) => logger.error(`${e.message} The pages stay as they were.`))
        }, 150)
      })
    },
  }
}

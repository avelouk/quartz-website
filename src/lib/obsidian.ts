// Obsidian's Markdown → a page. The text is parsed once into a tree of elements, every rule below changes that tree,
// and the tree is written out as HTML at the very end (vault.ts). scripts/everything.md shows all of it.
// Left out on purpose: $math$ (prices like "$5 to $10" would turn into formulas), mermaid and Dataview.
import { hastToHtml, markdownToHast, type HastNode } from "satteri"

export type Text = { type: "text"; value: string }
export type Element = { type: "element"; tagName: string; properties: Record<string, unknown>; children: Node[] }
export type Root = { type: "root"; children: Node[] }
export type Node = Text | Element | { type: "raw" | "comment"; value: string }
type Parent = Root | Element

/** Gives the address of a published note or file, and nothing for the others. */
export type Find = (target: string) => string | undefined
export type Warn = (problem: string) => void

const text = (value: string): Text => ({ type: "text", value })
const el = (tagName: string, properties: Record<string, unknown> = {}, children: Node[] = []): Element => ({
  type: "element",
  tagName,
  properties,
  children,
})
const is = (n: Node | undefined, ...tags: string[]) => n?.type === "element" && tags.includes(n.tagName)
const found = (n: Node | undefined, tag: string) => (is(n, tag) ? (n as Element) : undefined)
const blank = (n: Node) => n.type === "text" && !n.value.trim()
export const textOf = (n: Node | Root, between = ""): string =>
  n.type === "text" ? n.value : "children" in n ? n.children.map((c) => textOf(c, between)).join(between) : ""
export const toHtml = (tree: Root) => hastToHtml(tree as HastNode)
/** Every element in a tree that passes the test. */
export const all = (tree: Parent, test: (e: Element) => boolean): Element[] =>
  tree.children.flatMap((c) => (c.type === "element" ? [...(test(c) ? [c] : []), ...all(c, test)] : []))

/** A heading's address: "A part!" → "a-part". Same as Quartz and GitHub. */
export const anchor = (heading: string) =>
  heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{Alphabetic}\p{M}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-")
/** "Note#Heading" → ["Note", "#heading"], "Note#^block" → ["Note", "#block"] */
const split = (link: string): [target: string, hash: string, heading: string] => {
  const [target, ...rest] = link.split("#"),
    heading = rest.at(-1) ?? ""
  return [
    target.replace(/\\$/, ""),
    heading ? "#" + (heading.startsWith("^") ? heading.slice(1) : anchor(heading)) : "",
    heading.replace(/^\^/, ""),
  ]
}
const decode = (s: string) => {
  try {
    return decodeURIComponent(s)
  } catch {
    return s
  }
}
const outside = (url: string) => /^([a-z][a-z\d+.-]*:|\/\/)/i.test(url)

export function parse(markdown: string, find: Find, warn: Warn): Root {
  const tree = markdownToHast(markdown.replace(/%%[\s\S]*?(%%|$)/g, ""), {
    features: { wikilinks: true, smartPunctuation: true, rawHtml: true, frontmatter: false },
  }) as Root
  const ids = new Map<string, number>()

  const rules: Record<string, (e: Element) => Node[]> = {
    a(e) {
      const url = decode(String(e.properties.href ?? ""))
      if (outside(url)) {
        if (/^(https?:)?\/\/(?!avelouk\.com)/i.test(url)) Object.assign(e.properties, { target: "_blank", rel: "noopener" })
        return [e]
      }
      if (!url || url.startsWith("/")) return [e]
      const [target, hash, heading] = split(url),
        to = target ? find(target) : ""
      if (e.children.length === 1 && textOf(e).replace(/[‘’]/g, "'") === url) e.children = [text(target || heading)] // [[Note#Heading]] without its own text
      if (to === undefined) return e.children // not published, or not written yet: plain text
      e.properties.href = to + hash
      return [e]
    },
    img(e) {
      const url = decode(String(e.properties.src ?? "")),
        given = String(e.properties.alt ?? "")
      // the description can hold a size: "400", "400x300" or "text|400"
      const [, words, w, h] = given.match(/^(?:(.*?)\|)?(\d+)(?:x(\d+))?$/) ?? [, given === url ? "" : given],
        alt = words ?? ""
      const tube = url.match(/^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/)?.[1]
      if (tube)
        return [
          el("iframe", {
            className: ["video"],
            src: `https://www.youtube-nocookie.com/embed/${tube}`,
            title: alt || "Video",
            loading: "lazy",
            allowFullScreen: true,
          }),
        ]
      const [target, hash] = split(url),
        src = outside(url) || url.startsWith("/") ? url : find(target)
      if (src === undefined) {
        warn(`nothing published is called "${target}", so it is not shown`)
        return []
      }
      if (/\.(mp4|webm|mov|ogv)$/i.test(src)) return [el("video", { src, controls: true, playsInline: true, preload: "metadata" })]
      if (/\.(mp3|wav|m4a|ogg|flac)$/i.test(src)) return [el("audio", { src, controls: true, preload: "metadata" })]
      if (/\.pdf$/i.test(src)) return [el("iframe", { className: ["pdf"], src, title: alt || "PDF", loading: "lazy" })]
      if (!outside(src) && !/\.(png|jpe?g|gif|webp|svg|avif|bmp)$/i.test(src))
        return [el("note-embed", { to: src + hash, label: alt || target })] // another note: see `embed`
      return [
        el("img", {
          src,
          alt,
          loading: "lazy",
          ...(w && { width: +w }),
          ...(h && { height: +h, style: `height:auto;aspect-ratio:${w}/${h}` }),
        }),
      ]
    },
    blockquote: (e) => [callout(e) ?? e],
    table: (e) => [el("div", { className: ["table"] }, [e])], // wide tables scroll by themselves
    td(e) {
      // a coloured dot stays next to its word
      const first = e.children[0]
      if (first?.type === "text") first.value = first.value.replace(/^(\p{Extended_Pictographic}\uFE0F?) /u, "$1\u00a0")
      return [e]
    },
  }
  for (const h of ["h1", "h2", "h3", "h4", "h5", "h6"])
    rules[h] = (e) => {
      if (!e.properties.id) {
        const id = anchor(textOf(e)),
          n = ids.get(id) ?? 0
        ids.set(id, n + 1)
        e.properties.id = n ? `${id}-${n}` : id
      }
      return [e]
    }

  const walk = (parent: Parent) => {
    parent.children = parent.children.flatMap((c) => {
      if (c.type === "comment") return []
      if (c.type !== "element" || is(c, "pre", "code")) return [c]
      walk(c)
      return rules[c.tagName]?.(c) ?? [c]
    })
    if (parent.type === "element" && WRITING.has(parent.tagName)) writing(parent)
  }
  walk(tree)
  return tree
}

// ---- inside a line of text
const WRITING = new Set("p li td th dt dd h1 h2 h3 h4 h5 h6 a em strong del span sub sup".split(" "))
const BLOCKS = ["p", "ul", "ol", "div", "pre", "blockquote", "details", "section", "table", "br", "img", "video", "audio", "iframe"] // these end their line by themselves

function writing(e: Element) {
  // a block that [[note#^id]] can point to
  const last = e.children.findLast((c) => !blank(c))
  if (last?.type === "text" && is(e, "p", "li") && !e.properties.id)
    last.value = last.value.replace(/(^|\s)\^([a-zA-Z0-9-]+)\s*$/, (_, _space, id) => {
      e.properties.id = id
      return ""
    })
  e.children = lines(marks(e.children))
  for (const c of e.children)
    if (c.type === "text") {
      c.value = c.value.replace(/->/g, "→").replace(/\( ([^\s()]{1,9}(?: [^\s()]{1,3}){0,3}) \)/g, (face) => face.replace(/ /g, "\u00a0")) // ( ^ - ^ ) stays on one line
    }
}
/** ==highlighted==, also around bold words and links */
function marks(nodes: Node[]): Node[] {
  const out: Node[] = []
  let open = -1
  nodes.forEach((n) => {
    if (n.type !== "text") return out.push(n)
    n.value.split("==").forEach((part, i, parts) => {
      if (i) {
        const before = parts[i - 1]
        if (open >= 0 && !/\s$/.test(before) && (before || i === 1)) {
          out.splice(open, 1, el("mark", {}, out.splice(open + 1)))
          open = -1
        } else {
          out.push(text("=="))
          if (/^\S/.test(part) || (!part && i === parts.length - 1)) open = out.length - 1
        }
      }
      if (part) out.push(text(part))
    })
  })
  return out
}
/** A new line in Obsidian is a new line here too. */
function lines(nodes: Node[]): Node[] {
  return nodes.flatMap((n, at) => {
    if (n.type !== "text" || !n.value.includes("\n")) return [n]
    const parts = n.value.split("\n")
    return parts.flatMap((part, i): Node[] => {
      const shown = text(i ? part.trimStart() : part)
      if (!i) return [shown]
      const before = parts.slice(0, i).join("").trim() ? null : nodes[at - 1],
        after = parts.slice(i).join("").trim() ? null : nodes[at + 1]
      const ends = (q: Node | null | undefined) => q === undefined || (q !== null && is(q, ...BLOCKS))
      return ends(before) || ends(after) ? [text("\n"), shown] : [el("br"), text("\n"), shown]
    })
  })
}

// ---- callouts: Obsidian's types, their other names, and an icon for each (Lucide, like in Obsidian)
const NAMES: Record<string, string> = {
  summary: "abstract",
  tldr: "abstract",
  hint: "tip",
  important: "tip",
  check: "success",
  done: "success",
  help: "question",
  faq: "question",
  caution: "warning",
  attention: "warning",
  fail: "failure",
  missing: "failure",
  error: "danger",
  cite: "quote",
}
const ICONS: Record<string, string> = {
  note: '<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  abstract:
    '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h6"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  todo: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  success: '<path d="M20 6 9 17l-5-5"/>',
  tip: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5"/>',
  question: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
  warning: '<path d="m21.7 18-8-14a2 2 0 0 0-3.5 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3M12 9v4M12 17h.01"/>',
  failure: '<path d="M18 6 6 18M6 6l12 12"/>',
  danger:
    '<path d="M4 14a1 1 0 0 1-.8-1.6l9.9-10.2a.5.5 0 0 1 .9.5l-1.9 6A1 1 0 0 0 13 10h7a1 1 0 0 1 .8 1.6l-9.9 10.2a.5.5 0 0 1-.9-.5l1.9-6A1 1 0 0 0 11 14z"/>',
  bug: '<path d="m8 2 1.9 1.9M14.1 3.9 16 2M9 7.1v-1a3 3 0 1 1 6 0v1M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6M12 20v-9M6 13H2M22 13h-4M3 21c0-2.1 1.7-3.9 3.8-4M17.2 17c2.1.1 3.8 1.9 3.8 4"/>',
  example: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  quote: '<path d="M3 21c3 0 7-1 7-8V5H3v7h4c0 4-1 5-4 5zM14 21c3 0 7-1 7-8V5h-7v7h4c0 4-1 5-4 5z"/>',
}

function callout(quote: Element): Element | null {
  const at = quote.children.findIndex((c) => !blank(c)),
    p = found(quote.children[at], "p"),
    first = p?.children[0]
  const sign = first?.type === "text" && first.value.match(/^\s*\[!([\w-]+)\]([+-]?)[ \t]*/)
  if (!p || first?.type !== "text" || !sign) return null
  first.value = first.value.slice(sign[0].length)
  const end = p.children.findIndex((c) => is(c, "br")),
    line = end < 0 ? p.children : p.children.slice(0, end),
    more = end < 0 ? [] : p.children.slice(end + 1)
  const said = sign[1].toLowerCase(),
    type = NAMES[said] ?? (said in ICONS ? said : "note")
  const title = line.some((c) => !blank(c)) ? line : [text(said[0].toUpperCase() + said.slice(1).replace(/-/g, " "))]
  const body = [...(more.some((c) => !blank(c)) ? [el("p", {}, more)] : []), ...quote.children.slice(at + 1)]
  const head: Node[] = [{ type: "raw", value: `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[type]}</svg>` }, el("span", {}, title)]
  const folds = sign[2] !== ""
  return el(folds ? "details" : "div", { className: ["callout"], dataCallout: type, ...(sign[2] === "+" && { open: true }) }, [
    el(folds ? "summary" : "p", { className: ["title"] }, head),
    ...(body.some((c) => !blank(c)) ? [el("div", { className: ["body"] }, body)] : []),
  ])
}

// ---- ![[Note]] and ![[Note#Heading]] and ![[Note#^block]]: another note, or a part of it, shown in place
export function embed<T extends Parent>(
  parent: T,
  page: (address: string) => { title: string; tree: Root } | undefined,
  seen: string[],
): T {
  const children = parent.children.map((c): Node => {
    if (c.type !== "element") return c
    const inside =
        is(c, "p") && c.children.filter((q) => !blank(q)).length === 1
          ? found(
              c.children.find((q) => !blank(q)),
              "note-embed",
            )
          : undefined,
      it = found(c, "note-embed") ?? inside
    if (!it) return embed(c, page, seen)
    const to = String(it.properties.to),
      [address, id] = to.split("#"),
      note = page(address),
      part = note && (id ? section(note.tree, decode(id)) : note.tree.children)
    const link = (words: string) => el("a", { href: to }, [text(words)])
    if (!inside || !part || seen.includes(address) || seen.length > 3)
      return is(c, "p") ? el("p", {}, [link(String(it.properties.label))]) : link(String(it.properties.label))
    return el("div", { className: ["embed"] }, [
      ...embed(withoutIds({ type: "root", children: part }), page, [...seen, address]).children,
      el("p", { className: ["from"] }, [link(note!.title)]),
    ])
  })
  return { ...parent, children }
}
function section(tree: Root, id: string): Node[] | undefined {
  const level = (n: Node) => (n.type === "element" && /^h[1-6]$/.test(n.tagName) ? +n.tagName[1] : 9),
    at = tree.children.findIndex((c) => level(c) < 9 && (c as Element).properties.id === id)
  if (at < 0) {
    const block = all(tree, (e) => e.properties.id === id)[0]
    return block && [block.tagName === "li" ? el("ul", {}, [block]) : block]
  }
  const end = tree.children.findIndex((c, i) => i > at && level(c) <= level(tree.children[at]))
  return tree.children.slice(at, end < 0 ? undefined : end)
}
const withoutIds = <T extends Parent>(n: T): T => ({
  ...n,
  ...("properties" in n && { properties: { ...n.properties, id: undefined } }),
  children: n.children.map((c) => (c.type === "element" ? withoutIds(c) : c)),
})

/** Minutes to read, at 200 words a minute, like the old site. */
export const minutes = (tree: Root) => Math.max(1, Math.ceil((textOf(tree, " ").match(/[\p{L}\p{N}]\S*/gu) ?? []).length / 200))

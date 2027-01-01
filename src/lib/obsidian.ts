// Obsidian's own Markdown, on both sides of the normal Markdown step: `before` runs on the note's text, `after` on the finished HTML.
// Left out on purpose: $math$ (prices like "$5 to $10" would turn into formulas) and mermaid diagrams.

export const anchor = (h: string) => "#" + h.replace(/^#+/, "").trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s/g, "-")
const kind = (href: string) => (/\.(png|jpe?g|gif|webp|svg|avif|bmp)$/i.test(href) ? "image" : /\.(mp4|webm|mov|ogv)$/i.test(href) ? "video" : /\.(mp3|wav|m4a|ogg|flac)$/i.test(href) ? "audio" : /\.pdf$/i.test(href) ? "pdf" : "note")
/** Pictures, and what else can stand in their place. The description can hold a size, like in Obsidian: "400", "400x300" or "text|400". */
const media = (html: string) => html.replace(/<img\b([^>]*?)\/?>/g, (all, a: string) => {
  const get = (n: string) => a.match(new RegExp(`\\b${n}="([^"]*)"`))?.[1] ?? "", src = get("src"), [, text, w, h] = get("alt").match(/^(?:(.*?)\|)?(\d+)(?:x(\d+))?$/) ?? [, get("alt")]
  if (!src) return all
  if (get("title") === "note") return `<span data-embed="${src}">${text}</span>` // filled in by `embed`, when every note is ready
  const tube = src.match(/^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/)?.[1]
  if (tube) return `<iframe class="video" src="https://www.youtube-nocookie.com/embed/${tube}" title="${text || "Video"}" loading="lazy" allowfullscreen></iframe>`
  switch (kind(src)) {
    case "video": return `<video src="${src}" controls playsinline preload="metadata"></video>`
    case "audio": return `<audio src="${src}" controls preload="metadata"></audio>`
    case "pdf": return `<iframe class="pdf" src="${src}" title="${text || "PDF"}" loading="lazy"></iframe>`
  }
  const size = w ? ` width="${w}"${h ? ` height="${h}" style="height:auto;aspect-ratio:${w}/${h}"` : ""}` : a.replace(/\b(src|alt|loading|decoding)="[^"]*"/g, "").replace(/\s+/g, " ").trimEnd()
  return `<img src="${src}" alt="${text ?? ""}"${size} loading="lazy">`
})

/** Runs on the text only, never inside code. */
function outsideCode(md: string, fn: (s: string) => string) {
  let out = "", at = 0
  for (const m of md.matchAll(/^[ \t>]*(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t>]*\1[`~]*[ \t]*$|(?<!`)(`+)(?!`)[^\n]*?(?<!`)\2(?!`)/gm)) { out += fn(md.slice(at, m.index)) + m[0]; at = m.index + m[0].length }
  return out + fn(md.slice(at))
}

/** `find` gives the address of a published note or file, and nothing for the others. */
export const before = (raw: string, find: (target: string) => string | undefined) => outsideCode(raw.replace(/%%[\s\S]*?%%/g, ""), (s) => s
  .replace(/(!?)\[\[([^[\]|#]+)?(#[^[\]|]+?)?(?:\\?\|([^[\]]*))?\]\]/g, (_, embed, target = "", head = "", label) => {
    target = target.replace(/\\$/, "")
    const href = target ? find(target) : "", text = label ?? (target || head.replace(/^#+\^?/, ""))
    if (href === undefined) return embed ? "" : text // not published: no link, and nothing embedded
    const to = head.startsWith("#^") ? "#" + head.slice(2) : head ? anchor(head.split("#").pop()!) : ""
    // everything that is shown in place becomes a Markdown picture first: a line of HTML here would also swallow the lines under it. `media` turns it into the real thing
    if (!embed) return `[${text}](<${href}${to}>)`
    return kind(href) === "note" ? `![${text}](<${href}${to}> "note")` : `![${label ?? ""}](<${href}>)`
  })
  .replace(/(\]\()(?![a-z]+:|\/|#|<)([^)\s]+)(\))/gi, (m, a, t, z) => { // [text](file.md) and [text](assets/file.pdf)
    const [p, h] = decodeURI(t).split("#"), href = find(p) ?? find(p.split("/").pop()!)
    return href ? a + href + (h ? anchor(h) : "") + z : m
  })
  .replace(/==(?=\S)([^=\n]+)==/g, "<mark>$1</mark>")
  .replace(/[ \t]\^([a-zA-Z0-9-]+)[ \t]*$/gm, '<span id="$1"></span>')) // a block that [[note#^id]] can point to

// Obsidian's callouts: its types, their other names, and an icon for each (Lucide, like in Obsidian)
const NAMES: Record<string, string> = { summary: "abstract", tldr: "abstract", hint: "tip", important: "tip", check: "success", done: "success", help: "question", faq: "question", caution: "warning", attention: "warning", fail: "failure", missing: "failure", error: "danger", cite: "quote" }
const ICONS: Record<string, string> = {
  note: '<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>', abstract: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h6"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>', todo: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>', success: '<path d="M20 6 9 17l-5-5"/>',
  tip: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5"/>',
  question: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>', warning: '<path d="m21.7 18-8-14a2 2 0 0 0-3.5 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3M12 9v4M12 17h.01"/>',
  failure: '<path d="M18 6 6 18M6 6l12 12"/>', danger: '<path d="M4 14a1 1 0 0 1-.8-1.6l9.9-10.2a.5.5 0 0 1 .9.5l-1.9 6A1 1 0 0 0 13 10h7a1 1 0 0 1 .8 1.6l-9.9 10.2a.5.5 0 0 1-.9-.5l1.9-6A1 1 0 0 0 11 14z"/>',
  bug: '<path d="m8 2 1.9 1.9M14.1 3.9 16 2M9 7.1v-1a3 3 0 1 1 6 0v1M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6M12 20v-9M6 13H2M22 13h-4M3 21c0-2.1 1.7-3.9 3.8-4M17.2 17c2.1.1 3.8 1.9 3.8 4"/>',
  example: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', quote: '<path d="M3 21c3 0 7-1 7-8V5H3v7h4c0 4-1 5-4 5zM14 21c3 0 7-1 7-8V5h-7v7h4c0 4-1 5-4 5z"/>',
}
function callout(inner: string) {
  const m = inner.match(/^\s*<p>\[!([\w-]+)\]([+-]?)[ \t]*([^\n]*?)(?:<br\s*\/?>)?[ \t]*(?:\n([\s\S]*?))?<\/p>/); if (!m) return null
  const said = m[1].toLowerCase(), type = NAMES[said] ?? (ICONS[said] ? said : "note"), title = m[3].trim() || said[0].toUpperCase() + said.slice(1).replace(/-/g, " ")
  const body = (m[4]?.trim() ? `<p>${m[4]}</p>` : "") + inner.slice(m[0].length), head = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[type]}</svg><span>${title}</span>`
  const has = body.trim() ? `<div class="body">${body}</div>` : ""
  return m[2] ? `<details class="callout" data-callout="${type}"${m[2] === "+" ? " open" : ""}><summary class="title">${head}</summary>${has}</details>`
    : `<div class="callout" data-callout="${type}"><p class="title">${head}</p>${has}</div>`
}

export function after(html: string) {
  // callouts can sit inside each other, so the innermost quotes go first
  const stack = [""]
  for (const part of html.split(/(<blockquote>|<\/blockquote>)/)) {
    if (part === "<blockquote>") stack.push("")
    else if (part === "</blockquote>" && stack.length > 1) { const inner = stack.pop()!; stack[stack.length - 1] += callout(inner) ?? `<blockquote>${inner}</blockquote>` }
    else stack[stack.length - 1] += part
  }
  return media(stack.join("")).split(/(<pre[\s\S]*?<\/pre>)/).map((s, i) => (i % 2 ? s : s
    // a new line in Obsidian is a new line here too
    .replace(/(<(p|li|td|dd)(?: [^>]*)?>)((?:(?!<\/?(?:p|li|ul|ol|d[ltd]|div|table|thead|tbody|t[rdh]|pre|blockquote|details|section|h[1-6]|hr)\b)[\s\S])*)/g, (_, open, _tag, text) => open + text.replace(/(\S)[ \t]*\n(?=[ \t]*\S)/g, (m: string, c: string, at: number) => (/<br\s*\/?>$/.test(text.slice(0, at + 1)) ? m : `${c}<br>\n`)))
    .replace(/(<img[^>]*>|<\/(?:video|audio|iframe)>)<br>/g, "$1") // these already end their line
    .replace(/>[^<]+/g, (t) => t.replace(/-&gt;/g, "→").replace(/\( ([^\s()]{1,9}(?: [^\s()]{1,3}){0,3}) \)/g, (k) => k.replace(/ /g, "\u00a0"))) // arrows, like on the old site, and ( ^ - ^ ) stays on one line
    .replace(/(<td[^>]*>\p{Extended_Pictographic}\uFE0F?) /gu, "$1\u00a0") // so does a coloured dot and its word
    .replace(/<table>[\s\S]*?<\/table>/g, '<div class="table">$&</div>')
    .replace(/<a href="https?:\/\/(?!avelouk\.com)/g, (m) => m.replace("<a ", '<a target="_blank" rel="noopener" ')))).join("")
}

/** ![[Note]] and ![[Note#Heading]]: shows that note's text in place. `page` gives a finished note by its address. */
export function embed(html: string, page: (href: string) => { title: string; html: string } | undefined, seen: string[] = []): string {
  return html.replace(/(<p>)?<span data-embed="([^"]*)">([^<]*)<\/span>(<\/p>)?/g, (_, open, to, text, close) => {
    const [href, head] = to.split("#"), note = page(href), alone = open && close, link = `<a href="${to}">${text}</a>`
    if (!note || !alone || seen.includes(href) || seen.length > 3) return (open ?? "") + link + (close ?? "")
    let part = note.html
    if (head) {
      const at = [...part.matchAll(/<h([1-6])[^>]*\bid="([^"]+)"/g)], i = at.findIndex((m) => m[2] === decodeURIComponent(head)); if (i < 0) return open + link + close
      part = part.slice(at[i].index, at.slice(i + 1).find((m) => m[1] <= at[i][1])?.index)
    }
    return `<div class="embed">${embed(part.replace(/ id="[^"]*"/g, ""), page, [...seen, href])}<p class="from"><a href="${to}">${note.title}</a></p></div>`
  })
}

/** Minutes to read, at 200 words a minute, like the old site. */
export const minutes = (html: string) => Math.max(1, Math.ceil((html.replace(/<(style|script|svg)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").match(/[\p{L}\p{N}][^\s]*/gu) ?? []).length / 200))

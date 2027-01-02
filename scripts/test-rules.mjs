// Builds the site from a copy of content/ with traps added, and checks that nothing private gets out.
import { randomBytes } from "node:crypto"
import sharp from "sharp"
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rules-")),
  repo = path.join(tmp, "repo"),
  C = path.join(repo, "content"),
  out = path.join(tmp, "out")
const put = (f, s) => {
  const p = path.join(C, f)
  fs.mkdirSync(path.dirname(p), { recursive: true })
  fs.writeFileSync(p, s)
}
const failed = [],
  check = (ok, what) => {
    if (!ok) failed.push(what)
  }
try {
  fs.cpSync(process.env.CONTENT_DIR ?? "content", C, { recursive: true })
  fs.copyFileSync(".gitignore", path.join(repo, ".gitignore"))
  const hide = { true: "true", quoted: '"true"', yes: "yes", False: '"false"' }
  for (const [n, v] of Object.entries(hide))
    put(`Rules/draft ${n}.md`, `---\ntitle: LEAK title\ndraft: ${v}\ntags: [leaktag]\naliases: [leakalias]\n---\nLEAK draft ${n}`)
  for (const d of ["private", "templates", "Rules/private", ".obsidian", ".hidden", "Rules/public"]) {
    put(`${d}/note.md`, "LEAK folder")
    put(`${d}/leakfile.txt`, "LEAK file")
  }
  put("Rules/.vscode/leakfile.txt", "LEAK")
  put(".env", "LEAK")
  // a heavy animation, two frames of noise
  const noise = { raw: { width: 300, height: 600, channels: 3, pageHeight: 300 } }
  put(
    "Rules/moving.webp",
    await sharp(randomBytes(300 * 600 * 3), noise)
      .webp({ quality: 100 })
      .toBuffer(),
  )
  put("Rules/Moving.md", "![[moving.webp]]")
  put(
    "Rules/Open note.md",
    `---\ntitle: Open\ntags: one, two\naliases:\n  - Old name\npermalink: short\n---
Before %%LEAK inline%% after.\n\n%%\nLEAK block\n%%\n\n==bright== and [[draft yes|LINKTEXT]] and [[Second#A part!|jump]] and [file](Second.md) and [out](https://example.com).\n\n![[draft yes]]\n\n\`[[Second]] ==raw==\`\n`,
  )
  put("Rules/Second.md", "Intro\n\n## A part!\nText ^block\n\n## After\nTail")
  fs.copyFileSync("scripts/everything.md", path.join(C, "Rules/Everything.md"))
  put("Rules/Sub/_index.md", "Folder page")
  // a project that stands in the house becomes a draft
  const kindle = path.join(C, "Projects/Kindle dashboard.md")
  fs.writeFileSync(kindle, fs.readFileSync(kindle, "utf8").replace("---\n", "---\ndraft: true\n"))
  execFileSync("git", ["init", "-q"], { cwd: repo })
  execFileSync("git", ["add", "-f", "content/Rules/public/leakfile.txt"], { cwd: repo }) // tracked, but ignored
  const build = (to) =>
    execFileSync("npx", ["astro", "build", "--outDir", to], {
      env: { ...process.env, CONTENT_DIR: C, ASTRO_CACHE: path.join(tmp, "cache") },
      stdio: ["ignore", "pipe", "pipe"],
      encoding: "utf8",
    })
  build(out)

  const files = fs
    .readdirSync(out, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => path.relative(out, path.join(e.parentPath, e.name)))
  for (const f of files) {
    check(!/leak|draft|private|templates|(^|\/)\./i.test(f), `published file: ${f}`)
    if (/\.(html|xml|js|css|txt|json)$/.test(f))
      check(!/LEAK|leaktag|leakalias/.test(fs.readFileSync(path.join(out, f), "utf8")), `hidden text in ${f}`)
  }
  const read = (f) => (fs.existsSync(path.join(out, f)) ? fs.readFileSync(path.join(out, f), "utf8") : (check(false, `missing: ${f}`), ""))
  const open = read("Rules/Open-note.html")
  check(open.includes("<mark>bright</mark>"), "highlight")
  check(/LINKTEXT/.test(open) && !/>LINKTEXT<\/a>/.test(open), "link to a draft becomes plain text")
  check(open.includes('href="/Rules/Second#a-part"'), "link to a heading")
  check(read("Rules/Second.html").includes('id="a-part"'), "heading id")
  check(open.includes('<a href="/Rules/Second">file</a>'), "markdown link to a note")
  check(/<a (?=[^>]*target="_blank")[^>]*href="https:\/\/example\.com/.test(open), "external links open in a new tab")
  check(open.includes("[[Second]] ==raw=="), "code is left alone")
  // every Obsidian feature, in one note
  const all = read("Rules/Everything.html"),
    has = (what, ...parts) => parts.forEach((p) => check(typeof p === "string" ? all.includes(p) : p.test(all), `Obsidian: ${what} (${p})`))
  has("dates and reading time", 'datetime="2024-02-06"', 'datetime="2024-05-20"', /\d min read/)
  has("summary", 'name="description" content="A summary from the note')
  has(
    "line breaks",
    /<code>inline code<\/code>\.<br>\nSecond line, right under it\.\s*<br ?\/?>\nKaomoji stay whole \(\u00a0ˇ෴ˇ\u00a0\), \(\u00a0\^\u00a0-\u00a0\^\u00a0\), and arrows → work\.\s*<br ?\/?>\nThird/,
  )
  has("prices", "$5 a month, or $25-30")
  has(
    "links",
    'href="/Rules/Second">with its own text',
    'href="/Rules/Second#a-part">',
    'href="#lists">',
    'href="/Rules/Second#block">',
    /, not written yet,/,
  )
  check(read("Rules/Second.html").includes('id="block"'), "block id")
  has(
    "callouts",
    'data-callout="info"',
    "<span>Info</span>",
    "<span>With a <em>title</em></span>",
    /<details class="callout" data-callout="warning"><summary/,
    /data-callout="question" open/,
    /data-callout="question"[\s\S]*data-callout="success"[\s\S]*<\/details>/,
    /data-callout="danger"><p class="title">[^\n]*<\/p><\/div>/,
    /data-callout="example">[\s\S]*?<table>/,
  )
  check(!/<\/t[dhr]><br>|<\/?t(able|head|body|r)><br>/.test(all), "line breaks between table cells")
  has("normal quotes", /<blockquote>\s*<p>A normal quote,<br>/)
  check(!/\[!\w+\]/.test(all), "a callout is left as text")
  has("text right under a picture", /Right under a picture, with a <a href="\/Rules\/Second">link<\/a>/, />And a heading<\/h3>/)
  has(
    "pictures",
    /alt=""[^>]* width="300" height="\d+"/,
    /<img(?=[^>]* height="120")[^>]* width="200"/,
    'alt="A described picture"',
    /alt="described"[^>]* width="150" height=/,
    "youtube-nocookie.com/embed/wiSQ2tc98Yo",
    'class="pdf" src="/assets/Karen_Galstyan_resume.pdf"',
  )
  check(/src="\/Rules\/moving\.webp"[^>]* width="300" height="300"/.test(read("Rules/Moving.html")), "an animation stands still")
  check(!all.includes("Not there"), "a missing picture")
  check((all.match(/class="embed"/g) ?? []).length === 2 && (all.match(/>Tail</g) ?? []).length === 1, "notes shown inside a note")
  check(!/data-embed|\[\[(?!Second\]\] ==raw)/.test(all.replace(/<[^>]+>/g, "")), "raw [[links]]")
  has("lists, tables, footnotes", 'type="checkbox"', />a link<\/a><\/td>/, "footnote")
  check(!all.includes("hidden%%") && !all.includes("%%"), "comments")
  for (const f of ["Rules/Old-name.html", "short.html", "tags/one.html", "tags/two.html", "Rules/index.html", "Projects/index.html"])
    check(read(f).includes('http-equiv="refresh"'), `redirect: ${f}`)
  check(
    read("Rules/Sub.html").includes("Folder page") && read("Rules/Sub/index.html").includes("url=/Rules/Sub"),
    "folder page from _index.md",
  )
  const home = read("index.html")
  check(!home.includes("Kindle dashboard"), "a drafted project leaves the house")
  check(home.includes("Something of Isaac"), "other projects stay")
  for (const f of ["maps/privacy-policy.html", "something-of-isaac/index.html", "assets/Karen_Galstyan_resume.pdf"])
    check(fs.existsSync(path.join(out, f)), `missing: ${f}`)

  const css = [...open.matchAll(/href="(\/_astro\/[^"]+\.css)"/g)].map(([, f]) => read(f.slice(1))).join("")
  check(/\.meta span ?\+ ?span:{1,2}before/.test(css), "the dots between the dates and the reading time")

  // every link and picture on our own pages leads somewhere
  const there = new Set(files.map((f) => "/" + f.replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, "")))
  files.forEach((f) => there.add("/" + f))
  for (const f of files.filter((f) => f.endsWith(".html") && !/^(maps|something-of-isaac)\//.test(f)))
    for (const [, url] of read(f).matchAll(/ (?:href|src)="(\/[^"#?]*)/g))
      if (!url.startsWith("//")) check(there.has(decodeURI(url)), `"${url}" on the page ${f} leads nowhere`)

  // a note that can't be read stops the deploy and says which one it is; the live site then stays as it was
  put("Rules/Broken.md", '---\ntitle: "never closed\n---\ntext')
  let said = ""
  try {
    build(path.join(tmp, "out2"))
  } catch (e) {
    said = String(e.stdout) + e.stderr
  }
  check(said.includes('"Rules/Broken.md": its properties'), "a broken note has to stop the build and name itself")
} catch (e) {
  failed.push(String(e.stderr || e.stdout || e))
} finally {
  fs.rmSync(tmp, { recursive: true, force: true })
}
if (failed.length) {
  console.error("Publishing rules FAILED:\n- " + failed.join("\n- "))
  process.exit(1)
}
console.log("Publishing rules OK: drafts, excluded folders, ignored files and comments stay out")

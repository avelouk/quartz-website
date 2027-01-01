// Builds the site from a copy of content/ with traps added, and checks that nothing private gets out.
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rules-")), repo = path.join(tmp, "repo"), C = path.join(repo, "content"), out = path.join(tmp, "out")
const put = (f, s) => { const p = path.join(C, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s) }
const failed = [], check = (ok, what) => { if (!ok) failed.push(what) }
try {
  fs.cpSync(process.env.CONTENT_DIR ?? "content", C, { recursive: true })
  fs.copyFileSync(".gitignore", path.join(repo, ".gitignore"))
  const hide = { "true": "true", quoted: '"true"', yes: "yes", False: '"false"' }
  for (const [n, v] of Object.entries(hide)) put(`Rules/draft ${n}.md`, `---\ntitle: LEAK title\ndraft: ${v}\ntags: [leaktag]\naliases: [leakalias]\n---\nLEAK draft ${n}`)
  for (const d of ["private", "templates", "Rules/private", ".obsidian", ".hidden", "Rules/public"]) { put(`${d}/note.md`, "LEAK folder"); put(`${d}/leakfile.txt`, "LEAK file") }
  put("Rules/.vscode/leakfile.txt", "LEAK"); put(".env", "LEAK")
  put("Rules/Open note.md", `---\ntitle: Open\ntags: one, two\naliases:\n  - Old name\npermalink: short\n---
Before %%LEAK inline%% after.\n\n%%\nLEAK block\n%%\n\n==bright== and [[draft yes|LINKTEXT]] and [[Second#A part!|jump]] and [file](Second.md) and [out](https://example.com).\n\n![[draft yes]]\n\n\`[[Second]] ==raw==\`\n`)
  put("Rules/Second.md", "## A part!\nText"); put("Rules/Sub/_index.md", "Folder page")
  // a project that stands in the house becomes a draft
  const kindle = path.join(C, "Projects/Kindle dashboard.md"); fs.writeFileSync(kindle, fs.readFileSync(kindle, "utf8").replace("---\n", "---\ndraft: true\n"))
  execFileSync("git", ["init", "-q"], { cwd: repo })
  execFileSync("git", ["add", "-f", "content/Rules/public/leakfile.txt"], { cwd: repo }) // tracked, but ignored
  execFileSync("npx", ["astro", "build", "--outDir", out], { env: { ...process.env, CONTENT_DIR: C, ASTRO_CACHE: path.join(tmp, "cache") }, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8" })

  const files = fs.readdirSync(out, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.relative(out, path.join(e.parentPath, e.name)))
  for (const f of files) {
    check(!/leak|draft|private|templates|(^|\/)\./i.test(f), `published file: ${f}`)
    if (/\.(html|xml|js|css|txt|json)$/.test(f)) check(!/LEAK|leaktag|leakalias/.test(fs.readFileSync(path.join(out, f), "utf8")), `hidden text in ${f}`)
  }
  const read = (f) => (fs.existsSync(path.join(out, f)) ? fs.readFileSync(path.join(out, f), "utf8") : (check(false, `missing: ${f}`), ""))
  const open = read("Rules/Open-note.html")
  check(open.includes("<mark>bright</mark>"), "highlight"); check(/LINKTEXT/.test(open) && !/>LINKTEXT<\/a>/.test(open), "link to a draft becomes plain text")
  check(open.includes('href="/Rules/Second#a-part"'), "link to a heading"); check(read("Rules/Second.html").includes('id="a-part"'), "heading id")
  check(open.includes('<a href="/Rules/Second">file</a>'), "markdown link to a note"); check(/target="_blank"[^>]*href="https:\/\/example\.com/.test(open), "external links open in a new tab")
  check(open.includes("[[Second]] ==raw=="), "code is left alone")
  for (const f of ["Rules/Old-name.html", "short.html", "tags/one.html", "tags/two.html", "Rules/index.html", "Projects/index.html"]) check(read(f).includes("http-equiv=\"refresh\""), `redirect: ${f}`)
  check(read("Rules/Sub.html").includes("Folder page") && read("Rules/Sub/index.html").includes("url=/Rules/Sub"), "folder page from _index.md")
  const home = read("index.html"); check(!home.includes("Kindle dashboard"), "a drafted project leaves the house"); check(home.includes("Something of Isaac"), "other projects stay")
  for (const f of ["maps/privacy-policy.html", "something-of-isaac/index.html", "assets/Karen_Galstyan_resume.pdf"]) check(fs.existsSync(path.join(out, f)), `missing: ${f}`)
} catch (e) { failed.push(String(e.stderr || e.stdout || e)) } finally { fs.rmSync(tmp, { recursive: true, force: true }) }
if (failed.length) { console.error("Publishing rules FAILED:\n- " + failed.join("\n- ")); process.exit(1) }
console.log("Publishing rules OK: drafts, excluded folders, ignored files and comments stay out")

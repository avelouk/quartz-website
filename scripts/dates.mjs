// When each project's own code or files last changed, for "Last updated" on its card. Runs with npm run dev, or by hand: npm run dates
// The website's server can't see these folders, so the result is saved in src/house/dates.json. Folders missing on this computer keep their old date.
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
const HOME = os.homedir(), OUT = "src/house/dates.json"
const REPOS = { i2maps: "instinct-nav", i2next: "instinct-nav", interior: "apartment-walkthrough", kindle: "kindle-dashboard", isaac: "something-of-isaac", garmin: "garmin-sync-obsidian", grocery: "grocery-agent" }
const dates = JSON.parse(fs.readFileSync(OUT, "utf8"))
for (const [id, repo] of Object.entries(REPOS)) {
  try { const d = execFileSync("git", ["log", "-1", "--all", "--format=%cs"], { cwd: path.join(HOME, "code", repo), encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); if (d) dates[id] = d } catch {}
}
try { // the drawing log has one note per day
  const day = fs.readdirSync(path.join(HOME, "Brain/drawing")).map((f) => f.match(/^(\d{4}-\d\d-\d\d)\.md$/)?.[1]).filter(Boolean).sort().at(-1); if (day) dates.drawing = day
} catch {}
try { // the family tree isn't in git: its newest note
  const dir = path.join(HOME, "Brain/Family Tree"), t = Math.max(...fs.readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => +fs.statSync(path.join(dir, f)).mtime))
  if (Number.isFinite(t)) dates.familytree = new Date(t).toLocaleDateString("sv")
} catch {}
fs.writeFileSync(OUT, JSON.stringify(dates, null, 2) + "\n")

// When each project's own code or files were started and last changed, for the dates on its card. Runs with npm run dev, or by hand: npm run dates
// The website's server can't see these folders, so the result is saved in src/house/dates.json. Folders missing on this computer keep their old date.
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
const HOME = os.homedir(), OUT = "src/house/dates.json"
const REPOS = { i2maps: "instinct-nav", i2next: "instinct-nav", interior: "apartment-walkthrough", kindle: "kindle-dashboard", isaac: "something-of-isaac", garmin: "garmin-sync-obsidian", grocery: "grocery-agent" }
const dates = JSON.parse(fs.readFileSync(OUT, "utf8"))
for (const [id, repo] of Object.entries(REPOS)) {
  try { const days = execFileSync("git", ["log", "--all", "--format=%cs"], { cwd: path.join(HOME, "code", repo), encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim().split("\n").sort(), d = days.at(-1), first = days[0]; if (d) dates[id] = { created: first, updated: d } } catch {}
}
try { // the drawing log has one note per day
  const day = fs.readdirSync(path.join(HOME, "Brain/drawing")).map((f) => f.match(/^(\d{4}-\d\d-\d\d)\.md$/)?.[1]).filter(Boolean).sort(); if (day.length) dates.drawing = { created: day[0], updated: day.at(-1) }
} catch {}
try { // the family tree isn't in git: its oldest and newest note
  const dir = path.join(HOME, "Brain/Family Tree"), all = fs.readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => fs.statSync(path.join(dir, f))), day = (t) => new Date(t).toLocaleDateString("sv")
  if (all.length) dates.familytree = { created: day(Math.min(...all.map((s) => +s.birthtime))), updated: day(Math.max(...all.map((s) => +s.mtime))) }
} catch {}
fs.writeFileSync(OUT, JSON.stringify(dates, null, 2) + "\n")

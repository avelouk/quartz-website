// Placeholder models, all built from simple shapes. Each one stands on y = 0 and faces the viewer (+z).
// To swap in a Blender model later, replace the function for that id.
import * as T from "three"
import { paint } from "./colors"
import { INK, Kit } from "./ink"

const D = 0 // the objects of the workplace stand on the long desk
/** A phone or tablet with rounded corners and something drawn on its screen. `cam` is where the camera sits, as on iPhone ("pill") or Android ("dot"). */
type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void
const device = (k: Kit, x: number, y: number, z: number, w: number, h: number, turn: number, draw: Draw, cam: "pill" | "dot" | "" = "", every = 0, lean = 0, deep = .03) => {
  // turned to the side first, then leaned back around its own bottom edge
  const q = new T.Quaternion().setFromEuler(new T.Euler(-lean, turn, 0, "YXZ")), e = new T.Euler().setFromQuaternion(q), spin: [number, number, number] = [e.x, e.y, e.z], mid = new T.Vector3(0, h / 2, deep + .008).applyQuaternion(q)
  const rim = .05, R = .08, body: [number, number][] = [[1, 0, 0], [1, 1, 90], [0, 1, 180], [0, 0, 270]].flatMap(([a, b, from]) => [-90, -75, -60, -45, -30, -15, 0].map((e): [number, number] => { const q = (from + e) * Math.PI / 180; return [(a ? w / 2 - R : R - w / 2) + Math.cos(q) * R, (b ? h - R : R) + Math.sin(q) * R] }))
  k.card(body, deep, "#2b2646", x, y, z, { r: spin })
  k.screen(w - rim, h - rim, x + mid.x, y + mid.y - (h - rim) / 2, z + mid.z, (c, a, b) => {
    c.clearRect(0, 0, a, b); c.save(); c.beginPath(); c.roundRect(0, 0, a, b, a * .07); c.clip(); draw(c, a, b); c.restore()
    c.fillStyle = "#23263a"; if (cam) { c.beginPath(); if (cam === "pill") c.roundRect(a * .36, b * .025, a * .28, b * .035, b); else c.arc(a / 2, b * .045, a * .035, 0, 7); c.fill() }
  }, { r: spin, clear: true, px: 420, every, glow: true })
}
const fill = (c: CanvasRenderingContext2D, q: string, x: number, y: number, w: number, h: number, round = 0) => { c.fillStyle = q; c.beginPath(); c.roundRect(x, y, w, h, round); c.fill() }
const dot = (c: CanvasRenderingContext2D, q: string, x: number, y: number, r: number) => { c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
const poly = (c: CanvasRenderingContext2D, q: string, pts: number[][]) => { c.fillStyle = q; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill() }
const label = (c: CanvasRenderingContext2D, q: string, text: string, x: number, y: number, size: number, font = '"Google Sans Flex Variable", sans-serif', align: CanvasTextAlign = "center") => { c.fillStyle = q; c.font = `700 ${size}px ${font}`; c.textAlign = align; c.textBaseline = "middle"; c.fillText(text, x, y) }
/** Sunset over mountains: the photo in the editor. */
const photo = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip()
  fill(c, "#f7c0b4", x, y, w, h); fill(c, "#f9d9b0", x, y + h * .4, w, h * .6); dot(c, "#f2c768", x + w * .56, y + h * .46, h * .17)
  poly(c, "#a99bdc", [[x, y + h * .75], [x + w * .22, y + h * .4], [x + w * .42, y + h * .7], [x + w * .7, y + h * .34], [x + w, y + h * .72], [x + w, y + h], [x, y + h]])
  fill(c, "#7f9fd6", x, y + h * .78, w, h * .3); c.restore()
}
/** The home app: a listing with its photo, price and button. */
const listing: Draw = (c, w, h) => {
  fill(c, "#ffffff", 0, 0, w, h); fill(c, "#cfe0f7", 0, 0, w, h * .47); fill(c, "#a5c383", 0, h * .39, w, h * .08)
  fill(c, "#fff", w * .27, h * .24, w * .46, h * .17); poly(c, "#5f7fc2", [[w * .2, h * .25], [w * .5, h * .12], [w * .8, h * .25]]); fill(c, "#e0876a", w * .45, h * .31, w * .1, h * .1)
  label(c, "#23263a", "$850K", w * .08, h * .56, h * .085, undefined, "left"); fill(c, "#c9cde0", w * .08, h * .64, w * .7, h * .03, 9); fill(c, "#c9cde0", w * .08, h * .7, w * .5, h * .03, 9)
  fill(c, "#23263a", w * .08, h * .81, w * .84, h * .11, h); label(c, "#fff", "Tour", w / 2, h * .868, h * .055)
}
const star = (n: number, r1: number, r2: number): [number, number][] => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + (i / n) * Math.PI, r = i % 2 ? r1 : r2; return [Math.cos(a) * r, Math.sin(a) * r] })
const heart: [number, number][] = [[0, -.24], [.26, .02], [.27, .16], [.18, .25], [.07, .23], [0, .13], [-.07, .23], [-.18, .25], [-.27, .16], [-.26, .02]]
const words = (bg: string, fg: string, font: number, lines: string[]) => (c: CanvasRenderingContext2D, w: number, h: number) => {
  c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.font = `700 ${font}px "Google Sans Flex Variable", sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"
  lines.forEach((t, i) => c.fillText(t, w / 2, h / 2 + (i - (lines.length - 1) / 2) * font * 1.1))
}
/** Code or a terminal: one row per line, [text, colour] pieces. */
const term = (title: string, rows: [string, string][][], font: number) => (c: CanvasRenderingContext2D, w: number, h: number) => {
  c.fillStyle = "#23263a"; c.fillRect(0, 0, w, h); c.fillStyle = "#3a3e58"; c.fillRect(0, 0, w, font * 1.7)
  ;["#d97264", "#f2c768", "#a5c383"].forEach((q, i) => { c.fillStyle = q; c.beginPath(); c.arc(font * (1 + i * 1.1), font * .85, font * .32, 0, 7); c.fill() })
  c.font = `600 ${font}px ui-monospace, Menlo, monospace`; c.textBaseline = "top"
  c.fillStyle = "#b9bed6"; c.textAlign = "center"; c.fillText(title, w / 2, font * .35); c.textAlign = "left"
  rows.forEach((r, i) => { let x = font * .8; for (const [t, q] of r) { c.fillStyle = q; c.fillText(t, x, font * (2.3 + i * 1.45)); x += c.measureText(t).width } })
}
/** Pixel art: one letter per pixel, looked up in the colours. */
const sprite = (c: CanvasRenderingContext2D, px: number, x: number, y: number, rows: string[], colors: Record<string, string>) =>
  rows.forEach((row, j) => [...row].forEach((q, i) => { if (colors[q]) { c.fillStyle = colors[q]; c.fillRect((x + i) * px, (y + j) * px, px + .6, px + .6) } }))
/** My setup on the big screen: a terminal on the left, Obsidian on the right. Lines stand in for text. */
const setup: Draw = (c, w, h) => {
  const rnd = (i: number) => { const q = Math.sin(i * 91.7) * 43758.5; return q - Math.floor(q) }, u = h / 100, vio = "#9384cf", ink = "#4a4e68", soft = "#c4c7d6"
  const bar = (q: string, x: number, y: number, len: number, t = 1.5) => fill(c, q, x, y * u, len, t * u, t * u / 2)
  const lights = (x: number) => ["#d97264", "#f2c768", "#a5c383"].forEach((q, i) => dot(c, q, x + i * 3.4 * u, 3.6 * u, 1.1 * u))
  // terminal
  const t = w * .33; fill(c, "#23263a", 0, 0, t, h); fill(c, "#3a3e58", 0, 0, t, 7 * u); lights(3.5 * u)
  let y = 12
  ;[3, 2, 1, 4, 2].forEach((n, b) => {
    dot(c, b % 2 ? "#a4d1a2" : "#eef0fa", 3.5 * u, (y + .8) * u, .9 * u)
    for (let i = 0; i < n; i++, y += 3.6) bar(i || b % 2 ? "#aeb4cf" : "#eef0fa", 6.5 * u, y, (t - 10 * u) * (i === n - 1 ? .35 + rnd(b) * .3 : .8 + rnd(b * 7 + i) * .2))
    if (b === 2) { y += 1.5; fill(c, "#343852", 0, (y - 1.4) * u, t, 4.4 * u); bar("#f2c768", 2.8 * u, y, 1.5 * u); bar("#eef0fa", 6.5 * u, y, t * .5); y += 4 }
    y += 3
  })
  fill(c, "#555a78", 2.5 * u, 80 * u, t - 5 * u, .4 * u); bar("#f2c768", 2.8 * u, 83, 1.5 * u); fill(c, "#eef0fa", 6.5 * u, 82.2 * u, 1.6 * u, 3 * u); fill(c, "#555a78", 2.5 * u, 88 * u, t - 5 * u, .4 * u)
  ;[["#9cc3dd", .16], ["#f2c768", .2], ["#a4d1a2", .24], [vio, .16]].reduce((x, [q, l]) => { bar(q as string, x, 92, (l as number) * t); return x + (l as number) * t + 2 * u }, 2.8 * u)
  // Obsidian: the home note in the sidebar
  const a = w * .51, b = w * .84; fill(c, "#f0f1f6", t, 0, w - t, h); fill(c, "#ffffff", a, 7 * u, b - a, h); lights(t + 3.5 * u)
  for (const x of [a, b]) fill(c, "#dcdee8", x, 0, .4 * u, h); fill(c, "#dcdee8", t, 7 * u, w - t, .4 * u)
  const s = t + 4 * u, sw = a - s - 4 * u
  bar(ink, s, 13, sw * .8, 3); fill(c, vio, s, 20 * u, sw * .42, 6 * u, 1.2 * u); bar("#fff", s + 2 * u, 22.3, sw * .42 - 4 * u); bar(ink, s, 33, sw * .6, 2.6); fill(c, soft, s, 38.5 * u, sw, .4 * u)
  for (let i = 0; i < 11; i++) { const done = [0, 1, 4, 7, 9].includes(i), v = 43 + i * 4.8; c.beginPath(); c.roundRect(s, v * u, 2.6 * u, 2.6 * u, .6 * u); c.fillStyle = done ? vio : "#fff"; c.fill(); if (!done) { c.strokeStyle = soft; c.lineWidth = .4 * u; c.stroke() } bar(done ? soft : i % 3 === 2 ? vio : "#8d91a8", s + 4.6 * u, v + .6, (sw - 4.6 * u) * (.5 + rnd(i + 40) * .5)) }
  // a note, with its tag and a table
  const n = a + 7 * u, nw = b - n - 7 * u
  bar(ink, n, 15, nw * .62, 3.6); fill(c, "#e7e2f7", n, 23 * u, nw * .17, 4 * u, 2 * u); bar(vio, n + 1.6 * u, 24.3, nw * .17 - 3.2 * u)
  for (let i = 0; i < 4; i++) bar("#8d91a8", n, 32 + i * 3.8, nw * (i === 3 ? .45 : .88 + rnd(i + 9) * .12))
  bar(ink, n, 51, nw * .25, 2.8)
  for (let r = 0; r <= 5; r++) fill(c, soft, n, (57 + r * 6.4) * u, nw, .35 * u); for (const f of [0, .24, .5, .7, 1]) fill(c, soft, n + nw * f, 57 * u, .35 * u, 32 * u)
  for (let r = 0; r < 5; r++) [.02, .26, .52, .72].forEach((f, k) => { if (r || k) bar(!r ? ink : k ? "#a9adc0" : vio, n + nw * f + u, 59.5 + r * 6.4, nw * [.14, .13, .1, .18][k]) })
  // the calendar
  const d = b + 3.5 * u, step = (w - d - 2.5 * u) / 7
  bar(ink, d, 13, step * 2, 2.8); bar(vio, d + step * 2.4, 13, step * 2, 2.8)
  for (let i = 0; i < 35; i++) dot(c, i < 2 || i > 31 ? "#d8dae5" : i === 18 ? vio : "#8d91a8", d + (i % 7 + .5) * step, (23 + Math.floor(i / 7) * 5) * u, (i === 18 ? 1.3 : .75) * u)
}
/** VS Code on the laptop: files, a tab, code as colored bars, and the terminal. Nothing to read. */
const editor: Draw = (c, w, h) => {
  const u = h / 100, rnd = (i: number) => { const q = Math.sin(i * 57.3) * 43758.5; return q - Math.floor(q) }, side = 9 * u, files = 38 * u
  const bar = (q: string, x: number, y: number, len: number) => fill(c, q, x, y * u, len, 1.9 * u, u)
  fill(c, "#1f2233", 0, 0, w, h); fill(c, "#343852", 0, 0, side, h); fill(c, "#292d42", side, 0, files - side, h)
  for (let i = 0; i < 5; i++) fill(c, i ? "#6f7492" : "#eef0fa", 2.6 * u, (9 + i * 9) * u, 3.8 * u, 3.8 * u, .9 * u) // the icons on the left
  fill(c, "#3d4260", side, 24.4 * u, files - side, 5 * u)
  for (let i = 0; i < 12; i++) { const inset = [0, 1, 1, 2, 2, 2, 1, 1, 0, 1, 1, 0][i] * 2.4 * u; dot(c, ["#f2c768", "#9cc3dd", "#a4d1a2"][i % 3], side + 3.4 * u + inset, (11 + i * 5.3) * u, .9 * u); bar(i === 3 ? "#eef0fa" : "#9a9fbd", side + 5.6 * u + inset, 10 + i * 5.3, (8 + rnd(i) * 9) * u) }
  fill(c, "#292d42", files, 0, w - files, 7 * u); fill(c, "#1f2233", files, 0, 27 * u, 7 * u); fill(c, "#9cc3dd", files, 0, 27 * u, .7 * u); bar("#eef0fa", files + 4 * u, 3, 14 * u); bar("#6f7492", files + 31 * u, 3, 13 * u)
  const inks = ["#c1b5ea", "#eef0fa", "#f2c768", "#9cc3dd", "#a4d1a2", "#f4b69f"], code = [0, 1, 2, 2, 3, 3, 2, 1, -1, 0, 1, 2, 2, 1]
  code.forEach((deep, i) => {
    const y = 11 + i * 4.3; bar("#4a4f6d", files + 2.5 * u, y, 2 * u); if (deep < 0) return
    let x = files + 8 * u + deep * 4 * u; for (let n = 0; n < 2 + Math.floor(rnd(i * 3) * 3); n++) { const l = (5 + rnd(i * 5 + n) * 11) * u; bar(inks[Math.floor(rnd(i * 7 + n * 3) * 6)], x, y, l); x += l + 1.8 * u }
    bar("#4a4f6d", w - 9 * u, 10 + i * 2.4, (2 + rnd(i) * 4) * u) // the small copy of the file on the right
  })
  fill(c, "#171929", files, 73 * u, w - files, 22 * u); fill(c, "#4a4f6d", files, 73 * u, w - files, .4 * u)
  bar("#a4d1a2", files + 3 * u, 77.5, 3 * u); bar("#eef0fa", files + 8 * u, 77.5, 24 * u); bar("#8b90ad", files + 3 * u, 82, 38 * u); bar("#8b90ad", files + 3 * u, 86.5, 29 * u); bar("#a4d1a2", files + 3 * u, 91, 3 * u); fill(c, "#eef0fa", files + 8 * u, 90.4 * u, 1.6 * u, 3 * u)
  fill(c, "#5f9fb8", 0, 95.5 * u, w, 4.5 * u); bar("#eef0fa", 3 * u, 96.9, 12 * u); bar("#eef0fa", w - 20 * u, 96.9, 16 * u)
}
/** The phone is off; its always-on screen shows the time where the visitor is. */
const clock: Draw = (c, w, h) => {
  const now = new Date(), two = (n: number) => String(n).padStart(2, "0")
  fill(c, "#15172a", 0, 0, w, h); label(c, "#dfe3f5", two(now.getHours()), w / 2, h * .36, w * .5); label(c, "#dfe3f5", two(now.getMinutes()), w / 2, h * .59, w * .5)
}
/** Dial, lens and lettering of a Garmin Instinct 2X, in the pixels of the app's store renders (center 800, 765; 1000 wide). The map is the app's real screen. */
const dial = (c: CanvasRenderingContext2D, w: number, _: number, [map]: HTMLImageElement[]) => {
  const pale = "#c3c8de", dark = "#2f3350", ring = (x: number, y: number, r: number, fill: string, line = 0) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = INK; c.stroke() } }
  const text = (t: string, x: number, y: number, size: number, turn: number, fill: string) => { c.save(); c.translate(x, y); c.rotate(turn * Math.PI / 180); c.fillStyle = fill; c.font = `700 ${size}px "Google Sans Flex Variable", sans-serif`; c.fillText(t, 0, 0); c.restore() }
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, w); c.setTransform(w / 1000, 0, 0, w / 1000, -300 * w / 1000, -265 * w / 1000)
  c.textAlign = "center"; c.textBaseline = "middle"; c.lineCap = "round"
  ring(800, 765, 436, "#454a66", 9)
  c.strokeStyle = "#5d6383"; c.lineWidth = 9 // the grip around the glass
  for (let a = 0; a < 360; a += 5) { const q = a * Math.PI / 180, x = Math.cos(q), y = Math.sin(q); c.beginPath(); c.moveTo(800 + x * 396, 765 + y * 396); c.lineTo(800 + x * 414, 765 + y * 414); c.stroke() }
  ring(800, 765, 376, dark, 8)
  c.strokeStyle = pale; c.lineWidth = 5
  for (const [a, b] of [[-122, -62], [-28, 14], [34, 50], [57, 123], [130, 146], [166, 174], [186, 193], [213, 230]]) { c.beginPath(); c.arc(800, 765, 346, a * Math.PI / 180, b * Math.PI / 180); c.stroke() }
  text("LIGHT", 484, 628, 36, -66, pale); text("UP", 454, 765, 36, 90, pale); text("DOWN", 484, 906, 36, 66, pale); text("BACK", 1116, 906, 36, -66, pale); text("SOLAR", 800, 1080, 38, 0, pale)
  text("CTRL", 402, 522, 40, -58, INK); text("MENU", 333, 765, 40, 90, INK); text("ABC", 402, 1008, 40, 58, INK); text("GPS", 1198, 522, 40, 58, INK); text("SET", 1198, 1008, 40, -58, INK)
  // the screen: cut corners, and the round lens over the top right one
  const glass = () => { c.beginPath(); [[668, 507], [1056, 507], [1056, 930], [944, 1035], [656, 1035], [542, 930], [542, 632]].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath() }
  const paper = "#e6ecd6", pixels = () => { c.imageSmoothingEnabled = false; if (map.naturalWidth) c.drawImage(map, 535, 507, 528, 528) }
  c.save(); glass(); c.clip(); c.fillStyle = paper; c.fillRect(500, 480, 600, 600); pixels(); c.restore(); glass(); c.lineWidth = 7; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke()
  ring(967, 600, 134, dark, 7); c.strokeStyle = pale; c.lineWidth = 6; for (const a of [0, 90, 180, 270]) { c.beginPath(); c.arc(967, 600, 112, (a - 28) * Math.PI / 180, (a + 28) * Math.PI / 180); c.stroke() }
  ring(967, 600, 93, paper, 6); c.save(); c.beginPath(); c.arc(967, 600, 90, 0, 7); c.clip(); pixels(); c.restore()
}
/** The whole watch, `high` units tall, standing on y. */
const watch = (k: Kit, high: number, y: number, px: number) => {
  const u = high / 1310, at = (pts: [number, number][]) => pts.map(([a, b]): [number, number] => [(a - 800) * u, (1420 - b) * u]).reverse(), both = (half: [number, number][]) => at([...half, ...half.map(([a, b]): [number, number] => [1600 - a, b]).reverse()])
  const d = (n: number) => n * u, cy = y + d(655)
  k.card(both([[660, 112], [598, 172], [548, 330], [548, 1200], [585, 1330], [645, 1418]]), d(200), "#6a7090", 0, y, -d(110)) // strap
  k.card(both([[545, 232], [482, 246], [432, 440], [420, 1090], [476, 1284], [545, 1298]]), d(150), "#454a66", 0, y, -d(90)) // case
  k.box(d(230), d(76), d(20), "#454a66", 0, y + d(1150), d(92)).screen(d(210), d(60), 0, y + d(1158), d(104), words("#454a66", "#c3c8de", px * d(38), ["TORCH"]), { px })
  for (const [q, w] of [[100, 405], [60, 355], [24, 310]]) k.box(d(w), d(7), d(4), INK, 0, y + d(q), d(91), { flat: true }) // ridges on the strap
  for (const [a, w] of [[180, 150], [150, 105], [210, 105], [28, 105], [-28, 105]]) k.box(d(80), d(w), d(80), "#3a3e58", Math.cos(a * Math.PI / 180) * d(478), cy + Math.sin(a * Math.PI / 180) * d(478) - d(w / 2), -d(10), { r: [0, 0, (a > 90 ? a - 180 : a) * Math.PI / 180] })
  // the bezel, with a gap for each screw
  const rim = Array.from({ length: 180 }, (_, i): [number, number] => { const a = i * 2, near = Math.min(...[51, 129, 231, 309].map((q) => Math.abs(q - a))), e = near < 9 ? 446 : near < 13 ? 446 + (near - 9) * 13 : 498; return [Math.cos(a * Math.PI / 180) * d(e), Math.sin(a * Math.PI / 180) * d(e)] })
  k.card(rim, d(70), "#8a90b0", 0, cy, d(70))
  for (const [a, b] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) k.add(new T.CylinderGeometry(d(36), d(36), d(40), 20), "#8a90b0", a * d(300), cy + b * d(375), d(90), { r: [Math.PI / 2, 0, 0] }).add(new T.CircleGeometry(d(17), 6), INK, a * d(300), cy + b * d(375), d(111), { flat: true })
  k.screen(d(1000), d(1000), 0, cy - d(500), d(143), dial, { images: ["i2-screen.png"], px, clear: true })
}
/** A poster for the Done Manifesto: puzzle cubes from mixed up to solved. A nod to James Provost's illustration, drawn from scratch. */
const donePoster: Draw = (c, w, h) => {
  const q = ["#d97264", "#f2c768", "#7fab7a", "#5f9fb8", "#e8955c", "#ffffff"]
  const cube = (x: number, y: number, r: number, mixed: number, seed: number) => {
    const a = r * .866, b = r / 2, sides: [number[], number[], number[], number][] = [[[0, -r], [a, b], [-a, b], 1], [[-a, -b], [a, b], [0, r], 0], [[0, 0], [a, -b], [0, r], 3]] // corner, two edges, colour
    c.lineWidth = r * .07; c.lineJoin = "round"; c.strokeStyle = INK
    sides.forEach(([o, u, v, own], s) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const n = Math.sin(seed * 31.7 + s * 12.9 + i * 78.2 + j * 37.7) * 43758.5, f = n - Math.floor(n), at = (m: number, k: number) => [x + o[0] + (u[0] * m + v[0] * k) / 2, y + o[1] + (u[1] * m + v[1] * k) / 2]
      poly(c, f < mixed ? q[Math.floor(f * 997) % 6] : q[own], [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]); c.stroke()
    } })
  }
  fill(c, "#fbf6ea", 0, 0, w, h)
  for (let i = 0; i < 4; i++) cube(w * (i % 2 ? .72 : .28), h * (.17 + Math.floor(i / 2) * .265), w * .19, 1 - i / 3, i + 2)
  // two lines, each as wide as the poster allows
  ;[["DONE >", .7], ["PERFECT", .87]].forEach(([line, y]) => {
    const t = line as string; c.font = `700 100px "Google Sans Flex Variable", sans-serif`; const size = (w * .84 * 100) / c.measureText(t).width
    c.font = `700 ${size}px "Google Sans Flex Variable", sans-serif`; let x = w * .08
    ;[...t].forEach((l, i) => { const wide = c.measureText(l).width; label(c, l === ">" ? INK : [q[0], q[3], q[2], q[4]][i % 4], l, x, h * (y as number), size, undefined, "left"); x += wide })
  })
}
/** A closed box with the project's name on it. */
const parcel = (k: Kit, color: string, name: string) => {
  k.box(1.5, .68, 1, color, 0, 0, 0).box(1.58, .16, 1.08, color, 0, .68, 0)
  k.screen(1.3, .4, 0, .14, .51, (c, w, h) => { fill(c, "#fffaf0", 0, 0, w, h); let f = h * .5; c.font = `700 ${f}px "Google Sans Flex Variable", sans-serif`; f *= Math.min(1, w * .92 / c.measureText(name).width); label(c, INK, name, w / 2, h * .53, f) }, { px: 420 })
}
const chart: Draw = (c, w, h) => {
  fill(c, "#fffdf7", 0, 0, w, h); for (let i = 1; i < 5; i++) fill(c, "#e4e6ef", w * .07, h * i / 5, w * .86, h * .012)
  const pts = [.2, .27, .25, .36, .42, .4, .55, .62, .78].map((v, i) => [w * (.07 + i * .1075), h * (.93 - v)])
  poly(c, "#cfe3bb", [[w * .07, h * .93], ...pts, [w * .93, h * .93]])
  c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.strokeStyle = "#6f9f5c"; c.lineWidth = h * .035; c.lineJoin = c.lineCap = "round"; c.stroke(); dot(c, "#6f9f5c", pts[8][0], pts[8][1], h * .045)
}
/** A year of workouts, one square a day, January to June above July to December. Made up, in the colours of the real calendar. */
const heatmap: Draw = (c, w, h) => {
  const q = ["#e8955c", "#d97264", "#f2c768", "#7fab7a", "#5f9fb8", "#a67c5b", "#e5a0b8"], cols = 26, x0 = w * .05, cell = w * .9 / cols
  const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v) }
  fill(c, "#fffdf7", 0, 0, w, h); label(c, INK, "2026", x0, h * .1, h * .1, undefined, "left")
  for (let b = 0; b < 2; b++) for (let i = 0; i < cols; i++) for (let j = 0; j < 7; j++) {
    const n = b * 997 + i * 7 + j, busy = .24 + .17 * Math.sin(i / 3 + b * 2) // some months go better than others
    fill(c, rnd(n) < busy ? q[Math.floor(rnd(n + 5000) ** 1.7 * 7)] : "#e6e7ee", x0 + i * cell, h * (.2 + b * .385) + j * cell, cell * .84, cell * .84, cell * .2)
  }
}
/** Career, oldest first. The desk is one piece, and every company gets its own part of it. */
const JOBS = [
  { years: "2016 – 2019", top: "#e8b87c" }, { years: "2019 – 2022", top: "#f3bccb" }, { years: "2022 – 2023", top: "#4b4468" }, { years: "2024 – 2025", top: "#d9a066" }, { years: "2026 – now", top: "#fff" },
]
const SEG = 2.5, TOP = 1.75
const deskFront = (c: CanvasRenderingContext2D, w: number, h: number, [picsart, mythrill, trilogy, teachtap, compass, plana]: HTMLImageElement[]) => {
  const u = w / (SEG * JOBS.length), strip = .4 * u, panel = h - strip, seg = SEG * u
  const put = (img: HTMLImageElement, x: number, high: number, round = 0, y = .5) => { // y: a share of the panel's height
    const mid = panel * y
    if (!img.naturalWidth) return
    const a = high * u, b = a * img.naturalWidth / img.naturalHeight, left = x * u - b / 2
    c.save(); if (round) { c.beginPath(); c.roundRect(left, mid - a / 2, b, a, round * a); c.lineWidth = .07 * u; c.strokeStyle = "#fff"; c.stroke(); c.clip() }
    c.drawImage(img, left, mid - a / 2, b, a); c.restore()
  }
  const frac = (i: number, k: number) => { const q = Math.sin((i + 1) * k) * 43758.5; return q - Math.floor(q) } // scattered, but the same every time
  const both = c.createLinearGradient(0, 0, seg * 2, panel)
  both.addColorStop(0, "#8fe3e6"); both.addColorStop(.5, "#a79be6"); both.addColorStop(1, "#e79ad6")
  c.fillStyle = both; c.fillRect(0, 0, seg * 2, panel)
  c.fillStyle = "#0c0d12"; c.fillRect(seg * 2, 0, seg, panel)
  for (let i = 0; i < 26; i++) { c.fillStyle = i % 4 ? "#5a6bb0" : "#c9d4ff"; c.beginPath(); c.arc(seg * 2 + frac(i, 127.1) * seg, frac(i, 311.7) * panel, u * (i % 4 ? .012 : .02), 0, 7); c.fill() }
  c.fillStyle = "#2c6f60"; c.fillRect(seg * 3, 0, seg, panel); c.fillStyle = "#fff"; c.fillRect(seg * 4, 0, seg, panel)
  put(picsart, SEG * .5, .72, .24); put(picsart, SEG * 1.5, .72, .24); put(mythrill, SEG * 2.5, 1)
  // the product, and in small below it the company I worked for
  put(teachtap, SEG * 3.5, .48, .24, .37); put(trilogy, SEG * 3.5, .13, 0, .85); put(compass, SEG * 4.5, .25, 0, .39); put(plana, SEG * 4.5, .2, 0, .82)
  // the timeline runs along the bottom
  c.fillStyle = "#fffdf6"; c.fillRect(0, panel, w, strip); c.fillStyle = INK; c.fillRect(0, panel, w, .025 * u)
  const y = panel + strip * .52; c.fillRect(.2 * u, y - .015 * u, w - .45 * u, .03 * u)
  c.beginPath(); c.moveTo(w - .12 * u, y); c.lineTo(w - .3 * u, y - .09 * u); c.lineTo(w - .3 * u, y + .09 * u); c.fill()
  c.font = `700 ${.25 * u}px "Google Sans Flex Variable", sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"
  JOBS.forEach((j, i) => {
    const x = (i + .5) * seg, half = c.measureText(j.years).width / 2 + .1 * u
    c.fillStyle = "#fffdf6"; c.fillRect(x - half, panel + .04 * u, half * 2, strip); c.fillStyle = INK; c.fillText(j.years, x, y + .015 * u)
    c.beginPath(); c.arc(i * seg + .2 * u, y, .075 * u, 0, 7); c.fillStyle = ["#5cc9ce", "#d875c4", "#4b63e0", "#27a884", INK][i]; c.fill(); c.lineWidth = .025 * u; c.strokeStyle = INK; c.stroke()
  })
}
type Pt = [number, number]
const arc = (r: number, from: number, to: number, n = 14): Pt[] => Array.from({ length: n + 1 }, (_, i) => { const a = from + (i / n) * (to - from); return [Math.cos(a) * r, Math.sin(a) * r] })
/** Old gravestones, hand-cut, each worn in its own way. `cracks` are lines on the front. */
const STONES: { edge: [number, number][]; cracks: [number, number][][] }[] = [
  { edge: [[-.8, 0], [.8, 0], [.82, 1.4], [.74, 1.72], [.56, 1.74], [.48, 2], [.06, 2.12], [-.42, 2.03], [-.7, 1.78], [-.82, 1.42]], cracks: [[[-.76, 1.62], [-.58, 1.5], [-.6, 1.34], [-.47, 1.2]]] },
  { edge: [[-.82, 0], [.8, 0], [.77, .8], [.81, 1.44], [.68, 1.82], [.36, 2.06], [-.08, 2.1], [-.3, 1.98], [-.42, 2.02], [-.72, 1.7], [-.8, 1.36]], cracks: [[[.3, 2.06], [.2, 1.86], [.32, 1.72], [.24, 1.56]], [[.32, 1.72], [.48, 1.64]]] },
  { edge: [[-.78, 0], [.8, 0], [.76, 1.3], [.6, 1.38], [.64, 1.72], [.34, 2.02], [-.14, 2.1], [-.56, 1.9], [-.8, 1.5]], cracks: [[[-.76, 1.3], [-.5, 1.2], [-.38, 1.32], [-.1, 1.1], [-.14, .9]]] },
  { edge: [[-.8, 0], [.78, 0], [.8, .74], [.5, .92], [.28, .84], [.02, 1.2], [-.3, 1.24], [-.5, 1.5], [-.8, 1.42]], cracks: [[[-.1, 1.2], [-.16, .95], [0, .8]]] }, // the top broke off
]
const stone = (k: Kit, n: number, color: string, x: number, y: number, z: number, s = 1, tilt = 0, depth = .32) => {
  const { edge, cracks } = STONES[n], cos = Math.cos(tilt), sin = Math.sin(tilt)
  k.card(edge, depth, color, x, y, z, { s, r: [0, 0, tilt] })
  for (const line of cracks) line.slice(1).forEach(([bx, by], i) => {
    const [ax, ay] = line[i], mx = (ax + bx) / 2 * s, my = (ay + by) / 2 * s
    k.add(new T.BoxGeometry(Math.hypot(bx - ax, by - ay) * s + .012, .024, .01), "#4c5a58", x + mx * cos - my * sin, y + mx * sin + my * cos, z + depth * s + .004, { r: [0, 0, tilt + Math.atan2(by - ay, bx - ax)], flat: true })
  })
}

export const MODELS: Record<string, (k: Kit) => unknown> = {
  i2maps(k) {
    k.cyl(1.25, 1.4, .3, "#fff", 0, 0, 0, {}, 48).cyl(.85, .95, 1.2, "#fff", 0, .3, 0, {}, 48).cyl(1.1, 1.1, .2, "#fff", 0, 1.5, 0, {}, 48)
    watch(k, 2.75, 1.7, 420)
  },
  // a family house, the sign in its garden, and the same app on iPhone and Android
  compass(k) {
    k.box(1.42, .06, 1.05, "#8fc457", -.42, D, -.1).box(.2, .012, .45, "#cdb98c", -.28, D + .062, .2, { flat: true })
    const y = D + .06, x = -.5, z = -.2
    k.box(1, .56, .56, "#fff", x, y, z).card([[-.6, 0], [.6, 0], [.42, .36], [-.42, .36]], .72, "#5f7fc2", x, y + .56, z - .36) // the house and its roof
    k.box(.14, .36, .14, "#f0714d", x - .3, y + .74, z - .1).box(.18, .05, .18, "#fff", x - .3, y + 1.1, z - .1)
    k.box(.44, .58, .16, "#fff", x + .22, y, z + .32).card([[-.29, 0], [.29, 0], [0, .3]], .26, "#5f7fc2", x + .22, y + .58, z + .2) // the front gable
    k.box(.16, .32, .02, "#f0714d", x + .22, y, z + .41, { thin: true }).ball(.014, "#ffc13b", x + .27, y + .16, z + .43, { flat: true }).add(new T.CircleGeometry(.055, 16), "lit:.3", x + .22, y + .52, z + .405, { thin: true })
    for (const [a, b] of [[-.33, .2], [-.1, .2]]) k.box(.17, .22, .02, "#fff", x + a, y + b, z + .285, { thin: true }).box(.13, .18, .01, "lit:.35", x + a, y + b + .02, z + .3, { flat: true }).box(.012, .18, .01, "#fff", x + a, y + b + .02, z + .31, { flat: true })
    for (const [a, q] of [[-.46, .1], [-.32, .12], [-.12, .1]]) k.ball(q, "#3f9a5c", x + a, y + .07, z + .38)
    k.cyl(.035, .045, .3, "#8a5a3c", -1.0, y, .1).ball(.2, "tree", -1.0, y + .42, .1, { s: [1, 1.15, 1] })
    // a real estate sign hangs from its post
    k.box(.08, 1.66, .08, "#fff", 1, D, -.3).ball(.06, "#fff", 1, D + 1.7, -.3).box(.86, .07, .07, "#fff", .6, D + 1.5, -.3)
    for (const a of [.36, .74]) k.box(.02, .09, .02, INK, a, D + 1.41, -.3, { flat: true })
    k.box(.64, .44, .05, "#2b2646", .55, D + .98, -.3).screen(.6, .4, .55, D + 1, -.27, (c, w, h) => { fill(c, "#2f3350", 0, 0, w, h); c.strokeStyle = "#fff"; c.lineWidth = w * .015; c.strokeRect(w * .05, h * .07, w * .9, h * .86); label(c, "#fff", "FOR", w / 2, h * .33, h * .26); label(c, "#fff", "SALE", w / 2, h * .66, h * .34) }, { px: 420 })
    device(k, .44, D, .56, .4, .82, .14, listing, "pill"); device(k, .9, D, .56, .4, .82, -.14, listing, "dot")
  },
  // a history lesson with Abraham Lincoln, and a graduation cap on the books
  trilogy(k) {
    const px = -.56
    /** A cover around the pages, which sit a little deeper. */
    const book = (w: number, h: number, y: number, x: number, q: string, z = -.05) => {
      k.box(w - .07, h - .07, .7, "#fffaf0", x + .005, D + y + .035, z, { flat: true })
      const a = w / 2, t = .035 // the cover is one folded piece: bottom, spine, top
      k.card([[-a, 0], [a, 0], [a, t], [t - a, t], [t - a, h - t], [a, h - t], [a, h], [-a, h]], .78, q, x, D + y, z - .39)
      for (let i = 1; i < 3; i++) k.box(w - .09, .006, .004, "#c9c2b4", x + .01, D + y + h * i / 3, z + .352, { flat: true })
    }
    device(k, px, D, -.05, .96, 1.62, 0, (c, w, h) => {
      fill(c, "#f4dfb6", 0, 0, w, h); fill(c, "#2c6f60", 0, 0, w, h * .56); c.strokeStyle = "#5f9c8c"; c.lineWidth = 3; for (const y of [.14, .24, .34]) { c.beginPath(); c.moveTo(w * .08, h * y); c.lineTo(w * .26, h * y); c.moveTo(w * .76, h * y); c.lineTo(w * .92, h * y); c.stroke() }
      ;[["#fff", "1861"], ["#a4d1a2", "1863"]].forEach(([q, t], i) => { fill(c, q, w * .08, h * (.755 + i * .115), w * .84, h * .095, 99); label(c, "#23263a", t, w / 2, h * (.806 + i * .115), h * .065) })
    }) // no camera: it would show behind the hat
    // Lincoln leans out of the screen, far enough that it doesn't cut into him. His head moves, so it is in MOVING.
    const y = D + .46, z = .2
    k.cyl(.16, .33, .3, "#2b2646", px, y, z, { s: [1, 1, .45] }, 40).card([[-.075, .3], [.075, .3], [0, .05]], .02, "#fff", px, y, z + .13, { flat: true })
    for (const s of [-1, 1]) k.card(s > 0 ? [[0, -.015], [.1, -.05], [.1, .05], [0, .015]] : [[0, .015], [-.1, .05], [-.1, -.05], [0, -.015]], .02, "#f0714d", px, y + .27, z + .16, { thin: true })
    book(1.1, .2, 0, .55, "#f0714d"); book(.94, .18, .202, .58, "#58c4bf", -.08); book(1.02, .18, .384, .53, "#8d7fd6", -.04)
    // a graduation cap on top, its tassel hanging free in front of the books
    const cx = .62, cy = D + .566, cz = .02, to = -1.05
    k.cyl(.25, .28, .25, "#2b2646", cx, cy, cz).box(.74, .05, .74, "#2b2646", cx, cy + .25, cz, { r: [0, -.26, 0] }).cyl(.035, .035, .025, "#ffc13b", cx, cy + .3, cz)
    k.box(.53, .016, .03, "#ffc13b", cx + .265 * Math.cos(to), cy + .302, cz - .265 * Math.sin(to), { r: [0, to, 0], flat: true })
    const tx = cx + .535 * Math.cos(to), tz = cz - .535 * Math.sin(to)
    k.box(.028, .2, .028, "#ffc13b", tx, cy + .115, tz, { flat: true }).ball(.035, "#ffc13b", tx, cy + .11, tz).cyl(.03, .06, .17, "#ffc13b", tx, cy - .07, tz)
  },
  // out of the open book: a dragon against a spaceship
  mythrill(k) {
    k.box(1.8, .05, 1.1, "#f0714d", 0, D, 0)
    for (const s of [-1, 1]) { k.box(.88, .1, 1, "#fff", s * .43, D + .08, 0, { r: [0, 0, s * .1] }); for (let i = 0; i < 5; i++) k.box(.55, .008, .025, "#b9a89e", s * .5, D + .185, -.05 + i * .11, { r: [0, 0, s * .1], flat: true }) }
    const c = "#8fc457", b = D + .2, x = .28
    k.add(new T.TubeGeometry(new T.CatmullRomCurve3([[.1, .12, 0], [.42, .08, .22], [.6, .2, .3], [.62, .38, .28]].map((p) => new T.Vector3(...p as [number, number, number]))), 20, .075, 10), c, x, b, 0).cyl(0, .11, .2, "#f0714d", x + .62, b + .38, .28, {}, 4)
    k.ball(.35, c, x, b + .36, 0, { s: [1, 1.15, .9] }).ball(.24, "#f7e3b5", x - .05, b + .32, .17, { s: [.95, 1.2, .7], flat: true })
    for (let i = 0; i < 4; i++) k.box(.3 - Math.abs(i - 1.5) * .05, .012, .02, "#dba94a", x - .05, b + .18 + i * .1, .345 - Math.abs(i - 1.3) * .015, { flat: true })
    for (const s of [-1, 1]) k.ball(.12, c, x + s * .22, b + .06, .2, { s: [1.1, .7, 1.4] })
    k.cyl(.035, .06, .25, c, x - .3, b + .42, .2, { r: [0, 0, 1.1] })
    k.cyl(.12, .2, .5, c, x - .12, b + .62, .05, { r: [0, 0, .3] }).ball(.2, c, x - .25, b + 1.2, .08, { s: [1.15, .95, 1] }).ball(.12, c, x - .45, b + 1.14, .1, { s: [1.35, .75, 1] })
    for (const e of [[-.1, 1.36, -.5], [-.2, 1.38, -.25]]) k.cyl(0, .05, .24, "#ffc13b", x + e[0], b + e[1] - .06, .02, { r: [0, 0, e[2]] })
    for (const [a, e] of [[.02, .98], [.08, .8], [-.03, 1.15]]) k.cyl(0, .06, .14, "#f0714d", x + a, b + e, -.05, { r: [0, 0, -1] }, 4)
    k.ball(.055, "#fff", x - .3, b + 1.26, .26, { flat: true }).ball(.03, INK, x - .315, b + 1.26, .305, { flat: true }).ball(.018, INK, x - .56, b + 1.18, .2, { flat: true })
  },
  // photo editing, stickers for social media, and what paid for it
  picsart(k) {
    device(k, -.3, D, -.1, 1.4, 1.22, 0, (c, w, h) => {
      fill(c, "#2f3350", 0, 0, w, h); const x = w * .06, y = h * .08, a = w * .88, b = h * .62
      photo(c, x, y, a, b); c.save(); c.beginPath(); c.rect(x, y, a / 2, b); c.clip(); c.globalCompositeOperation = "saturation"; c.fillStyle = "#888"; c.fillRect(x, y, a, b); c.restore()
      fill(c, "#fff", w / 2 - 2, y, 5, b); dot(c, "#fff", w / 2, y + b / 2, h * .055); poly(c, "#2f3350", [[w / 2 - 6, y + b / 2 - 8], [w / 2 - 16, y + b / 2], [w / 2 - 6, y + b / 2 + 8]]); poly(c, "#2f3350", [[w / 2 + 6, y + b / 2 - 8], [w / 2 + 16, y + b / 2], [w / 2 + 6, y + b / 2 + 8]])
      ;[["#e79ad6", .7], ["#8fe3e6", .45]].forEach(([q, v], i) => { const e = h * (.79 + i * .1); fill(c, "#555a78", x, e, a, h * .025, 9); fill(c, q as string, x, e, a * (v as number), h * .025, 9); dot(c, "#fff", x + a * (v as number), e + h * .012, h * .03) })
    })
    const sticker = (pts: [number, number][], color: string, x: number, y: number, r: number, s: number) => k.card(pts, .03, "#fff", x, y, .06, { r: [0, 0, r], s: [s * 1.35, s * 1.35, 1] }).card(pts, .03, color, x, y, .1, { r: [0, 0, r], s, flat: true })
    sticker(heart, "#e2483d", -.92, D + 1.18, .25, 1); sticker(star(5, .13, .29), "#ffc13b", .38, D + .2, -.2, .8)
    // likes
    k.card([[-.34, 0], [-.12, 0], [-.2, -.14], [.02, 0], [.34, 0], [.34, .32], [-.34, .32]], .06, "#e2483d", .72, D + 1.36, -.05).screen(.6, .28, .72, D + 1.38, .02, (c, w, h) => { fill(c, "#d97264", 0, 0, w, h); c.save(); c.translate(w * .22, h * .5); poly(c, "#fff", heart.map(([a, b]) => [a * h * 1.15, -b * h * 1.15])); c.restore(); label(c, "#fff", "12K", w * .64, h * .54, h * .62) }, { px: 420 })
    // gold coins with the premium crown on top
    for (let i = 0; i < 5; i++) k.cyl(.27, .27, .12, i % 2 ? "#ffd97a" : "#ffc13b", .84 + (i % 3) * .015, D + i * .12, .12)
    for (let i = 0; i < 2; i++) k.cyl(.2, .2, .1, i % 2 ? "#ffd97a" : "#ffc13b", .5, D + i * .1, .5)
    k.card([[-.2, 0], [.2, 0], [.25, .3], [.1, .15], [0, .34], [-.1, .15], [-.25, .3]], .08, "#e8a31c", .85, D + .62, .08); for (const [a, e] of [[-.25, .3], [0, .34], [.25, .3]]) k.ball(.035, "#e2483d", .85 + a, D + .64 + e, .12)
  },
  // code on the laptop, the mobile video editor, and letters for the font app
  picsartdev(k) {
    k.box(1.3, .06, .8, "#c9cde0", -.5, D, .02).box(1.3, .92, .05, "#c9cde0", -.5, D + .05, -.4, { r: [-.14, 0, 0] }).box(1.08, .012, .34, "#6f7492", -.5, D + .062, -.08, { flat: true }).box(.4, .012, .2, "#b4b9cf", -.5, D + .062, .26, { flat: true })
    const v = "#c1b5ea", w = "#eef0fa", o = "#f2c768", b = "#9cc3dd", g = "#a4d1a2"
    // an easter egg: the video crop I had fun with. Each corner of the crop box is projected onto the video's own axes, so it works when the video is turned or scaled.
    const gray = "#8790b5"
    k.screen(1.2, .8, -.5, D + .12, -.365, term("VideoCrop.kt", [
      [["// crop corner -> point on the video", gray]],
      [["fun ", v], ["Video.", b], ["project", o], ["(p: ", w], ["Vec2", b], ["): ", w], ["Vec2", b], [" {", w]],
      [["  val ", v], ["d = p - origin", w]],
      [["  val ", v], ["x = (d ", w], ["dot", o], [" right) / (right ", w], ["dot", o], [" right)", w]],
      [["  val ", v], ["y = (d ", w], ["dot", o], [" down) / (down ", w], ["dot", o], [" down)", w]],
      [["  return ", v], ["Vec2", b], ["(x, y)", w]],
      [["}", w]],
      [],
      [["val ", v], ["crop = box.corners.", w], ["map", o], ["(video::", w], ["project", g], [")", w]],
    ], 28), { r: [-.14, 0, 0], px: 700 })
    device(k, .44, D, .5, .5, 1.04, -.08, (c, w, h) => {
      fill(c, "#23263a", 0, 0, w, h); photo(c, w * .06, h * .1, w * .88, h * .42); c.save(); c.beginPath(); c.rect(w * .06, h * .1, w * .88, h * .42); c.rect(w * .22, h * .17, w * .56, h * .28); c.fillStyle = "#23263a99"; c.fill("evenodd"); c.restore()
      c.strokeStyle = "#fff"; c.lineWidth = w * .014; c.strokeRect(w * .22, h * .17, w * .56, h * .28); for (const a of [.22, .78]) for (const e of [.17, .45]) dot(c, "#fff", w * a, h * e, w * .035) // the crop box
      for (let i = 0; i < 4; i++) { photo(c, w * (.06 + i * .225), h * .6, w * .21, h * .1) }
      ;[["#e79ad6", .06, .5], ["#8fe3e6", .3, .62], ["#f2c768", .14, .4]].forEach(([q, x, l], i) => fill(c, q as string, w * (x as number), h * (.735 + i * .065), w * (l as number), h * .045, 6))
      fill(c, "#fff", w * .52, h * .57, 4, h * .37); poly(c, "#fff", [[w * .47, h * .555], [w * .58, h * .555], [w * .525, h * .59]])
    }, "dot")
    const block = (x: number, y: number, z: number, size: number, q: string, t: string, font: string, r: number) => k.box(size, size, size, q, x, D + y, z, { r: [0, r, 0] }).screen(size - .06, size - .06, x + Math.sin(r) * (size / 2 + .006), D + y + .03, z + Math.cos(r) * (size / 2 + .006), (c, a, b) => { c.fillStyle = new T.Color(paint(q)).getStyle(); c.fillRect(0, 0, a, b); label(c, INK, t, a / 2, b * .54, b * .86, font) }, { r: [0, r, 0], px: 420 })
    block(.9, 0, -.05, .42, "#ffc13b", "A", "Georgia, serif", -.12); block(.89, .42, -.05, .36, "#ff9ec4", "g", "Georgia, serif", .15); block(.9, .78, -.05, .3, "#58c4bf", "&", "Snell Roundhand, cursive", -.1)
  },
  // ---- workshop
  i2next(k) { // stands on the big desk
    k.box(.6, .08, .46, "#fff", 0, 0, 0)
    watch(k, .88, .08, 760)
  },
  familytree(k) { // a family chart on the wall: grandparents, parents, child. Nobody real.
    k.box(2, 1.84, .07, "#fff", 0, 0, 0).screen(1.92, 1.76, 0, .04, .045, (c, w, h) => {
      fill(c, "#fffaf0", 0, 0, w, h)
      const r = w * .095, rows = [h * .19, h * .51, h * .82], top = [.14, .38, .62, .86].map((x) => x * w), mid = [.26, .74].map((x) => x * w)
      c.strokeStyle = "#23263a"; c.lineWidth = w * .009; c.lineJoin = "round"
      const couple = (a: number, b: number, y: number, to: number) => { c.beginPath(); c.moveTo(a, y); c.lineTo(b, y); c.moveTo((a + b) / 2, y); c.lineTo((a + b) / 2, to); c.stroke() }
      couple(top[0], top[1], rows[0], rows[1]); couple(top[2], top[3], rows[0], rows[1]); couple(mid[0], mid[1], rows[1], rows[2])
      const person = (x: number, y: number, back: string, shirt: string) => {
        c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = back; c.fill(); c.clip()
        dot(c, shirt, x, y + r * 1.02, r * .68); dot(c, "#fffaf0", x, y - r * .18, r * .36); c.restore()
        c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke()
      }
      ;[["#9cc3dd", "#4d7fa0"], ["#f2b8c6", "#b9607a"], ["#a4d1a2", "#4f8a5a"], ["#f2c768", "#b07a1e"]].forEach(([a, b], n) => person(top[n], rows[0], a, b))
      person(mid[0], rows[1], "#c1b5ea", "#7564b8"); person(mid[1], rows[1], "#f4b69f", "#c4603f"); person(w / 2, rows[2], "#8fd6d2", "#35857f")
    }, { px: 640 })
  },
  interior(k) { // a model apartment on a stand: living room on the left, kitchen on the right
    k.box(1.96, .12, 1.56, "#d9a066", 0, .83, 0); for (const x of [-.84, .84]) for (const z of [-.64, .64]) k.box(.12, .83, .12, "#8a5a3c", x, 0, z)
    const f = 1.03, back = -.62 // the floor, and the face of the back wall
    k.box(1.8, .08, 1.4, "#e8b87c", 0, .95, 0).box(1.8, 1, .08, "#fff", 0, f, -.66).box(.08, 1, 1.32, "#fff", -.86, f, .04).box(.06, 1, .5, "#fff", .06, f, back + .25)
    // living room: a sofa under the window, a rug with a coffee table, a plant in the corner
    k.box(.5, .36, .03, "#fff", -.34, f + .5, back + .015).box(.44, .3, .01, "glass", -.34, f + .53, back + .036, { flat: true }).box(.02, .3, .01, "#fff", -.34, f + .53, back + .046, { flat: true })
    k.box(.44, .3, .09, "#f0714d", -.34, f + .04, back + .06).box(.44, .13, .24, "#f0714d", -.34, f + .04, back + .225)
    for (const s of [-1, 1]) k.box(.07, .21, .33, "#f0714d", -.34 + s * .255, f + .04, back + .18).box(.19, .05, .2, "#ffd9a0", -.34 + s * .105, f + .17, back + .235, { thin: true })
    k.box(.66, .012, .5, "#8d7fd6", -.34, f, .24, { thin: true })
    k.box(.34, .03, .2, "#fff", -.34, f + .13, .24); for (const a of [-.14, .14]) k.box(.025, .118, .16, "#8a5a3c", -.34 + a, f + .012, .24, { flat: true })
    k.cyl(.055, .04, .1, "#fff", -.73, f, back + .1).ball(.085, "#3f9a5c", -.73, f + .2, back + .1, { s: [.9, 1.35, .9] })
    // kitchen: counter with a sink and a stove, cabinets above, the fridge at the end
    const teal = "#58c4bf", a = .375, w = .53, cz = back + .14
    k.box(w, .3, .28, teal, a, f, cz).box(w, .035, .3, "#fff", a, f + .3, cz + .01)
    for (const n of [-1, 0, 1]) k.box(.145, .22, .01, teal, a + n * .17, f + .04, cz + .145, { thin: true }).box(.05, .012, .012, INK, a + n * .17, f + .225, cz + .156, { flat: true })
    k.box(w, .22, .15, teal, a, f + .7, back + .075); for (const n of [-.5, .5]) k.box(.012, .05, .012, INK, a + n * .07, f + .73, back + .156, { flat: true }).box(.235, .18, .01, teal, a + n * .255, f + .72, back + .15, { thin: true })
    k.cyl(.07, .065, .085, "#f0714d", a + .15, f + .335, cz).cyl(.074, .074, .014, "#f0714d", a + .15, f + .42, cz).ball(.014, INK, a + .15, f + .443, cz, { flat: true })
    k.cyl(.012, .012, .15, INK, a - .13, f + .335, cz - .07, { flat: true }).box(.016, .016, .1, INK, a - .13, f + .475, cz - .03, { flat: true })
    k.box(.23, .78, .3, "#c9cde0", .765, f, back + .15).box(.23, .008, .01, INK, .765, f + .5, back + .302, { flat: true }); for (const [e, h] of [[.3, .15], [.55, .12]]) k.box(.016, h, .02, INK, .685, f + e, back + .31, { flat: true })
    // a small table for two
    k.cyl(.17, .17, .025, "#fff", .45, f + .24, .3).cyl(.02, .02, .24, INK, .45, f, .3, { flat: true }).cyl(.08, .09, .015, INK, .45, f, .3, { flat: true })
    for (const s of [-1, 1]) k.cyl(.07, .07, .03, "#ffc13b", .45 + s * .27, f + .15, .3).cyl(.05, .065, .15, "#8a5a3c", .45 + s * .27, f, .3)
  },
  manifesto(k) { // taped to the wall; an easter egg that opens the Done Manifesto
    k.box(1.36, 2.06, .03, "#fbf6ea", 0, 0, 0).screen(1.3, 2, 0, .03, .025, donePoster, { px: 420 })
    for (const s of [-1, 1]) k.box(.3, .1, .015, "#ffd97a", s * .64, 1.95, .045, { r: [0, 0, s * -.7], flat: true })
  },
  drawing(k) {
    k.box(.12, 3, .12, "#8a5a3c", -.6, 0, 0, { r: [0, 0, -.16] }).box(.12, 3, .12, "#8a5a3c", .6, 0, 0, { r: [0, 0, .16] }).box(.12, 2.8, .12, "#8a5a3c", 0, 0, -.5, { r: [.25, 0, 0] })
    k.box(1.7, .12, .3, "#8a5a3c", 0, .95, .1).box(1.34, 1.9, .08, "#fff", 0, 1.07, .12, { r: [-.08, 0, 0] })
    k.pic("drawing", 1.3, 1.86, 0, 1.09, .165, { r: [-.08, 0, 0] }) // the sheet is the drawing, edge to edge
  },
  kindle(k) {
    k.box(1.82, 2.54, .16, "#2b2646", 0, 0, 0, { r: [-.06, 0, 0] }).pic("kindle", 1.48, 2, 0, .39, .1, { r: [-.06, 0, 0] })
  },
  isaac(k) { k.box(.01, .01, .01, INK, 0, 0, 0, { flat: true }) }, // it moves, so it has its own file: puzzle.ts
  networth(k) { // the spreadsheet's rising line, and the coins it counts
    k.box(.5, .08, .4, "#2b2646", .1, 0, -.45).box(.12, .4, .08, "#2b2646", .1, .05, -.5).box(2.3, 1.4, .1, "#2b2646", .1, .36, -.5).screen(2.14, 1.24, .1, .44, -.44, chart, { px: 480 })
    const stack = (x: number, z: number, n: number) => { for (let i = 0; i < n; i++) k.cyl(.25, .25, .12, i % 2 ? "#ffc13b" : "#ffd97a", x + (i % 3) * .02, i * .12, z) }
    stack(-1.25, .2, 2); stack(-.68, .3, 4); stack(1.4, .15, 7)
  },
  garmin(k) { k.box(2.7, 1.96, .07, "#fff", 0, 0, 0).screen(2.6, 1.86, 0, .05, .045, heatmap, { px: 400 }) },
  slack(k) { parcel(k, "#f7d79a", "Phantom Slack"); k.cyl(.07, .17, .2, "#ffc13b", .35, .84, 0).ball(.07, "#e2483d", .46, 1.06, .1) },
  inventory(k) { parcel(k, "#58c4bf", "Inventory sheet") },
  grocery(k) { // the shopping bag, resting
    k.shadow(2, .8, 0, 0).box(2, .22, .8, "#8f9b95", 0, 0, 0); stone(k, 1, "#c3c9c4", 0, .22, -.2, 1, -.035)
    k.card([[-.42, 0], [.42, 0], [.48, .85], [-.48, .85]], .45, "#d9a066", 0, .22, .3)
    k.cyl(.07, .09, .7, "#f7d79a", -.25, .85, .5, { r: [0, 0, .2] }).ball(.18, "#e2483d", .06, 1.12, .55).ball(.16, "#8fc457", .3, 1.1, .5)
    for (const x of [-.17, .17]) for (const r of [-.785, .785]) k.box(.17, .035, .02, INK, x, .72, .77, { r: [0, 0, r], flat: true })
    k.box(.16, .03, .02, INK, 0, .5, .77, { flat: true })
  },
  minis(k) {
    k.shadow(2, .8, 0, 0).box(2, .22, .8, "#8f9b95", 0, 0, 0); stone(k, 0, "#c3c9c4", 0, .22, -.2, 1, .045)
    // the paper figure, still standing guard
    k.box(.8, .08, .4, "#fff", 0, .22, .55)
    k.card([[-.28, 0], [.28, 0], [.34, .55], [.55, .95], [.34, .9], [.2, 1], [.2, 1.3], [-.2, 1.3], [-.2, 1], [-.36, .85], [-.34, .5]], .04, "#fff", 0, .3, .55)
    k.box(.05, 1.35, .04, "#f0714d", .55, .45, .6).ball(.05, INK, -.07, 1.42, .6, { flat: true }).ball(.05, INK, .08, 1.42, .6, { flat: true })
  },
}

/** Turns what was just drawn into a part that moves around a point. */
const part = (k: Kit, x: number, y: number, z: number) => { const g = new T.Group(), inner = k.build(); inner.position.set(-x, -y, -z); g.position.set(x, y, z); g.add(inner); return g }
/** Where the open grave is, on the floor of the graveyard. */
const GRAVE = [3.4, -1.9] as const
/** Small movements, by item or by room: the moving parts, and how they move at t seconds. `busy` asks for every frame. Keep them tiny. */
export const MOVING: Record<string, (k: Kit) => { parts: T.Group[]; move: (t: number) => void; busy?: () => boolean }> = {
  graveyard(k) { // an easter egg: once in a while, if you are lucky, a ghost rises from the open grave, looks around and goes back
    const [x, z] = GRAVE, white = "#f6f7ff", r = .4
    const side = [[0, .16], [r * .9, .1], [r, .3], [r, .85], ...Array.from({ length: 12 }, (_, i) => { const a = ((i + 1) / 12) * Math.PI / 2; return [Math.cos(a) * r, .85 + Math.sin(a) * r] })].map(([a, b]) => new T.Vector2(a, b))
    const body = new T.LatheGeometry(side, 48), pos = body.attributes.position
    for (let i = 0; i < pos.count; i++) if (Math.abs(pos.getY(i) - .1) < .001) pos.setY(i, .1 + Math.sin(Math.atan2(pos.getZ(i), pos.getX(i)) * 7) * .07) // the wavy hem
    body.computeVertexNormals()
    k.add(body, white, x, 0, z)
    for (const s of [-1, 1]) k.ball(.05, INK, x + s * .13, .9, z + r * .93, { s: [.85, 1.35, .5], flat: true }).ball(.1, white, x + s * .42, .58, z + .12, { s: [1, .8, .8] })
    k.ball(.035, INK, x, .74, z + r * .985, { s: [1, 1.2, .5], flat: true })
    const ghost = part(k, x, 0, z), ease = (a: number) => T.MathUtils.smootherstep(a, 0, 1), TRY = 15, LUCK = .12 // every 15 seconds it may come out: about once in two minutes
    let start = 0, last = -9, out = false
    return { parts: [ghost], busy: () => ghost.visible, move(t) {
      const entered = t - last > 1; last = t
      if (entered || t - start > TRY) { start = t; out = t > 0 && Math.random() < LUCK }
      const c = t - start - 4, up = out ? ease(c / 2.2) * (1 - ease((c - 7.6) / 1.6)) : 0
      ghost.visible = up > .002
      const look = ease((c - 2.4) / .8) * -1 + ease((c - 4.1) / 1.1) * 2 - ease((c - 6.3) / .8) // left, right, and back to you
      ghost.position.y = -1.5 + up * 1.78 + Math.sin(t * 1.7) * .03 * up
      ghost.rotation.y = look * .6 - .17; ghost.rotation.z = -look * .05
    } }
  },
  trilogy(k) { // Lincoln tells his story, with pauses
    const px = -.56, y = D + .46, z = .2, hair = "#5f4030", black = "#2b2646", flat: [number, number, number] = [1, 1, .55]
    // hair and a beard along the jaw, no mustache; the face sits in front of them
    k.ball(.18, hair, px, y + .53, z, { s: [1, 1.05, .62] }).ball(.16, hair, px, y + .45, z + .01, { s: [1.04, 1, .62] })
    for (const s of [-1, 1]) k.ball(.04, "#f7d79a", px + s * .182, y + .54, z + .01, { s: [.8, 1.2, .8] })
    k.ball(.15, "#f7d79a", px, y + .56, z + .06, { s: [.95, .87, .7], flat: true }).ball(.026, "#e8b87c", px, y + .535, z + .165, { s: [.8, 1.5, .8], flat: true })
    for (const s of [-1, 1]) k.ball(.018, INK, px + s * .055, y + .575, z + .156, { flat: true }).box(.066, .016, .02, hair, px + s * .058, y + .606, z + .145, { r: [0, 0, s * -.15], flat: true })
    // the stovepipe hat: tall, a little wider at the top
    k.cyl(.19, .165, .4, black, px, y + .67, z, { s: flat }, 40).cyl(.28, .28, .03, black, px, y + .645, z, { s: flat }, 40).cyl(.172, .168, .07, "#f0714d", px, y + .675, z, { s: flat, flat: true }, 40)
    const head = part(k, px, y + .3, z)
    k.ball(.034, INK, px, y + .478, z + .142, { s: [1, 1, .4], flat: true }); const mouth = part(k, px, y + .478, z + .142); head.children[0].add(mouth); mouth.scale.y = .2
    return { parts: [head], move(t) {
      const c = t % 9, talk = Math.min(1, Math.max(0, c * 3)) * Math.min(1, Math.max(0, (5.5 - c) * 3)) // 5 seconds of talking, 4 of quiet
      mouth.scale.y = .2 + talk * .55 * Math.abs(Math.sin(t * 5.3) * Math.sin(t * 2.1 + 1)); head.rotation.z = Math.sin(t * .9) * .03 * talk
    } }
  },
  mythrill(k) { // the dragon breathes fire and stirs its wings, the ship hovers
    const b = D + .2, x = .28, wing: [number, number][] = [[0, 0], [.3, .8], [.95, 1], [.84, .72], [.7, .6], [.68, .42], [.5, .4], [.42, .2], [.2, .14]]
    k.card(wing, .04, "#8d7fd6", x + .1, b + .45, -.28); const right = part(k, x + .1, b + .45, -.28)
    k.card(wing.map(([a, e]) => [-a * .72, e] as [number, number]).reverse(), .04, "#8d7fd6", x - .12, b + .45, -.28); const left = part(k, x - .12, b + .45, -.28)
    k.card([[0, -.03], [0, .05], [-.2, .17], [-.17, .08], [-.42, .16], [-.32, .04], [-.5, -.02], [-.3, -.05], [-.36, -.15], [-.14, -.1]], .06, "#f0714d", x - .6, b + 1.12, .08, { r: [0, 0, -.35] }).card([[0, 0], [-.12, .07], [-.28, .05], [-.2, -.01], [-.26, -.06], [-.08, -.05]], .03, "#ffc13b", x - .62, b + 1.12, .13, { r: [0, 0, -.35], flat: true })
    const fire = part(k, x - .6, b + 1.12, .08)
    const sx = -.72, sy = b + 1.72, tilt = -.2
    k.ball(.17, "glass", sx - .01, sy + .09, 0).add(new T.CylinderGeometry(.16, .4, .12, 28), "#c9cde0", sx, sy + .03, 0, { r: [0, 0, tilt] }).add(new T.CylinderGeometry(.4, .2, .09, 28), "#8b8fa8", sx - .015, sy - .075, 0, { r: [0, 0, tilt] })
    for (const a of [-.24, 0, .24]) k.ball(.032, "#ffc13b", sx + a, sy + .015 - a * .2, .32 - Math.abs(a) * .35, { flat: true })
    for (const [a, e] of [[.36, -.2], [.62, -.33]]) k.box(.17, .035, .035, "#e2483d", sx + a + .08, sy + e, .1, { r: [0, 0, -.47], flat: true })
    const ship = part(k, sx, sy, 0)
    return { parts: [right, left, fire, ship], move(t) {
      right.rotation.z = Math.sin(t * .9) * .045; left.rotation.z = -Math.sin(t * .9) * .045
      fire.scale.set(1 + Math.sin(t * 2.6) * .07 + Math.sin(t * 4.1) * .04, 1 + Math.sin(t * 3.3 + 1) * .07, 1)
      ship.position.y = sy + Math.sin(t * .7) * .025
    } }
  },
}

/** Objects with their own place in the room: x, height, depth, and how far they are turned. The others stand in a row. */
export const PLACES: Record<string, [x: number, y: number, z: number, turn?: number]> = {
  picsartdev: [-SEG * 2, TOP, -2.4], picsart: [-SEG, TOP, -2.4], mythrill: [0, TOP, -2.4], trilogy: [SEG, TOP, -2.4], compass: [SEG * 2, TOP, -2.4],
  interior: [-5.4, 0, -2.3], i2next: [-2.1, 1.55, -2.9], familytree: [-5.6, 3.1, -5.35], manifesto: [4.7, 3.85, -5.38], drawing: [5.65, 0, -4.15, -.62],
  kindle: [-5.25, 1.4, -5.2], isaac: [-2.2, 0, -2.7], networth: [1.3, 1.36, -3.1], garmin: [5.1, 2.65, -5.42], inventory: [4.1, 0, -2.5, -.06], slack: [4.05, .85, -2.5, .1],
  minis: [-2, 0, -2.3], grocery: [.75, 0, -2.3],
}
export const W = 14, H = 6.2, STEP = 7, DEPTH = 5.5
const wall = (k: Kit, color: string, floor: string) => {
  k.box(W, H, .3, color, 0, 0, -DEPTH - .15).box(W, .05, DEPTH, floor, 0, -.1, -DEPTH / 2, { flat: true })
}
/** A white sheet of paper taped to the wall. */
const sheet = (k: Kit, x: number, y: number, z: number, tilt: number, draw?: (c: CanvasRenderingContext2D, w: number, h: number) => void, w = .6, h = .84) => {
  k.box(w, h, .015, "#fff", x, y, z, { r: [0, 0, tilt] }).box(.2, .07, .01, "#ffd97a", x - Math.sin(tilt) * h / 2, y + h - .035, z + .018, { r: [0, 0, tilt + .06], flat: true })
  if (draw) k.screen(w * .9, h * .8, x - Math.sin(tilt) * -.05 * h, y + h * .06, z + .012, draw, { r: [0, 0, tilt], px: 260, clear: true })
}
const books = (c: CanvasRenderingContext2D, w: number, h: number) => {
  label(c, "#23263a", "BOOKS", w / 2, h * .12, w * .17)
  ;[.85, .68, .9, .6, .78].forEach((to, i) => { const y = h * (.32 + i * .145); dot(c, "#23263a", w * .12, y, w * .022); fill(c, "#8b8fa8", w * .22, y - w * .015, w * (to - .22), w * .03, 9) })
}
/** The sheets on the right of the monitor: x and y on the wall, tilt, and what is on them (nothing yet = empty). To make one clickable: take it out of this list, draw it
 *  with `sheet` in MODELS, and give it a place in PLACES and an item in data.ts (`go` for a plain link, or a normal item with a card). */
const SHEETS: [number, number, number, typeof books?][] = [[2.1, 3.1, -.03, books], [2.82, 3.2, .025], [3.52, 3.06, -.02]]
/** A moka pot on its wooden trivet. The body is one eight-sided shape, so its outline has no seams. */
const mokaPot = (k: Kit, x: number, y: number, z: number) => {
  const steel = "#c9cde0", b = y + .05, turn: [number, number, number] = [0, Math.PI / 8, 0]
  k.cyl(.33, .33, .05, "#d9a066", x, y, z, {}, 40)
  const body = new T.LatheGeometry([[0, 0], [.24, 0], [.175, .36], [.24, .76], [.05, .86], [0, .86]].map((p) => new T.Vector2(...p as [number, number])), 8).toNonIndexed(); body.computeVertexNormals()
  k.card([[0, .2], [.02, 0], [.26, .2]], .09, steel, x - .15, b + .55, z + .045, { r: [0, Math.PI, 0] }) // the spout
  k.card([[0, 0], [.3, 0], [.25, -.42], [.16, -.42], [.18, -.1], [0, -.1]], .08, "#2b2646", x + .14, b + .73, z - .04) // the handle
  k.add(body, steel, x, b, z, { r: turn }).cyl(.196, .196, .05, "#8b8fa8", x, b + .335, z, { r: turn, flat: true }, 8).ball(.05, "#2b2646", x, b + .89, z)
}
/** Sherma from Hollow Knight: Silksong, after the figurine on my desk: straw hat, white face, wine-red cape, a staff and a flask, on a barrel. */
const sherma = (kit: Kit, x0: number, y0: number, z0: number, size: number, turn: number) => {
  // drawn around zero in its own measures, then put in place at the size asked for
  type O = Parameters<Kit["add"]>[5]
  const x = 0, y = 0, z = 0, put = (g: T.BufferGeometry, q: string, a: number, b: number, c: number, o: O = {}) => {
    const s = o.s ?? 1, m = new T.Matrix4().compose(new T.Vector3(a, b, c), new T.Quaternion().setFromEuler(new T.Euler(...(o.r ?? [0, 0, 0]))), new T.Vector3(...(typeof s === "number" ? [s, s, s] : s) as [number, number, number]))
    kit.add(g.applyMatrix4(m).rotateY(turn).scale(size, size, size), q, x0, y0, z0, { flat: o.flat, thin: o.thin }); return k
  }
  const k = {
    add: put,
    cyl: (a: number, b: number, h: number, q: string, x: number, y: number, z: number, o?: O, seg = 24) => put(new T.CylinderGeometry(a, b, h, seg), q, x, y + h / 2, z, o),
    ball: (r: number, q: string, x: number, y: number, z: number, o?: O) => put(new T.SphereGeometry(r, 20, 14), q, x, y, z, o),
  }
  const gray = "#8b8fa8", gold = "#e8a31c", wine = "#8a3f5a"
  k.cyl(.27, .27, .18, "#a87850", x, y, z, {}, 40).cyl(.274, .274, .04, "#d9a066", x, y + .07, z, { flat: true }, 40) // one wooden base with a rope around its middle
  k.cyl(.1, .19, .285, wine, x, y + .175, z - .02, { s: [1, 1, .7] }, 32).cyl(.1, .125, .25, gray, x, y + .18, z + .045, { flat: true }, 32)
  for (const e of [.235, .31]) k.cyl(.124 - (e - .18) * .1, .124 - (e - .18) * .1, .01, INK, x, y + e, z + .047, { flat: true }, 32)
  k.cyl(.014, .014, .24, "#6f7492", x + .185, y + .175, z + .1, { flat: true }).add(new T.TorusGeometry(.03, .012, 12, 24), "#6f7492", x + .185, y + .445, z + .1, { flat: true }).ball(.032, INK, x + .18, y + .3, z + .11, { flat: true }) // the staff
  k.ball(.045, gold, x - .075, y + .27, z + .17, { flat: true }).ball(.028, gold, x - .075, y + .335, z + .17, { flat: true }).ball(.032, INK, x - .12, y + .31, z + .15, { flat: true }) // the flask
  k.ball(.19, gray, x, y + .57, z).ball(.16, "#fff", x, y + .56, z + .075, { s: [1, .95, .8], flat: true })
  for (const a of [-.065, .065]) k.ball(.036, INK, x + a, y + .545, z + .185, { s: [.75, 1.3, .5], flat: true })
  // the black disc under the brim hides the cone's own lower outline, which dips toward the middle
  k.add(new T.TorusGeometry(.038, .014, 12, 24), gold, x, y + .84, z).cyl(.02, .3, .18, "#ffd97a", x, y + .635, z, {}, 40).cyl(.325, .312, .036, INK, x, y + .597, z, { flat: true }, 40)
}
/** The workshop lamps: they switch on when it gets dark (lamps.ts). */
export const LAMPS = [-2.55, 2.2].map((x) => new T.Vector3(x, H - 1.72, -2.6))
const lamp = (k: Kit, x: number, c: string, n: number) => k.cyl(.03, .03, 1.3, INK, x, H - 1.3, -2.6, { flat: true }).cyl(.16, .6, .45, c, x, H - 1.7, -2.6).ball(.2, `bulb:${n}`, x, H - 1.75, -2.6)

/** One static backdrop per floor, y = 0 is its ground. */
export const ROOMS: Record<string, (k: Kit) => unknown> = {
  hall(k) {
    wall(k, "hall", "hallF")
    k.box(W, .3, .1, "#fff", 0, 0, -5.45)
    k.box(4.7, .03, DEPTH - .1, "#e8a31c", 0, -.05, -DEPTH / 2).box(4.3, .01, DEPTH - .1, "#d8413f", 0, -.02, -DEPTH / 2, { flat: true }).shadow(2.8, 2.8, 0, -2.3, { round: true, reach: .7 })
    for (const x of [-6.2, -3.25, 3.25, 6.2]) k.cyl(.28, .28, 5.25, "#fff", x, .45, -4.6).box(.85, .45, .85, "#fff", x, 0, -4.6).box(.85, H - 5.7, .85, "#fff", x, 5.7, -4.6).shadow(.85, .85, x, -4.6)
    for (const x of [-4.88, 4.88]) { // a bit further out than the gap between the pillars, because they stand further back
      const y = 1.75, z = -5.48, r = .6, h = 2.3, g = .035, m = (r - g) / 2 + g / 2
      const pane = (cx: number, y0: number, y1: number): Pt[] => [[cx - m + g, y0], [cx + m - g, y0], [cx + m - g, y1], [cx - m + g, y1]]
      // the glass above is cut like a fan: three panes around a small half circle
      const fan = (a: number, b: number): Pt[] => [...arc(r - .02, a + .05, b - .05), ...arc(.2, b - .17, a + .17)].map(([q, w]) => [q, w + h + g])
      const third = Math.PI / 3, half = h / 2
      const holes = [pane(-m, g, half - g), pane(m, g, half - g), pane(-m, half + g, h - g), pane(m, half + g, h - g), ...[0, 1, 2].map((i) => fan(i * third, (i + 1) * third))]
      const dome = (e: number, low: number): Pt[] => [[-r - e, low], [r + e, low], ...arc(r + e, 0, Math.PI, 28).map(([q, w]): Pt => [q, w + h])]
      k.card(dome(.13, -.02), .03, "#fff", x, y, z).card(dome(.03, 0), .004, "glass", x, y, z + .04, { flat: true }).card(dome(.13, -.02), .03, "#fff", x, y, z + .06, { holes, thin: true })
      k.box(1.62, .15, .3, "#fff", x, y - .17, z + .17).card([[-.1, 0], [.1, 0], [.15, .3], [-.15, .3]], .1, "#e8a31c", x, y + h + r - .06, z + .1)
      // curtains, tied back to the wall
      const top = 5.18, low = 1.4, tie = 2.95, out = .96
      const inner = (e: number) => e > tie ? T.MathUtils.lerp(.8, .36, T.MathUtils.smoothstep(e, tie, top + .3)) : T.MathUtils.lerp(.68, .8, T.MathUtils.smoothstep(e, low, tie)) // how far the inner edge is from the middle
      const rows = Array.from({ length: 25 }, (_, i) => low + (i / 24) * (top - low))
      for (const s of [-1, 1]) {
        const strip = (f: number, wide: number): Pt[] => { const at = (e: number) => T.MathUtils.lerp(inner(e), out, f); return [...rows.slice(1, -1).map((e): Pt => [s * at(e), e]), ...rows.slice(1, -1).map((e): Pt => [s * (at(e) + wide * Math.sin(((e - low) / (top - low)) * Math.PI)), e]).reverse()] }
        const edge: Pt[] = [...rows.map((e): Pt => [s * inner(e), e]), [s * out, top], [s * out, low]]
        const right = (p: Pt[]) => (s > 0 ? [...p].reverse() : p)
        k.card(right(edge), .06, "#d8413f", x, 0, z + .32); for (const f of [.3, .62]) k.card(right(strip(f, .028)), .004, "#a94b48", x, 0, z + .383, { flat: true })
        k.card(right([[s * .75, tie - .06], [s * 1, tie + .03], [s * 1, tie + .15], [s * .75, tie + .06]]), .1, "#e8a31c", x, 0, z + .31)
        k.ball(.085, "#e8a31c", x + s * 1.06, top + .06, z + .36)
      }
      k.cyl(.028, .028, 2.1, "#e8a31c", x, top + .06 - 1.05, z + .36, { r: [0, 0, Math.PI / 2] })
    }
    for (const x of [-4.28, 4.28]) // waiting for the next ones
      k.shadow(1.45, 1.45, x, -2.4, { round: true, reach: .5 }).cyl(.62, .72, .25, "#fff", x, 0, -2.4).cyl(.42, .48, 1.1, "#fff", x, .25, -2.4).cyl(.58, .58, .16, "#fff", x, 1.35, -2.4)
    for (const x of [-1.8, 1.8]) k.shadow(.56, .56, x, -.8, { round: true, reach: .25 }).cyl(.06, .06, 1.1, "#e8a31c", x, 0, -.8).ball(.14, "#e8a31c", x, 1.2, -.8).cyl(.28, .28, .08, "#e8a31c", x, 0, -.8)
    k.add(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(-1.8, 1.08, -.8), new T.Vector3(0, .2, -.8), new T.Vector3(1.8, 1.08, -.8)), 32, .055, 14), "#d8413f", 0, 0, 0)
  },
  office(k) {
    wall(k, "office", "officeF")
    // one long window, and the city behind it: its lights come on one by one in the evening
    const x0 = -6.3, wide = 12.6, y0 = 2.45, high = 3.1, z = -5.47, rnd = (i: number) => { const q = Math.sin(i * 127.1) * 43758.5453; return q - Math.floor(q) }
    k.box(wide + .3, high + .3, .02, "#fff", 0, y0 - .15, z).box(wide, high, .004, "glass", 0, y0, z + .02, { flat: true })
    const hills: Pt[] = [[0, 0], [wide, 0], [wide, 1.2], [11.6, 1.75], [10.7, 1.3], [9.6, 2], [8.5, 1.35], [7.2, 1.9], [6, 1.3], [4.7, 2.1], [3.4, 1.4], [2.2, 1.85], [1.1, 1.25], [0, 1.6]]
    k.card(hills, .002, "city:1.35", x0, y0, z + .026, { flat: true })
    const tile = (w: number, h: number, q: string, x: number, y: number, z: number) => k.add(new T.PlaneGeometry(w, h), q, x, y + h / 2, z, { flat: true })
    for (const [x, w, h] of [[.7, .8, 1.3], [3.05, .7, 1.55], [5.1, .9, 1.15], [7.45, .75, 1.5], [9.9, .8, 1.25], [12.1, .75, 1.5]]) tile(w, h, "city:.95", x0 + x, y0, z + .034)
    // width, height, shape of the top
    const city: [number, number, string][] = [[1.1, 1.35, "tank"], [.85, 2.1, "step"], [.8, 2.4, "mast"], [1.15, 1.45, "slant"], [.85, 2.3, "spire"], [1.15, 1.3, "tank"], [.85, 2, "slant"]]
    let at = x0 + .3
    city.forEach(([w, h, top], n) => {
      const q = `city:${n % 2 ? .32 : .5}`, mx = at + w / 2, zz = z + .042, up = y0 + h
      if (top === "slant") k.card([[0, 0], [w, 0], [w, h + .28], [0, h]], .002, q, at, y0, zz, { flat: true }); else tile(w, h, q, mx, y0, zz)
      if (top === "step") tile(w * .6, .16, q, mx, up, zz), tile(w * .3, .14, q, mx, up + .16, zz)
      if (top === "mast") tile(.03, .36, q, mx, up, zz).ball(.025, "lit:.4", mx, up + .37, zz, { s: [1, 1, .1], flat: true })
      if (top === "spire") k.card([[-w / 2, 0], [w / 2, 0], [.02, .42], [-.02, .42]], .002, q, mx, up, zz, { flat: true })
      if (top === "tank") tile(.24, .16, q, mx + w * .15, up + .06, zz), tile(.03, .08, q, mx + w * .15 - .08, up, zz), tile(.03, .08, q, mx + w * .15 + .08, up, zz)
      const cols = Math.round(w / .27), gap = w / cols
      for (let c = 0; c < cols; c++) for (let f = 0; f < Math.floor((h - .12) / .3); f++) { const v = rnd(n * 97 + c * 13 + f * 7.3); tile(gap * .45, .13, `lit:${v < .62 ? 5 : (.25 + (v - .62) * 1.7).toFixed(2)}`, at + gap * (c + .5), up - .27 - f * .3, zz + .006) }
      at += w + .87
    })
    const pane = wide / 5, holes = Array.from({ length: 5 }, (_, i): Pt[] => { const a = i * pane + .05, b = (i + 1) * pane - .05; return [[a, .05], [b, .05], [b, high - .05], [a, high - .05]] })
    k.card([[-.15, -.15], [wide + .15, -.15], [wide + .15, high + .15], [-.15, high + .15]], .05, "#fff", x0, y0, z + .06, { holes, thin: true }).box(wide + .5, .1, .26, "#fff", 0, y0 - .24, z + .13)
    // one long desk. Every company has its own part, between two dividers; everything that holds it up is the same.
    const all = SEG * JOBS.length, front = -1.55
    k.shadow(all, 1.7, 0, -2.4, { reach: .3 }).box(all - .1, 1.25, 1.5, "#2b2646", 0, .32, front - .78, { flat: true })
    k.screen(all, 1.28, 0, .3, front, deskFront, { images: ["logo-picsart.webp", "logo-mythrill.webp", "logo-trilogy.webp", "logo-teachtap.webp", "logo-compass.svg", "logo-plana.webp"] })
    JOBS.forEach((j, i) => k.box(SEG - .1, .14, 1.86, j.top, (i - 2) * SEG, TOP - .14, -2.4))
    for (let i = 0; i <= JOBS.length; i++) {
      const x = (i - JOBS.length / 2) * SEG
      k.box(.1, TOP + .22, 1.96, "#fff", x, .3, -2.4) // the divider
      for (const q of [-3.2, -1.6]) k.box(.1, .3, .16, "#4d4773", x, 0, q)
    }
  },
  workshop(k) { // my desk in the middle, the drawing corner on the right
    wall(k, "workshop", "workshopF")
    for (const z of [-4.6, -3.7, -2.8, -1.9, -1]) k.box(W, .01, .035, "#c98f6b", 0, -.05, z, { flat: true })
    // a window on the garden: this floor is at ground level
    const gx = -4.1, gyy = 2.75, gw = 2.05, gh = 2.35, gz = -5.47
    k.box(gw + .2, gh + .2, .03, "#fff", gx + gw / 2, gyy - .1, gz).box(gw, gh, .004, "glass", gx + gw / 2, gyy, gz + .035, { flat: true })
    k.card([[0, 0], [gw, 0], [gw, .95], ...Array.from({ length: 13 }, (_, i): Pt => { const x = gw * (1 - i / 12); return [x, .8 + Math.sin(x * 2.4 + .4) * .2] })], .002, "out:#b9d4b4", gx, gyy, gz + .042, { flat: true })
    k.card([[0, 0], [gw, 0], ...Array.from({ length: 13 }, (_, i): Pt => { const x = gw * (1 - i / 12); return [x, .48 + Math.sin(x * 1.9 + 2.2) * .12] })], .002, "out:#9cc08f", gx, gyy, gz + .05, { flat: true })
    k.add(new T.PlaneGeometry(.09, .6), "out:#a17a62", gx + 1.62, gyy + .72, gz + .058, { flat: true })
    for (const [x, y, q] of [[1.62, 1.35, .36], [1.4, 1.15, .24], [1.85, 1.15, .25]]) k.add(new T.CircleGeometry(q, 24), "out:#7fab7a", gx + x, gyy + y, gz + .064, { flat: true })
    const half = gw / 2, mid = 1.4, holes: Pt[][] = [[.05, half - .035, .05, mid - .035], [half + .035, gw - .05, .05, mid - .035], [.05, half - .035, mid + .035, gh - .05], [half + .035, gw - .05, mid + .035, gh - .05]].map(([a, b, c, d]) => [[a, c], [b, c], [b, d], [a, d]])
    k.card([[-.1, -.1], [gw + .1, -.1], [gw + .1, gh + .1], [-.1, gh + .1]], .05, "#fff", gx, gyy, gz + .08, { holes, thin: true }).box(gw + .36, .1, .3, "#fff", gx + half, gyy - .2, gz + .17)
    k.shadow(1.9, 1.5, -5.4, -2.3).shadow(5.8, 1.9, .15, -3.2, { reach: .5 })
    // the desk: a laptop, and the big screen above it
    const y = 1.55
    k.box(6, .18, 2, "#f7e3b5", .15, y - .18, -3.2).box(.18, 1.37, 1.7, "#fff", -2.65, 0, -3.2).box(1.3, 1.37, 1.7, "#fff", 2.35, 0, -3.2)
    for (const e of [.12, .74]) k.box(1.1, .54, .01, INK, 2.35, e, -2.34, { flat: true }).box(1.07, .51, .01, "#d9a066", 2.35, e + .015, -2.33, { flat: true }).box(.2, .07, .01, INK, 2.35, e + .44, -2.32, { flat: true }) // oak drawers
    const mx = 0
    k.box(1, .06, .6, "#2b2646", mx, y, -3.75).box(.16, 1.6, .1, "#2b2646", mx, y, -3.95).box(3.06, 1.86, .12, "#2b2646", mx, y + 1.2, -3.8).screen(2.9, 1.7, mx, y + 1.28, -3.73, setup, { px: 440, glow: true })
    k.box(1.75, .07, 1.05, "#c9cde0", mx, y, -2.8).box(1.75, 1.08, .06, "#c9cde0", mx, y + .06, -3.36, { r: [-.12, 0, 0] })
    k.box(1.5, .015, .42, "#6f7492", mx, y + .07, -2.98, { flat: true }).box(.55, .015, .3, "#b4b9cf", mx, y + .07, -2.5, { flat: true })
    k.box(1.72, 1.045, .004, "#15172a", mx, y + .078, -3.325, { r: [-.12, 0, 0], flat: true }).screen(1.66, .97, mx, y + .125, -3.315, editor, { r: [-.12, 0, 0], px: 560, glow: true }) // thin black edges
    // one phone on its stand
    k.cyl(.15, .17, .05, "#8a5a3c", 1.35, y, -3.58).cyl(.035, .06, .19, "#8a5a3c", 1.35, y + .03, -3.6)
    device(k, 1.32, y + .2, -3.5, .42, .84, -.72, clock, "", 5, .28) // turned to the chair
    sherma(k, -1.47, y + .03, -3.9, .68, .4)
    k.add(new T.TorusGeometry(.085, .026, 14, 28), "#f0714d", 2.03, y + .15, -2.55).cyl(.15, .135, .3, "#f0714d", 2.17, y, -2.55, {}, 40).cyl(.125, .125, .004, "#5a3d33", 2.17, y + .3, -2.55, { flat: true }, 40)
    mokaPot(k, 2.72, y, -2.85)
    { // my chair, turned to the side: I just got up
      const x = -.3, z = -1.15, t = 1.05, at = (a: number, b: number): [number, number] => [x + a * Math.cos(t) + b * Math.sin(t), z - a * Math.sin(t) + b * Math.cos(t)], q = "#58c4bf"
      const on = (w: number, h: number, d: number, c: string, a: number, up: number, b: number, o = {}) => k.box(w, h, d, c, at(a, b)[0], up, at(a, b)[1], { r: [0, t, 0], ...o })
      k.shadow(.9, .8, x, z, { round: true })
      for (let i = 0; i < 5; i++) { const e = .3 + i * Math.PI * .4, dx = Math.cos(e), dz = Math.sin(e); k.box(.46, .06, .08, INK, x + dx * .22, .12, z + dz * .22, { r: [0, -e, 0], flat: true }).ball(.065, INK, x + dx * .43, .065, z + dz * .43, { flat: true }) }
      k.cyl(.045, .045, .6, "#8b8fa8", x, .16, z).cyl(.09, .09, .05, INK, x, .72, z, { flat: true })
      on(.86, .15, .82, q, 0, .77, 0); on(.2, .3, .05, INK, 0, .8, -.45); on(.78, .66, .12, q, 0, 1.03, -.44)
      for (const s of [-1, 1]) { on(.05, .28, .07, INK, s * .46, .84, -.05); on(.1, .05, .46, INK, s * .46, 1.12, .02) }
    }
    // the drawing corner: a chair turned to the easel
    k.shadow(1.7, 1.2, 5.7, -4.1, { turn: -.62 })
    const cx = 4.75, cz = -2.35, t = -.62 + Math.PI, at = (a: number, b: number): [number, number] => [cx + a * Math.cos(t) + b * Math.sin(t), cz - a * Math.sin(t) + b * Math.cos(t)]
    k.shadow(.8, .8, cx, cz, { turn: t + Math.PI }).box(.8, .12, .75, "#d9a066", cx, .85, cz, { r: [0, t, 0] })
    for (const a of [-.32, .32]) { for (const b of [-.3, .3]) k.box(.09, .85, .09, "#8a5a3c", at(a, b)[0], 0, at(a, b)[1], { r: [0, t, 0] }); k.box(.09, .58, .09, "#8a5a3c", at(a, -.33)[0], .95, at(a, -.33)[1], { r: [0, t, 0] }) }
    k.box(.8, .2, .08, "#d9a066", at(0, -.33)[0], 1.38, at(0, -.33)[1], { r: [0, t, 0] })
    k.shadow(.65, .6, 4.1, -4.9).box(.65, .8, .6, "#d9a066", 4.1, 0, -4.9).cyl(.12, .1, .28, "#58c4bf", 4.2, .8, -4.85); for (const [a, q] of [[-.2, "#f0714d"], [.1, "#ffc13b"]] as [number, string][]) k.cyl(.025, .025, .4, q, 4.2 - a * .3, .95, -4.85, { r: [0, 0, a] })
    for (const [x, y, tilt, draw] of SHEETS) sheet(k, x, y, -5.4, tilt, draw)
    LAMPS.forEach((p, n) => lamp(k, p.x, "#ffc13b", n))
  },
  // every project where it is used: living room, games, desk, sport. New ones join their corner, and the shelf has space.
  archive(k) {
    wall(k, "archive", "archiveF")
    k.box(W, .26, .08, "#fff", 0, 0, -5.46)
    k.box(9.5, .14, .95, "#d9a066", -1.95, 4.5, -4.95); for (const x of [-6.2, -3.6, -.6, 2.2]) k.box(.12, .4, .7, "#8a5a3c", x, 4.1, -5.05)
    const colors = ["#f7d79a", "#58c4bf", "#ff9ec4", "#8d7fd6", "#f7d79a", "#8fc457"]
    ;[-5.1, -4.05, -1.7, -.65, .4, 2.1].forEach((x, i) => k.box(.92, .72, .75, colors[i], x, 4.64, -4.9).box(.98, .16, .8, colors[i], x, 5.3, -4.9).box(.42, .22, .02, "#fff", x, 4.85, -4.5))
    for (let i = 0; i < 5; i++) k.box(.16, .85 - (i % 3) * .1, .6, ["#f0714d", "#fff", "#8d7fd6", "#ffc13b", "#58c4bf"][i], -3.25 + i * .18, 4.64, -4.9)
    k.shadow(2.6, .85, -5.3, -4.8).shadow(.8, .8, 2.05, -2.45, { round: true, reach: .15 }).shadow(3.5, 1.5, 1.35, -3.1, { reach: .5 }).shadow(1.5, 1, 4.1, -2.5).shadow(1.7, .5, 5.95, -4.7)
    // living room: the Kindle stands on the sideboard, and its robot vacuum is out
    k.box(2.6, .95, .85, "#8a5a3c", -5.3, .15, -4.8).box(1.2, .75, .05, "#d9a066", -5.93, .25, -4.35).box(1.2, .75, .05, "#d9a066", -4.67, .25, -4.35)
    k.cyl(.17, .13, .28, "#fff", -6.38, 1.1, -4.6).ball(.27, "#3f9a5c", -6.38, 1.55, -4.6)
    k.box(.12, .5, .7, "#c9cde0", -6.75, 0, -3.2).box(.5, .07, .36, "#8b8fa8", -6.45, 0, -3.25) // the vacuum's dock (see vacuum.ts)
    // the money desk, with the safe under it
    k.box(3.5, .16, 1.5, "#f7e3b5", 1.35, 1.2, -3.1); for (const x of [-.25, 2.95]) for (const z of [-3.7, -2.5]) k.box(.16, 1.2, .16, "#8a5a3c", x, 0, z)
    k.box(1.1, 1.05, 1, "#8b8fa8", .6, .05, -3.2).box(.9, .85, .05, "#c9cde0", .6, .15, -2.67).cyl(.17, .17, .07, "#fff", .6, .5, -2.6, { r: [Math.PI / 2, 0, 0] })
    k.cyl(.4, .4, .12, "#f0714d", 2.05, .75, -2.45).cyl(.05, .05, .65, INK, 2.05, .1, -2.45, { flat: true }).cyl(.38, .42, .1, "#2b2646", 2.05, .03, -2.45)
    // sport: weights under the workout calendar
    k.box(1.7, .7, .5, "#2b2646", 5.95, 0, -4.7)
    const bell = (x: number, y: number, z: number, q: string) => k.cyl(.05, .05, .6, "#8b8fa8", x, y - .3, z, { r: [0, 0, Math.PI / 2] }).cyl(.19, .19, .17, q, x - .28, y - .085, z, { r: [0, 0, Math.PI / 2] }).cyl(.19, .19, .17, q, x + .28, y - .085, z, { r: [0, 0, Math.PI / 2] })
    bell(5.55, .89, -4.65, "#f0714d"); bell(6.35, .89, -4.65, "#ffc13b")
    k.ball(.3, "#e2483d", 6, .3, -2.8).add(new T.TorusGeometry(.17, .045, 6, 14), "#e2483d", 6, .65, -2.8)
  },
  graveyard(k) {
    k.box(W, H, .3, "grave", 0, 0, -DEPTH - .15).box(W, .05, DEPTH, "graveF", 0, -.1, -DEPTH / 2, { flat: true })
    // hills far behind, and the moon
    k.card([[-7, 0], ...Array.from({ length: 57 }, (_, i): [number, number] => [-7 + i / 4, 1.75 + Math.sin(i * .17 + .6) * .4 + Math.sin(i * .06) * .25]), [7, 0]].reverse() as [number, number][], .02, "#4b695e", 0, 0, -5.49, { flat: true })
    const mx = 3.9, my = 4.5, face: [number, number, number] = [Math.PI / 2, 0, 0]
    k.add(new T.CylinderGeometry(.72, .72, .06, 56), "#f4f0c8", mx, my, -5.36, { r: face })
    for (const [a, e, r] of [[-.25, .22, .17], [.28, -.08, .12], [-.12, -.34, .1], [.2, .38, .07]]) k.add(new T.CylinderGeometry(r, r, .01, 28), "#e0daa6", mx + a, my + e, -5.32, { r: face, flat: true })
    // an iron fence that nobody repairs: posts lean, one is gone, and a rail came loose
    for (let i = 0; i < 23; i++) if (i !== 15) {
      const x = -6.6 + i * .6, lean = Math.sin(i * 2.7) * .05 + (i === 4 || i === 16 ? .14 : 0), h = 1.12 + Math.sin(i * 4.3) * .07, at = (d: number): [number, number] => [x - Math.sin(lean) * d, Math.cos(lean) * d]
      k.add(new T.BoxGeometry(.07, h, .07), "#24443d", ...at(h / 2), -5, { r: [0, 0, lean] }).add(new T.CylinderGeometry(0, .085, .18, 12), "#24443d", ...at(h + .1), -5, { r: [0, 0, lean] })
    }
    k.box(8.5, .07, .05, "#24443d", -2.45, .86, -5, { r: [0, 0, .006] }).box(4, .07, .05, "#24443d", 4.72, .86, -5, { r: [0, 0, -.012] }).box(1.05, .07, .05, "#24443d", 2.3, .55, -4.95, { r: [0, 0, -.62] }).box(13.5, .07, .05, "#24443d", 0, .25, -5)
    // old stones nobody remembers, sunk into the ground at all angles
    const tomb = (n: number, x: number, z: number, s: number, tilt: number) => {
      k.shadow(1.7 * s, .5, x, z + .15); stone(k, n, "#93a59c", x, -.12, z, s, tilt)
      k.add(new T.LatheGeometry([[0, 0], [1, 0], [.9, .1], [.6, .19], [0, .22]].map(([a, b]) => new T.Vector2(a, b)), 28), "#769679", x + .04, -.03, z + .32 * s, { s: [1.02 * s, .8, .3] })
    }
    tomb(2, -5.6, -3.9, .8, .13); tomb(1, -3.95, -4.4, .6, -.12); tomb(3, -4.75, -2.3, .58, -.07); tomb(0, 3.3, -3.4, .76, -.1)
    k.card([[-.42, 0], [.4, 0], [.3, .2], [.02, .33], [-.3, .22]], .2, "#93a59c", -3.85, 0, -1.75, { s: .8, r: [0, .35, 0] }) // the piece that broke off
    // a bare tree: each branch is a tube that gets thinner
    const branch = (pts: [number, number, number][], from: number, to: number) => {
      const curve = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), n = 24, g = new T.TubeGeometry(curve, n, 1, 12), pos = g.attributes.position, v = new T.Vector3()
      for (let i = 0; i < pos.count; i++) { const u = Math.floor(i / 13) / n, c = curve.getPointAt(u); v.fromBufferAttribute(pos, i).sub(c).multiplyScalar(from + (to - from) * u).add(c); pos.setXYZ(i, v.x, v.y, v.z) }
      k.add(g, "#5d4a5e", 5.75, 0, -4.2)
    }
    branch([[.1, 0, 0], [0, .9, 0], [.1, 1.8, 0], [-.05, 2.7, 0], [.1, 3.7, 0]], .24, .03)
    branch([[.06, 1.6, 0], [-.45, 2.2, .05], [-.7, 2.9, .05], [-1.3, 3.3, .05]], .13, .025)
    branch([[0, 2.2, 0], [.4, 2.7, 0], [.5, 3.3, 0], [.85, 3.7, 0]], .11, .025)
    branch([[-.62, 2.6, .05], [-1, 2.65, .05], [-1.35, 2.5, .05]], .06, .02)
    // a grave dug in advance, its earth and the spade. The ghost lives here.
    const [gx, gz] = GRAVE
    k.box(2, .07, 1.15, "#7b5a49", gx, 0, gz).box(1.72, .01, .85, "#1d1f33", gx, .072, gz, { flat: true })
    const dome = [[0, 0], ...Array.from({ length: 13 }, (_, i) => [Math.cos(i / 12 * Math.PI / 2) * .72, Math.sin(i / 12 * Math.PI / 2) * .5])].map(([a, b]) => new T.Vector2(a, b))
    k.shadow(1.4, 1, 5.3, -1.9, { round: true }).cyl(.035, .035, 1.25, "#d9a066", 5.3, .4, -1.9, { r: [0, 0, -.16] }, 12).box(.3, .07, .07, "#d9a066", 5.4, 1.62, -1.9, { r: [0, 0, -.16] }).add(new T.LatheGeometry(dome, 36), "#7b5a49", 5.3, 0, -1.9, { s: [1, 1, .8] })
    // tufts of grass
    for (const [x, z, s] of [[-6.1, -3.2, 1], [-3.3, -3.9, .9], [-5.4, -2, 1], [1.95, -3.7, 1], [2.15, -1.2, 1.1], [4.1, -2.9, .8], [6.35, -3, 1]]) for (const [dx, h, lean] of [[-.09, .2, .45], [-.03, .3, .12], [.04, .25, -.2], [.1, .17, -.55]]) k.card([[-.035, 0], [.035, 0], [0, h]], .02, "#5f8569", x + dx * s, -.05, z, { s, r: [0, 0, lean], flat: true })
  },
}

// Placeholder models, all built from simple shapes. Each one stands on y = 0 and faces the viewer (+z).
// To swap in a Blender model later, replace the function for that id.
import * as T from "three"
import { INK, Kit } from "./ink"

const D = 0 // the objects of the workplace stand on the long desk
const phone = (k: Kit, x: number, y: number, z: number, screen: string, tilt: number, s = 1) => {
  k.box(.62 * s, 1.15 * s, .1, "#2b2646", x, y, z, { r: [0, tilt, 0] })
  k.box(.5 * s, .95 * s, .02, screen, x + Math.sin(tilt) * .06, y + .1 * s, z + .06, { r: [0, tilt, 0], flat: true })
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
/** What the big screen shows: this house, as a pixel game. */
const game = (c: CanvasRenderingContext2D, w: number, h: number) => {
  const px = w / 96, box = (q: string, x: number, y: number, a: number, b: number) => { c.fillStyle = q; c.fillRect(x * px, y * px, a * px + .6, b * px + .6) }
  const rnd = (i: number) => { const q = Math.sin(i * 91.7) * 43758.5; return q - Math.floor(q) }
  ;["#8fb4ee", "#a3c3f2", "#b9d2f6", "#d2e1f8", "#f1e4dc"].forEach((q, i) => box(q, 0, i * 6, 96, 6))
  box("#ffd257", 12, 9, 8, 6); box("#ffd257", 13, 8, 6, 8); box("#ffe9a3", 14, 10, 3, 3)
  for (const [x, y] of [[27, 6], [76, 9], [40, 12]]) { box("#fff", x, y, 11, 2); box("#fff", x + 2, y - 2, 6, 2) }
  for (let x = 0; x < 96; x++) box("#9dbd9a", x, 26 - Math.round(3 * Math.sin(x / 9) + 2 * Math.sin(x / 4 + 1)), 1, 9)
  box("#7fb069", 0, 30, 96, 2); box("#a5785a", 0, 32, 96, 26); box("#8f654b", 0, 42, 96, 16)
  for (let i = 0; i < 70; i++) box(i % 3 ? "#7c5640" : "#c0956f", Math.floor(rnd(i) * 96), 33 + Math.floor(rnd(i + 99) * 20), 2, 1)
  for (const [x, y, q] of [[6, 40, "#f2c768"], [80, 37, "#9fe0e6"], [24, 47, "#c79bf0"], [87, 46, "#f2c768"]] as [number, number, string][]) { box(q, x, y, 3, 2); box(q, x + 1, y - 1, 2, 4) }
  for (const x of [8, 32, 84]) { box("#8a5a3c", x + 3, 22, 2, 8); box("#6fa15c", x, 14, 8, 8); box("#86b874", x + 1, 13, 5, 5) }
  box("#5f7fc2", 47, 6, 22, 2); box("#5f7fc2", 49, 4, 18, 2); box("#5f7fc2", 51, 2, 14, 2); box("#ffe9a3", 56, 4, 4, 2)
  ;["#f8dc98", "#c5d6f6", "#f4bfa6", "#cfc2f0", "#56766a"].forEach((q, i) => { box("#fff", 48, 8 + i * 8, 20, 8); box(q, 49, 9 + i * 8, 18, 7) })
  box("#fff", 48, 48, 20, 1); box("#555a78", 57, 11, 3, 3); box("#fff", 56, 14, 5, 2)
  ;["#b98cf0", "#f3bccb", "#6b5b8c", "#4f9c83", "#fff"].forEach((q, i) => box(q, 50 + i * 3.4, 22, 2.6, 2))
  box("#fff", 53, 30, 10, 1); box("#23263a", 56, 26, 5, 3); box("#e8c7a2", 50, 36, 4, 4); box("#d97264", 60, 37, 5, 3); box("#c3c9c4", 52, 44, 3, 4); box("#c3c9c4", 60, 44, 3, 4)
  sprite(c, px, 74, 20, [".hhhh.", "hhhhhh", "hsesse", ".ssss.", "tttttt", "sttttk", ".tttt.", ".pppp.", ".p..p.", ".b..b."], { h: "#4a342b", s: "#f4cfa8", e: "#23263a", t: "#d97264", p: "#4c5f96", b: "#23263a", k: "#f4cfa8" })
  sprite(c, px, 20, 25, ["..ggg..", ".ggggg.", "ggeggeg", "ggggggg", "ggggggg"], { g: "#8fd6a0", e: "#23263a" })
  for (let i = 0; i < 8; i++) { box(i === 2 ? "#ffe9a3" : "#4c5f96", 3 + i * 7, 51, 6, 6); box(["#c9cde0", "#8a5a3c", "#f2c768", "#7fb069", "#d97264", "#9fe0e6", "#b98cf0", "#e8c7a2"][i], 5 + i * 7, 53, 2, 2) }
  for (let i = 0; i < 4; i++) sprite(c, px, 68 + i * 6.5, 51, ["r.r", "rrr", "rrr", ".r."].map((q) => q.replace(/(.)/g, "$1$1").slice(0, 5)), { r: i < 3 ? "#e2585a" : "#6b4a45" })
}
/** Career, oldest first. The desk is one piece, and every company gets its own part of it. */
const JOBS = [
  { years: "2016 – 2019", top: "#e8b87c" }, { years: "2019 – 2022", top: "#f3bccb" }, { years: "2022 – 2023", top: "#4b4468" }, { years: "2024 – 2025", top: "#d9a066" }, { years: "2026 – now", top: "#fff" },
]
const SEG = 2.5, TOP = 1.75
const deskFront = (c: CanvasRenderingContext2D, w: number, h: number, [picsart, mythrill, trilogy, teachtap, compass]: HTMLImageElement[]) => {
  const u = w / (SEG * JOBS.length), strip = .4 * u, panel = h - strip, seg = SEG * u, mid = panel / 2
  const put = (img: HTMLImageElement, x: number, high: number, round = 0) => {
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
  put(trilogy, SEG * 3.32, .28); put(teachtap, SEG * 3.8, .62, .24); put(compass, SEG * 4.5, .25)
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
/** A round-topped shape, `r` half its width and `h` its straight part. */
const vault = (r: number, h: number): [number, number][] => [[-r, 0], [r, 0], ...Array.from({ length: 17 }, (_, i): [number, number] => [Math.cos((i / 16) * Math.PI) * r, h + Math.sin((i / 16) * Math.PI) * r])]
const arch: [number, number][] = [[-.8, 0], [.8, 0], [.8, 1.5], [.7, 1.85], [.42, 2.12], [0, 2.22], [-.42, 2.12], [-.7, 1.85], [-.8, 1.5]]

export const MODELS: Record<string, (k: Kit) => unknown> = {
  i2maps(k) {
    k.cyl(1.25, 1.4, .3, "#fff", 0, 0, 0).cyl(.85, .95, 1.2, "#fff", 0, .3, 0).cyl(1.1, 1.1, .2, "#fff", 0, 1.5, 0)
    k.box(.62, .75, .16, "#3a3558", 0, 1.7, 0).box(.62, .75, .16, "#3a3558", 0, 3.5, 0)
    k.add(new T.CylinderGeometry(.82, .82, .36, 20), "#4d4773", 0, 2.95, 0, { r: [Math.PI / 2, 0, 0] })
    k.add(new T.CylinderGeometry(.62, .62, .1, 20), "#e9f2d8", 0, 2.95, .2, { r: [Math.PI / 2, 0, 0] })
    k.pic("i2maps", 1.2, 1.2, 0, 2.35, .262, { disc: true })
    for (const [x, y] of [[-.86, 3.2], [-.86, 2.7], [.86, 3.2], [.86, 2.95], [.86, 2.7]]) k.box(.12, .16, .16, "#ffc13b", x, y, 0)
  },
  // homes for sale, and the same app on two kinds of phone
  compass(k) {
    k.box(1.05, .06, .8, "#8fc457", -.42, D, -.1).box(.72, .5, .5, "#fff", -.42, D + .06, -.12)
    k.card([[-.48, 0], [.48, 0], [0, .42]], .64, "#5f7fc2", -.42, D + .56, -.44).box(.15, .28, .03, "#f0714d", -.3, D + .06, .15).box(.16, .15, .03, "glass", -.62, D + .24, .15)
    k.box(.07, 1.5, .07, "#fff", .96, D, -.2).box(.85, .07, .07, "#fff", .6, D + 1.3, -.2).box(.68, .42, .05, "#2b2646", .52, D + .82, -.2).screen(.62, .36, .52, D + .85, -.165, words("#3a3e58", "#ffffff", 32, ["FOR", "SALE"]))
    phone(k, .22, D, .4, "#8fe08a", .15, .55); phone(k, .62, D, .4, "#8fe08a", -.15, .55)
  },
  // Athena's owl on the books, and a history teacher stepping out of a phone
  trilogy(k) {
    k.box(1.05, .2, .8, "#f0714d", .35, D, -.05).box(.92, .18, .74, "#58c4bf", .39, D + .2, -.05).box(1, .18, .74, "#ffc13b", .32, D + .38, -.05)
    const y = D + .56
    k.ball(.36, "#d9a066", .35, y + .4, 0, { s: [1, 1.15, .85] }).ball(.22, "#f7e3b5", .35, y + .3, .17, { s: [1, 1.1, .7], flat: true })
    for (const s of [-1, 1]) k.ball(.13, "#fff", .35 + s * .14, y + .6, .24, { s: [1, 1, .5] }).ball(.055, INK, .35 + s * .13, y + .6, .32, { flat: true }).ball(.2, "#8a5a3c", .35 + s * .35, y + .36, 0, { s: [.4, 1.2, .8] })
    k.cyl(0, .06, .13, "#e8a31c", .35, y + .43, .33, { r: [2.6, 0, 0] }, 4).cyl(.2, .24, .14, "#2b2646", .35, y + .76, 0).box(.62, .05, .62, "#2b2646", .35, y + .9, 0, { r: [0, .75, 0] }).box(.03, .24, .03, "#ffc13b", .72, y + .69, .1)
    phone(k, -.55, D, .1, "#ffd97a", 0, 1.2)
    k.cyl(.13, .24, .26, "#5f7fc2", -.55, D + .14, .22, { s: [1, 1, .5] }).ball(.16, "#8a5a3c", -.55, D + .5, .24, { s: [1, 1, .6] }).ball(.135, "#f7d79a", -.55, D + .56, .3, { s: [1, 1, .6], flat: true })
    for (const s of [-1, 1]) k.ball(.022, INK, -.55 + s * .055, D + .57, .39, { flat: true })
    k.cyl(.23, .23, .035, "#2b2646", -.55, D + .66, .26).cyl(.14, .14, .27, "#2b2646", -.55, D + .69, .26)
  },
  // an open book with a dragon and a planet coming out of it, and character cards
  mythrill(k) {
    k.box(.86, .14, 1, "#fff", -.42, D + .08, 0, { r: [.2, 0, .14] }).box(.86, .14, 1, "#fff", .42, D + .08, 0, { r: [.2, 0, -.14] })
    const c = "#8fc457", b = D + .3
    const wing: [number, number][] = [[0, 0], [.35, .75], [.95, .95], [.82, .55], [.62, .5], [.55, .22], [.32, .2]]
    k.card(wing, .05, "#8d7fd6", .1, b + .35, -.25).card(wing.map(([x, y]) => [-x, y] as [number, number]).reverse(), .05, "#8d7fd6", -.15, b + .35, -.25)
    k.ball(.36, c, 0, b + .28, 0, { s: [1, 1.1, .9] }).ball(.23, "#f7e3b5", -.04, b + .24, .2, { s: [1, 1.2, .7], flat: true })
    k.cyl(.13, .2, .55, c, -.12, b + .5, .05, { r: [0, 0, .25] }).ball(.21, c, -.24, b + 1.13, .1, { s: [1.15, .9, 1] }).box(.26, .14, .22, c, -.43, b + 1.0, .14)
    k.cyl(0, .05, .2, "#ffc13b", -.12, b + 1.27, .02, { r: [0, 0, -.4] }).cyl(0, .05, .2, "#ffc13b", -.24, b + 1.3, 0, { r: [0, 0, -.1] }).ball(.04, INK, -.31, b + 1.18, .28, { flat: true })
    k.cyl(0, .13, .75, c, .42, b - .02, .12, { r: [0, 0, -1.2] })
    k.cyl(0, .13, .4, "#f0714d", -.76, b + .86, .16, { r: [0, 0, -1.45] }).cyl(0, .07, .25, "#ffc13b", -.68, b + .93, .22, { r: [0, 0, -1.45], flat: true })
    k.ball(.17, "#ffc13b", .72, b + 1.4, -.05).add(new T.TorusGeometry(.28, .025, 5, 24), "#f0714d", .72, b + 1.4, -.05, { r: [1.2, .3, 0] })
    k.box(.3, .44, .03, "#8d7fd6", .72, D, .52, { r: [-.25, -.25, 0] }).box(.3, .44, .03, "#f0714d", .52, D, .56, { r: [-.25, .1, .1] })
  },
  // a photo being decorated with stickers
  picsart(k) {
    k.box(1.6, 1.3, .1, "#fff", 0, D, -.1).box(1.36, 1.06, .03, "#ff9ec4", 0, D + .12, -.04, { flat: true })
    k.ball(.24, "#ffc13b", .05, D + .72, -.02, { s: [1, 1, .15] }).card([[-.68, 0], [.68, 0], [.68, .3], [.35, .55], [.1, .3], [-.25, .62], [-.68, .22]], .03, "#8d7fd6", 0, D + .12, -.02).box(1.36, .16, .03, "#58c4bf", 0, D + .12, .03, { flat: true })
    const sticker = (pts: [number, number][], color: string, x: number, y: number, r: number, s: number) => k.card(pts, .03, "#fff", x, y, .06, { r: [0, 0, r], s: [s * 1.35, s * 1.35, 1] }).card(pts, .03, color, x, y, .1, { r: [0, 0, r], s, flat: true })
    sticker(heart, "#e2483d", -.72, D + 1.18, .25, 1); sticker(star(5, .13, .29), "#ffc13b", .74, D + 1.2, -.2, 1)
    k.cyl(.26, .26, .05, "#ffc13b", .74, D + .42, .1, { r: [Math.PI / 2, 0, 0] }).ball(.035, INK, .66, D + .48, .14, { flat: true }).ball(.035, INK, .82, D + .48, .14, { flat: true }).add(new T.TorusGeometry(.12, .02, 4, 12, Math.PI), INK, .74, D + .41, .14, { r: [0, 0, Math.PI], flat: true })
    k.cyl(.15, .13, .32, "#58c4bf", -.74, D, .36); for (const [a, q] of [[-.2, "#f0714d"], [.05, "#8d7fd6"], [.25, "#8fc457"]] as [number, string][]) k.cyl(.03, .03, .5, "#8a5a3c", -.74 - a * .5, D + .22, .36, { r: [0, 0, a] }).ball(.055, q, -.74 - a * 1.15, D + .74, .36)
  },
  // the video editor on a laptop, a film clapper, and a letter for the font app
  picsartdev(k) {
    k.box(1.35, .08, .8, "#c9cde0", -.2, D, .05).box(1.35, .95, .08, "#c9cde0", -.2, D + .08, -.37, { r: [-.15, 0, 0] }).box(1.05, .02, .38, "#8b8fa8", -.2, D + .08, 0, { flat: true })
    k.screen(1.2, .8, -.2, D + .16, -.31, (c, w, h) => {
      c.fillStyle = "#2a2d42"; c.fillRect(0, 0, w, h); c.fillStyle = "#cbd9f3"; c.fillRect(w * .2, h * .06, w * .6, h * .46)
      ;[.3, .42, .54, .66].forEach((x, i) => { c.globalAlpha = .3 + i * .23; c.fillStyle = "#e0876a"; c.beginPath(); c.arc(w * x, h * (.38 - Math.sin((i / 3) * Math.PI) * .2), h * .07, 0, 7); c.fill() }); c.globalAlpha = 1
      ;[["#f2c768", .06, .5], ["#86b3cf", .3, .62], ["#c1b5ea", .12, .4]].forEach(([q, x, l], i) => { c.fillStyle = q as string; c.fillRect(w * (x as number), h * (.6 + i * .125), w * (l as number), h * .09) })
      c.fillStyle = "#fff"; c.fillRect(w * .5, h * .56, 3, h * .4)
    }, { r: [-.15, 0, 0] })
    k.box(.62, .42, .07, "#2b2646", .72, D, .32, { r: [0, -.2, 0] }).box(.62, .11, .07, "#fff", .7, D + .5, .32, { r: [0, -.2, .28] }).box(.62, .1, .07, "#fff", .72, D + .42, .32, { r: [0, -.2, 0] })
    k.box(.42, .42, .42, "#ffc13b", -.72, D, .5, { r: [0, .25, 0] }).screen(.36, .36, -.665, D + .03, .72, words("#f2c768", "#2a2d42", 52, ["Aa"]), { r: [0, .25, 0] })
  },
  // ---- workshop
  i2next(k) { // stands on the big desk
    k.box(.95, .12, .7, "#fff", 0, 0, 0).box(.2, .55, .16, "#fff", 0, .1, -.16)
    k.box(.42, .42, .12, "#3a3558", 0, .08, 0).box(.42, .42, .12, "#3a3558", 0, 1.12, 0)
    k.add(new T.CylinderGeometry(.5, .5, .24, 20), "#4d4773", 0, .82, 0, { r: [Math.PI / 2, 0, 0] }).pic("i2maps", .74, .74, 0, .45, .135, { disc: true })
    for (const [x, y] of [[-.53, .95], [-.53, .65], [.53, .95], [.53, .65]]) k.box(.08, .11, .11, "#ffc13b", x, y, 0)
  },
  familytree(k) { // hangs on the wall
    k.box(2.5, 2.3, .08, "#f7e3b5", 0, 0, 0).box(.2, .95, .06, "#8a5a3c", 0, .12, .06)
    for (const [x, y, w, r] of [[-.38, .95, .8, -.5], [.38, .95, .8, .5], [0, 1.25, .75, 1.57]]) k.box(w, .1, .06, "#8a5a3c", x, y, .06, { r: [0, 0, r] })
    for (const [x, y, r] of [[-.78, 1.4, .36], [.78, 1.4, .36], [0, 1.75, .4], [-.4, 1.6, .34], [.42, 1.6, .34]]) k.ball(r, "tree", x, y, .06, { s: [1, .9, .15] })
    const face = (x: number, y: number, hair: string, shirt: string) => k.box(.42, .48, .05, "#ffc13b", x, y, .14).box(.33, .39, .02, "#fff", x, y + .045, .17, { flat: true })
      .ball(.085, "#f7d79a", x, y + .26, .19, { s: [1, 1.1, .3], flat: true }).ball(.095, hair, x, y + .32, .185, { s: [1, .6, .2], flat: true }).box(.22, .11, .02, shirt, x, y + .05, .185, { flat: true })
    face(-.82, 1.35, "#8b8fa8", "#58c4bf"); face(-.28, 1.62, "#c9cde0", "#f0714d"); face(.28, 1.62, "#8b8fa8", "#8d7fd6"); face(.82, 1.35, "#c9cde0", "#8fc457")
    face(-.42, .72, "#8a5a3c", "#ffc13b"); face(.42, .72, "#2b2646", "#e2483d"); face(0, .16, "#8a5a3c", "#ff9ec4")
  },
  interior(k) { // a cutaway apartment on a stand
    k.box(1.9, .12, 1.5, "#d9a066", 0, .95, 0); for (const x of [-.8, .8]) for (const z of [-.6, .6]) k.box(.12, .95, .12, "#8a5a3c", x, 0, z)
    const y = 1.07
    k.box(1.8, .08, 1.4, "#e8b87c", 0, y, 0).box(1.8, 1, .08, "#fff", 0, y + .08, -.66).box(.08, 1, 1.4, "#fff", -.86, y + .08, 0).box(.07, 1, .55, "#fff", .2, y + .08, -.36)
    k.box(.5, .45, .04, "glass", -.35, y + .42, -.6).box(.36, .7, .04, "#58c4bf", .6, y + .08, -.6)
    k.box(.8, .16, .34, "#f0714d", -.38, y + .08, -.36).box(.8, .2, .1, "#f0714d", -.38, y + .24, -.5).cyl(.2, .2, .04, "#fff", -.3, y + .24, .18).cyl(.03, .03, .16, INK, -.3, y + .08, .18, { flat: true })
    k.box(.5, .14, .6, "#8d7fd6", .56, y + .08, .28).box(.5, .06, .16, "#fff", .56, y + .22, .08).cyl(.02, .02, .5, INK, -.72, y + .08, .1, { flat: true }).cyl(.06, .14, .16, "#ffc13b", -.72, y + .56, .1)
    k.cyl(.07, .05, .12, "#fff", .02, y + .08, .5).ball(.13, "#3f9a5c", .02, y + .3, .5)
  },
  drawing(k) {
    k.box(.12, 3, .12, "#8a5a3c", -.6, 0, 0, { r: [0, 0, -.16] }).box(.12, 3, .12, "#8a5a3c", .6, 0, 0, { r: [0, 0, .16] }).box(.12, 2.8, .12, "#8a5a3c", 0, 0, -.5, { r: [.25, 0, 0] })
    k.box(1.7, .12, .3, "#8a5a3c", 0, .95, .1).box(1.65, 1.6, .1, "#fff", 0, 1.07, .12, { r: [-.08, 0, 0] })
    k.pic("drawing", 1.02, 1.46, 0, 1.13, .19, { r: [-.08, 0, 0] })
  },
  kindle(k) {
    k.box(1.4, 1.95, .14, "#2b2646", 0, 0, 0, { r: [-.08, 0, 0] }).pic("kindle", 1.14, 1.54, 0, .3, .085, { r: [-.08, 0, 0] })
  },
  isaac(k) {
    k.box(1.3, 1.3, 1.3, "#ffc13b", 0, .1, 0, { r: [0, .35, 0] })
    const q: [number, number, number, number][] = [[-.2, 1.02, .5, .13], [.13, .82, .14, .3], [-.02, .62, .2, .2], [-.05, .34, .16, .14]]
    const c = Math.cos(.35), s = Math.sin(.35)
    for (const [x, y, w, h] of q) { const lx = x + w / 2 - .05; k.box(w, h, .05, INK, lx * c + .67 * s, y, -lx * s + .67 * c, { r: [0, .35, 0], flat: true }) }
  },
  networth(k) {
    const stack = (x: number, z: number, n: number) => { for (let i = 0; i < n; i++) k.cyl(.36, .36, .17, i % 2 ? "#ffc13b" : "#ffd97a", x + (i % 3) * .03, i * .17, z) }
    stack(-.75, 0, 3); stack(0, -.1, 6); stack(.75, 0, 10)
  },
  garmin(k) {
    k.box(1.7, 1.6, .14, "#fff", 0, 0, 0).box(1.7, .3, .16, "#f0714d", 0, 1.5, 0)
    const c = ["#dfe3ee", "#ffc13b", "#f0714d", "#8fc457", "#dfe3ee", "#58c4bf"]
    for (let x = 0; x < 6; x++) for (let y = 0; y < 5; y++) k.box(.2, .2, .03, c[(x * 7 + y * 5 + x * y) % 6], -.62 + x * .25, .14 + y * .26, .08, { flat: true })
  },
  slack(k) {
    k.cyl(.3, .72, .95, "#ffc13b", 0, .3, 0).ball(.3, "#ffc13b", 0, 1.25, 0).cyl(.85, .85, .14, "#ffc13b", 0, .22, 0).ball(.18, INK, 0, .14, 0)
    k.ball(.3, "#e2483d", .62, 1.35, .3).box(.08, .28, .04, "#fff", .62, 1.21, .6, { flat: true })
  },
  grocery(k) { // the shopping bag, resting
    k.shadow(2, .8, 0, 0).card(arch, .35, "#c3c9c4", 0, 0, -.2).box(2, .22, .8, "#8f9b95", 0, 0, 0)
    k.screen(.9, .4, 0, 1.55, .155, words("#c3c9c4", "#5b6b66", 62, ["R.I.P."]))
    k.card([[-.42, 0], [.42, 0], [.48, .85], [-.48, .85]], .45, "#d9a066", 0, .22, .3)
    k.cyl(.07, .09, .7, "#f7d79a", -.25, .85, .5, { r: [0, 0, .2] }).ball(.18, "#e2483d", .06, 1.12, .55).ball(.16, "#8fc457", .3, 1.1, .5)
    for (const x of [-.17, .17]) for (const r of [-.785, .785]) k.box(.17, .035, .02, INK, x, .72, .77, { r: [0, 0, r], flat: true })
    k.box(.16, .03, .02, INK, 0, .5, .77, { flat: true })
  },
  minis(k) {
    k.shadow(2, .8, 0, 0).card(arch, .35, "#c3c9c4", 0, 0, -.2).box(2, .22, .8, "#8f9b95", 0, 0, 0)
    // the paper figure, still standing guard
    k.box(.8, .08, .4, "#fff", 0, .22, .55)
    k.card([[-.28, 0], [.28, 0], [.34, .55], [.55, .95], [.34, .9], [.2, 1], [.2, 1.3], [-.2, 1.3], [-.2, 1], [-.36, .85], [-.34, .5]], .04, "#fff", 0, .3, .55)
    k.box(.05, 1.35, .04, "#f0714d", .55, .45, .6).ball(.05, INK, -.07, 1.42, .6, { flat: true }).ball(.05, INK, .08, 1.42, .6, { flat: true })
  },
}

/** Objects with their own place in the room: x, height, depth, and how far they are turned. The others stand in a row. */
export const PLACES: Record<string, [x: number, y: number, z: number, turn?: number]> = {
  picsartdev: [-SEG * 2, TOP, -2.4], picsart: [-SEG, TOP, -2.4], mythrill: [0, TOP, -2.4], trilogy: [SEG, TOP, -2.4], compass: [SEG * 2, TOP, -2.4],
  interior: [-5.4, 0, -2.3], i2next: [-2.45, 1.55, -2.9], familytree: [3.75, 2.75, -5.35], drawing: [5.65, 0, -4.15, -.62],
  kindle: [-5.3, 1.85, -5.25], isaac: [-2.75, 0, -2.3], networth: [.2, 1.36, -3], slack: [2.6, 1.36, -3], garmin: [5.45, 2.15, -5.3],
  minis: [-2, 0, -2.3], grocery: [.75, 0, -2.3],
}
export const W = 14, H = 6.2, STEP = 7, DEPTH = 5.5
const wall = (k: Kit, color: string, floor: string) => {
  k.box(W, H, .3, color, 0, 0, -DEPTH - .15).box(W, .05, DEPTH, floor, 0, -.1, -DEPTH / 2, { flat: true })
}
const lamp = (k: Kit, x: number, c: string) => k.cyl(.03, .03, 1.3, INK, x, H - 1.3, -2.6, { flat: true }).cyl(.16, .6, .45, c, x, H - 1.7, -2.6).ball(.2, "#fff6c9", x, H - 1.75, -2.6)

/** One static backdrop per floor, y = 0 is its ground. */
export const ROOMS: Record<string, (k: Kit) => unknown> = {
  hall(k) {
    wall(k, "hall", "hallF")
    k.box(W, .3, .1, "#fff", 0, 0, -5.45)
    k.box(4.7, .03, DEPTH - .1, "#e8a31c", 0, -.05, -DEPTH / 2).box(4.3, .01, DEPTH - .1, "#d8413f", 0, -.02, -DEPTH / 2, { flat: true }).shadow(2.8, 2.8, 0, -2.3, { round: true, reach: .7 })
    for (const x of [-6.2, -3.25, 3.25, 6.2]) k.cyl(.28, .28, 5.25, "#fff", x, .45, -4.6).box(.85, .45, .85, "#fff", x, 0, -4.6).box(.85, .4, .85, "#fff", x, 5.7, -4.6).shadow(.85, .85, x, -4.6)
    for (const x of [-4.72, 4.72]) {
      const y = 1.75, z = -5.48, r = .68, h = 2.35
      k.card(vault(r + .16, h + .1), .14, "#fff", x, y - .1, z).card(vault(r, h), .03, "glass", x, y, z + .14)
      k.box(.07, h + r - .02, .05, "#fff", x, y, z + .2).box(r * 2, .07, .05, "#fff", x, y + h - .03, z + .2).box(r * 2, .06, .05, "#fff", x, y + h / 2, z + .2)
      for (const a of [-.8, .8]) k.box(.055, r - .02, .05, "#fff", x + Math.sin(a) * r / 2, y + h + Math.cos(a) * r / 2 - r / 2, z + .2, { r: [0, 0, -a] })
      k.box(1.95, .14, .34, "#fff", x, y - .22, z + .2).card([[-.13, 0], [.13, 0], [.19, .34], [-.19, .34]], .22, "#e8a31c", x, y + h + r - .08, z)
      // curtains, tied back
      k.cyl(.045, .045, 2.5, "#e8a31c", x, 3.95, z + .4, { r: [0, 0, Math.PI / 2] })
      for (const s of [-1, 1]) {
        const c: [number, number][] = [[.98, 0], [1.2, 0], [1.2, 3.72], [.5, 3.72], [.62, 2.9], [.86, 1.95], [1, 1.55]]
        k.ball(.1, "#e8a31c", x + s * 1.27, 5.2, z + .4).card(s < 0 ? c.map(([a, b]) => [-a, b] as [number, number]).reverse() : c, .1, "#d8413f", x, 1.48, z + .34)
        k.box(.28, .1, .16, "#e8a31c", x + s * 1.1, 3, z + .36, { r: [0, 0, s * .3] })
      }
    }
    for (const x of [-4.2, 4.2]) // waiting for the next ones
      k.shadow(1.45, 1.45, x, -2.4, { round: true, reach: .5 }).cyl(.62, .72, .25, "#fff", x, 0, -2.4).cyl(.42, .48, 1.1, "#fff", x, .25, -2.4).cyl(.58, .58, .16, "#fff", x, 1.35, -2.4)
    for (const x of [-1.8, 1.8]) k.shadow(.56, .56, x, -.8, { round: true, reach: .25 }).cyl(.06, .06, 1.1, "#e8a31c", x, 0, -.8).ball(.14, "#e8a31c", x, 1.2, -.8).cyl(.28, .28, .08, "#e8a31c", x, 0, -.8)
    k.add(new T.TorusGeometry(1.8, .06, 6, 24, Math.PI), "#d8413f", 0, 1.1, -.8, { r: [Math.PI, 0, 0], s: [1, .25, 1] })
  },
  office(k) {
    wall(k, "office", "officeF")
    for (const x of [-4.3, 0, 4.3]) { // the city outside
      k.box(3.3, 2.7, .1, "#fff", x, 2.75, -5.46).box(3.06, 2.46, .04, "glass", x, 2.87, -5.4)
      for (const [dx, w, h] of [[-1.25, .5, 1.1], [-.75, .45, 1.7], [-.25, .5, .9], [.3, .42, 2], [.75, .45, 1.3], [1.27, .5, 1.6]]) k.box(w, h, .02, dx * 4 % 2 ? "#a9bce6" : "#b9c9ec", x + (x > 0 ? -dx : dx), 2.87, -5.37, { flat: true })
      k.box(.08, 2.5, .06, "#fff", x, 2.85, -5.34); for (let i = 0; i < 3; i++) k.box(3.1, .12, .1, "#fff", x, 5.22 - i * .19, -5.3)
    }
    // clock and board between the windows, plant in the corner
    k.add(new T.CylinderGeometry(.36, .36, .1, 28), "#fff", 2.15, 4.75, -5.4, { r: [Math.PI / 2, 0, 0] }).box(.04, .24, .03, INK, 2.15, 4.75, -5.32, { flat: true }).box(.04, .18, .03, INK, 2.22, 4.7, -5.32, { flat: true, r: [0, 0, -1.6] })
    k.box(.8, 1.5, .06, "#fff", -2.15, 3.85, -5.42); ["#ffc13b", "#ff9ec4", "#58c4bf", "#8fc457", "#ffc13b", "#8d7fd6"].forEach((q, i) => k.box(.27, .27, .02, q, -2.33 + (i % 2) * .36, 4.9 - Math.floor(i / 2) * .42, -5.37, { flat: true, r: [0, 0, (i % 3 - 1) * .08] }))
    k.shadow(.7, .7, -6.35, -4.5, { round: true }).cyl(.38, .28, .8, "#f0714d", -6.35, 0, -4.5); for (const a of [-.55, -.2, .2, .55]) k.ball(.4, "#3f9a5c", -6.35 + a * 1.1, 1.75 - Math.abs(a) * .5, -4.5, { s: [.45, 2.2, .45], r: [0, 0, -a] })
    for (const x of [-3.75, 0, 3.75]) k.cyl(.025, .025, .7, INK, x, H - .7, -2.8, { flat: true }).cyl(.1, .42, .3, "#5f7fc2", x, H - .95, -2.8).ball(.14, "#fff6c9", x, H - .98, -2.8)
    // one long desk, a part for every company
    const all = SEG * JOBS.length, front = -1.55
    k.shadow(all, 1.7, 0, -2.4, { reach: .3 }).box(all - .1, 1.25, 1.4, "#fff", 0, .32, front - .75)
    k.screen(all, 1.28, 0, .3, front, deskFront, { images: ["logo-picsart.webp", "logo-mythrill.webp", "logo-trilogy.webp", "logo-teachtap.webp", "logo-compass.svg"] })
    JOBS.forEach((j, i) => {
      const x = (i - 2) * SEG, legs = (f: (x: number, s: number) => unknown) => [-1, 1].forEach((s) => f(x + s * (SEG / 2 - .25), s))
      k.box(SEG, i === 4 ? .1 : .17, 1.8, j.top, x, TOP - (i === 4 ? .1 : .17), -2.4).box(.06, 1.28, .06, INK, x - SEG / 2, .3, front - .02, { flat: true })
      if (i === 4) k.box(SEG, .08, 1.7, "#2b2646", x, TOP - .18, -2.4, { flat: true })
      if (i === 0) legs((q, s) => k.box(.1, .34, .1, "#8b8fa8", q, 0, front - .15, { r: [0, 0, s * .35] })) // steel trestles
      if (i === 1) legs((q, s) => k.ball(.17, s < 0 ? "#ffc13b" : "#58c4bf", q, .16, front - .2)) // sticker-bright balls
      if (i === 2) legs((q) => k.cyl(.16, .09, .3, "#4b4468", q, 0, front - .2, {}, 6)) // carved feet
      if (i === 3) k.box(SEG - .2, .3, 1.2, "#8a5a3c", x, 0, front - .8) // a solid school desk
      if (i === 4) legs((q) => k.box(.07, .32, .07, "#2b2646", q, 0, front - .15)) // thin and black
    })
    k.box(.06, 1.28, .06, INK, all / 2, .3, front - .02, { flat: true })
  },
  workshop(k) { // my desk in the middle, the drawing corner on the right
    wall(k, "workshop", "workshopF")
    for (const z of [-4.6, -3.7, -2.8, -1.9, -1]) k.box(W, .01, .035, "#c98f6b", 0, -.05, z, { flat: true })
    // tools on the wall, each on its own hook
    k.box(3.9, 2.1, .12, "#f7d79a", -4.75, 3.1, -5.4); for (let x = 0; x < 12; x++) for (let y = 0; y < 6; y++) k.box(.05, .05, .01, "#d9a066", -6.52 + x * .32, 3.3 + y * .33, -5.33, { flat: true })
    k.box(.13, 1, .1, "#8a5a3c", -6.25, 3.5, -5.27).box(.5, .25, .2, "#8b8fa8", -6.25, 4.45, -5.22)
    k.box(.14, .9, .08, "#8b8fa8", -5.6, 3.65, -5.27).add(new T.TorusGeometry(.17, .075, 6, 14, 4.6), "#8b8fa8", -5.6, 4.68, -5.27, { r: [0, 0, 2.45] }).cyl(.09, .09, .1, INK, -5.6, 3.68, -5.24, { r: [Math.PI / 2, 0, 0], flat: true })
    for (const [x, q] of [[-5.1, "#d8413f"], [-4.78, "#58c4bf"]] as [number, string][]) k.cyl(.035, .035, .6, "#c9cde0", x, 3.55, -5.25).cyl(.09, .07, .42, q, x, 4.15, -5.25)
    k.card([[0, 0], [1.05, .2], [1.05, .45], [0, .55]], .06, "#c9cde0", -4.45, 4.2, -5.3).box(.34, .5, .12, "#f0714d", -3.35, 4.22, -5.27)
    k.add(new T.TorusGeometry(.18, .08, 8, 18), "#ffc13b", -4.15, 3.65, -5.24).add(new T.TorusGeometry(.14, .06, 8, 18), "#8d7fd6", -3.6, 3.62, -5.24)
    k.shadow(1.9, 1.5, -5.4, -2.3).shadow(6.8, 1.9, .3, -3.2, { reach: .5 })
    // the desk: a laptop, and the big screen above it
    const y = 1.55
    k.box(7, .18, 2, "#f7e3b5", .3, y - .18, -3.2).box(.18, 1.37, 1.7, "#8a5a3c", 3.6, 0, -3.2).box(.18, 1.37, 1.7, "#8a5a3c", -3, 0, -3.2).box(1.3, 1.2, 1.5, "#fff", 2.8, .1, -3.2).box(1.1, .5, .05, "#fff", 2.8, .72, -2.43).box(1.1, .5, .05, "#fff", 2.8, .16, -2.43).box(.3, .06, .06, INK, 2.8, .98, -2.38, { flat: true }).box(.3, .06, .06, INK, 2.8, .42, -2.38, { flat: true })
    const d = "#8790b5", g = "#a4d1a2", w = "#eef0fa", o = "#f2c768", b = "#9cc3dd", mx = 0
    k.box(1, .06, .6, "#2b2646", mx, y, -3.75).box(.16, 1.6, .1, "#2b2646", mx, y, -3.95).box(3.06, 1.86, .12, "#2b2646", mx, y + 1.2, -3.8).screen(2.9, 1.7, mx, y + 1.28, -3.73, game)
    k.box(1.75, .07, 1.05, "#c9cde0", mx, y, -2.8).box(1.75, 1.08, .06, "#c9cde0", mx, y + .06, -3.36, { r: [-.12, 0, 0] })
    k.box(1.5, .015, .42, "#6f7492", mx, y + .07, -2.98, { flat: true }).box(.55, .015, .3, "#b4b9cf", mx, y + .07, -2.5, { flat: true })
    k.screen(1.6, .92, mx, y + .15, -3.315, term("Terminal", [
      [["~/code ", b], ["$ ", o], ["claude", w]],
      [["> ", o], ["build me a house", w]],
      [["* ", g], ["Hanging the moon", d]],
      [["5 floors, 0 elevators", g]],
      [["> ", o], ["_", w]],
    ], 23), { r: [-.12, 0, 0] })
    phone(k, 1.55, y, -2.75, "#8fe08a", -.15, .72)
    k.box(.66, .92, .07, "#2b2646", 2.4, y, -3, { r: [-.12, -.2, 0] }).box(.52, .68, .02, "#fff", 2.39, y + .16, -2.955, { r: [-.12, -.2, 0], flat: true })
    for (const [q, l] of [[.6, .36], [.48, .4], [.38, .4], [.28, .26]]) k.box(l, .035, .01, INK, 2.39, y + q, -2.93 - q * .02, { r: [-.12, -.2, 0], flat: true })
    k.cyl(.14, .12, .28, "#f0714d", -1.35, y, -2.5).add(new T.TorusGeometry(.09, .025, 5, 12), "#f0714d", -1.52, y + .14, -2.5)
    k.cyl(.17, .13, .26, "#fff", 3.3, y, -3.4).ball(.24, "#3f9a5c", 3.3, y + .42, -3.4)
    // the drawing corner: sketches on both walls, and a chair turned to the easel
    k.shadow(1.7, 1.2, 5.7, -4.1, { turn: -.62 })
    for (const [z, h, q] of [[-4.6, 3.6, 0], [-3.7, 3.25, 1], [-2.7, 3.7, 2]]) {
      k.box(.04, 1, .78, "#fff", 6.96, h, z).box(.03, .12, .12, "#f0714d", 6.93, h + .92, z)
      if (q === 0) k.ball(.2, "#8b8fa8", 6.93, h + .5, z, { s: [.05, 1, 1], flat: true }); if (q === 1) k.box(.02, .4, .4, "#8d7fd6", 6.93, h + .28, z, { flat: true, r: [.4, 0, 0] }); if (q === 2) for (const e of [.25, .4, .55]) k.box(.02, .05, .5, INK, 6.93, h + e, z, { flat: true })
    }
    const cx = 4.75, cz = -2.35, t = -.62 + Math.PI, at = (a: number, b: number): [number, number] => [cx + a * Math.cos(t) + b * Math.sin(t), cz - a * Math.sin(t) + b * Math.cos(t)]
    k.shadow(.8, .8, cx, cz, { turn: t + Math.PI }).box(.8, .12, .75, "#d9a066", cx, .85, cz, { r: [0, t, 0] })
    for (const a of [-.32, .32]) { for (const b of [-.3, .3]) k.box(.09, .85, .09, "#8a5a3c", at(a, b)[0], 0, at(a, b)[1], { r: [0, t, 0] }); k.box(.09, .58, .09, "#8a5a3c", at(a, -.33)[0], .95, at(a, -.33)[1], { r: [0, t, 0] }) }
    k.box(.8, .2, .08, "#d9a066", at(0, -.33)[0], 1.38, at(0, -.33)[1], { r: [0, t, 0] })
    k.shadow(.65, .6, 4.1, -4.9).box(.65, .8, .6, "#d9a066", 4.1, 0, -4.9).cyl(.12, .1, .28, "#58c4bf", 4.2, .8, -4.85); for (const [a, q] of [[-.2, "#f0714d"], [.1, "#ffc13b"]] as [number, string][]) k.cyl(.025, .025, .4, q, 4.2 - a * .3, .95, -4.85, { r: [0, 0, a] })
    lamp(k, -3.6, "#ffc13b"); lamp(k, 1.8, "#ffc13b")
  },
  // every project where it is used: living room, games, desk, sport. New ones join their corner, and the shelf has space.
  archive(k) {
    wall(k, "archive", "archiveF")
    k.box(13.2, .14, .95, "#d9a066", 0, 4.5, -4.95); for (const x of [-6, -3, 0, 3, 6]) k.box(.12, .4, .7, "#8a5a3c", x, 4.1, -5.05)
    const colors = ["#f7d79a", "#58c4bf", "#f7d79a", "#ff9ec4", "#8d7fd6", "#f7d79a", "#8fc457", "#58c4bf"]
    ;[-6, -4.95, -3.9, -1.9, -.85, 1.6, 2.65, 5.6].forEach((x, i) => k.box(.92, .72, .75, colors[i], x, 4.64, -4.9).box(.98, .16, .8, colors[i], x, 5.3, -4.9).box(.42, .22, .02, "#fff", x, 4.85, -4.5))
    for (let i = 0; i < 5; i++) k.box(.16, .85 - (i % 3) * .1, .6, ["#f0714d", "#fff", "#8d7fd6", "#ffc13b", "#58c4bf"][i], 3.75 + i * .18, 4.64, -4.9)
    k.shadow(2.6, .85, -5.3, -4.8).shadow(1.2, 1.2, -5.2, -2.2, { round: true, reach: .15 }).shadow(4.9, 1.5, 1.45, -3.1, { reach: .5 }).shadow(.8, .8, 2.5, -2.1, { round: true, reach: .2 }).shadow(1.9, .5, 5.45, -4.7)
    // living room: the Kindle hangs over the sideboard, and its robot vacuum is out
    k.box(2.6, .95, .85, "#8a5a3c", -5.3, .15, -4.8).box(1.2, .75, .05, "#d9a066", -5.93, .25, -4.35).box(1.2, .75, .05, "#d9a066", -4.67, .25, -4.35).cyl(.18, .14, .3, "#fff", -6.2, 1.1, -4.7).ball(.3, "#3f9a5c", -6.2, 1.6, -4.7)
    k.cyl(.6, .6, .2, "#2b2646", -5.2, .03, -2.2).cyl(.2, .2, .05, "#8fe08a", -5.2, .23, -2.2).box(.6, .1, .06, "#c9cde0", -5.2, .08, -1.6)
    // games: a rug, a TV and a controller
    k.blob(1.6, .95, "#ff9ec4", -2.75, -2.2).shadow(1.7, 1.5, -2.75, -2.3).box(2.1, 1.3, .12, "#2b2646", -2.6, 2.3, -5.3)
    k.screen(1.94, 1.14, -2.6, 2.38, -5.23, (c, w, h) => {
      c.fillStyle = "#5b4a45"; c.fillRect(0, 0, w, h); c.fillStyle = "#8a7468"; c.fillRect(w * .09, h * .14, w * .82, h * .72)
      const px = h / 22, row = (x: number, y: number, bits: string[], q: string) => { c.fillStyle = q; bits.forEach((r, j) => [...r].forEach((b, i) => { if (b === "1") c.fillRect(x + i * px, y + j * px, px + .5, px + .5) })) }
      for (const i of [0, 1, 2]) row(w * .03 + i * px * 7, h * .02, ["01010", "11111", "01110", "00100"], "#d97264")
    })
    k.box(.5, .12, .3, "#c9cde0", -1.6, .03, -1.5, { r: [0, .4, 0] }).ball(.05, "#e2483d", -1.5, .17, -1.45)
    // a desk for money and work things
    k.box(4.9, .16, 1.5, "#f7e3b5", 1.45, 1.2, -3.1); for (const x of [-.85, 3.75]) for (const z of [-3.7, -2.5]) k.box(.16, 1.2, .16, "#8a5a3c", x, 0, z)
    k.box(1.1, 1.05, 1, "#8b8fa8", .1, .05, -3.2).box(.9, .85, .05, "#c9cde0", .1, .15, -2.67).cyl(.17, .17, .07, "#fff", .1, .5, -2.6, { r: [Math.PI / 2, 0, 0] })
    k.box(.75, .06, .55, "#58c4bf", 1.45, 1.36, -2.75, { r: [0, .2, 0] })
    k.cyl(.4, .4, .12, "#f0714d", 2.5, .85, -2.1).cyl(.05, .05, .7, INK, 2.5, .15, -2.1, { flat: true }).cyl(.38, .42, .1, "#2b2646", 2.5, .03, -2.1)
    // sport: weights under the workout calendar
    k.box(1.9, .1, 1.4, "#58c4bf", 5.4, 0, -2.6).box(1.9, .7, .5, "#2b2646", 5.45, 0, -4.7)
    const bell = (x: number, y: number, z: number, q: string) => k.cyl(.05, .05, .6, "#8b8fa8", x, y - .3, z, { r: [0, 0, Math.PI / 2] }).cyl(.19, .19, .17, q, x - .28, y - .085, z, { r: [0, 0, Math.PI / 2] }).cyl(.19, .19, .17, q, x + .28, y - .085, z, { r: [0, 0, Math.PI / 2] })
    bell(5, .89, -4.65, "#f0714d"); bell(5.95, .89, -4.65, "#ffc13b"); bell(5.1, .3, -2.4, "#8d7fd6")
    k.ball(.3, "#e2483d", 6, .4, -2.7).add(new T.TorusGeometry(.17, .045, 6, 14), "#e2483d", 6, .75, -2.7)
  },
  graveyard(k) {
    k.box(W, H, .3, "grave", 0, 0, -DEPTH - .15).box(W, .05, DEPTH, "graveF", 0, -.1, -DEPTH / 2, { flat: true })
    k.ball(.75, "#f4f0c8", 4.6, 4.7, -5.2, { s: [1, 1, .2] })
    const tomb = (x: number, z: number, s: number, r: number) => k.card(arch, .3, "#93a59c", x, -.1, z, { s, r: [0, 0, r] })
    tomb(-5.4, -3.8, .75, .08); tomb(-3.3, -4.4, .6, -.06); tomb(3.2, -4.3, .65, .1)
    k.box(.35, 2.9, .3, "#4a3a4d", 5.6, 0, -3.6, { r: [0, 0, .1] }).box(.2, 1.5, .2, "#4a3a4d", 6, 2.2, -3.6, { r: [0, 0, -.7] }).box(.2, 1.4, .2, "#4a3a4d", 5, 2.3, -3.6, { r: [0, 0, .8] })
    for (let x = -6.7; x < 7; x += .62) k.box(.1, 1.15, .1, "#24443d", x, 0, -5)
    k.box(W, .1, .1, "#24443d", 0, .85, -5)
    // a hole, dug in advance
    k.box(2, .3, .25, "#7b5a49", 3.3, 0, -2.5).box(2, .02, 1.1, INK, 3.3, .01, -1.8, { flat: true }).ball(.7, "#7b5a49", 5, .05, -1.7, { s: [1.1, .8, .8] }).box(.09, 1.7, .09, "#d9a066", 5, .4, -1.6, { r: [0, 0, -.2] })
  },
}

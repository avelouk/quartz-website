// Placeholder models, all built from simple shapes. Each one stands on y = 0 and faces the viewer (+z).
// To swap in a Blender model later, replace the function for that id.
import * as T from "three"
import { INK, Kit } from "./ink"

const desk = (k: Kit, top = "#f7e3b5") => k.box(2, .16, 1.2, top, 0, 1.2, 0)
  .box(.14, 1.2, .14, "#8a5a3c", -.85, 0, .45).box(.14, 1.2, .14, "#8a5a3c", .85, 0, .45)
  .box(.14, 1.2, .14, "#8a5a3c", -.85, 0, -.45).box(.14, 1.2, .14, "#8a5a3c", .85, 0, -.45)
const D = 1.36 // desk height
const phone = (k: Kit, x: number, y: number, z: number, screen: string, tilt: number) => {
  k.box(.62, 1.15, .1, "#2b2646", x, y, z, { r: [0, tilt, 0] })
  k.box(.5, .95, .02, screen, x + Math.sin(tilt) * .06, y + .1, z + .06, { r: [0, tilt, 0] })
}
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
  compass(k) {
    desk(k); phone(k, -.42, D, .1, "#ffffff", .25); phone(k, .42, D, .1, "#8fe08a", -.25)
    k.box(.16, .06, .04, INK, 0, D + .62, .15).box(.16, .06, .04, INK, 0, D + .45, .15)
  },
  trilogy(k) {
    desk(k).box(1.2, .22, .85, "#f0714d", 0, D, 0).box(1.05, .2, .8, "#58c4bf", .05, D + .22, 0).box(1.15, .2, .8, "#ffc13b", -.04, D + .42, 0)
    k.cyl(.3, .34, .28, "#2b2646", 0, D + .62, 0).box(.95, .07, .95, "#2b2646", 0, D + .9, 0, { r: [0, .7, 0] })
    k.box(.05, .42, .05, "#ffc13b", .52, D + .5, .25).ball(.08, "#ffc13b", .52, D + .48, .25)
  },
  mythrill(k) {
    desk(k).box(.82, .16, 1, "#fff", -.4, D + .1, 0, { r: [.25, 0, .16] }).box(.82, .16, 1, "#fff", .4, D + .1, 0, { r: [.25, 0, -.16] })
    k.cyl(.0, .62, .95, "#8d7fd6", 0, D + .5, -.1, {}, 5).cyl(0, .3, .62, "#b3a8e6", -.55, D + .42, .05, {}, 5).cyl(0, .26, .5, "#b3a8e6", .52, D + .42, .1, {}, 5)
    k.ball(.17, "#ffc13b", .5, D + 1.5, 0)
  },
  picsart(k) {
    desk(k).box(1.5, 1.2, .12, "#fff", 0, D, 0, { r: [-.1, 0, 0] })
    k.box(1.24, .94, .04, "#ff9ec4", 0, D + .13, .08, { r: [-.1, 0, 0] })
    k.ball(.2, "#ffc13b", -.28, D + .72, .12, { s: [1, 1, .4] }).cyl(0, .34, .5, "#58c4bf", .22, D + .16, .16, { s: [1, 1, .3] }, 4)
    k.ball(.13, "#f0714d", .68, D + 1.15, .1, { s: [1, 1, .4] }).ball(.11, "#8d7fd6", -.7, D + .2, .16, { s: [1, 1, .4] })
  },
  picsartdev(k) {
    desk(k).box(1.35, .08, .8, "#c9cde0", 0, D, .1).box(1.35, .95, .08, "#c9cde0", 0, D + .08, -.32, { r: [-.15, 0, 0] })
    k.box(1.18, .76, .02, "#2b2646", 0, D + .17, -.26, { r: [-.15, 0, 0] })
    const row = (y: number, w: number, c: string, x: number) => k.box(w, .07, .02, c, x, D + y, -.24 - (y - .5) * .15, { flat: true })
    row(.75, .5, "#8fe08a", -.25); row(.6, .7, "#ffc13b", -.1); row(.45, .4, "#58c4bf", -.2); row(.3, .6, "#8fe08a", -.05)
  },
  grocery(k) {
    k.card([[-.75, 0], [.75, 0], [.85, 1.5], [-.85, 1.5]], .9, "#d9a066", 0, 0, -.45)
    k.cyl(.12, .16, 1.3, "#f7d79a", -.45, 1.1, 0, { r: [0, 0, .2] }).cyl(.12, .16, 1.2, "#f7d79a", -.2, 1.1, -.15, { r: [0, 0, .05] })
    k.ball(.32, "#e2483d", .1, 1.62, .15).ball(.3, "#8fc457", .52, 1.6, -.05).cyl(.14, .14, .7, "#fff", .22, 1.3, -.25)
    k.box(.5, .34, .04, "#fff", 0, .55, .46).box(.09, .13, .03, INK, -.11, .66, .48, { flat: true }).box(.09, .13, .03, INK, .11, .66, .48, { flat: true })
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
  minis(k) {
    k.blob(1.2, .55, "#1f3a33", 0, 0, .8).card(arch, .35, "#c3c9c4", 0, 0, -.2).box(2, .22, .8, "#8f9b95", 0, 0, 0)
    // the paper figure, still standing guard
    k.box(.8, .08, .4, "#fff", 0, .22, .55)
    k.card([[-.28, 0], [.28, 0], [.34, .55], [.55, .95], [.34, .9], [.2, 1], [.2, 1.3], [-.2, 1.3], [-.2, 1], [-.36, .85], [-.34, .5]], .04, "#fff", 0, .3, .55)
    k.box(.05, 1.35, .04, "#f0714d", .55, .45, .6).ball(.05, INK, -.07, 1.42, .6, { flat: true }).ball(.05, INK, .08, 1.42, .6, { flat: true })
  },
}

export const W = 14, H = 6.2, STEP = 7, DEPTH = 5.5
const wall = (k: Kit, color: string, floor: string) => {
  k.box(W, H, .3, color, 0, 0, -DEPTH - .15).box(W, .05, DEPTH, floor, 0, -.03, -DEPTH / 2, { flat: true })
}
const lamp = (k: Kit, x: number, c: string) => k.cyl(.03, .03, 1.3, INK, x, H - 1.3, -2.6, { flat: true }).cyl(.16, .6, .45, c, x, H - 1.7, -2.6).ball(.2, "#fff6c9", x, H - 1.75, -2.6)

/** One static backdrop per floor, y = 0 is its ground. */
export const ROOMS: Record<string, (k: Kit) => unknown> = {
  hall(k) {
    wall(k, "hall", "hallF")
    k.box(3.4, .06, DEPTH - .4, "#d8413f", 0, 0, -DEPTH / 2)
    for (const x of [-5.9, -3.5, 3.5, 5.9]) k.cyl(.3, .3, 5.3, "#fff", x, .45, -4.6).box(.95, .45, .95, "#fff", x, 0, -4.6).box(.95, .45, .95, "#fff", x, 5.75, -4.6)
    for (const x of [-4.7, 4.7]) k.box(1.1, 2.6, .1, "glass", x, 1.6, -5.45)
    for (const x of [-4.2, 4.2]) { // waiting for the next ones
      k.blob(1.05, .5, "#cdb98c", x, 0, -2.3).cyl(.75, .85, .25, "#fff", x, 0, -2.4).cyl(.5, .56, 1.1, "#fff", x, .25, -2.4).cyl(.68, .68, .16, "#fff", x, 1.35, -2.4)
    }
    for (const x of [-1.9, 1.9]) k.cyl(.06, .06, 1.1, "#e8a31c", x, 0, -.8).ball(.14, "#e8a31c", x, 1.2, -.8).cyl(.28, .28, .08, "#e8a31c", x, 0, -.8)
    k.add(new T.TorusGeometry(1.95, .06, 6, 16, Math.PI), "#d8413f", 0, 1.1, -.8, { r: [Math.PI, 0, 0], s: [1, .25, 1] })
  },
  office(k) {
    wall(k, "office", "officeF")
    for (const x of [-4.2, 0, 4.2]) {
      k.box(2.9, 2, .12, "glass", x, 2.9, -5.45)
      for (let i = 0; i < 4; i++) k.box(2.9, .12, .1, "#fff", x, 4.75 - i * .24, -5.35)
    }
    k.cyl(.3, .22, .6, "#f0714d", 6.2, 0, -4.4); for (const a of [-.5, 0, .5]) k.ball(.4, "#3f9a5c", 6.2 + a * .7, 1.35 - Math.abs(a) * .4, -4.4, { s: [.45, 1.6, .45], r: [0, 0, -a] })
  },
  workshop(k) {
    wall(k, "workshop", "workshopF")
    k.box(5, 2.6, .12, "#f7d79a", 2.8, 2.6, -5.4)
    k.box(.16, 1.3, .1, "#8a5a3c", 1.1, 3.1, -5.3).box(.6, .3, .2, "#8b8fa8", 1.1, 4.3, -5.25)
    k.box(.18, 1.7, .08, "#8b8fa8", 2.2, 3.1, -5.3).box(.45, .3, .1, "#8b8fa8", 2.2, 4.6, -5.3)
    k.card([[0, 0], [1.4, .25], [1.4, .55], [0, .7]], .06, "#c9cde0", 2.9, 3.6, -5.3).box(.45, .6, .14, "#58c4bf", 4.45, 3.65, -5.27)
    k.box(5.4, .22, 1.5, "#f7d79a", 3, 1.35, -4.2).box(.3, 1.35, 1.1, "#8a5a3c", .7, 0, -4.2).box(.3, 1.35, 1.1, "#8a5a3c", 5.3, 0, -4.2)
    k.box(.8, .5, .6, "#58c4bf", 1.6, 1.57, -4.2).cyl(.18, .18, .5, "#ffc13b", 2.6, 1.57, -4).cyl(.18, .18, .4, "#fff", 3.05, 1.57, -4.2)
    k.box(1.3, 1, 1.1, "#d9a066", -5.8, 0, -4).box(.95, .75, .9, "#e8b87c", -5.7, 1, -4, { r: [0, .3, 0] })
    k.box(1.2, .12, .3, "#f7d79a", 5.6, 0, -1.2, { r: [0, .4, 0] }).box(1, .12, .3, "#f7d79a", 5.7, .12, -1.2, { r: [0, -.3, 0] })
    lamp(k, -3.6, "#ffc13b"); lamp(k, 3.6, "#ffc13b")
  },
  limbo(k) {
    k.box(W, H, .3, "limbo", 0, 0, -DEPTH - .15)
    k.box(1.5, 2.9, .2, "#fff", 4.05, 1.3, -5, { r: [0, 0, .06] }).box(1.15, 2.5, .1, INK, 4.05, 1.4, -4.9, { r: [0, 0, .06] }) // a door to nowhere
    const cloud = (x: number, y: number, z: number, s: number) => { for (const [dx, r] of [[-1, .55], [-.35, .8], [.45, .7], [1.1, .5]]) k.ball(r * s, "limboF", x + dx * s, y, z, { s: [1.25, .7, .7] }) }
    cloud(-5.5, .05, -3.8, 1.2); cloud(-2.2, .05, -4.3, 1.3); cloud(1.6, .05, -4, 1.3); cloud(5.2, .05, -3.8, 1.3); cloud(-4, .05, -1, 1); cloud(0, .05, -.8, 1.1); cloud(4, .05, -1, 1)
    cloud(-5.3, 4.7, -4.8, .6); cloud(4.8, 4.9, -4.8, .7)
  },
  graveyard(k) {
    k.box(W, H, .3, "grave", 0, 0, -DEPTH - .15).box(W, .05, DEPTH, "graveF", 0, -.03, -DEPTH / 2, { flat: true })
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

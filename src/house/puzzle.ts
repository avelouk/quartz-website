// Something of Isaac: a puzzle cube that floats quietly, with three hearts drifting around it like the orbitals in The Binding of Isaac.
import * as T from "three"
import { INK, Kit, light } from "./ink"

type Ctx = CanvasRenderingContext2D
const SIZE = 1.25,
  HEIGHT = 1.75
const side = new T.Vector3()
/** The game's parchment and its red question mark, in pixels. */
const face = (c: Ctx, w: number) => {
  const px = w / 20,
    edge = "#2a1a1a",
    box = (q: string, x: number, y: number, a: number, b = a) => {
      c.fillStyle = q
      c.fillRect(x * px, y * px, a * px + 0.5, b * px + 0.5)
    }
  box(edge, 0, 0, 20)
  box("#f3e7d2", 1, 1, 18)
  box("#d8c8a8", 2, 2, 16)
  box("#fbf4e2", 2.6, 2.6, 14.8)
  for (const a of [1, 17]) for (const b of [1, 17]) box(edge, a, b, 2)
  const q: Record<string, string> = { "#": "#1c0f12", r: "#b3262a", o: "#dc4a44", d: "#7c161c" }
  ;[
    " ######## ",
    "#orrrrrro#",
    "#rr####rr#",
    "#rd#  #rr#",
    "###  #orr#",
    "    #orrd#",
    "   #orrd# ",
    "   #rrd#  ",
    "   #rd#   ",
    "   ####   ",
    "   #or#   ",
    "   #rd#   ",
    "   ####   ",
  ].forEach((row, y) =>
    [...row].forEach((k, x) => {
      if (q[k]) box(q[k], x + 5, y + 3.5, 1)
    }),
  )
}

export class Puzzle {
  readonly group = new T.Group()
  /** What a pointer can hit, and where the label goes. */
  readonly box = new T.Box3(new T.Vector3(-1.1, 0, -1), new T.Vector3(1.1, HEIGHT + 1, 1))
  private cube: T.Group
  private sides: T.MeshBasicMaterial[]
  private hearts: T.Group[]
  private shade: T.Mesh
  private t = 0
  private turn = 0.5
  constructor(k: Kit) {
    const paper = (draw: (c: Ctx, w: number) => void, px: number) => {
      const el = document.createElement("canvas")
      el.width = el.height = px
      draw(el.getContext("2d")!, px)
      const m = new T.CanvasTexture(el)
      m.colorSpace = T.SRGBColorSpace
      m.anisotropy = 8
      return m
    }
    this.cube = k.box(SIZE, SIZE, SIZE, "#f3e7d2", 0, -SIZE / 2, 0).build()
    const map = paper(face, 400)
    this.sides = Array.from({ length: 6 }, () => new T.MeshBasicMaterial({ map }))
    this.cube.add(new T.Mesh(new T.BoxGeometry(SIZE + 0.012, SIZE + 0.012, SIZE + 0.012), this.sides))
    this.shade = new T.Mesh(
      new T.CircleGeometry(0.62, 28).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({ color: "#15122b", transparent: true, opacity: 0.22, depthWrite: false }),
    )
    this.shade.position.y = -0.01
    this.shade.renderOrder = 1
    // a heart of little blocks
    const q: Record<string, string> = { "#": INK, r: "#d97264", o: "#ffffff", d: "#b9554c" },
      u = 0.05
    ;[
      "  ##   ##  ",
      " #rr# #rr# ",
      "#rorr#rrrr#",
      "#rrrrrrrrd#",
      " #rrrrrrd# ",
      "  #rrrrd#  ",
      "   #rrd#   ",
      "    #d#    ",
      "     #     ",
    ].forEach((row, y) => {
      for (const m of row.matchAll(/(\S)\1*/g))
        k.box(m[0].length * u, u, m[1] === "#" ? 0.1 : 0.13, q[m[1]], (m.index + m[0].length / 2 - 5.5) * u, (4 - y) * u, 0, { flat: true })
    })
    const heart = k.build()
    this.hearts = [heart, heart.clone(), heart.clone()]
    this.group.add(this.shade, this.cube, ...this.hearts)
    this.update(0, 0)
  }
  /** dt: seconds since the last drawing. hot: 0 to 1, how much it is pointed at; it turns a little faster. */
  update(dt: number, hot: number) {
    dt = Math.min(dt, 0.1)
    this.t += dt
    this.turn += dt * (0.14 + hot * 0.35)
    const t = this.t,
      bob = Math.sin(t * 0.8) * 0.08
    this.cube.position.y = HEIGHT + bob
    this.cube.rotation.set(0.3 + Math.sin(t * 0.35) * 0.07, this.turn, Math.sin(t * 0.27) * 0.07)
    // each side takes its tone from the way it faces, like everything else in the room
    this.sides.forEach((m, i) => {
      side
        .set(0, 0, 0)
        .setComponent(i >> 1, i % 2 ? -1 : 1)
        .applyEuler(this.cube.rotation)
      const l = side.dot(light.dir.value)
      m.color.copy(light.inside.value).multiplyScalar(0.66 + 0.34 * Math.min(1, Math.max(0, (l + 0.15) / 0.5)))
    })
    this.shade.scale.setScalar(1 - bob)
    this.hearts.forEach((h, i) => {
      const a = t * 0.22 + (i * Math.PI * 2) / 3
      h.position.set(Math.cos(a) * 1.15, HEIGHT + Math.sin(a) * 0.22 + Math.sin(t * 0.8 + i) * 0.04, Math.sin(a) * 1.05)
      h.rotation.y = Math.sin(t * 0.4 + i * 2) * 0.3
    })
  }
}

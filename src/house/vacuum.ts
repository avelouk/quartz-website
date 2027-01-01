// The robot vacuum in the archive: it leaves its dock, drives around the furniture, picks up the crumbs and goes home. Then the crumbs are back.
// The two buttons on the Kindle control it.
import * as T from "three"
import { INK, Kit, light } from "./ink"
import { paint } from "./colors"

/** x, z, and whether it backs up instead of turning around (after bumping into something). */
type Stop = [x: number, z: number, back?: boolean]
const DOCK: Stop = [-6.1, -3.2],
  FRONT: Stop = [-4.9, -3.2] // on top of its dock, nose to the wall; and the spot in front of it
const ROUTE: Stop[] = [
  [FRONT[0], FRONT[1], true],
  [-3.75, -3.2],
  [-3.75, -2.2],
  [-6.2, -2.2],
  [-6.2, -0.75],
  [6.3, -0.75],
  [6, -0.75, true],
  [6, -1.75],
  [6, -1.5, true],
  [5.6, -1.15],
  [-3.75, -1.15],
  [-3.75, -3.2],
  DOCK,
]
const SPEED = 1.5,
  TURN = 3.2,
  REST = 7,
  REACH = 0.46,
  IN = -Math.PI / 2 // IN: the way it faces on its dock
const spot = new T.Object3D()
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

export class Vacuum {
  readonly group = new T.Group()
  private body: T.Group
  private crumbs: { x: number; z: number; r: number; turn: number; size: number; gone: boolean }[] = []
  private dust: T.InstancedMesh
  private rim: T.InstancedMesh
  private x = DOCK[0]
  private z = DOCK[1]
  private a = IN
  private way: Stop[] = [] // where it still has to go; empty when docked
  private rest = REST - 1.5 // how long it has been in its dock
  private stay = false // sent home with the button: it waits there for the other one
  private turbo = 0
  constructor(k: Kit) {
    k.shadow(1.1, 1.1, 0, 0, { round: true, reach: 0.1 })
      .cyl(0.52, 0.55, 0.2, "#2b2646", 0, 0.03, 0)
      .cyl(0.17, 0.17, 0.09, "#8b8fa8", 0, 0.23, -0.1)
      .cyl(0.07, 0.07, 0.02, "#8fe08a", 0, 0.23, 0.25, { flat: true })
    k.box(0.62, 0.1, 0.05, "#c9cde0", 0, 0.08, 0.53)
    this.body = k.build()
    const rnd = (i: number) => {
      const v = Math.sin(i * 91.7 + 2.3) * 43758.5
      return v - Math.floor(v)
    }
    const path: [number, number][] = []
    for (let i = 1; i < ROUTE.length - 1; i++) {
      const [x, z] = ROUTE[i - 1],
        [p, q] = ROUTE[i],
        n = Math.ceil(Math.hypot(p - x, q - z) / 0.1)
      for (let j = 0; j < n; j++) path.push([x + ((p - x) * j) / n, z + ((q - z) * j) / n])
    }
    for (let i = 0; i < 48; i++) {
      // scattered along the route, so every one of them gets picked up
      const s = path[Math.floor(rnd(i) * path.length)],
        x = s[0] + (rnd(i + 100) - 0.5) * 0.8,
        z = Math.min(-0.3, s[1] + (rnd(i + 200) - 0.5) * 0.8)
      if (path.some(([p, q]) => Math.hypot(p - x, q - z) < REACH - 0.08))
        this.crumbs.push({ x, z, r: 0.05 + rnd(i + 300) * 0.05, turn: rnd(i + 400) * 6, size: 1, gone: false })
    }
    const n = this.crumbs.length,
      flat = (r: number) => new T.CircleGeometry(r, 6).rotateX(-Math.PI / 2)
    const ink = new T.MeshBasicMaterial({ color: INK }),
      fill = new T.MeshBasicMaterial()
    fill.color = light.inside.value
    this.rim = new T.InstancedMesh(flat(1.35), ink, n)
    this.dust = new T.InstancedMesh(flat(1), fill, n)
    const q = ["#d9a066", "#f7d79a", "#8b8fa8", "#f0714d"].map((c) => new T.Color(paint(c)))
    this.crumbs.forEach((_, i) => this.dust.setColorAt(i, q[i % 4]))
    this.rim.frustumCulled = this.dust.frustumCulled = false
    this.group.add(this.body, this.rim, this.dust)
    this.show()
  }
  /** Out to clean. If it is out already, it hurries up. */
  start() {
    const homing = this.stay || this.way.length < 3
    this.stay = false
    if (!this.way.length || this.docking) this.way = [...ROUTE]
    else if (homing)
      this.way = this.x < -3.7 ? ROUTE.slice(4) : ROUTE.slice(5) // on its way home: turn around
    else this.turbo = 2.5
  }
  /** Home from anywhere, without driving through the furniture. */
  dock() {
    this.stay = true
    if (!this.way.length) return
    if (this.docking) {
      this.way = [DOCK]
      return
    }
    this.way = [FRONT, DOCK]
    if (this.x > -3.7) this.way.unshift([-3.75, -1.1])
    if (this.z < -1.2 && this.x > 5) this.way.unshift([5.7, -1.1])
  }
  /** Lined up with its dock: it only goes straight in or straight out from here. */
  private get docking() {
    return this.x < FRONT[0] + 0.01 && Math.abs(this.z - DOCK[1]) < 0.01 && Math.abs(this.a - IN) < 0.02
  }
  /** For people who asked for less motion: the result, without the ride. */
  skip(clean: boolean) {
    for (const c of this.crumbs) {
      c.gone = clean
      c.size = clean ? 0 : 1
    }
    this.show()
  }
  private drive(dt: number) {
    const [x, z, back] = this.way[0],
      dx = x - this.x,
      dz = z - this.z,
      far = Math.hypot(dx, dz)
    const to = back || far < 0.01 ? this.a : Math.atan2(dx, dz),
      off = wrap(to - this.a)
    if (Math.abs(off) > 0.01) this.a = wrap(this.a + Math.sign(off) * Math.min(Math.abs(off), TURN * dt))
    else if (far > SPEED * dt) {
      this.x += (dx / far) * SPEED * dt
      this.z += (dz / far) * SPEED * dt
    } else {
      this.x = x
      this.z = z
      this.way.shift()
      if (!this.way.length) {
        this.rest = 0
        this.a = IN
      }
    }
    for (const c of this.crumbs)
      if (!c.gone && Math.hypot(c.x - this.x, c.z - this.z) < REACH) {
        c.gone = true
        c.size = 0
      }
  }
  /** dt: seconds since the last drawing with the room in view. */
  update(dt: number) {
    dt = Math.min(dt, 0.25)
    if (this.turbo > 0) {
      this.turbo -= dt
      dt *= 2.6
    }
    for (let left = dt; left > 0; left -= 0.05) {
      // small steps, so it never jumps over a crumb
      const s = Math.min(left, 0.05)
      if (this.way.length) {
        this.drive(s)
        continue
      }
      this.rest += s
      this.crumbs.forEach((c, i) => {
        // while it charges, life goes on
        if (c.gone && this.rest > 2 + (i / this.crumbs.length) * (REST - 3)) c.gone = false
        if (!c.gone) c.size = Math.min(1, c.size + s * 5)
      })
      if (!this.stay && this.rest > REST) this.start()
    }
    this.show()
  }
  private show() {
    const up = Math.abs(this.z - DOCK[1]) < 0.2 ? Math.min(1, Math.max(0, (-5.6 - this.x) / 0.35)) : 0 // it climbs onto the dock, nose first
    this.body.position.set(this.x, up * 0.07, this.z)
    this.body.rotation.set(-Math.sin(up * Math.PI) * 0.12, this.a, 0, "YXZ")
    this.crumbs.forEach((c, i) => {
      spot.scale.setScalar(c.r * c.size)
      spot.rotation.y = c.turn
      spot.position.set(c.x, 0.005, c.z)
      spot.updateMatrix()
      this.rim.setMatrixAt(i, spot.matrix)
      spot.position.y = 0.012
      spot.updateMatrix()
      this.dust.setMatrixAt(i, spot.matrix)
    })
    this.rim.instanceMatrix.needsUpdate = this.dust.instanceMatrix.needsUpdate = true
  }
}

// Day and night, like the Terraria title screen: a sun and a moon cross the sky, and both can be dragged.
// phase: 0 sunrise, .25 noon, .5 sunset, .75 midnight. Everything else is mixed from the table below.
import * as T from "three"
import { Kit, light } from "./ink"

const DAY_SECONDS = 48 // one full day and night
// phase, sky top, sky at the horizon, tint outdoors, tint in the rooms (lamps are on at night), stars
const TIMES: [number, string, string, string, string, number][] = [
  [0, "#8c9fd8", "#ffc4a0", "#f3d3cd", "#f8eeea", 0.15],
  [0.07, "#b9d0f6", "#fde4cd", "#fff6ea", "#ffffff", 0],
  [0.25, "#bcd5fb", "#eaf2fd", "#ffffff", "#ffffff", 0],
  [0.41, "#b7cbf2", "#fde2bd", "#fff3df", "#ffffff", 0],
  [0.49, "#7f83c8", "#ff9d78", "#f2bcae", "#faeae2", 0.1],
  [0.56, "#3b417f", "#a0688f", "#9088b8", "#f2e4e4", 0.6],
  [0.64, "#1b2150", "#39437c", "#5f69a6", "#ecdde0", 1],
  [0.86, "#1b2150", "#39437c", "#5f69a6", "#ecdde0", 1],
  [0.94, "#444c8c", "#a77d9f", "#938fc0", "#f2e6e8", 0.6],
  [1, "#8c9fd8", "#ffc4a0", "#f3d3cd", "#f8eeea", 0.15],
]
const ROWS = TIMES.map(([p, a, b, c, d, s]) => ({ p, s, c: [a, b, c, d].map((h) => new T.Color(h)) }))
const FAR = 26 // how far behind the house the sun and moon are
const { clamp, lerp } = T.MathUtils

export class Sky {
  phase = 0.1
  held = false
  top = new T.Color()
  low = new T.Color()
  private stars = 0
  private lift = 0 // how far the hand pulled it off its path, in pixels
  private sun: T.Group
  private moon: T.Group
  private spin: T.Group
  private quad: T.ShaderMaterial
  private dots: T.ShaderMaterial
  private view = { x: 0, y: 0, h: 50, ground: 0, vw: 1, vh: 1, left: 0, peak: 0 } // the framing of the outside view

  constructor(scene: T.Scene) {
    const k = new Kit()
    const ring = (n: number, r1: number, r2: number): [number, number][] =>
      Array.from({ length: n * 2 }, (_, i) => {
        const a = (i / n) * Math.PI,
          r = i % 2 ? r1 : r2
        return [Math.cos(a) * r, Math.sin(a) * r]
      })
    k.card(ring(12, 1.12, 1.55), 0.1, "sunRay", 0, 0, -0.2)
    this.spin = k.build("glow")
    k.add(new T.CylinderGeometry(1, 1, 0.2, 40), "sun", 0, 0, 0, { r: [Math.PI / 2, 0, 0] })
    this.sun = new T.Group().add(this.spin, k.build("glow"))
    k.add(new T.CylinderGeometry(1, 1, 0.2, 40), "moon", 0, 0, 0, { r: [Math.PI / 2, 0, 0] })
    for (const [x, y, r] of [
      [-0.35, 0.3, 0.26],
      [0.3, -0.1, 0.19],
      [-0.15, -0.45, 0.15],
      [0.42, 0.45, 0.12],
      [-0.65, -0.15, 0.1],
    ])
      k.add(new T.CircleGeometry(r, 20), "crater", x, y, 0.115, { flat: true })
    this.moon = k.build("glow")
    this.quad = new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { a: { value: this.top }, b: { value: this.low }, y: { value: -1 } },
      vertexShader: "varying float h; void main(){ h=position.y; gl_Position=vec4(position.xy,1.,1.); }",
      fragmentShader: `varying float h; uniform vec3 a; uniform vec3 b; uniform float y;
        void main(){ gl_FragColor=vec4(mix(b,a,smoothstep(0.,1.,(h-y)/max(.2,1.-y))),1.);
          #include <colorspace_fragment>
        }`,
    })
    const back = new T.Mesh(new T.PlaneGeometry(2, 2), this.quad)
    back.renderOrder = -10
    back.frustumCulled = false
    // stars: fixed spots, a fake-random spread that is the same on every visit
    const pts = new Float32Array(90 * 3),
      r = (i: number) => {
        const q = Math.sin(i * 127.1) * 43758.5453
        return q - Math.floor(q)
      }
    for (let i = 0; i < 90; i++) pts.set([r(i) * 2 - 1, r(i + 200) * 2 - 1, r(i + 400)], i * 3)
    const g = new T.BufferGeometry()
    g.setAttribute("position", new T.BufferAttribute(pts, 3))
    this.dots = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { o: { value: 0 }, d: light.dpr, t: { value: 0 } },
      vertexShader:
        "uniform float d; uniform float t; varying float w; void main(){ w=.55+.45*sin(t*2.+position.z*40.); gl_PointSize=(1.5+position.z*2.)*d; gl_Position=vec4(position.xy,.99999,1.); }",
      fragmentShader:
        "uniform float o; varying float w; void main(){ if(length(gl_PointCoord-.5)>.5) discard; gl_FragColor=vec4(1.,.97,.9,o*w); }",
    })
    const dots = new T.Points(g, this.dots)
    dots.frustumCulled = false
    scene.add(back, dots, this.sun, this.moon)
  }

  get night() {
    return this.phase >= 0.5
  }
  /** left: where the path starts, as a share of the width. peak: its highest point in pixels, or 0 for near the top. Both keep it clear of the text on phones. */
  frame(x: number, y: number, h: number, ground: number, vw: number, vh: number, left = 0, peak = 0) {
    this.view = { x, y, h, ground, vw, vh, left, peak }
  }
  private rise() {
    const { y, h, ground, vh, peak } = this.view,
      top = y + h / 2 - ground
    return peak ? top - (peak / vh) * h + 3.4 : top * 0.86 + 1
  }
  private span(): [number, number] {
    return [this.view.left - 0.07, 1.07]
  }

  /** Where the sun or moon stands, as a share of its trip and a height, both in the outside view. */
  private at(body: T.Group, s: number, lift: number) {
    const { x, y, h, ground, vw, vh } = this.view,
      d = h / (2 * 0.21256),
      zoom = (d + FAR) / d
    const wx = (lerp(...this.span(), s) - 0.5) * h * (vw / vh)
    const wy = ground - 3.4 + Math.sin(Math.PI * clamp(s, 0, 1)) * this.rise() - y - lift * (h / vh)
    body.position.set(x + wx * zoom, y + wy * zoom, -FAR)
    body.scale.setScalar(clamp(h * 0.05, 2, 3) * zoom * (this.held ? 1.12 : 1))
  }

  update(dt: number, now: number, run: boolean) {
    if (run && !this.held) this.phase = (this.phase + dt / DAY_SECONDS) % 1
    if (!this.held) this.lift *= Math.exp(-3 * dt) // let go and it eases back to its path
    const i = Math.max(
        1,
        ROWS.findIndex((q) => q.p >= this.phase),
      ),
      a = ROWS[i - 1],
      b = ROWS[i],
      f = (this.phase - a.p) / (b.p - a.p)
    ;[this.top, this.low, light.outside.value, light.inside.value].forEach((c, j) => c.copy(a.c[j]).lerp(b.c[j], f))
    light.glass.value.copy(this.top).lerp(this.low, 0.6)
    this.stars = lerp(a.s, b.s, f)
    light.night.value = this.stars
    this.dots.uniforms.o.value = this.stars
    this.dots.uniforms.t.value = now / 1000
    const s = (this.phase % 0.5) * 2
    this.sun.visible = !this.night
    this.moon.visible = this.night
    this.at(this.night ? this.moon : this.sun, s, this.lift)
    this.spin.rotation.z = now / 9000
    // the shade on trees and walls follows whichever is up
    // near the horizon it comes from the front, so nothing jumps when the sun and the moon change places
    light.dir.value.set(lerp(-0.75, 0.75, s) * T.MathUtils.smoothstep(Math.min(s, 1 - s), 0, 0.22), 0.75, 0.55).normalize()
  }
  horizon(ndcY: number) {
    this.quad.uniforms.y.value = clamp(ndcY, -1, 0.8)
  }

  /** Is this screen point on the sun or moon? */
  over(px: number, py: number, cam: T.Camera) {
    const b = this.night ? this.moon : this.sun,
      v = b.position.clone().project(cam),
      { vw, vh, h } = this.view
    const r = Math.max(30, clamp(h * 0.05, 2, 3) * (vh / h) * 1.5)
    this.spot = [((v.x + 1) / 2) * vw, ((1 - v.y) / 2) * vh]
    return Math.hypot(this.spot[0] - px, this.spot[1] - py) < r && py < this.groundPx()
  }
  private spot = [0, 0]
  private grip = [0, 0]
  private groundPx() {
    const { y, h, ground, vh } = this.view
    return (0.5 + (y - ground) / h) * vh + 8
  }
  grab(px: number, py: number) {
    this.held = true
    this.grip = [px - this.spot[0], py - this.spot[1]]
  }
  drag(px: number, py: number) {
    const { vw, vh, h, y, ground } = this.view,
      half = this.night ? 0.5 : 0,
      [from, to] = this.span()
    const s = clamp(((px - this.grip[0]) / vw - from) / (to - from), 0.02, 0.98)
    this.phase = half + s / 2
    const path = 0.5 * vh - (ground - 3.4 + Math.sin(Math.PI * s) * this.rise() - y) * (vh / h)
    this.lift = py - this.grip[1] - path
  }
  drop() {
    this.held = false
  }
}

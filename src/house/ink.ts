// The 2D look: flat colour in three tones, pen hatching in the shade, and a thick ink outline.
// Everything in one Kit becomes 3 draw calls (fill, outline, pen lines), however many shapes it has.
import * as T from "three"
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js"

import { INK, paint } from "./colors"

export { INK }
export const onPicture = { fn: () => {} } // redraw when a picture arrives
const loader = new T.TextureLoader()
export const uniforms = { dpr: { value: 1 }, px: { value: 0.01 }, width: { value: 3 } }

/** Set by the sky every frame. */
export const light = {
  dpr: uniforms.dpr, outside: { value: new T.Color(1, 1, 1) }, inside: { value: new T.Color(1, 1, 1) }, glass: { value: new T.Color("#dcebfb") },
  dir: { value: new T.Vector3(-.45, .75, .6).normalize() },
}
const fillWith = (tint: { value: T.Color }, dir: { value: T.Vector3 }) => new T.ShaderMaterial({
  uniforms: { dpr: uniforms.dpr, tint, dir, glass: light.glass }, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
  vertexShader: `attribute vec3 color; varying vec3 c; varying vec3 n;
    void main(){ c=color; n=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `varying vec3 c; varying vec3 n; uniform float dpr; uniform vec3 tint; uniform vec3 dir; uniform vec3 glass;
    void main(){
      vec3 base = c.r<0. ? glass : c*tint;
      float l=dot(normalize(n),dir);
      vec3 shade=base*vec3(.68,.62,.8);
      vec3 col = l>.42 ? base : mix(base,shade,.45);
      if(l<.08){ float h=fract((gl_FragCoord.x+gl_FragCoord.y)/(dpr*7.)); col = h<.24 ? shade*.62 : shade; }
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
})
const front = { value: new T.Vector3(0, .5, 1).normalize() }
/** Rooms keep their lamps on, the outside follows the sky, and the sun and moon shine by themselves. */
const fills = {
  inside: fillWith(light.inside, { value: light.dir.value.clone() }),
  outside: fillWith(light.outside, light.dir),
  glow: fillWith({ value: new T.Color(1, 1, 1) }, front),
}
const hull = new T.ShaderMaterial({
  uniforms: { ...uniforms, ink: { value: new T.Color(INK) } }, side: T.BackSide,
  vertexShader: `attribute vec3 out3; uniform float px; uniform float width;
    void main(){ vec4 v=modelViewMatrix*vec4(position,1.);
      float wob=1.+.35*sin(position.x*2.3+position.y*3.1+position.z*1.7);
      v.xyz+=normalMatrix*out3*(-v.z)*px*width*wob; gl_Position=projectionMatrix*v; }`,
  fragmentShader: `uniform vec3 ink; void main(){ gl_FragColor=vec4(ink,1.);
    #include <colorspace_fragment>
  }`,
})
const pen = new T.LineBasicMaterial({ color: INK })

type V3 = [number, number, number]
export interface Opt { r?: V3; s?: V3 | number; flat?: boolean }

export class Kit {
  private fills: T.BufferGeometry[] = []
  private lines: T.BufferGeometry[] = []
  private pics: T.Mesh[] = []
  /** Any geometry, centred on x, y, z. `flat` leaves out the ink. */
  add(geo: T.BufferGeometry, color: string, x: number, y: number, z: number, o: Opt = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone()
    g.deleteAttribute("uv")
    const s = o.s ?? 1
    const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(...(o.r ?? [0, 0, 0]))),
      typeof s === "number" ? new T.Vector3(s, s, s) : new T.Vector3(...s))
    g.applyMatrix4(m)
    const n = g.attributes.position.count, pos = g.attributes.position, nor = g.attributes.normal
    const c = color === "glass" ? { r: -1, g: 0, b: 0 } : new T.Color(paint(color)), col = new Float32Array(n * 3), out = new Float32Array(n * 3)
    const sums = new Map<string, T.Vector3>()
    const key = (i: number) => `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`
    for (let i = 0; i < n; i++) {
      col.set([c.r, c.g, c.b], i * 3)
      if (o.flat) continue
      const k = key(i), v = sums.get(k) ?? new T.Vector3()
      sums.set(k, v.add(new T.Vector3().fromBufferAttribute(nor, i)))
    }
    if (!o.flat) for (let i = 0; i < n; i++) { const v = sums.get(key(i))!.clone().normalize(); out.set([v.x, v.y, v.z], i * 3) }
    g.setAttribute("color", new T.BufferAttribute(col, 3))
    g.setAttribute("out3", new T.BufferAttribute(out, 3))
    this.fills.push(g)
    if (!o.flat) { const e = new T.EdgesGeometry(g, 35); this.lines.push(e) }
    return this
  }
  /** Box standing on y. */
  box(w: number, h: number, d: number, color: string, x: number, y: number, z: number, o?: Opt) {
    return this.add(new T.BoxGeometry(w, h, d), color, x, y + h / 2, z, o)
  }
  /** Cylinder or cone standing on y. */
  cyl(rTop: number, rBottom: number, h: number, color: string, x: number, y: number, z: number, o?: Opt, seg = 14) {
    return this.add(new T.CylinderGeometry(rTop, rBottom, h, seg), color, x, y + h / 2, z, o)
  }
  ball(r: number, color: string, x: number, y: number, z: number, o?: Opt) {
    return this.add(new T.SphereGeometry(r, 14, 10), color, x, y, z, o)
  }
  /** Flat shape cut out of thick card, standing on y = 0 of the shape. */
  card(pts: [number, number][], depth: number, color: string, x: number, y: number, z: number, o?: Opt) {
    const g = new T.ExtrudeGeometry(new T.Shape(pts.map((p) => new T.Vector2(...p))), { depth, bevelEnabled: false })
    return this.add(g, color, x, y, z, o)
  }
  /** A real picture from public/house. `disc` cuts it round. */
  pic(name: string, w: number, h: number, x: number, y: number, z: number, o: Opt & { disc?: boolean } = {}) {
    const map = loader.load(`/house/${name}.webp`, () => onPicture.fn())
    map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8
    const m = new T.Mesh(o.disc ? new T.CircleGeometry(w / 2, 40) : new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
    m.material.color = light.inside.value // shared, so pictures dim with the room
    m.position.set(x, y + h / 2, z); m.rotation.set(...(o.r ?? [0, 0, 0]))
    this.pics.push(m)
    return this
  }
  /** A screen or sign drawn with canvas commands, 200 pixels per unit. */
  screen(w: number, h: number, x: number, y: number, z: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, o: Opt = {}) {
    const el = document.createElement("canvas"); el.width = w * 200; el.height = h * 200
    draw(el.getContext("2d")!, el.width, el.height)
    const map = new T.CanvasTexture(el); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
    m.material.color = light.inside.value
    m.position.set(x, y + h / 2, z); m.rotation.set(...(o.r ?? [0, 0, 0]))
    this.pics.push(m)
    return this
  }
  /** Shadow blob on the ground. */
  blob(rx: number, rz: number, color: string, x: number, y: number, z: number) {
    return this.add(new T.CircleGeometry(1, 24), color, x, y + 0.04, z, { r: [-Math.PI / 2, 0, 0], s: [rx, rz, 1], flat: true })
  }
  build(where: keyof typeof fills = "inside") {
    const g = new T.Group()
    const f = mergeGeometries(this.fills)
    g.add(new T.Mesh(f, hull), new T.Mesh(f, fills[where]))
    if (this.lines.length) g.add(new T.LineSegments(mergeGeometries(this.lines), pen))
    if (this.pics.length) g.add(...this.pics)
    this.fills = []; this.lines = []; this.pics = []
    return g
  }
}

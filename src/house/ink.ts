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
      // round things get crisp bands of shade; a flat wall is one tone, so it fades from one to the next as the sun moves
      bool flatFace=length(fwidth(n))<1e-4;
      float half_=flatFace ? 1.-smoothstep(.05,.45,l) : 1.-step(.42,l);
      float full=flatFace ? 1.-smoothstep(-.25,.2,l) : 1.-step(.08,l);
      float h=fract((gl_FragCoord.x+gl_FragCoord.y)/(dpr*7.));
      vec3 col=mix(mix(base,shade,.45*half_),shade,full);
      if(h<.24) col=mix(col,shade*.62,full);
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
})
/** Shadows on the ground. All lie at one height and the first one drawn wins, so overlaps don't get darker. */
const shadowInk = new T.ShaderMaterial({
  transparent: true, depthFunc: T.LessDepth,
  vertexShader: "void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: "void main(){ gl_FragColor=vec4(.16,.1,.3,.2); }",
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
      v.xyz+=normalMatrix*out3*(-v.z)*px*width*wob; gl_Position=projectionMatrix*v;
      if(dot(out3,out3)<.01) gl_Position=vec4(0.,0.,2.,1.); /* flat shapes have no outline */ }`,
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
  private shadows: T.BufferGeometry[] = []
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
  /** A screen or sign drawn with canvas commands. `images` are files from public/house; it is drawn again when they and the font arrive. */
  screen(w: number, h: number, x: number, y: number, z: number, draw: (c: CanvasRenderingContext2D, w: number, h: number, images: HTMLImageElement[]) => void, o: Opt & { images?: string[] } = {}) {
    const el = document.createElement("canvas"); el.width = w * 240; el.height = h * 240
    const map = new T.CanvasTexture(el); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8
    const images = (o.images ?? []).map((f) => { const i = new Image(); i.src = `/house/${f}`; return i })
    const c = el.getContext("2d")!, again = () => { draw(c, el.width, el.height, images); map.needsUpdate = true; onPicture.fn() }
    draw(c, el.width, el.height, images)
    Promise.allSettled([document.fonts.load('700 20px "Google Sans Flex Variable"'), ...images.map((i) => i.decode())]).then(again)
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
    m.material.color = light.inside.value
    m.position.set(x, y + h / 2, z); m.rotation.set(...(o.r ?? [0, 0, 0]))
    this.pics.push(m)
    return this
  }
  /** A round patch of colour on the ground, like a rug. */
  blob(rx: number, rz: number, color: string, x: number, z: number) {
    return this.add(new T.CircleGeometry(1, 32), color, x, -.03, z, { r: [-Math.PI / 2, 0, 0], s: [rx, rz, 1], flat: true })
  }
  /** The shadow of something w wide and d deep. The lamps are up on the left, so it falls to the right. */
  shadow(w: number, d: number, x: number, z: number, o: { round?: boolean; reach?: number; turn?: number } = {}) {
    const a = w / 2, b = d / 2, e = o.reach ?? .35
    const g = o.round ? new T.CircleGeometry(1, 32).scale(a + e / 2, b, 1).translate(e / 2, 0, 0)
      : new T.ShapeGeometry(new T.Shape([[-a, -b], [a, -b], [a + e, -b + e * .4], [a + e, b + e * .4], [-a + e, b + e * .4], [-a, b]].map((p) => new T.Vector2(...p as [number, number]))))
    this.shadows.push(g.rotateX(-Math.PI / 2).rotateY(o.turn ?? 0).translate(x, -.012, z))
    return this
  }
  build(where: keyof typeof fills = "inside") {
    const g = new T.Group()
    const f = mergeGeometries(this.fills)
    g.add(new T.Mesh(f, hull), new T.Mesh(f, fills[where]))
    if (this.lines.length) g.add(new T.LineSegments(mergeGeometries(this.lines), pen))
    if (this.shadows.length) g.add(new T.Mesh(mergeGeometries(this.shadows), shadowInk))
    if (this.pics.length) g.add(...this.pics)
    this.shadows = []; this.fills = []; this.lines = []; this.pics = []
    return g
  }
}

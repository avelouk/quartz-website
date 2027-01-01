// The 2D look: flat colour in three tones, pen hatching in the shade, and a thick ink outline.
// Everything in one Kit becomes 3 draw calls (fill, outline, pen lines), however many shapes it has.
import * as T from "three"
import { LineMaterial } from "three/addons/lines/LineMaterial.js"
import { LineSegments2 } from "three/addons/lines/LineSegments2.js"
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js"
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js"

import { INK, paint } from "./colors"

export { INK }
export const onPicture = { fn: () => {} } // redraw when a picture arrives
const loader = new T.TextureLoader()
export const uniforms = { dpr: { value: 1 }, px: { value: 0.01 }, width: { value: 1.8 } }

/** Set by the sky every frame. */
export const light = {
  dpr: uniforms.dpr, outside: { value: new T.Color(1, 1, 1) }, inside: { value: new T.Color(1, 1, 1) }, glass: { value: new T.Color("#dcebfb") }, night: { value: 0 },
  dir: { value: new T.Vector3(-.45, .75, .6).normalize() },
  // the workshop: its light without the lamps, where the two lamps hang, and how far each is on
  dusk: { value: new T.Color(1, 1, 1) }, lampAt: { value: [new T.Vector3(), new T.Vector3()] }, lampOn: { value: new T.Vector2() },
}
/** Lamplight falls in a cone, in two crisp bands like all the shading here. */
const lampLight = `uniform vec3 dusk; uniform vec3 lampAt[2]; uniform vec2 lampOn;
    vec3 lampLight(vec3 w){
      float g=0.;
      for(int i=0;i<2;i++){
        vec3 d=w-lampAt[i]; float e=length(vec2(d.x,d.z*.4))/(.75+max(-d.y,0.)*.62), s=fwidth(e)+1e-4;
        float p=d.y>.02 ? 0. : .5*(1.-smoothstep(.66-s,.66+s,e))+.5*(1.-smoothstep(1.-s,1.+s,e));
        if(length(d)<.75) p=1.; // the shade itself
        g=max(g,p*lampOn[i]);
      }
      return mix(dusk,vec3(1.,.94,.8),g);
    }`
const fillWith = (tint: { value: T.Color }, dir: { value: T.Vector3 }, lamps = false) => new T.ShaderMaterial({
  defines: lamps ? { LAMPS: 1 } : {}, uniforms: { dusk: light.dusk, lampAt: light.lampAt, lampOn: light.lampOn, dpr: uniforms.dpr, tint, dir, glass: light.glass, outside: light.outside, night: light.night }, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
  vertexShader: `attribute vec3 color; varying vec3 c; varying vec3 n; varying vec3 w;
    void main(){ c=color; w=(modelMatrix*vec4(position,1.)).xyz; n=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `varying vec3 c; varying vec3 n; uniform float dpr; uniform vec3 tint; uniform vec3 dir; uniform vec3 glass; uniform vec3 outside; uniform float night; varying vec3 w;
    ${lampLight}
    void main(){
      #ifdef LAMPS
      if(c.r<-3.5 && c.r>-5.){ float on=c.g<.5 ? lampOn.x : lampOn.y; gl_FragColor=vec4(mix(vec3(.86,.84,.8)*dusk,vec3(1.,.93,.6),on),1.);
        #include <colorspace_fragment>
        return; }
      vec3 base=c*lampLight(w);
      #else
      vec3 base=c*tint;
      #endif
      if(c.r<0.){
        vec3 city=mix(vec3(.33,.44,.74),vec3(.56,.69,.92),c.g)*outside;
        base = c.r<-5. ? vec3(c.r+10.,c.g,c.b)*outside : c.r>-1.5 ? glass : c.r>-2.5 ? city : mix(vec3(.5,.62,.88)*outside,vec3(1.,.72,.3),smoothstep(c.g-.06,c.g+.06,night));
      }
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
  lamps: fillWith(light.inside, { value: light.dir.value.clone() }, true),
  outside: fillWith(light.outside, light.dir),
  glow: fillWith({ value: new T.Color(1, 1, 1) }, front),
}
const hull = new T.ShaderMaterial({
  uniforms: { ...uniforms, ink: { value: new T.Color(INK) } }, side: T.BackSide,
  vertexShader: `attribute vec3 out3; uniform float px; uniform float width;
    void main(){ vec4 v=modelViewMatrix*vec4(position,1.);
      float wob=1.+.1*sin(position.x*2.3+position.y*3.1+position.z*1.7);
      v.xyz+=normalMatrix*out3*(-v.z)*px*width*wob; gl_Position=projectionMatrix*v;
      if(dot(out3,out3)<.01) gl_Position=vec4(0.,0.,2.,1.); /* flat shapes have no outline */ }`,
  fragmentShader: `uniform vec3 ink; void main(){ gl_FragColor=vec4(ink,1.);
    #include <colorspace_fragment>
  }`,
})
/** The lines inside a shape: thinner than its outline, and as wide on every screen. */
export const pen = new LineMaterial({ color: INK, linewidth: 1 })

type V3 = [number, number, number]
export interface Opt { r?: V3; s?: V3 | number; flat?: boolean; thin?: boolean }
type Pt = [number, number]

const outdoors = (hex: string) => { const c = new T.Color(hex); return { r: c.r - 10, g: c.g, b: c.b } }

export class Kit {
  private fills: T.BufferGeometry[] = []
  private lines: T.BufferGeometry[] = []
  private inked: T.BufferGeometry[] = [] // the fills that have a thick outline
  private pics: T.Mesh[] = []
  private shadows: T.BufferGeometry[] = []
  /** Any geometry, centred on x, y, z. `flat` leaves out the ink, `thin` only the thick outline.
   *  Colours that follow the sky: "glass", "city:shade", "out:colour" (anything seen through a window) and "bulb:0 or 1" (the workshop lamps) and "lit:when" (a window whose lamp comes on when the night is that far along, 0 to 1). */
  add(geo: T.BufferGeometry, color: string, x: number, y: number, z: number, o: Opt = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone()
    g.deleteAttribute("uv")
    const s = o.s ?? 1
    const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(...(o.r ?? [0, 0, 0]))),
      typeof s === "number" ? new T.Vector3(s, s, s) : new T.Vector3(...s))
    g.applyMatrix4(m)
    const n = g.attributes.position.count, pos = g.attributes.position, nor = g.attributes.normal
    const [live, amount] = color.split(":")
    const c = live === "glass" ? { r: -1, g: 0, b: 0 } : live === "city" ? { r: -2, g: +amount, b: 0 } : live === "bulb" ? { r: -4, g: +amount, b: 0 } : live === "lit" ? { r: -3, g: +amount, b: 0 } : live === "out" ? outdoors(paint(amount)) : new T.Color(paint(color)), col = new Float32Array(n * 3), out = new Float32Array(n * 3)
    const sides = new Map<string, T.Vector3[]>() // the directions of the faces that meet in each corner
    const key = (i: number) => `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`
    for (let i = 0; i < n; i++) {
      col.set([c.r, c.g, c.b], i * 3)
      if (o.flat || o.thin) continue
      const k = key(i), l = sides.get(k) ?? [], v = new T.Vector3().fromBufferAttribute(nor, i).normalize()
      if (!l.some((q) => q.dot(v) > .999)) l.push(v)
      sides.set(k, l)
    }
    // Push every corner out so that all its faces move the same distance. The outline is then equally thick around boxes, thin bars and balls.
    const push = new Map<string, T.Vector3>()
    for (const [k, l] of sides) { const v = l.reduce((a, b) => a.add(b), new T.Vector3()).normalize(); push.set(k, v.divideScalar(Math.max(.5, Math.min(...l.map((q) => q.dot(v)))))) }
    if (!o.flat && !o.thin) for (let i = 0; i < n; i++) { const v = push.get(key(i))!; out.set([v.x, v.y, v.z], i * 3) }
    g.setAttribute("color", new T.BufferAttribute(col, 3))
    g.setAttribute("out3", new T.BufferAttribute(out, 3))
    this.fills.push(g)
    if (!o.flat && !o.thin) this.inked.push(g)
    if (!o.flat) { const e = new T.EdgesGeometry(g, 35); this.lines.push(e) }
    return this
  }
  /** Box standing on y. */
  box(w: number, h: number, d: number, color: string, x: number, y: number, z: number, o?: Opt) {
    return this.add(new T.BoxGeometry(w, h, d), color, x, y + h / 2, z, o)
  }
  /** Cylinder or cone standing on y. */
  cyl(rTop: number, rBottom: number, h: number, color: string, x: number, y: number, z: number, o?: Opt, seg = 24) {
    return this.add(new T.CylinderGeometry(rTop, rBottom, h, seg), color, x, y + h / 2, z, o)
  }
  ball(r: number, color: string, x: number, y: number, z: number, o?: Opt) {
    return this.add(new T.SphereGeometry(r, 20, 14), color, x, y, z, o)
  }
  /** Flat shape cut out of thick card, standing on y = 0 of the shape. */
  card(pts: Pt[], depth: number, color: string, x: number, y: number, z: number, o: Opt & { holes?: Pt[][] } = {}) {
    const shape = new T.Shape(pts.map((p) => new T.Vector2(...p)))
    shape.holes = (o.holes ?? []).map((h) => new T.Path(h.map((p) => new T.Vector2(...p))))
    const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false })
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
  screen(w: number, h: number, x: number, y: number, z: number, draw: (c: CanvasRenderingContext2D, w: number, h: number, images: HTMLImageElement[]) => void, o: Opt & { images?: string[]; px?: number; clear?: boolean; every?: number; glow?: boolean } = {}) {
    const el = document.createElement("canvas"); el.width = Math.round(w * (o.px ?? 240)); el.height = Math.round(h * (o.px ?? 240))
    const map = new T.CanvasTexture(el); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8
    const images = (o.images ?? []).map((f) => { const i = new Image(); i.src = `/house/${f}`; return i })
    const c = el.getContext("2d")!, again = () => { draw(c, el.width, el.height, images); map.needsUpdate = true; onPicture.fn() }
    draw(c, el.width, el.height, images)
    Promise.allSettled([document.fonts.load('700 20px "Google Sans Flex Variable"'), ...images.map((i) => i.decode())]).then(again)
    if (o.every) setInterval(again, o.every * 1000) // a clock
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, transparent: !!o.clear }))
    m.material.color = light.inside.value
    m.position.set(x, y + h / 2, z); m.rotation.set(...(o.r ?? [0, 0, 0]))
    m.userData.glow = o.glow; this.pics.push(m)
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
    if (this.inked.length) g.add(new T.Mesh(mergeGeometries(this.inked), hull))
    g.add(new T.Mesh(f, fills[where]))
    if (this.lines.length) g.add(new LineSegments2(new LineSegmentsGeometry().setPositions(mergeGeometries(this.lines).attributes.position.array as Float32Array), pen))
    if (this.shadows.length) g.add(new T.Mesh(mergeGeometries(this.shadows), shadowInk))
    if (where === "lamps") for (const m of this.pics) if (!m.userData.glow) { // paper gets the lamplight, screens shine by themselves
      const mat = m.material as T.MeshBasicMaterial; mat.color = new T.Color(1, 1, 1)
      mat.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, { dusk: light.dusk, lampAt: light.lampAt, lampOn: light.lampOn })
        s.vertexShader = s.vertexShader.replace("void main() {", "varying vec3 w;\nvoid main() {\n w=(modelMatrix*vec4(position,1.)).xyz;")
        s.fragmentShader = s.fragmentShader.replace("void main() {", `varying vec3 w;\n${lampLight}\nvoid main() {`).replace("#include <opaque_fragment>", "outgoingLight*=lampLight(w);\n#include <opaque_fragment>")
      }
      mat.customProgramCacheKey = () => "lamps"
    }
    if (this.pics.length) g.add(...this.pics)
    this.shadows = []; this.inked = []; this.fills = []; this.lines = []; this.pics = []
    return g
  }
}

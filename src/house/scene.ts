import * as T from "three"
import { paint } from "./colors"
import { Kit, light, onPicture, pen, uniforms } from "./ink"
import { Vacuum } from "./vacuum"
import { Lamps } from "./lamps"
import { Puzzle } from "./puzzle"
import { Sky } from "./sky"
import { DEPTH, H, MODELS, MOVING, PLACES, ROOMS, STEP, W } from "./models"

const FOV = 24, TAN = Math.tan((FOV / 2) * Math.PI / 180)
const X: Record<number, number[]> = { 1: [0], 2: [-4.4, 4.4], 3: [-4.8, 0, 4.8], 4: [-5, -1.7, 1.7, 5], 5: [-5.4, -2.7, 0, 2.7, 5.4] }
const floorY = (i: number) => -i * STEP
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
const clamp = T.MathUtils.clamp

export function start() {
  const $ = <E extends HTMLElement>(s: string) => document.querySelector<E>(s)!
  const canvas = $<HTMLCanvasElement>("#scene"), panel = $(".panel"), intro = $(".intro"), bar = $("nav.floors")
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches
  const gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power" })
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, 2, 1500), sky = new Sky(scene)

  // ---- the building
  const sections = [...document.querySelectorAll<HTMLElement>(".floor")]
  const things: { id: string; floor: number; g: T.Group; tag: HTMLAnchorElement; box: T.Box3; top: number; home: T.Vector3; hot: number }[] = []
  const rooms: T.Group[] = []
  const k = new Kit(), moves: { floor: number; move: (t: number) => void; busy?: () => boolean }[] = []
  const animate = (key: string, floor: number, g: T.Group) => { const m = MOVING[key]?.(k); if (m) { g.add(...m.parts); moves.push({ floor, ...m }); m.move(0) } }
  sections.forEach((sec, i) => {
    const id = sec.dataset.floor!, room = new T.Group()
    room.position.y = floorY(i)
    const links = [...sec.querySelectorAll<HTMLAnchorElement>(".tag")]
    const xs = X[links.length] ?? links.map((_, n) => -5.4 + (10.8 * n) / (links.length - 1))
    const lit = id === "workshop" ? "lamps" : "inside"
    ROOMS[id](k)
    room.add(k.build(lit)); animate(id, i, room)
    links.forEach((tag, n) => {
      const key = tag.dataset.id!
      ;(MODELS[key] ?? ((q: Kit) => q.box(1.2, 1.2, 1.2, "#fff", 0, 0, 0)))(k)
      const g = k.build(lit); animate(key, i, g)
      const size = new T.Box3().setFromObject(g)
      const [x, y, z, turn = 0] = PLACES[key] ?? [xs[n], 0, -2.3]
      g.position.set(x, y, z); g.rotation.y = turn
      if (id === "office") size.expandByPoint(new T.Vector3(-1.2, -y, 1)).expandByPoint(new T.Vector3(1.2, 0, 1)) // their part of the desk is clickable too
      room.add(g); g.updateWorldMatrix(true, true)
      things.push({ id: key, floor: i, g, tag, box: size, top: size.max.y, home: g.position.clone(), hot: 0 })
    })
    scene.add(room); rooms.push(room)
  })
  // shell: slabs, side walls, roof, ground
  const n = sections.length, bottom = floorY(n - 1)
  const R = W / 2
  for (let i = 0; i <= n; i++) k.box(W + .8, STEP - H - .06, DEPTH + .3, i > 3 ? "under" : "shell", 0, floorY(i) + H, -DEPTH / 2)
  for (const x of [-R - .2, R + .2]) {
    k.box(.4, STEP * 3, DEPTH + .3, "shell", x, floorY(2) - (STEP - H), -DEPTH / 2)
    k.box(.4, STEP * 2, DEPTH + .3, "under", x, bottom - (STEP - H), -DEPTH / 2)
  }
  const rw = R + 1.3
  k.card([[-rw, 0], [rw, 0], [rw - 3.4, 3.1], [-rw + 3.4, 3.1]], DEPTH + 1.2, "roof", 0, STEP, -DEPTH - .5)
  k.box(1.1, 2.6, 1.1, "shell", -3.6, STEP + 1.8, -2).box(1.4, .3, 1.4, "roof", -3.6, STEP + 4.4, -2)
  k.box(2.2, 1.5, .3, "shell", 0, STEP + .7, .7)
  const gy = floorY(2) - .35 // ground level
  for (const s of [-1, 1]) {
    const inner = s < 0 ? -R - .4 : R + .4
    k.box(160, 60, .4, "earth", inner + s * 80, gy - 60, -1, { flat: true }).box(160, .5, 3, "grass", inner + s * 80, gy - .2, -1.5)
    for (const [dx, dy, r] of [[2, -3, .5], [5, -7, .8], [3, -11, .4], [8, -4, .6], [10, -10, .9]]) k.ball(r, "stone", inner + s * dx, gy + dy, -.75, { s: [1.3, .8, .2] })
    for (const [dx, h] of s < 0 ? [[3.5, 3.4]] : [[4, 3.4], [9, 4.6]]) k.cyl(.22, .3, h * .5, "#8a5a3c", inner + s * dx, gy + .2, -2).ball(h * .38, "tree", inner + s * dx, gy + h * .75, -2)
  }
  k.box(120, 60, .4, "earth", 0, bottom - 60 - (STEP - H), -1, { flat: true })
  scene.add(k.build("outside"))
  scene.add(k.box(1.7, 1, .1, "hall", 0, STEP + .95, .85).build()) // the attic light
  onPicture.fn = () => (dirty = true)

  const archive = sections.findIndex((s) => s.dataset.floor === "archive"), vacuum = new Vacuum(k)
  let vacDt = 0
  rooms[archive].add(vacuum.group)
  const isaac = things.find((t) => t.id === "isaac"), puzzle = new Puzzle(k)
  if (isaac) { isaac.g.clear(); isaac.g.add(puzzle.group); isaac.box = puzzle.box; isaac.top = puzzle.box.max.y }
  const lamps = new Lamps(floorY(sections.findIndex((s) => s.dataset.floor === "workshop")))
  /** What moves needs every frame, not the 12 a second of a quiet room. */
  const office = sections.findIndex((s) => s.dataset.floor === "office"), near = (i: number) => Math.abs(stop - i - 1) < .7
  const lively = () => !still && (near(archive) || near(office) || lamps.busy || moves.some((m) => near(m.floor) && m.busy?.()))
  // The Kindle's two buttons. Each is a piece of its picture, [left, right] and [bottom, top]; pressed, it flashes the other way around, like e-ink.
  const screen = things.find((t) => t.id === "kindle")?.g.children.find((m): m is T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial> => m instanceof T.Mesh && !!(m.material as T.MeshBasicMaterial).map)
  const BUTTONS = { start: [.047, .637], dock: [.65, .955] } as const, LOW = .038, HIGH = .158
  const flash = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneMinusDstColorFactor, blendDst: T.ZeroFactor }))
  flash.visible = false; screen?.add(flash)
  function press(name: keyof typeof BUTTONS) {
    if (still) vacuum.skip(name === "start"); else vacuum[name]()
    if (sel) close() // step back to watch it
    if (screen) {
      const { width: w, height: h } = screen.geometry.parameters, [a, b] = BUTTONS[name]
      flash.scale.set((b - a) * w, (HIGH - LOW) * h, 1); flash.position.set(((a + b) / 2 - .5) * w, ((LOW + HIGH) / 2 - .5) * h, .01)
      flash.visible = true; setTimeout(() => { flash.visible = false; dirty = true }, 220)
    }
    dirty = true
  }
  /** Which button is under the pointer, with some room around it for fingers. */
  function button(x: number, y: number): keyof typeof BUTTONS | null {
    if (!screen || active !== archive) return null
    caster.setFromCamera(ndc.set((x / vw) * 2 - 1, 1 - (y / vh) * 2), cam)
    const uv = caster.intersectObject(screen, false)[0]?.uv
    return uv && uv.y < HIGH + .03 ? (uv.x < .643 ? "start" : "dock") : null
  }

  // ---- layout
  let vw = 1, vh = 1, aspect = 1, visH = 8, pan = 0
  let sel: (typeof things)[number] | null = null, hot: (typeof things)[number] | null = null
  let dirty = true
  let introEnd = 0, introRight = 0, barTop = 0 // the free space on screen: below the text (when upright) and above the floor bar
  function resize() {
    // The canvas is as tall as the screen gets, so phone browser bars that come and go don't move the picture.
    const w = canvas.clientWidth, tall = canvas.clientHeight
    if (w === vw && tall === vh) return
    vw = w; vh = tall; aspect = vw / vh
    gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(vw, vh, false)
    uniforms.dpr.value = gl.getPixelRatio(); uniforms.px.value = (2 * TAN) / vh
    cam.aspect = aspect; cam.updateProjectionMatrix()
    introEnd = intro.getBoundingClientRect().bottom; introRight = intro.getBoundingClientRect().right; barTop = bar.getBoundingClientRect().top
    visH = Math.max(clamp((W + 1.2) / aspect, 7.7, 10.4), (H + .45) * vh / barTop)
    pan = Math.max(0, (W + .6 - visH * aspect) / 2) // narrow screens sweep across the floor while scrolling
    measure(); dirty = true
  }
  const sizes = new Map<string, [number, number]>()
  const measure = () => things.forEach((t) => sizes.set(t.id, [t.tag.offsetWidth, t.tag.offsetHeight]))

  // ---- scroll → where the camera is. Stop 0 is outside, 1..n are the floors.
  const maxScroll = () => document.documentElement.scrollHeight - vh
  const DWELL = () => (pan > 0 ? .68 : .45) // share of a floor's scroll spent on that floor
  const OUT = .12 // the outside view's share of the first step
  /** progress p in 0..n → [stop, progress within the floor 0..1] */
  function place(p: number): [number, number] {
    if (p < OUT) return [0, 0]
    if (p < 1) return [smooth((p - OUT) / (1 - OUT)), 0]
    const q = p - 1, i = Math.min(Math.floor(q), n - 1), f = q - i, d = i === n - 1 ? 1 : DWELL()
    return f <= d ? [i + 1, f / d] : [i + 1 + smooth((f - d) / (1 - d)), 1]
  }
  const progress = () => (maxScroll() > 0 ? clamp(scrollY / maxScroll(), 0, 1) : 0) * (n + 1)
  const scrollTo_ = (stop: number, within = .5, instant = false) => {
    const p = stop === 0 ? 0 : stop + within * (stop === n ? 1 : DWELL())
    scrollTo({ top: (p / (n + 1)) * maxScroll(), behavior: instant || still ? "instant" : "smooth" })
  }

  /** How far into a floor's scroll an object is in the middle of a narrow screen. */
  const centred = (t: (typeof things)[number]) => { const x = pan ? clamp((t.home.x + pan) / (2 * pan), 0, 1) : .5; return (t.floor + 1) % 2 ? 1 - x : x }
  /** Go to a floor and arrive at an object, not at the bare wall between two. */
  const visit = (stop: number) => {
    const near = things.filter((t) => t.floor === stop - 1).sort((a, b) => Math.abs(a.home.x) - Math.abs(b.home.x))[0]
    scrollTo_(stop, near ? centred(near) : .5)
  }

  const pos = new T.Vector3(), want = new T.Vector3(), v = new T.Vector3()
  const mouse = new T.Vector2(), sway = new T.Vector2()
  let stop = 0, active = -2
  function aim() {
    const [s, f] = place(progress()); stop = s
    // outside: the whole house, next to the text (or below it on a phone)
    const wide = aspect > 1, from = wide ? 14 : introEnd + 22, to = barTop - 16
    const roof = STEP + 4.8, base = bottom - .9
    const hOut = Math.max((roof - base) * vh / Math.max(120, to - from), (W + 4) / aspect)
    const outX = wide ? -hOut * aspect * .2 : 0, outY = (roof + base) / 2 + ((from + to) / 2 - vh / 2) * (hOut / vh)
    const i = Math.max(1, s), a = Math.floor(i), b = Math.min(n, a + 1), m = i - a
    const side = (e: number, t: number) => (e % 2 ? -1 : 1) * T.MathUtils.lerp(-pan, pan, t) // every other floor runs the other way; the workplace runs from the first job to the newest
    const inX = m > 0 ? T.MathUtils.lerp(side(a, 1), side(b, 0), m) : side(a, f)
    const inY = -(i - 1) * STEP + Math.min(H / 2 + .5, visH / 2 - (vh - barTop) * visH / vh - .1)
    const o = clamp(s, 0, 1)
    const h = Math.exp(T.MathUtils.lerp(Math.log(hOut), Math.log(visH), o))
    const w = (hOut - h) / (hOut - visH) // position follows zoom, so the move feels straight
    want.set(T.MathUtils.lerp(outX, inX, w), T.MathUtils.lerp(outY, inY, w), h / (2 * TAN))
    if (sel) {
      const desk = sections[sel.floor].dataset.floor === "office" // show the logo and the years below it too
      const zoom = wide ? 5.6 : clamp(3.4 / aspect, 4.6, 7) * (desk ? 1.12 : 1), wpp = zoom / vh
      want.set(sel.home.x + (wide ? Math.min(432, vw) * wpp / 2 : 0), floorY(sel.floor) + sel.home.y + sel.top / 2 + (desk ? (wide ? -.6 : -.85) : .2) - (wide ? 0 : vh * .27 * wpp), zoom / (2 * TAN) + sel.home.z)
    }
    sky.frame(outX, outY, hOut, gy, vw, vh, wide && vh <= 512 ? introRight / vw + .07 : 0, wide ? 0 : introEnd - 22)
    const ink = clamp(vh / 700, .6, 1) // small screens get finer lines
    uniforms.width.value = T.MathUtils.lerp(.8, 1.9 * ink, o); pen.linewidth = T.MathUtils.lerp(.5, 1.1 * ink, o)
    const at = s < .5 ? -1 : Math.round(s) - 1
    if (at !== active) {
      active = at
      intro.classList.toggle("on", at < 0)
      sections.forEach((el, j) => el.classList.toggle("on", j === at))
      document.querySelectorAll<HTMLElement>("nav.floors button").forEach((el, j) => j === at + 1 ? el.setAttribute("aria-current", "true") : el.removeAttribute("aria-current"))
    }
  }

  // ---- draw only when something changed; idle animation runs at 12 drawings a second, like a cartoon
  let textDark: boolean | null = null, lastCss = -1e9
  const root = document.documentElement.style, mid = new T.Color(), hex = new T.Color()
  const edgeUp = $(".edge.up"), edgeDown = $(".edge.down")
  /** The page's own colours: text turns light or dark, whichever reads better on the sky behind it. */
  function paintPage(now: number) {
    if (now - lastCss < 100) return
    lastCss = now
    mid.copy(sky.top).lerp(sky.low, .45)
    const lum = .2126 * mid.r + .7152 * mid.g + .0722 * mid.b, dark = (lum + .05) / .062 > 1.05 / (lum + .05)
    // phone browsers colour the area behind their bars with this
    hex.set(paint(stop > .5 && stop < 3.6 ? "shell" : stop < .5 ? "earth" : "under")).multiply(light.outside.value)
    // set on the elements themselves: Safari misses changes made through CSS variables
    const ground = "#" + hex.getHexString(), out = stop < .05
    document.body.style.background = ground
    edgeUp.style.background = out ? "#" + hex.copy(sky.top).getHexString() : ground
    edgeDown.style.background = ground
    edgeUp.hidden = edgeDown.hidden = !out
    root.setProperty("--sky", "#" + hex.copy(mid).getHexString())
    if (dark !== textDark) { textDark = dark; root.setProperty("--on-sky", dark ? "#1b1c21" : "#f6f6ff") }
  }
  let last = 0, skyDt = 0, lastIdle = 0, first = true
  const stats = { frames: 0, calls: 0, tris: 0, ms: 0 }
  function frame(now: number) {
    requestAnimationFrame(frame)
    const dt = Math.min((now - last) / 1000, .05); last = now
    const idle = !still && !document.hidden && now - lastIdle > 83
    const moving = pos.distanceToSquared(want) > 1e-5 || sway.distanceToSquared(mouse) > 1e-5
    if (!dirty && !moving && !idle && stop >= 1 && !lively()) { skyDt += dt; return }
    if (idle) lastIdle = now
    // the sky runs smoothly while you look at it, and at 12 drawings a second from inside the rooms
    skyDt += dt
    const live = !document.hidden && (sky.held || lively() || (!still && (stop < 1 || idle)))
    let pop = false
    for (const t of things) {
      const target = t === hot || t === sel ? 1 : 0
      if (Math.abs(t.hot - target) > .01) { t.hot += (target - t.hot) * (still ? 1 : 1 - Math.exp(-14 * dt)); pop = true }
      if (t.tag.dataset.small !== undefined) t.g.position.z = t.home.z + t.hot * .4 // boxes in a stack slide out, so they don't run into each other
      else t.g.scale.setScalar(1 + t.hot * .09)
    }
    if (!dirty && !moving && !pop && !live) return
    dirty = false
    sky.update(skyDt, now, !still); lamps.update(skyDt, still); skyDt = 0
    if (!still && rooms[archive].visible && stop > .5) vacuum.update((now - vacDt) / 1000)
    if (rooms[archive].visible) puzzle.update(still || stop < .5 ? 0 : (now - vacDt) / 1000, isaac?.hot ?? 0) // without motion it still follows the light
    if (!still) moves.forEach((m) => near(m.floor) && m.move(now / 1000))
    vacDt = now
    const e = first || still ? 1 : 1 - Math.exp(-9 * dt)
    first = false
    pos.lerp(want, e); sway.lerp(mouse, still ? 1 : 1 - Math.exp(-5 * dt))
    cam.position.set(pos.x + sway.x * .9, pos.y + sway.y * .4 + pos.z * .035, pos.z)
    cam.lookAt(pos.x, pos.y, -DEPTH / 2)
    cam.updateMatrixWorld()
    rooms.forEach((r, i) => (r.visible = stop < 1 || Math.abs(i + 1 - stop) < 1.6))
    sky.horizon(v.set(0, gy, -1).project(cam).y); paintPage(now)
    const t0 = performance.now()
    gl.render(scene, cam)
    stats.ms += performance.now() - t0; stats.frames++; stats.calls = gl.info.render.calls; stats.tris = gl.info.render.triangles
    for (const t of things) {
      if (t.floor !== active) continue
      v.set(t.home.x, floorY(t.floor) + t.g.position.y + t.top * (1 + t.hot * .09) + .28, t.home.z).project(cam)
      const [w, h] = sizes.get(t.id)!
      t.tag.style.transform = `translate(${((v.x + 1) / 2 * vw - w / 2).toFixed(1)}px,${((1 - v.y) / 2 * vh - h).toFixed(1)}px)`
    }
  }

  // ---- open and close a project
  function open(id: string, focus = true) {
    const t = things.find((q) => q.id === id); if (!t) return
    sel = t; document.body.classList.add("open")
    panel.querySelector("h2")!.textContent = t.tag.dataset.title ?? t.tag.textContent
    panel.querySelector(".body")!.innerHTML = $(`#d-${id}`).innerHTML
    panel.dataset.floor = sections[t.floor].dataset.floor
    panel.hidden = false; panel.scrollTop = 0
    history.replaceState(null, "", "#" + id) // so Back from an article returns to this object
    if (focus) panel.querySelector("h2")!.focus({ preventScroll: true })
    aim(); dirty = true
  }
  function close() {
    if (!sel) return
    const t = sel; sel = null; panel.hidden = true; document.body.classList.remove("open")
    history.replaceState(null, "", location.pathname)
    if (panel.contains(document.activeElement) || document.activeElement === document.body) t.tag.focus({ preventScroll: true })
    aim(); dirty = true
  }

  // ---- input
  const ray = new T.Ray(), inv = new T.Matrix4(), caster = new T.Raycaster(), ndc = new T.Vector2(), hit = new T.Vector3()
  function pick(x: number, y: number) {
    caster.setFromCamera(ndc.set((x / vw) * 2 - 1, 1 - (y / vh) * 2), cam)
    let best: (typeof things)[number] | null = null, d = Infinity
    for (const t of things) {
      if (t.floor !== active) continue
      ray.copy(caster.ray).applyMatrix4(inv.copy(t.g.matrixWorld).invert())
      if (ray.intersectBox(t.box, hit)) { const q = hit.applyMatrix4(t.g.matrixWorld).distanceTo(cam.position); if (q < d) { d = q; best = t } }
    }
    return best
  }
  const setHot = (t: typeof hot) => {
    if (t === hot) return
    hot?.tag.classList.remove("hot"); hot = t; hot?.tag.classList.add("hot")
    canvas.style.cursor = t ? "pointer" : ""; dirty = true
  }
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return
    if (!still) mouse.set((e.clientX / vw) * 2 - 1, 1 - (e.clientY / vh) * 2)
    if (sky.held) return
    if (e.target === canvas) { setHot(pick(e.clientX, e.clientY)); if (active < 0) canvas.style.cursor = sky.over(e.clientX, e.clientY, cam) ? "grab" : "" }
  }, { passive: true })
  // drag the sun or the moon
  let dragged = 0
  canvas.addEventListener("pointerdown", (e) => {
    if (active >= 0 || !e.isPrimary || !sky.over(e.clientX, e.clientY, cam)) return
    sky.grab(e.clientX, e.clientY); canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing"; dirty = true
  })
  canvas.addEventListener("pointermove", (e) => { if (sky.held) { sky.drag(e.clientX, e.clientY); dirty = true } })
  const letGo = () => { if (sky.held) { sky.drop(); dragged = performance.now(); canvas.style.cursor = "" } }
  canvas.addEventListener("pointerup", letGo); canvas.addEventListener("pointercancel", letGo)
  canvas.addEventListener("touchstart", (e) => { if (sky.held) e.preventDefault() }, { passive: false }) // keeps the page from scrolling
  canvas.addEventListener("click", (e) => {
    if (performance.now() - dragged < 60) return // that was a drop, not a click
    if (active < 0) { // outside: click a floor to go there
      caster.setFromCamera(ndc.set((e.clientX / vw) * 2 - 1, 1 - (e.clientY / vh) * 2), cam)
      const at = caster.ray.at(-caster.ray.origin.z / caster.ray.direction.z, hit), i = Math.floor((STEP - at.y) / STEP)
      if (Math.abs(at.x) < W / 2 + 2 && i >= 0 && i < n) visit(i + 1)
      return
    }
    const b = button(e.clientX, e.clientY); if (b) return press(b)
    const t = pick(e.clientX, e.clientY)
    if (t?.tag.target) t.tag.click(); else if (t) open(t.id); else close() // the poster is a plain link
  })
  things.forEach((t) => {
    t.tag.addEventListener("click", (e) => { if (e.metaKey || e.ctrlKey || t.tag.target) return; e.preventDefault(); open(t.id) })
    t.tag.addEventListener("pointerenter", () => setHot(t)); t.tag.addEventListener("pointerleave", () => setHot(null))
    t.tag.addEventListener("focus", () => { if (active !== t.floor || pan) scrollTo_(t.floor + 1, centred(t), true) }) // keyboard users ride along
  })
  $(".close").addEventListener("click", close)
  panel.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>("[data-press]"); if (b) press(b.dataset.press as keyof typeof BUTTONS) }) // the same buttons, for fingers and keyboards
  addEventListener("keydown", (e) => { if (e.key === "Escape") close() })
  $(".enter").addEventListener("click", () => visit(1))
  document.querySelectorAll<HTMLElement>("nav.floors button").forEach((b) => b.addEventListener("click", () => { close(); visit(+b.dataset.stop!) }))
  let openedAt = 0, openedWhen = 0
  addEventListener("scroll", () => {
    if (performance.now() - openedWhen < 700) openedAt = scrollY // the browser settling, not a person scrolling away
    if (sel && Math.abs(scrollY - openedAt) > 60) close(); if (!sel) openedAt = scrollY; aim(); dirty = true }, { passive: true })
  addEventListener("resize", () => { resize(); aim() })
  document.fonts.ready.then(() => { vw = 0; resize(); aim(); dirty = true })

  resize()
  const id = location.hash.slice(1), from = things.find((t) => t.id === id && !t.tag.target)
  if (from) {
    history.scrollRestoration = "manual"
    scrollTo_(from.floor + 1, centred(from), true)
    openedAt = scrollY; aim(); open(id, false); openedWhen = performance.now() + 800
  }
  sky.phase = +(sessionStorage.getItem("phase") ?? sky.phase)
  addEventListener("pagehide", () => sessionStorage.setItem("phase", String(sky.phase)))
  const q = new URLSearchParams(location.search)
  if (import.meta.env.DEV && q.has("at")) { const [a, b] = q.get("at")!.split(","); requestAnimationFrame(() => b ? scrollTo_(+a, +b, true) : visit(+a)) } // for testing: ?at=2,.3&time=.7
  if (import.meta.env.DEV && q.has("time")) sky.phase = +q.get("time")!
  aim(); requestAnimationFrame(frame)
  if (import.meta.env.DEV || new URLSearchParams(location.search).has("stats")) Object.assign(window, { house: { vacuum, puzzle, stats, things, gl, sky, cam, light, scrollTo_, open, close } })
}

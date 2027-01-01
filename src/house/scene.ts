import * as T from "three"
import { paint } from "./colors"
import { build, floorY, type Thing } from "./building"
import { Kit, light, onPicture, pen, uniforms } from "./ink"
import { Kindle, type Press } from "./kindle"
import { Lamps } from "./lamps"
import { DEPTH, H, STEP, W } from "./models"
import { Puzzle } from "./puzzle"
import { Sharpness } from "./sharpness"
import { Sky } from "./sky"
import { Vacuum } from "./vacuum"

const FOV = 24,
  TAN = Math.tan(((FOV / 2) * Math.PI) / 180)
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
const clamp = T.MathUtils.clamp

/** loading: called after every step with how much is done, 0 to 1; the next step waits for it. */
export async function start(loading: (share: number) => Promise<void>) {
  const $ = <E extends HTMLElement>(s: string) => document.querySelector<E>(s)!
  const canvas = $<HTMLCanvasElement>("#scene"),
    panel = $(".panel"),
    intro = $(".intro"),
    bar = $("nav.floors")
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches
  const gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power" })
  gl.debug.checkShaderErrors = import.meta.env.DEV // asking for errors makes the browser wait for every shader
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(FOV, 1, 2, 1500),
    sky = new Sky(scene)

  const sections = [...document.querySelectorAll<HTMLElement>(".floor")],
    n = sections.length,
    k = new Kit()
  const { things, rooms, moves, bottom, ground } = await build(scene, sections, k, loading)
  const floor = (id: string) => sections.findIndex((s) => s.dataset.floor === id),
    thing = (id: string) => things.find((t) => t.id === id)

  // ---- the ones that do more than stand there
  const archive = floor("archive"),
    vacuum = new Vacuum(k),
    lamps = new Lamps(floorY(floor("workshop"))),
    kindle = new Kindle(thing("kindle")?.g)
  rooms[archive].add(vacuum.group)
  const isaac = thing("isaac"),
    puzzle = new Puzzle(k)
  if (isaac) {
    isaac.g.clear()
    isaac.g.add(puzzle.group)
    isaac.box = puzzle.box
    isaac.top = puzzle.box.max.y
  }
  function press(name: Press) {
    if (still) vacuum.skip(name === "start")
    else vacuum[name]()
    if (sel) close() // step back to watch it
    kindle.press(name, redraw)
    redraw()
  }

  // ---- layout
  let vw = 1,
    vh = 1,
    aspect = 1,
    visH = 8,
    pan = 0
  let sel: Thing | null = null,
    hot: Thing | null = null
  let dirty = true
  const redraw = () => {
    dirty = true
  }
  onPicture.fn = redraw
  canvas.addEventListener("webglcontextrestored", redraw) // phones take the graphics memory from pages in the background
  let introEnd = 0,
    introRight = 0,
    barTop = 0 // the free space on screen: below the text (when upright) and above the floor bar
  const sharpness = new Sharpness()
  function setPixels() {
    gl.setPixelRatio(best() * sharpness.share)
    gl.setSize(vw, vh, false)
    uniforms.dpr.value = gl.getPixelRatio()
    redraw()
  }
  const best = () => Math.min(devicePixelRatio, 2)
  function resize() {
    // The canvas is as tall as the screen gets, so phone browser bars that come and go don't move the picture.
    const w = canvas.clientWidth,
      tall = canvas.clientHeight
    if (w === vw && tall === vh) return
    vw = w
    vh = tall
    aspect = vw / vh
    setPixels()
    uniforms.px.value = (2 * TAN) / vh
    cam.aspect = aspect
    cam.updateProjectionMatrix()
    introEnd = intro.getBoundingClientRect().bottom
    introRight = intro.getBoundingClientRect().right
    barTop = bar.getBoundingClientRect().top
    visH = Math.max(clamp((W + 1.2) / aspect, 7.7, 10.4), ((H + 0.45) * vh) / barTop)
    pan = Math.max(0, (W + 0.6 - visH * aspect) / 2) // narrow screens sweep across the floor while scrolling
    measure()
  }
  const sizes = new Map<string, [number, number]>()
  const measure = () => things.forEach((t) => sizes.set(t.id, [t.tag.offsetWidth, t.tag.offsetHeight]))

  // ---- scroll → where the camera is. Stop 0 is outside, 1..n are the floors.
  const maxScroll = () => document.documentElement.scrollHeight - vh
  const DWELL = () => (pan > 0 ? 0.68 : 0.45) // share of a floor's scroll spent on that floor
  const OUT = 0.12 // the outside view's share of the first step
  /** progress p in 0..n → [stop, progress within the floor 0..1] */
  function place(p: number): [number, number] {
    if (p < OUT) return [0, 0]
    if (p < 1) return [smooth((p - OUT) / (1 - OUT)), 0]
    const q = p - 1,
      i = Math.min(Math.floor(q), n - 1),
      f = q - i,
      d = i === n - 1 ? 1 : DWELL()
    return f <= d ? [i + 1, f / d] : [i + 1 + smooth((f - d) / (1 - d)), 1]
  }
  const progress = () => (maxScroll() > 0 ? clamp(scrollY / maxScroll(), 0, 1) : 0) * (n + 1)
  const scrollTo_ = (stop: number, within = 0.5, instant = false) => {
    const p = stop === 0 ? 0 : stop + within * (stop === n ? 1 : DWELL())
    scrollTo({ top: (p / (n + 1)) * maxScroll(), behavior: instant || still ? "instant" : "smooth" })
  }

  /** How far into a floor's scroll an object is in the middle of a narrow screen. */
  const centred = (t: Thing) => {
    const x = pan ? clamp((t.home.x + pan) / (2 * pan), 0, 1) : 0.5
    return (t.floor + 1) % 2 ? 1 - x : x
  }
  /** Go to a floor and arrive at an object, not at the bare wall between two. */
  const visit = (stop: number) => {
    const near = things.filter((t) => t.floor === stop - 1).sort((a, b) => Math.abs(a.home.x) - Math.abs(b.home.x))[0]
    scrollTo_(stop, near ? centred(near) : 0.5)
  }

  const pos = new T.Vector3(),
    want = new T.Vector3(),
    v = new T.Vector3()
  const mouse = new T.Vector2(),
    sway = new T.Vector2()
  let stop = 0,
    active = -2
  function aim() {
    const [s, f] = place(progress())
    stop = s
    // outside: the whole house, next to the text (or below it on a phone)
    const wide = aspect > 1,
      from = wide ? 14 : introEnd + 22,
      to = barTop - 16
    const roof = STEP + 4.8,
      base = bottom - 0.9
    const hOut = Math.max(((roof - base) * vh) / Math.max(120, to - from), (W + 4) / aspect)
    const outX = wide ? -hOut * aspect * 0.2 : 0,
      outY = (roof + base) / 2 + ((from + to) / 2 - vh / 2) * (hOut / vh)
    const i = Math.max(1, s),
      a = Math.floor(i),
      b = Math.min(n, a + 1),
      m = i - a
    const side = (e: number, t: number) => (e % 2 ? -1 : 1) * T.MathUtils.lerp(-pan, pan, t) // every other floor runs the other way; the workplace runs from the first job to the newest
    const inX = m > 0 ? T.MathUtils.lerp(side(a, 1), side(b, 0), m) : side(a, f)
    const inY = -(i - 1) * STEP + Math.min(H / 2 + 0.5, visH / 2 - ((vh - barTop) * visH) / vh - 0.1)
    const o = clamp(s, 0, 1)
    const h = Math.exp(T.MathUtils.lerp(Math.log(hOut), Math.log(visH), o))
    const w = (hOut - h) / (hOut - visH) // position follows zoom, so the move feels straight
    want.set(T.MathUtils.lerp(outX, inX, w), T.MathUtils.lerp(outY, inY, w), h / (2 * TAN))
    if (sel) {
      const desk = sections[sel.floor].dataset.floor === "office" // show the logo and the years below it too
      const zoom = wide ? 5.6 : clamp(3.4 / aspect, 4.6, 7) * (desk ? 1.12 : 1),
        wpp = zoom / vh
      want.set(
        sel.home.x + (wide ? (Math.min(432, vw) * wpp) / 2 : 0),
        floorY(sel.floor) + sel.home.y + sel.top / 2 + (desk ? (wide ? -0.6 : -0.85) : 0.2) - (wide ? 0 : vh * 0.27 * wpp),
        zoom / (2 * TAN) + sel.home.z,
      )
    }
    sky.frame(outX, outY, hOut, ground, vw, vh, wide && vh <= 512 ? introRight / vw + 0.07 : 0, wide ? 0 : introEnd - 22)
    const ink = clamp(vh / 700, 0.6, 1) // small screens get finer lines
    uniforms.width.value = T.MathUtils.lerp(0.8, 1.9 * ink, o)
    pen.linewidth = T.MathUtils.lerp(0.5, 1.1 * ink, o)
    const at = s < 0.5 ? -1 : Math.round(s) - 1
    if (at !== active) {
      active = at
      intro.classList.toggle("on", at < 0)
      sections.forEach((el, j) => el.classList.toggle("on", j === at))
      document
        .querySelectorAll<HTMLElement>("nav.floors button")
        .forEach((el, j) => (j === at + 1 ? el.setAttribute("aria-current", "true") : el.removeAttribute("aria-current")))
    }
  }

  // ---- every frame, on every floor in view. With reduced motion, only when something changed.
  let textDark: boolean | null = null,
    lastCss = -1e9
  const root = document.documentElement.style,
    mid = new T.Color(),
    hex = new T.Color()
  const edgeUp = $(".edge.up"),
    edgeDown = $(".edge.down")
  /** The page's own colours: text turns light or dark, whichever reads better on the sky behind it. */
  function paintPage(now: number) {
    if (now - lastCss < 100) return
    lastCss = now
    mid.copy(sky.top).lerp(sky.low, 0.45)
    const lum = 0.2126 * mid.r + 0.7152 * mid.g + 0.0722 * mid.b,
      dark = (lum + 0.05) / 0.062 > 1.05 / (lum + 0.05)
    // phone browsers colour the area behind their bars with this
    hex.set(paint(stop > 0.5 && stop < 3.6 ? "shell" : stop < 0.5 ? "earth" : "under")).multiply(light.outside.value)
    // set on the elements themselves: Safari misses changes made through CSS variables
    const below = "#" + hex.getHexString(),
      out = stop < 0.05
    document.body.style.background = edgeDown.style.background = below
    edgeUp.style.background = out ? "#" + hex.copy(sky.top).getHexString() : below
    edgeUp.hidden = edgeDown.hidden = !out
    if (stop < 1) root.setProperty("--sky", "#" + hex.copy(mid).getHexString()) // only the text outside uses it
    if (dark !== textDark) {
      textDark = dark
      root.setProperty("--on-sky", dark ? "#1b1c21" : "#f6f6ff")
    }
  }
  let last = 0,
    lastDrawn = 0,
    skyDt = 0,
    first = true
  const stats = { frames: 0, calls: 0, tris: 0, ms: 0 }
  function frame(now: number) {
    requestAnimationFrame(frame)
    if (!still && sharpness.frame(now - last, Math.min(1, 1 / best()))) setPixels()
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    const moving = pos.distanceToSquared(want) > 1e-5 || sway.distanceToSquared(mouse) > 1e-5
    skyDt += dt
    const live = !document.hidden && (sky.held || !still)
    let pop = false
    for (const t of things) {
      const target = t === hot || t === sel ? 1 : 0
      if (Math.abs(t.hot - target) > 0.01) {
        t.hot += (target - t.hot) * (still ? 1 : 1 - Math.exp(-14 * dt))
        pop = true
      }
      if (t.tag.dataset.small !== undefined)
        t.g.position.z = t.home.z + t.hot * 0.4 // boxes in a stack slide out, so they don't run into each other
      else t.g.scale.setScalar(1 + t.hot * 0.09)
    }
    if (!dirty && !moving && !pop && !live) return
    dirty = false
    sky.update(skyDt, now, !still)
    lamps.update(skyDt, still)
    skyDt = 0
    if (!still && rooms[archive].visible && stop > 0.5) vacuum.update((now - lastDrawn) / 1000)
    if (rooms[archive].visible) puzzle.update(still || stop < 0.5 ? 0 : (now - lastDrawn) / 1000, isaac?.hot ?? 0) // without motion it still follows the light
    if (!still && stop > 0.5) moves.forEach((m) => rooms[m.floor].visible && m.move(now / 1000))
    lastDrawn = now
    const e = first || still ? 1 : 1 - Math.exp(-9 * dt)
    first = false
    pos.lerp(want, e)
    sway.lerp(mouse, still ? 1 : 1 - Math.exp(-5 * dt))
    cam.position.set(pos.x + sway.x * 0.9, pos.y + sway.y * 0.4 + pos.z * 0.035, pos.z)
    cam.lookAt(pos.x, pos.y, -DEPTH / 2)
    cam.updateMatrixWorld()
    rooms.forEach((r, i) => (r.visible = stop < 1 || Math.abs(i + 1 - stop) < 1.6))
    sky.horizon(v.set(0, ground, -1).project(cam).y)
    paintPage(now)
    const t0 = performance.now()
    gl.render(scene, cam)
    stats.ms += performance.now() - t0
    stats.frames++
    stats.calls = gl.info.render.calls
    stats.tris = gl.info.render.triangles
    for (const t of things) {
      if (t.floor !== active) continue
      v.set(t.home.x, floorY(t.floor) + t.g.position.y + t.top * (1 + t.hot * 0.09) + 0.28, t.home.z).project(cam)
      const [w, h] = sizes.get(t.id)!
      t.tag.style.transform = `translate(${(((v.x + 1) / 2) * vw - w / 2).toFixed(1)}px,${(((1 - v.y) / 2) * vh - h).toFixed(1)}px)`
    }
  }

  // ---- open and close a project
  function open(id: string, focus = true) {
    const t = things.find((q) => q.id === id)
    if (!t) return
    sel = t
    document.body.classList.add("open")
    panel.querySelector("h2")!.textContent = t.tag.dataset.title ?? t.tag.textContent
    panel.querySelector(".body")!.innerHTML = $(`#d-${id}`).innerHTML
    panel.dataset.floor = sections[t.floor].dataset.floor
    panel.hidden = false
    panel.scrollTop = 0
    history.replaceState(null, "", "#" + id) // so Back from an article returns to this object
    if (focus) panel.querySelector("h2")!.focus({ preventScroll: true })
    aim()
    dirty = true
  }
  function close() {
    if (!sel) return
    const t = sel
    sel = null
    panel.hidden = true
    document.body.classList.remove("open")
    history.replaceState(null, "", location.pathname)
    if (panel.contains(document.activeElement) || document.activeElement === document.body) t.tag.focus({ preventScroll: true })
    aim()
    dirty = true
  }

  // ---- input
  const ray = new T.Ray(),
    inv = new T.Matrix4(),
    caster = new T.Raycaster(),
    ndc = new T.Vector2(),
    hit = new T.Vector3()
  function pick(x: number, y: number) {
    caster.setFromCamera(ndc.set((x / vw) * 2 - 1, 1 - (y / vh) * 2), cam)
    let best: Thing | null = null,
      d = Infinity
    for (const t of things) {
      if (t.floor !== active) continue
      ray.copy(caster.ray).applyMatrix4(inv.copy(t.g.matrixWorld).invert())
      if (ray.intersectBox(t.box, hit)) {
        const q = hit.applyMatrix4(t.g.matrixWorld).distanceTo(cam.position)
        if (q < d) {
          d = q
          best = t
        }
      }
    }
    return best
  }
  const setHot = (t: typeof hot) => {
    if (t === hot) return
    hot?.tag.classList.remove("hot")
    hot = t
    hot?.tag.classList.add("hot")
    canvas.style.cursor = t ? "pointer" : ""
    dirty = true
  }
  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return
      if (!still) mouse.set((e.clientX / vw) * 2 - 1, 1 - (e.clientY / vh) * 2)
      if (sky.held) return
      if (e.target === canvas) {
        setHot(pick(e.clientX, e.clientY))
        if (active < 0) canvas.style.cursor = sky.over(e.clientX, e.clientY, cam) ? "grab" : ""
      }
    },
    { passive: true },
  )
  // drag the sun or the moon
  let dragged = 0
  canvas.addEventListener("pointerdown", (e) => {
    if (active >= 0 || !e.isPrimary || !sky.over(e.clientX, e.clientY, cam)) return
    sky.grab(e.clientX, e.clientY)
    canvas.setPointerCapture(e.pointerId)
    canvas.style.cursor = "grabbing"
    dirty = true
  })
  canvas.addEventListener("pointermove", (e) => {
    if (sky.held) {
      sky.drag(e.clientX, e.clientY)
      dirty = true
    }
  })
  const letGo = () => {
    if (sky.held) {
      sky.drop()
      dragged = performance.now()
      canvas.style.cursor = ""
    }
  }
  canvas.addEventListener("pointerup", letGo)
  canvas.addEventListener("pointercancel", letGo)
  canvas.addEventListener(
    "touchstart",
    (e) => {
      if (sky.held) e.preventDefault()
    },
    { passive: false },
  ) // keeps the page from scrolling
  canvas.addEventListener("click", (e) => {
    if (performance.now() - dragged < 60) return // that was a drop, not a click
    if (active < 0) {
      // outside: click a floor to go there
      caster.setFromCamera(ndc.set((e.clientX / vw) * 2 - 1, 1 - (e.clientY / vh) * 2), cam)
      const at = caster.ray.at(-caster.ray.origin.z / caster.ray.direction.z, hit),
        i = Math.floor((STEP - at.y) / STEP)
      if (Math.abs(at.x) < W / 2 + 2 && i >= 0 && i < n) visit(i + 1)
      return
    }
    if (active === archive) {
      caster.setFromCamera(ndc.set((e.clientX / vw) * 2 - 1, 1 - (e.clientY / vh) * 2), cam)
      const b = kindle.at(caster)
      if (b) return press(b)
    }
    const t = pick(e.clientX, e.clientY)
    if (t?.tag.target) t.tag.click()
    else if (t) open(t.id)
    else close() // the poster is a plain link
  })
  things.forEach((t) => {
    t.tag.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || t.tag.target) return
      e.preventDefault()
      open(t.id)
    })
    t.tag.addEventListener("pointerenter", () => setHot(t))
    t.tag.addEventListener("pointerleave", () => setHot(null))
    t.tag.addEventListener("focus", () => {
      if (active !== t.floor || pan) scrollTo_(t.floor + 1, centred(t), true)
    }) // keyboard users ride along
  })
  $(".close").addEventListener("click", close)
  panel.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-press]")
    if (b) press(b.dataset.press as Press)
  }) // the same buttons, for fingers and keyboards
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") close()
  })
  $(".enter").addEventListener("click", () => visit(1))
  document.querySelectorAll<HTMLElement>("nav.floors button").forEach((b) =>
    b.addEventListener("click", () => {
      close()
      visit(+b.dataset.stop!)
    }),
  )
  let openedAt = 0,
    openedWhen = 0
  addEventListener(
    "scroll",
    () => {
      if (performance.now() - openedWhen < 700) openedAt = scrollY // the browser settling, not a person scrolling away
      if (sel && Math.abs(scrollY - openedAt) > 60) close()
      if (!sel) openedAt = scrollY
      aim()
      dirty = true
    },
    { passive: true },
  )
  addEventListener("resize", () => {
    resize()
    aim()
  })
  document.fonts.ready.then(() => {
    vw = 0
    resize()
    aim()
    dirty = true
  })

  resize()
  const id = location.hash.slice(1),
    from = things.find((t) => t.id === id && !t.tag.target)
  if (from) {
    history.scrollRestoration = "manual"
    scrollTo_(from.floor + 1, centred(from), true)
    openedAt = scrollY
    aim()
    open(id, false)
    openedWhen = performance.now() + 800
  }
  sky.phase = +(sessionStorage.getItem("phase") ?? sky.phase)
  addEventListener("pagehide", () => sessionStorage.setItem("phase", String(sky.phase)))
  const q = new URLSearchParams(location.search)
  if (import.meta.env.DEV && q.has("at")) {
    const [a, b] = q.get("at")!.split(",")
    requestAnimationFrame(() => (b ? scrollTo_(+a, +b, true) : visit(+a)))
  } // for testing: ?at=2,.3&time=.7
  if (import.meta.env.DEV && q.has("time")) sky.phase = +q.get("time")!
  aim()
  await gl.compileAsync(scene, cam)
  requestAnimationFrame((now) => {
    last = now
    frame(now)
  })
  if (import.meta.env.DEV || q.has("stats"))
    Object.assign(window, { house: { vacuum, puzzle, stats, things, gl, sky, cam, light, scrollTo_, open, close } })
}

// Puts the house together: the rooms with everything in them, then the walls, the roof and the ground.
// It pauses between objects, so the page keeps answering on a slow phone while the house is being built.
import * as T from "three"
import { Kit } from "./ink"
import { DEPTH, H, MODELS, MOVING, PLACES, ROOMS, STEP, W } from "./models"

/** An object that belongs to an item in the list on the page. */
export interface Thing {
  id: string
  floor: number
  g: T.Group
  tag: HTMLAnchorElement
  /** What a pointer can hit, and how high the label goes. */
  box: T.Box3
  top: number
  home: T.Vector3
  /** 0 to 1: how much it is pointed at */
  hot: number
}
export interface Building {
  things: Thing[]
  rooms: T.Group[]
  /** small movements in a room, by the clock */
  moves: { floor: number; move: (t: number) => void }[]
  bottom: number
  ground: number
}

export const floorY = (i: number) => -i * STEP
/** Where objects stand that have no place of their own, by how many there are. */
const ROW: Record<number, number[]> = { 1: [0], 2: [-4.4, 4.4], 3: [-4.8, 0, 4.8], 4: [-5, -1.7, 1.7, 5], 5: [-5.4, -2.7, 0, 2.7, 5.4] }

export async function build(scene: T.Scene, sections: HTMLElement[], k: Kit, step: (share: number) => Promise<void>): Promise<Building> {
  const things: Thing[] = [],
    rooms: T.Group[] = [],
    moves: Building["moves"] = []
  const animate = (key: string, floor: number, g: T.Group) => {
    const m = MOVING[key]?.(k)
    if (m) {
      g.add(...m.parts)
      moves.push({ floor, ...m })
      m.move(0)
    }
  }
  const steps = sections.length + document.querySelectorAll(".tag").length + 1
  let done = 0
  for (const [i, section] of sections.entries()) {
    const id = section.dataset.floor!,
      room = new T.Group(),
      lit = id === "workshop" ? "lamps" : "inside"
    room.position.y = floorY(i)
    ROOMS[id](k)
    room.add(k.build(lit))
    animate(id, i, room)
    scene.add(room)
    rooms.push(room)
    await step(++done / steps)

    const tags = [...section.querySelectorAll<HTMLAnchorElement>(".tag")],
      row = ROW[tags.length] ?? tags.map((_, n) => -5.4 + (10.8 * n) / (tags.length - 1))
    for (const [n, tag] of tags.entries()) {
      const key = tag.dataset.id!
      if (MODELS[key]) MODELS[key](k)
      else k.box(1.2, 1.2, 1.2, "#fff", 0, 0, 0) // a new project starts as a plain box
      const g = k.build(lit)
      animate(key, i, g)
      const box = new T.Box3().setFromObject(g),
        [x, y, z, turn = 0] = PLACES[key] ?? [row[n], 0, -2.3]
      if (id === "office") box.expandByPoint(new T.Vector3(-1.2, -y, 1)).expandByPoint(new T.Vector3(1.2, 0, 1)) // their part of the desk is clickable too
      g.position.set(x, y, z)
      g.rotation.y = turn
      room.add(g)
      g.updateWorldMatrix(true, true)
      things.push({ id: key, floor: i, g, tag, box, top: box.max.y, home: g.position.clone(), hot: 0 })
      await step(++done / steps)
    }
  }

  // slabs, side walls, roof, chimney, attic
  const n = sections.length,
    bottom = floorY(n - 1),
    ground = floorY(2) - 0.35,
    R = W / 2,
    gap = STEP - H
  for (let i = 0; i <= n; i++) k.box(W + 0.8, gap - 0.06, DEPTH + 0.3, i > 3 ? "under" : "shell", 0, floorY(i) + H, -DEPTH / 2)
  for (const x of [-R - 0.2, R + 0.2]) {
    k.box(0.4, STEP * 3, DEPTH + 0.3, "shell", x, floorY(2) - gap, -DEPTH / 2)
    k.box(0.4, STEP * 2, DEPTH + 0.3, "under", x, bottom - gap, -DEPTH / 2)
  }
  const eaves = R + 1.3
  k.card(
    [
      [-eaves, 0],
      [eaves, 0],
      [eaves - 3.4, 3.1],
      [-eaves + 3.4, 3.1],
    ],
    DEPTH + 1.2,
    "roof",
    0,
    STEP,
    -DEPTH - 0.5,
  )
  k.box(1.1, 2.6, 1.1, "shell", -3.6, STEP + 1.8, -2).box(1.4, 0.3, 1.4, "roof", -3.6, STEP + 4.4, -2)
  k.box(2.2, 1.5, 0.3, "shell", 0, STEP + 0.7, 0.7)
  // the ground on both sides, with stones and trees
  for (const s of [-1, 1]) {
    const inner = s * (R + 0.4)
    k.box(160, 60, 0.4, "earth", inner + s * 80, ground - 60, -1, { flat: true }).box(
      160,
      0.5,
      3,
      "grass",
      inner + s * 80,
      ground - 0.2,
      -1.5,
    )
    for (const [dx, dy, r] of [
      [2, -3, 0.5],
      [5, -7, 0.8],
      [3, -11, 0.4],
      [8, -4, 0.6],
      [10, -10, 0.9],
    ])
      k.ball(r, "stone", inner + s * dx, ground + dy, -0.75, { s: [1.3, 0.8, 0.2] })
    for (const [dx, h] of s < 0
      ? [[3.5, 3.4]]
      : [
          [4, 3.4],
          [9, 4.6],
        ])
      k.cyl(0.22, 0.3, h * 0.5, "#8a5a3c", inner + s * dx, ground + 0.2, -2).ball(h * 0.38, "tree", inner + s * dx, ground + h * 0.75, -2)
  }
  k.box(120, 60, 0.4, "earth", 0, bottom - 60 - gap, -1, { flat: true })
  scene.add(k.build("outside"))
  scene.add(k.box(1.7, 1, 0.1, "hall", 0, STEP + 0.95, 0.85).build()) // the attic light
  await step(1)
  return { things, rooms, moves, bottom, ground }
}

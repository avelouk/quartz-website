// Where the ink goes: the corners pushed out for the thick outline, and the sharp edges drawn with the pen.
// Done in one pass over the triangles, because this runs for every shape when the page opens.
import type { BufferGeometry } from "three"

const SHARP = Math.cos((35 * Math.PI) / 180) // faces that meet at a flatter angle than this have no line between them

/** `g` has three corners per triangle (no index) and normals. */
export function outline(g: BufferGeometry, thick: boolean) {
  const p = g.attributes.position.array,
    normal = g.attributes.normal.array,
    count = p.length / 3
  g.computeBoundingBox()
  const { min, max } = g.boundingBox!,
    wy = Math.round((max.y - min.y) * 1000) + 2,
    wz = Math.round((max.z - min.z) * 1000) + 2
  // corners in the same place get the same number
  const ids = new Int32Array(count),
    known = new Map<number, number>()
  for (let i = 0; i < count; i++) {
    const at =
      (Math.round((p[i * 3] - min.x) * 1000) * wy + Math.round((p[i * 3 + 1] - min.y) * 1000)) * wz +
      Math.round((p[i * 3 + 2] - min.z) * 1000)
    let id = known.get(at)
    if (id === undefined) known.set(at, (id = known.size))
    ids[i] = id
  }

  // Push every corner out so that all its faces move the same distance. The outline is then equally thick around boxes, thin bars and balls.
  const out = new Float32Array(count * 3)
  if (thick) {
    const faces: number[][] = Array.from({ length: known.size }, () => []) // the directions of the faces that meet in each corner
    for (let i = 0; i < count; i++) {
      let x = normal[i * 3],
        y = normal[i * 3 + 1],
        z = normal[i * 3 + 2]
      const l = Math.hypot(x, y, z) || 1,
        f = faces[ids[i]]
      x /= l
      y /= l
      z /= l
      let seen = false
      for (let j = 0; j < f.length && !seen; j += 3) seen = f[j] * x + f[j + 1] * y + f[j + 2] * z > 0.999
      if (!seen) f.push(x, y, z)
    }
    const push = faces.map((f) => {
      let x = 0,
        y = 0,
        z = 0,
        least = 1
      for (let j = 0; j < f.length; j += 3) {
        x += f[j]
        y += f[j + 1]
        z += f[j + 2]
      }
      const l = Math.hypot(x, y, z) || 1
      x /= l
      y /= l
      z /= l
      for (let j = 0; j < f.length; j += 3) least = Math.min(least, f[j] * x + f[j + 1] * y + f[j + 2] * z)
      const far = Math.max(0.5, least)
      return [x / far, y / far, z / far]
    })
    for (let i = 0; i < count; i++) out.set(push[ids[i]], i * 3)
  }

  // an edge gets a line when its two faces meet sharply, or when it has only one face
  const lines: number[] = [],
    open = new Map<number, number>(),
    n = known.size,
    flat = new Float32Array(count)
  const draw = (a: number, b: number) => lines.push(p[a * 3], p[a * 3 + 1], p[a * 3 + 2], p[b * 3], p[b * 3 + 1], p[b * 3 + 2])
  const next = (i: number) => (i % 3 === 2 ? i - 2 : i + 1)
  for (let t = 0; t < count; t += 3) {
    if (ids[t] === ids[t + 1] || ids[t + 1] === ids[t + 2] || ids[t] === ids[t + 2]) continue // no area, like at the poles of a ball
    const a = t * 3,
      ux = p[a + 3] - p[a],
      uy = p[a + 4] - p[a + 1],
      uz = p[a + 5] - p[a + 2],
      vx = p[a + 6] - p[a],
      vy = p[a + 7] - p[a + 1],
      vz = p[a + 8] - p[a + 2]
    const x = uy * vz - uz * vy,
      y = uz * vx - ux * vz,
      z = ux * vy - uy * vx,
      l = Math.hypot(x, y, z) || 1
    flat[t] = x / l
    flat[t + 1] = y / l
    flat[t + 2] = z / l
    for (let i = t; i < t + 3; i++) {
      const j = next(i),
        back = ids[j] * n + ids[i],
        other = open.get(back)
      if (other === undefined) {
        open.set(ids[i] * n + ids[j], i)
        continue
      }
      const o = other - (other % 3)
      if (flat[t] * flat[o] + flat[t + 1] * flat[o + 1] + flat[t + 2] * flat[o + 2] <= SHARP) draw(i, j)
      open.delete(back)
    }
  }
  for (const i of open.values()) draw(i, next(i))
  return { out, lines }
}

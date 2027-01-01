// Reads the 176 x 176 pixels of the watch app back out of a store render, as ink on nothing. Run: node scripts/watch-screen.mjs <render.png>
import sharp from "sharp"
const N = 176,
  S = 3 // the renders show every pixel of the watch as 3 x 3
const { data, info } = await sharp(process.argv[2]).flatten({ background: "#000" }).greyscale().raw().toBuffer({ resolveWithObject: true })
const at = (x, y) => data[(y * info.width + x) * info.channels]
// where the pixel grid starts: the offset with the least difference inside each 3 x 3 cell
let best = [Infinity, 0, 0]
for (let ox = 524; ox < 537; ox++)
  for (let oy = 495; oy < 508; oy++) {
    let d = 0
    for (let y = 45; y < 170; y++)
      for (let x = 10; x < 165; x++) {
        const a = ox + x * S,
          b = oy + y * S
        d += Math.abs(at(a, b) - at(a + 2, b)) + Math.abs(at(a, b) - at(a, b + 2))
      }
    if (d < best[0]) best = [d, ox, oy]
  }
const [, ox, oy] = best,
  out = Buffer.alloc(N * N * 4)
for (let y = 0; y < N; y++)
  for (let x = 0; x < N; x++) if (at(ox + x * S + 1, oy + y * S + 1) < 105) out.set([42, 45, 66, 255], (y * N + x) * 4)
await sharp(out, { raw: { width: N, height: N, channels: 4 } })
  .png({ palette: true })
  .toFile("public/house/i2-screen.png")
console.log("grid starts at", ox, oy)

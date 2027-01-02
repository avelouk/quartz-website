// Crops the real project pictures for the objects' screens. Run: npm run pictures
import sharp from "sharp"
const C = (process.env.CONTENT_DIR ?? "content") + "/",
  A = C + "assets/"
const jobs = {
  i2maps: ["../instinct-nav/store/connectiq/listing/renders/city.png", [250, 80, 1100, 1370], 560],
  kindle: ["scripts/kindle-dashboard.png", null, 420],
  isaac: [A + "something_isaac_game.png", null, 560],
  networth: [A + "net_worth_dashboard_1.png", [0, 0, 1583, 989], 640],
  garmin: [A + "workout_calendar.png", null, 560],
  grocery: [A + "grocery_agent_home_page.png", [270, 0, 1300, 1625], 480],
  slack: [A + "slack_screen_1.png", null, 300],
  minis: [A + "Gemini_Generated_Image_bdpmlabdpmlabdpm.png", null, 400],
}
for (const [name, [file, c, width]] of Object.entries(jobs)) {
  let s = sharp(await sharp(file).rotate().toBuffer())
  if (c) s = s.extract({ left: c[0], top: c[1], width: c[2], height: c[3] })
  const o = await s.resize({ width }).webp({ quality: 72 }).toFile(`public/house/${name}.webp`)
  console.log(name, o.width, o.height, (o.size / 1024).toFixed(0) + " KB")
}

// The drawing on the easel: the photographed page, straightened to fill the sheet, without the room's light, in the house's ink.
{
  const W = 640,
    H = 922,
    N = 2,
    w = W * N,
    h = H * N,
    page = [
      [290, 320],
      [2735, 285],
      [2885, 3930],
      [290, 3990],
    ] // corners in the photo: top left, top right, bottom right, bottom left
  const src = await sharp(A + "drawing_assets/d1p2.jpg")
      .rotate()
      .greyscale()
      .raw()
      .toBuffer({ resolveWithObject: true }),
    { width: sw, channels: ch } = src.info
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = page,
    flat = Buffer.alloc(w * h)
  const sx = x0 - x1 + x2 - x3,
    sy = y0 - y1 + y2 - y3,
    ax = x1 - x2,
    bx = x3 - x2,
    ay = y1 - y2,
    by = y3 - y2,
    det = ax * by - bx * ay
  const g = (sx * by - bx * sy) / det,
    q = (ax * sy - sx * ay) / det
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const u = x / w,
        v = y / h,
        d = g * u + q * v + 1
      const px = ((x1 - x0 + g * x1) * u + (x3 - x0 + q * x3) * v + x0) / d,
        py = ((y1 - y0 + g * y1) * u + (y3 - y0 + q * y3) * v + y0) / d
      flat[y * w + x] = src.data[(Math.round(py) * sw + Math.round(px)) * ch]
    }
  const raw = { raw: { width: w, height: h, channels: 1 } }
  const soft = await sharp(flat, raw).blur(2.4).greyscale().raw().toBuffer(),
    light = await sharp(flat, raw).blur(45).greyscale().raw().toBuffer()
  const paper = [255, 252, 244],
    ink = [35, 38, 58],
    out = Buffer.alloc(w * h * 3)
  for (let i = 0; i < w * h; i++) {
    const t = Math.min(1, Math.max(0, (0.93 - soft[i] / light[i]) / 0.1))
    for (let c = 0; c < 3; c++) out[i * 3 + c] = paper[c] + (ink[c] - paper[c]) * t
  }
  const o = await sharp(out, { raw: { width: w, height: h, channels: 3 } })
    .resize({ width: W })
    .webp({ quality: 80 })
    .toFile("public/house/drawing.webp")
  console.log("drawing", o.width, o.height, (o.size / 1024).toFixed(0) + " KB")
}

// Crops the real project pictures for the objects' screens. Run: npm run pictures
import sharp from "sharp"
const C = (process.env.CONTENT_DIR ?? "content") + "/", A = C + "assets/"
const jobs = {
  i2maps: ["../instinct-nav/store/connectiq/listing/renders/peaklake.png", [250, 80, 1100, 1370], 560],
  kindle: ["scripts/kindle-dashboard.png", null, 420],
  networth: [A + "net_worth_dashboard_1.png", [0, 0, 1583, 989], 640],
  garmin: [A + "workout_calendar.png", [0, 0, 868, 720], 560],
  grocery: [A + "grocery_agent_home_page.png", [270, 0, 1300, 1625], 480],
  slack: [A + "slack_screen_1.png", null, 300],
  drawing: [A + "drawing_assets/d1p1.jpg", [420, 420, 2300, 3300], 440],
  minis: [A + "Gemini_Generated_Image_bdpmlabdpmlabdpm.png", null, 400],
}
for (const [name, [file, c, width]] of Object.entries(jobs)) {
  let s = sharp(await sharp(file).rotate().toBuffer())
  if (c) s = s.extract({ left: c[0], top: c[1], width: c[2], height: c[3] })
  const o = await s.resize({ width }).webp({ quality: 72 }).toFile(`public/house/${name}.webp`)
  console.log(name, o.width, o.height, (o.size / 1024).toFixed(0) + " KB")
}

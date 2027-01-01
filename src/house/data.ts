// What stands where. A note's tag picks its floor; this file adds the object. The short text is the note's "description", or `blurb` here when there is no note.
export type Floor = "hall" | "office" | "workshop" | "archive" | "graveyard"
export const FLOORS: { id: Floor; no: string; name: string; line: string; tag?: string }[] = [
  { id: "hall", no: "3", name: "Showcase", line: "Successful projects that make money.", tag: "earning" },
  { id: "office", no: "2", name: "Workplace", line: "What I am paid to do.", },
  { id: "workshop", no: "1", name: "Workshop", line: "What I'm currently working on.", tag: "ongoing" },
  { id: "archive", no: "-1", name: "Archive", line: "Finished and in use. Not a business.", tag: "done" },
  { id: "graveyard", no: "-2", name: "Graveyard", line: "They had a good run.", tag: "dead" },
]
export interface Item {
  id: string; name: string; blurb?: string // the card's text. With a note, it is the note's "description" property
  created?: string // only without a note: otherwise it is the note's date
  note?: string; floor?: Floor; pic?: string
  role?: string; points?: string[]; link?: [string, string] // a button, or a link inside the blurb when the blurb contains its text
  title?: string // the card's heading, when the name on the label is a shorter one
  small?: boolean // a tiny project: a box in the archive with its name written on it, so no label
  go?: boolean // an easter egg, not a project: no label, and a click goes straight to the link
}
const RESUME: [string, string] = ["See resume", "/assets/Karen_Galstyan_resume.pdf"]
// `floor` overrides the tag. Only for notes whose tags are out of date.
export const ITEMS: Item[] = [
  { id: "i2maps", pic: "i2maps", name: "I2 Maps", created: "2026-12-06", floor: "hall", blurb: "Offline maps for Garmin Instinct watches: your route, turning with you, on a tiny black-and-white screen. My first project with paying customers.",
    points: ["A watch app, a data field, and Android and iPhone apps, all live in the stores", "The map turns with you inside about 92 KB of memory", "Works offline: the phone builds the map from OpenStreetMap data and sends it to the watch"],
    link: ["Get the app", "https://avelouk.com/maps/get"] },

  // the workplace: title, exact dates and the one-line summary, word for word from the resume
  { id: "compass", name: "Compass", title: "Product Manager at Compass", floor: "office", role: "February 2026 – present · via Plan A", blurb: "Embedded as the Android Parity product lead at Compass, the largest US residential brokerage (~$400B annual sales volume).", link: RESUME },
  { id: "trilogy", name: "TeachTap & Athena", title: "Technical Product Manager at Trilogy", floor: "office", role: "February 2024 – December 2025", blurb: "Led product discovery and delivery for TeachTap, a consumer test-prep app, and then Athena, a learning platform for schools.", link: RESUME },
  { id: "mythrill", name: "Mythrill", title: "Product Manager at Mythrill", floor: "office", role: "July 2022 – November 2023 · Forgefiction", blurb: "First PM hired at Mythrill, a fantasy and sci-fi reading app; owned product discovery, delivery, and data analytics end to end.", link: RESUME },
  { id: "picsart", name: "Picsart, product", title: "Product Manager at Picsart", floor: "office", role: "July 2019 – May 2022", blurb: "Owned the roadmap for the Content Discovery and Notifications teams at a ~100M MAU consumer app.", link: RESUME },
  { id: "picsartdev", name: "Picsart, Android", title: "Android Developer at Picsart", floor: "office", role: "May 2016 – July 2019", blurb: "Native Android engineer on Picsart's video editor and standalone apps (Fonty, Animator), used by millions.", link: RESUME },

  { id: "i2next", name: "I2 Maps", created: "2026-12-06", floor: "workshop", blurb: "My biggest project, and still growing. It also stands in the Showcase.", link: ["Get the app", "https://avelouk.com/maps/get"] },
  { id: "familytree", name: "Family tree", created: "2026-11-26", floor: "workshop", blurb: "I recently took an interest in collecting and keeping family history, since that's been historically difficult in my region. For now I've landed on Gramps Web, and a friend and I are making it easier and more fun, so relatives keep it up to date and never lose access. It will most likely become a guide, or a plugin that shows your data much better than anything out there. More soon.",
    link: ["Gramps Web", "https://www.grampsweb.org/"] },
  { id: "interior", name: "Interior design", created: "2026-11-24", floor: "workshop", blurb: "Design your kitchen, or remodel any room, with the help of AI. It turns your apartment into a 3D walkthrough, so you can try out the options before you build anything. More soon." },
  { id: "manifesto", name: "Done manifesto", floor: "workshop", go: true, blurb: "The Cult of Done, by Bre Pettis and Kio Stark.", link: ["Read it", "https://designmanifestos.org/bre-pettis-and-kio-stark-2009-the-cult-of-done-manifesto/"] },
  { id: "drawing", pic: "drawing", name: "Learning to draw", note: "Drawing/Drawing-day-1" },

  { id: "kindle", pic: "kindle", name: "Kindle dashboard", note: "Projects/Kindle-dashboard" },
  { id: "isaac", name: "Something of Isaac", note: "Projects/isaac-mini-game", link: ["Play it", "https://somethingofisaac.com/"] },
  { id: "networth", pic: "networth", name: "Net worth tracker", note: "Projects/Net-worth-tracker/Net-worth-tracker" },
  { id: "garmin", pic: "garmin", name: "Garmin sync", title: "Garmin sync and why I like heatmap calendars", note: "Projects/Garmin-sync-Obsidian" },
  { id: "slack", pic: "slack", name: "Phantom Slack", small: true, note: "Projects/App-that-makes-a-Slack-notification-sound-at-random-intervals" },
  { id: "inventory", name: "Inventory sheet", floor: "archive", small: true, blurb: "A spreadsheet I made for my aunt to track stock between warehouses. Every move is one row, and the current stock works itself out." },

  { id: "minis", pic: "minis", name: "Paper Minis", floor: "graveyard", note: "Projects/Printable-minis/Paper-minis" },
  { id: "grocery", pic: "grocery", name: "Grocery Agent", floor: "graveyard", note: "Projects/Grocery-agent/Grocery-Agent" },
]

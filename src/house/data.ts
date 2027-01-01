// What stands where. A note's tag picks its floor; this file adds the object and the short text.
export type Floor = "hall" | "office" | "workshop" | "archive" | "graveyard"
export const FLOORS: { id: Floor; no: string; name: string; line: string; tag?: string }[] = [
  { id: "hall", no: "3", name: "Showcase", line: "Successful projects that make money.", tag: "earning" },
  { id: "office", no: "2", name: "Workplace", line: "What I am paid to do.", },
  { id: "workshop", no: "1", name: "Workshop", line: "What I'm currently working on.", tag: "ongoing" },
  { id: "archive", no: "-1", name: "Archive", line: "Finished and in use. Not a business.", tag: "done" },
  { id: "graveyard", no: "-2", name: "Graveyard", line: "They had a good run.", tag: "dead" },
]
export interface Item {
  id: string; name: string; blurb: string; note?: string; floor?: Floor; pic?: string
  role?: string; points?: string[]; link?: [string, string]
  title?: string // the card's heading, when the name on the label is a shorter one
  small?: boolean // a tiny project: a box in the archive with its name written on it, so no label
  go?: boolean // an easter egg, not a project: no label, and a click goes straight to the link
}
// `floor` overrides the tag. Only for notes whose tags are out of date.
export const ITEMS: Item[] = [
  { id: "i2maps", pic: "i2maps", name: "I2 Maps", floor: "hall", blurb: "Offline maps for Garmin Instinct watches: your route, turning with you, on a tiny black-and-white screen. My first project with paying customers.",
    points: ["A watch app, a data field, and Android and iPhone apps, all live in the stores", "The map turns with you inside about 92 KB of memory", "Works offline: the phone builds the map from OpenStreetMap data and sends it to the watch"],
    link: ["Get the app", "https://avelouk.com/maps/get"] },

  { id: "compass", name: "Compass", floor: "office", role: "Product Manager, 2026 to now", blurb: "Bringing the Android app of the largest US residential brokerage level with iOS.",
    points: ["Closed a 4-year feature gap in under a year: all 32 features, on schedule", "Raised Android feature adoption from about 30% to 80% of iOS levels", "Led 5 Android teams in parallel, up to 24 engineers"] },
  { id: "trilogy", name: "TeachTap & Athena", floor: "office", role: "Technical Product Manager, Trilogy, 2024 to 2025", blurb: "A test-prep app with historical figures as AI teachers, then a learning platform for schools.",
    points: ["Owned AP and SAT test prep in an app with 120K+ downloads and 4.5 stars", "Shipped the AP curriculum to the first school pilot, where students finished courses 4x faster", "Automated about 80% of documentation, ticketing and testing with LLM workflows"] },
  { id: "mythrill", name: "Mythrill", floor: "office", role: "First Product Manager, Forgefiction, 2022 to 2023", blurb: "A reading app for fantasy and sci-fi stories, with new chapters every day.",
    points: ["Raised activation from 15% to 50% with a new onboarding", "New chapters daily with AI translation and speech: 3x retention, 2x revenue", "Built the web platform where authors and editors publish on their own"] },
  { id: "picsart", name: "Picsart, product", floor: "office", role: "Product Manager, 2019 to 2022", blurb: "Content discovery and notifications in an app with about 100M monthly users.",
    points: ["Grew the library of reusable stickers and images 5x", "Premium editor features that grew revenue by 5%, about $5M", "Launched the Shutterstock integration and managed the one with Pinterest"] },
  { id: "picsartdev", name: "Picsart, Android", floor: "office", role: "Android Developer, 2016 to 2019", blurb: "The video editor and the standalone apps Fonty and Animator, used by millions.",
    points: ["Shipped features end to end in Java and Kotlin", "Owned Play Store releases for the standalone apps"] },

  { id: "i2next", name: "I2 Maps", floor: "workshop", blurb: "My biggest project, and still growing. It also stands in the Showcase.", link: ["Get the app", "https://avelouk.com/maps/get"] },
  { id: "familytree", name: "Family tree", floor: "workshop", blurb: "Our family's history and old photos in one place. More soon." },
  { id: "interior", name: "Interior design", floor: "workshop", blurb: "An apartment you can walk through in 3D. More soon." },
  { id: "manifesto", name: "Done manifesto", floor: "workshop", go: true, blurb: "The Cult of Done, by Bre Pettis and Kio Stark.", link: ["Read it", "https://designmanifestos.org/bre-pettis-and-kio-stark-2009-the-cult-of-done-manifesto/"] },
  { id: "drawing", pic: "drawing", name: "Learning to draw", note: "Drawing/Drawing-day-1", blurb: "50 hours of drawing, starting from near zero. Pen only, no eraser." },

  { id: "kindle", pic: "kindle", name: "Kindle dashboard", note: "Projects/Kindle-dashboard", blurb: "A 2012 Kindle turned into a living-room screen, with a button that starts the robot vacuum. Try it: it works on the one in this room too." },
  { id: "isaac", name: "Something of Isaac", note: "Projects/isaac-mini-game", blurb: "A daily Wordle-style puzzle about The Binding of Isaac.", link: ["Play it", "https://somethingofisaac.com/"] },
  { id: "networth", pic: "networth", name: "Net worth tracker", note: "Projects/Net-worth-tracker/Net-worth-tracker", blurb: "A spreadsheet that shows the big picture in 5 minutes a month." },
  { id: "garmin", pic: "garmin", name: "Garmin sync", title: "Garmin sync and why I like heatmap calendars", note: "Projects/Garmin-sync-Obsidian", blurb: "Workouts go from my watch to my notes and fill in a heatmap calendar." },
  { id: "slack", pic: "slack", name: "Phantom Slack", small: true, note: "Projects/App-that-makes-a-Slack-notification-sound-at-random-intervals", blurb: "Plays the Slack sound at random moments. Built for a Halloween costume." },
  { id: "inventory", name: "Inventory sheet", floor: "archive", small: true, blurb: "A spreadsheet I made for my aunt to track stock between warehouses. Every move is one row, and the current stock works itself out." },

  { id: "minis", pic: "minis", name: "Paper Minis", floor: "graveyard", note: "Projects/Printable-minis/Paper-minis", blurb: "Printable miniatures for tabletop games. Killed by AI image generators that got good enough on their own." },
  { id: "grocery", pic: "grocery", name: "Grocery Agent", floor: "graveyard", note: "Projects/Grocery-agent/Grocery-Agent", blurb: "An AI agent that did our weekly groceries. A fun experiment, until AI agents could do it on their own, with no wrapper needed." },
]

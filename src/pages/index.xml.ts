import { getCollection } from "astro:content"
import { ITEMS } from "../house/data"
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
export async function GET({ site }: { site: URL }) {
  const notes = (await getCollection("notes")).filter((n) => n.data.tags.includes("project")).sort((a, b) => +b.data.changed - +a.data.changed)
  const items = notes.map((n) => { const url = new URL(n.id, site).href; return `<item><title>${esc(n.data.title)}</title><link>${url}</link><guid>${url}</guid><description>${esc(ITEMS.find((i) => i.note === n.id)?.blurb ?? "")}</description><pubDate>${n.data.changed.toUTCString()}</pubDate></item>` })
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Karen Galstyan</title><link>${site.href}</link><description>Projects by Karen Galstyan</description>${items.join("")}</channel></rss>`, { headers: { "Content-Type": "application/xml" } })
}

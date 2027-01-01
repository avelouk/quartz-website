import { getCollection } from "astro:content"
export async function GET({ site }: { site: URL }) {
  const urls = ["", ...(await getCollection("notes")).map((n) => n.id)].map((u) => `<url><loc>${new URL(u, site).href}</loc></url>`)
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`,
    { headers: { "Content-Type": "application/xml" } },
  )
}

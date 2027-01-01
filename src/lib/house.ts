import { getCollection } from "astro:content"
import dates from "../house/dates.json"
import { FLOORS, ITEMS, type Floor } from "../house/data"
export async function house() {
  const notes = new Map((await getCollection("notes")).map((n) => [n.id, n]))
  const placed = ITEMS.flatMap((i) => {
    const note = i.note ? notes.get(i.note) : undefined
    if (i.note && !note) { // a draft, renamed or deleted: the object leaves the house too
      console.warn(`[house] ${i.name} is hidden: no published note at ${i.note}`)
      return []
    }
    const floor = i.floor ?? (FLOORS.find((f) => f.tag && note?.data.tags.includes(f.tag))?.id as Floor)
    if (!floor) throw new Error(`${i.id}: its note needs one of the tags ${FLOORS.map((f) => f.tag).filter(Boolean).join(", ")}`)
    // created: the note's own date, or its code's when it has no note. updated: the newest of its code or files (npm run dates) and its note
    const files = (dates as Record<string, { created?: string; updated?: string }>)[i.id], created = i.role ? undefined : note?.data.created ?? files?.created
    const updated = i.role ? undefined : [files?.updated, note?.data.edited].filter((d): d is string => !!d && d > (created ?? "")).sort().at(-1)
    if (note && !note.data.summary) console.warn(`[house] ${i.name} has no text on its card: add a "description" to the properties of ${i.note}`)
    return [{ ...i, blurb: i.blurb ?? note?.data.summary ?? "", floor, created, updated, href: note ? "/" + note.id : i.link?.[1] }]
  })
  return FLOORS.map((f) => ({ ...f, items: placed.filter((p) => p.floor === f.id) }))
}
/** "February 6, 2024" */
export const long = (d: string) => new Date(d).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })

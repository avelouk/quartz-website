import { getCollection } from "astro:content"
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
    return [{ ...i, floor, href: note ? "/" + note.id : i.link?.[1] }]
  })
  return FLOORS.map((f) => ({ ...f, items: placed.filter((p) => p.floor === f.id) }))
}

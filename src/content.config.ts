import { defineCollection } from "astro:content"
import { z } from "astro/zod"
import { vault } from "./lib/vault"
export const collections = {
  notes: defineCollection({ loader: vault(), schema: z.object({ title: z.string(), tags: z.array(z.string()), changed: z.date(), edited: z.string().optional() }) }),
}

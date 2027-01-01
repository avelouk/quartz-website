import { defineCollection } from "astro:content"
import { z } from "astro/zod"
import { vault } from "./lib/vault.ts"
export const collections = {
  notes: defineCollection({
    loader: vault(),
    schema: z.object({
      title: z.string(),
      tags: z.array(z.string()),
      summary: z.string(),
      created: z.string(),
      edited: z.string().optional(),
      minutes: z.number(),
    }),
  }),
}

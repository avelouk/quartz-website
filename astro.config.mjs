import { defineConfig } from "astro/config"
import { contentFiles } from "./src/lib/files.mjs"
export default defineConfig({
  ...(process.env.ASTRO_CACHE && { cacheDir: process.env.ASTRO_CACHE }), // the rules test keeps its own, so it can run next to a build
  site: "https://avelouk.com",
  build: { format: "file" }, // same addresses as the old Quartz site: /Projects/Kindle-dashboard
  devToolbar: { enabled: false },
  integrations: [contentFiles()],
})

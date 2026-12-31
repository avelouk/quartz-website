import { defineConfig } from "astro/config"
import { contentFiles } from "./src/lib/files.mjs"
export default defineConfig({
  site: "https://avelouk.com",
  build: { format: "file" }, // same addresses as the old Quartz site: /Projects/Kindle-dashboard
  devToolbar: { enabled: false },
  integrations: [contentFiles()],
})

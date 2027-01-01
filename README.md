# avelouk.com: the house

Branch `house` of the website repo: the next version of avelouk.com. A house you scroll down through, with one floor per project status. Astro + Three.js. Replaces Quartz when merged into `v4`.
The plan, decisions and guidance are in the vault note "Personal website".

- `npm run dev`: http://localhost:4400, reading the notes live from `../quartz-website/content` (what Obsidian edits)
- `npm run build`: the whole site into `dist/`, from this branch's own `content/` (what GitHub does)
- `npm test`: checks the publishing rules (drafts, excluded folders, ignored files, comments). Also runs before every deploy
- `npm run pictures`: recrops the project pictures into `public/house/`

| Where | What |
|---|---|
| `src/house/data.ts` | What stands on which floor, work experience, short texts of projects without a note |
| `src/lib/obsidian.ts` | Obsidian's own Markdown: callouts, embeds, line breaks (`scripts/everything.md` shows all of it) |
| `src/house/models.ts` | Objects and rooms, made of simple shapes |
| `src/house/ink.ts` | The drawn look: three tones, hatching, ink outline |
| `src/house/colors.ts` | The palette at noon |
| `src/house/sky.ts` | Sun, moon, stars, and the colours of each time of day (`TIMES`) |
| `src/house/scene.ts` | Camera, scrolling, clicks, drag |
| `src/lib/vault.ts` | Obsidian notes to pages, with Quartz's rules |
| `src/lib/files.mjs` | Publishes the other files in `content/` unchanged (`/maps/*`, `/something-of-isaac/`, pictures) |

Older looks: tags `house-v1-cartoon`, `house-v2-soft-3d`, `house-v3-palettes`.

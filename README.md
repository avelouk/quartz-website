# avelouk.com: the house

Branch `house` of the website repo: the next version of avelouk.com. A house you scroll down through, with one floor per project status. Astro + Three.js. Replaces Quartz when merged into `v4`.
The plan, decisions and guidance are in the vault note "Personal website".

- `npm run dev`: http://localhost:4400, reading the notes live from `../quartz-website/content` (what Obsidian edits)
- `npm run build`: the whole site into `dist/`, from this branch's own `content/` (what GitHub does)
- `npm test`: checks the types, the publishing rules (drafts, excluded folders, ignored files, comments), every Obsidian feature and every internal link. Also runs before every deploy
- `npm run format`: tidies the code (Prettier; `models.ts` and `data.ts` stay as written)
- `npm run pictures`: recrops the project pictures into `public/house/`

| Where | What |
|---|---|
| `src/house/data.ts` | What stands on which floor, work experience, short texts of projects without a note |
| `src/house/models.ts` | Objects and rooms, made of simple shapes |
| `src/house/ink.ts` | The drawn look: three tones, hatching, ink outline |
| `src/house/colors.ts` | The palette at noon |
| `src/house/sky.ts` | Sun, moon, stars, and the colours of each time of day (`TIMES`) |
| `src/house/building.ts` | Puts rooms, objects, walls and ground together, in small steps so phones don't freeze |
| `src/house/outline.ts` | Finds where the ink lines go |
| `src/house/scene.ts` | Camera, scrolling, clicks, drag |
| `src/house/sharpness.ts` | Fewer pixels on devices that can't keep up |
| `src/lib/vault.ts` | Reads the notes, with Quartz's rules, and turns them into pages |
| `src/lib/obsidian.ts` | One note's Markdown → a tree → HTML: links, callouts, embeds, line breaks (`scripts/everything.md` shows all of it) |
| `src/lib/pictures.ts` | Sizes of article pictures, and light copies of heavy ones |
| `src/styles/` | `base.css` for every page, `house.css`, `article.css` |
| `src/lib/files.ts` | Publishes the other files in `content/` unchanged (`/maps/*`, `/something-of-isaac/`, pictures) |

Older looks: tags `house-v1-cartoon`, `house-v2-soft-3d`, `house-v3-palettes`.

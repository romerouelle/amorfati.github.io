# AMORFATI Wiki Sidebar Consolidation & 35 Boss Previews

**Date:** 2026-12-31
**Repo:** `C:\Users\ASUS\.gemini\antigravity\scratch\amorfati.github.io`
**Approved Options:** Opsi 1 (26 -> 12 sidebar items) & Opsi A (35 Minecraft voxel boss previews with Lightbox zoom)

## 1. Goals
1. Consolidate the Wiki sidebar from **26 items** down to **12 items**:
   - **7 merged encyclopedia chapters** covering all 17 existing `server-data.json` sections plus `guidebook-v2` (with sub-tabs when a chapter has multiple member sections, preserving all legacy anchors/hashes via `resolveWikiChapterTarget`).
   - **5 bottom catalog/download entries**: `Bosses & Mobs (35)` (`/wiki/mobs`), `Dungeons & Datapacks` (`/wiki/dungeons`), `Equipment & Recipes` (`/wiki/items`), `Enchantments` (`/wiki/enchantments`), and `Resource Pack ZIP` (`downloads-resourcepack`).
2. Add **shared catalog pill tabs** (`WikiCatalogTabs.vue`) across:
   - `dungeons-datapacks`: `Dungeons & Raids (47)` (`/wiki/dungeons`) | `Datapack Encyclopedia (22)` (`/wiki/datapacks`)
   - `equipment`: `Items & Recipes (316)` (`/wiki/items`) | `Custom Armor & 3D` (`/wiki/armors`) | `Tool Trims (4x11x46)` (`/wiki/tool-trims`)
3. Expand `data/wiki/mobs-db.json` from **20 -> 35 bosses** by adding 15 Datapack Boss entries matching server config (`Incendium`, `Stellarity`, `DnD`, `DnT`, `Grim Kingdoms`), and attach a local `/wiki/assets/...` `previewImage` to every single entry:
   - 3 entries reuse existing mirrored official showcase images under `public/wiki/assets/dungeons/`.
   - 32 entries use newly generated 800x450 `.webp` 3D Minecraft voxel renders under `public/wiki/assets/mobs/<slug>.webp`.
4. Add Lightbox zoom and preview thumbnails on `/wiki/mobs`, plus a 6-boss visual preview strip inside `07-dungeon-boss` on `/wiki`, keeping all `<img>` tags wrapped in `assetUrl(...)`.
5. Preserve `server-data.json` and `server-data.en.json` section contents (including synced Ender Dragon figures `1,275` / `640`) and 100% `id`/`en` locale key parity.

## 2. Hard Constraints
- Zero external `https://` hotlinks for `previewImage.src`.
- Every `/wiki/assets/` `<img>` source must use `assetUrl(...)`.
- No changes to Pterodactyl or game server files.
- Final verification must pass: `npm run test:wiki`, `npm run verify:encyclopedia`, `npm run verify:download-links`, and `npm run generate`.

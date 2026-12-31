# AMORFATI Wiki Encyclopedia Expansion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and verify three bilingual (`id`/`en`), data-driven Nuxt 3 Wiki encyclopedia pages (`/wiki/tool-trims`, `/wiki/items`, `/wiki/dungeons`) with real extracted textures, locally mirrored official datapack artwork, interactive Tool Trims simulation, full-coverage custom items & recipes, vault/raid guides, global `Ctrl+K` search integration, and synced Ender Dragon figures.

**Architecture:** Extract all Minecraft sprite assets from `public/wiki/downloads/AMORFATI-Java-Full.zip` and missing vanilla sprites from local `minecraft-26.3-client.jar`, mirror official Modrinth & Nightbreak showcase previews as WebP via `ffmpeg`, store structured bilingual catalogs in `data/wiki/{tool-trims,items,dungeons}-db.json`, implement pure tested helpers in `utils/` plus reusable recipe/simulator/lightbox components in `components/`, wire three standalone pages under `pages/wiki/`, and enforce invariants via `scripts/verify-encyclopedia.mjs` and `node --test`.

**Tech Stack:** Nuxt `3.16.2` (`ssr: true`, static `npm.cmd run generate`, `nitro.prerender.failOnError: true`), Vue `3.5.13`, Tailwind CSS `3.4.17`, Node `v22.23.5` (built-in `node:test`, `node:assert`, `node:fs`, `fetch`), PowerShell `5.1` (`System.IO.Compression`, `System.Drawing`), `ffmpeg`, **zero new npm dependencies**.

**Spec:** `docs/superpowers/specs/2026-12-31-wiki-encyclopedia-expansion-design.md`

---

## Global Constraints

- Static Nuxt 3 site deployed under `app.baseURL: '/amorfati.github.io/'`; every local image path MUST render through `useAssetUrl().assetUrl(path)`.
- Zero new npm dependencies added to `package.json`; use Node `v22.23.5` built-ins, PowerShell `5.1`, and `ffmpeg`.
- Follow `DESIGN_SYSTEM.md` strictly: Maritime Ink palette (`#090c11`, `#0d1118`, `#111620`, `#181f2c`), Antique Gold (`#c9a24b` / `#d8b460`), Pearl Cream (`#ece8df`), Secondary (`#a3acba`), Sea Link (`#72b8cc`), `Cinzel` (`500`/`600`, `>= 28px` display headings only), `IBM Plex Sans` / `Plus Jakarta Sans` body, `IBM Plex Mono` for commands/IDs/keys/tabular stats, `image-rendering: pixelated` on Minecraft sprites and `<canvas>` (`ctx.imageSmoothingEnabled = false`).
- Full bilingual `id` + `en` parity in `locales/id.json`, `locales/en.json`, and `{ id, en }` objects across all three JSON databases.
- Mandatory creator credits & direct official links for: JoeFly (`Tool Trims`, `https://modrinth.com/datapack/tool-trims`), NovaWostra (`Dungeons & Taverns` + overhauls), Stardust Labs (`Incendium`, `https://wiki.catter.dev/`), Kohara/Stellarity (`Stellarity`, `https://prismaticshards.wiki.gg/`), MagmaGuy/Nightbreak (`BetterStructures`, `Free Elite Shrines`, `Caves & Lost Civilizations`, `Dungeoneering`, `Tommyknockers`, `EliteMobs`, `https://nightbreak.io/`), `Explorify`, `DeCubed Dungeons`, `Grim Kingdoms`, and `Deadly Deadly Dungeon`.
- Zero fabricated/guessed stats or recipes; zero external image hotlinks in `pages/`, `components/`, or `data/wiki/*.json` image fields; zero internal technical marker items leaked; keep `npm.cmd run verify:download-links` green.
- Canonical server facts: Bedrock `amorfati.raznar.net:19132`, max `7` trinket slots (`1–3` default, `4–7` via `/trinketslots unlock <4-7>`), availability statuses `"ACTIVE" | "LOCKED_PREVIEW" | "TEMPORARILY_DISABLED" | "ADMIN_ONLY"`, authoritative Ender Dragon numbers from `AmorfatiCore/src/main/resources/config.yml` & `EnderDragonModule.java`: `1,500,000 HP` across `5` sequential stages (`300,000 HP` each), `min-players: 10`, `max-incoming-hit: 1,275.0`, `solo-max-incoming-hit: 640.0`, `solo-void-regen-per-second: 1,750.0 HP/s`, `stage1-effective-damage: 120.0`, `stage2-effective-damage: 165.0`, Stage 3/4/5 multipliers `1.40× (+40%) / 1.70× (+70%) / 2.00× (+100%)`, Party Raid buff `+15%` (`1` ally) / `+30%` (`2+` allies) + shared Party MMR, `peerless-immunity: true`, `custom-model.enabled: false` (v4.5.2+ Magex's Better Ender Dragon RP model).

## Review Focus

1. **`ToolTrimSimulator` canvas palette-swap transparency, non-key RGB preservation, and rapid-click stale-render race:** transparent pixels (`alpha === 0`) and pixels not in `key.png` must remain untouched; switching tool/template/material quickly must never draw an older async bitmap over the current selection — pinned by `tests/tool-trim-palette.test.mjs` (Task 2) and monotonic `renderSeq` check (Task 3).
2. **Deep-link `#item-<id>` / `#dg-<slug>` targeting items past page 1 or hidden by active filters:** opening `/wiki/items#item-toxic_key` or `/wiki/dungeons#dg-ender-dragon-raid` must clear incompatible filters, jump to the target's pagination page, and open/scroll to the target — pinned by `tests/encyclopedia-filters.test.mjs` (Task 2) and mounted hash handlers (Tasks 6 & 7).
3. **Bilingual key parity (`locales/id.json` vs `locales/en.json` + `{var}` placeholders) and blank `{ id, en }` DB fields:** missing EN translations or mismatched placeholders break UI switching — pinned by `tests/verify-encyclopedia.test.mjs` and `scripts/verify-encyclopedia.mjs` (Tasks 1 & 8).
4. **Subpath `baseURL` (`/amorfati.github.io/`) missing `assetUrl(...)` or dangling JSON image paths:** raw `/wiki/assets/...` in `<img src>` 404s on GitHub Pages — pinned by `scripts/verify-encyclopedia.mjs` scanning both disk existence and Vue template usage (Tasks 1 & 8).
5. **`200+` item catalog responsiveness, zero technical-marker leaks, and zero external image hotlinks:** rendering every MoreSwords/Incendium/Stellarity/Trinket/Key entry smoothly via `36`/page pagination while blocking internal marker IDs and external `http(s)` image URLs — pinned by `scripts/verify-encyclopedia.mjs` (Tasks 1 & 5) and `paginateList` tests (Tasks 2 & 6).

---

## File Structure Map

| File | Responsibility |
| --- | --- |
| `scripts/extract-encyclopedia-sprites.ps1` | Extracts Tool Trims, Trinkets (16+21), Boss Exclusives (16), Relics (2), MoreSwords (64), Incendium, Stellarity, Keys (21+5) from `AMORFATI-Java-Full.zip` and missing vanilla sprites/blocks from `minecraft-26.3-client.jar`. |
| `scripts/mirror-official-previews.mjs` | Downloads official Modrinth (`gallery[]`) & Nightbreak previews, transcodes to `<= 1280px` WebP (`-quality 84`) via `ffmpeg`, saves under `public/wiki/assets/{tool-trims/gallery,dungeons}/`, emits `scripts/preview-manifest.json`. |
| `scripts/verify-encyclopedia.mjs` | Validates asset existence, exact counts, completeness of Incendium/Stellarity/MoreSwords, bilingual parity & `{var}` placeholders, no external hotlinks, no technical markers, `assetUrl(...)` usage, and Ender Dragon `server-data` sync. Supports `--scope=all|tool-trims|items|dungeons|locales|sync`. |
| `utils/toolTrimPalette.ts` | Pure palette-mapping helpers for `ToolTrimSimulator.vue`. |
| `utils/encyclopediaFilters.ts` | Shared types + pure filtering, pagination, localization, and deep-link page-resolution helpers. |
| `tests/verify-encyclopedia.test.mjs` | Unit tests for `verify-encyclopedia.mjs` validation rules (`node --test`). |
| `tests/tool-trim-palette.test.mjs` | Unit tests for `utils/toolTrimPalette.ts`. |
| `tests/encyclopedia-filters.test.mjs` | Unit tests for `utils/encyclopediaFilters.ts`. |
| `components/CraftingGrid3x3.vue` | Extend backward-compatibly with optional `badgeLabel`, `badgeTone`, `resultAmount`. |
| `components/SmithingRecipeCard.vue` | Reusable Minecraft Smithing Table visual recipe card (Template + Base + Material -> Result). |
| `components/ToolTrimSimulator.vue` | Interactive pixel-accurate `<canvas>` trim simulator (`4 × 11 × 46`) with `renderSeq` stale-draw guard. |
| `components/WikiImageLightbox.vue` | Keyboard-accessible lightbox (`Esc`, arrows) displaying full preview, caption, creator credit, and official link. |
| `data/wiki/tool-trims-db.json` | Tool Trims v3.0.8 structured DB. |
| `data/wiki/items-db.json` | Full-coverage Custom Items structured DB. |
| `data/wiki/dungeons-db.json` | Full Dungeons, Vaults & Raids structured DB. |
| `pages/wiki/tool-trims.vue` | `/wiki/tool-trims` page. |
| `pages/wiki/items.vue` | `/wiki/items` page (`36`/page, filters, `#item-<id>` deep-link detail modal, Trinket 7-slot banner, Trial Key callout, `/wiki/armors` bridge). |
| `pages/wiki/dungeons.vue` | `/wiki/dungeons` page (filters, `#dg-<slug>` deep-link, gallery lightbox, Vault & Keys panel, Raid Guide). |
| `pages/wiki/index.vue` | Sidebar links (`TT`, `IT`, `DG`), global `Ctrl+K` indexing of all 3 DBs, cross-route `jumpToHit`. |
| `pages/wiki/{datapacks,armors,mobs}.vue` | Clean cross-link buttons to the new pages. |
| `data/wiki/server-data{,.en}.json` | Sync stale Ender Dragon cap figures (`1.100 | Solo 550` -> `1.275 | Solo 640`, etc.). |
| `locales/{id,en}.json` | Add `tt.*`, `items.*`, `dungeons.*`, and `wiki.extra*` keys with full parity. |
| `nuxt.config.ts` | Register `/wiki/tool-trims`, `/wiki/items`, `/wiki/dungeons` in `nitro.prerender.routes`. |
| `package.json` | Add `verify:encyclopedia` and `test:wiki` npm scripts. |

---

### Task 1: Asset Extraction Pipeline, Official Preview Mirror & Encyclopedia Verifier

**Files:**
- Create: `scripts/extract-encyclopedia-sprites.ps1`
- Create: `scripts/mirror-official-previews.mjs`
- Create: `scripts/verify-encyclopedia.mjs`
- Create: `tests/verify-encyclopedia.test.mjs`
- Modify: `package.json`

**Interfaces:**
- Consumes: `public/wiki/downloads/AMORFATI-Java-Full.zip`, `C:\Users\ASUS\AppData\Roaming\PrismLauncher\libraries\com\mojang\minecraft\26.3\minecraft-26.3-client.jar`, Modrinth API (`https://api.modrinth.com/v2/project/<slug>`), Nightbreak official preview URLs (`https://nightbreak.io/previews/...`), `ffmpeg` binary on `PATH`.
- Produces:
  - Extracted PNGs committed under `public/wiki/assets/tool-trims/{templates,bases,overlays,palettes}/` and `public/wiki/assets/items/{trinkets,boss-exclusives,relics,moreswords,incendium,stellarity,keys,vanilla}/`.
  - Mirrored WebP previews under `public/wiki/assets/tool-trims/gallery/*.webp` and `public/wiki/assets/dungeons/<pack>/*.webp` + `scripts/preview-manifest.json` (`Record<slug, Array<{ localPath, sourceUrl, creditName, creditUrl, title }>>`).
  - Exported validator `validateEncyclopedia(opts: { rootDir: string, scope: string }) -> string[]` in `scripts/verify-encyclopedia.mjs`.
  - CLI `node scripts/verify-encyclopedia.mjs [--scope=all|tool-trims|items|dungeons|locales|sync]`.
  - npm scripts `"verify:encyclopedia": "node scripts/verify-encyclopedia.mjs"` and `"test:wiki": "node --test tests/*.test.mjs"`.

- [ ] **Step 1: Write failing unit tests in `tests/verify-encyclopedia.test.mjs`**

Test `validateEncyclopedia({ rootDir, scope })` against temporary fixture directories for:
1. Missing local image referenced by `items-db.json` -> returns error containing the missing path.
2. External hotlink `https://cdn.modrinth.com/...` in `dungeons-db.json` `previewImages[0].src` -> returns error matching `/hotlink|external/i`.
3. Technical marker item (e.g., `id: "incendium:dummy_marker"` or `id: "tooltrims:creative_menu_enchant"`) -> returns error matching `/technical marker/i`.
4. `craftable: true` with `recipe: null` -> returns error matching `/recipe/i`.
5. `locales/id.json` vs `locales/en.json` key mismatch or `{var}` placeholder mismatch -> returns error matching `/parity|placeholder/i`.
6. Empty `{ id: "...", en: "" }` localized field inside `items-db.json` -> returns error matching `/empty/i`.
7. Stale `"Max In 1.100 | Solo 550"` inside `server-data.json` (`scope: "sync"`) -> returns error matching `/1\.100|stale/i`.
8. Raw `src="/wiki/assets/..."` (bypassing `assetUrl`) in a mock `.vue` file -> returns error matching `/assetUrl/i`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/verify-encyclopedia.test.mjs`
Expected: FAIL (`Cannot find module '../scripts/verify-encyclopedia.mjs'`).

- [ ] **Step 3: Implement `scripts/verify-encyclopedia.mjs` and add scripts to `package.json`**

Export `validateEncyclopedia({ rootDir, scope })` and invoke CLI only when `import.meta.url === pathToFileURL(process.argv[1]).href`. Check:
- Exact required counts when `scope` is `all` or matching page (`4` templates, `11` materials, `46` tools; `16` AMORFATI custom trinkets, `21` ValhallaTrinkets, `16` boss exclusives, `64` MoreSwords, `21` DnT keys, `5` crate keys, `10` stone recipes).
- Every player-obtainable `incendium` & `stellarity` item has non-empty `obtain`, `effects`, `usage`, valid `availabilityStatus` (`ACTIVE | LOCKED_PREVIEW | TEMPORARILY_DISABLED | ADMIN_ONLY`), and existing local `icon`; every `craftable: true` has non-null valid `recipe`.
- No internal dummy/marker IDs (`dummy`, `debug`, `marker`, `creative_menu_`), no `http(s)://` in `icon` / `previewImages[].src` / Tool Trims texture paths, all referenced paths exist under `public/`, no raw `src="/wiki/assets/` or `:src="'/wiki/assets/` in `pages/wiki/{tool-trims,items,dungeons}.vue` or new components.
- Locale key & `{var}` parity for `tt.*`, `items.*`, `dungeons.*`, `wiki.extra*`.
- Ender Dragon cap sync in `server-data.json` & `server-data.en.json` (no `1.100 | Solo 550`, contains `1.275` & `640` or `1,275` & `640`).
Add `verify:encyclopedia` and `test:wiki` to `package.json` without adding any dependencies.

- [ ] **Step 4: Run tests to verify verifier passes**

Run: `node --test tests/verify-encyclopedia.test.mjs`
Expected: PASS (8/8 tests).

- [ ] **Step 5: Implement and run `scripts/extract-encyclopedia-sprites.ps1`**

Follow `wiki/scripts/extract-vanilla-icons.ps1` (`System.IO.Compression.FileSystem`, `System.Drawing`, isometric cube renderer for blocks, first-frame crop for animated PNGs). Extract:
- From `AMORFATI-Java-Full.zip`:
  - `assets/tooltrims/textures/item/{linear,tracks,charge,frost}_template.png` -> `public/wiki/assets/tool-trims/templates/`
  - `assets/tooltrims/textures/item/trim_bases/*.png` (excluding `*_pulling_*` and `trident_entity_*`) -> `public/wiki/assets/tool-trims/bases/`
  - `assets/tooltrims/textures/trims/items/*.png` (excluding `*_pulling_*` and `trident_entity_*`) -> `public/wiki/assets/tool-trims/overlays/`
  - `assets/tooltrims/textures/trims/color_palettes/*.png` (`key.png` + 11 materials) -> `public/wiki/assets/tool-trims/palettes/`
  - `assets/amorfati/textures/item/trinkets/*.png` (16) + `assets/minecraft/textures/item/trinkets/trinket_{armband,necklace,ring}_*.png` (21) -> `public/wiki/assets/items/trinkets/`
  - `assets/amorfati/textures/item/boss_*.png` (16) -> `public/wiki/assets/items/boss-exclusives/`
  - `sword_of_godness.png`, `sword_of_abyssal.png` -> `public/wiki/assets/items/relics/`
  - `assets/moreswords/textures/item/*.png` (64) -> `public/wiki/assets/items/moreswords/`
  - `assets/incendium/textures/item/**/*.png` (excluding `pulling_`, `firework`, duplicate frame sprites) -> `public/wiki/assets/items/incendium/`
  - `assets/stellarity/textures/item/**/*.png` (excluding `_pulling_`, `_3d`, `_held`, duplicate frame sprites) -> `public/wiki/assets/items/stellarity/`
  - `assets/dnt/textures/item/keys/*.png` (21) + `assets/amorfati/textures/item/key_*.png` (5) -> `public/wiki/assets/items/keys/`
- From `minecraft-26.3-client.jar`:
  - All missing vanilla base tools used by Tool Trims (`*_sword`, `*_pickaxe`, `*_axe`, `*_shovel`, `*_hoe`, `bow`, `crossbow`, `trident`, `mace`, `spear` if present), trim materials (`iron_ingot`, `copper_ingot`, `gold_ingot`, `lapis_lazuli`, `emerald`, `diamond`, `netherite_ingot`, `redstone`, `amethyst_shard`, `quartz`, `resin_brick`), crafting/duplication blocks (`terracotta`, `cobblestone`, `cobbled_deepslate`, `snow_block`/`snow`, `diorite`, `andesite`, `granite`, `gravel`, `red_sand`, `clay_ball`, `stone`, `polished_diorite`, `polished_andesite`, `polished_granite`, `trial_key`, `ominous_trial_key`) -> `public/wiki/assets/items/vanilla/` (32×32 isometric cubes for blocks, flat PNGs for items).
Run: `powershell -ExecutionPolicy Bypass -File scripts/extract-encyclopedia-sprites.ps1`
Verify exact output counts printed (`4` templates, `12` palettes [`key` + 11], `16+21` trinkets, `16` boss exclusives, `64` MoreSwords, `21+5` keys, non-zero vanilla/incendium/stellarity).

- [ ] **Step 6: Implement and run `scripts/mirror-official-previews.mjs`**

Fetch Modrinth API `gallery[]` (sending `User-Agent: amorfati-wiki-docs/1.0`, preferring `raw_url` / full `url`) for:
- `tool-trims` (5 images -> `public/wiki/assets/tool-trims/gallery/`)
- `dungeons-and-taverns` (select distinct representative structure shots covering vaults/dungeons -> `public/wiki/assets/dungeons/dnt/`)
- `dungeons-and-taverns-ancient-city-overhaul` (`ancient-city/`)
- `dungeons-and-taverns-woodland-mansion-overhaul` (`woodland-mansion/`)
- `decubed-dungeons` (`decubed/`)
- `explorify` (`explorify/`)
- `grim-kingdoms-lost-structures-ruins-vanilla-edition` (`grim-kingdoms/`)
- `deadly-deadly-dungeon` (`ddd/`)
- `incendium` (`incendium/`)
- `stellarity` (`stellarity/`)
- Plus official Nightbreak preview thumbnails/spins (`free-elite-shrines`, `caves-and-lost-civilizations-free`, `tommyknockers-modules-free`, `adventure-pack` / `betterstructures` official images) -> `public/wiki/assets/dungeons/nightbreak/`.
Transcode each downloaded file via `ffmpeg -y -i <tmp> -vf "scale='min(1280,iw)':-2" -c:v libwebp -quality 84 <out.webp>` (skip already-cached valid WebP unless `--force`), and emit `scripts/preview-manifest.json` with `{ localPath, sourceUrl, creditName, creditUrl, title }`. Clean temp downloads.
Run: `node scripts/mirror-official-previews.mjs`
Expected: exit `0`, every file in `scripts/preview-manifest.json` exists and is > `1024` bytes.

- [ ] **Step 7: Commit Task 1**

```bash
git add package.json scripts/ tests/verify-encyclopedia.test.mjs public/wiki/assets/tool-trims/ public/wiki/assets/items/ public/wiki/assets/dungeons/
git commit -m "feat(wiki): add encyclopedia sprite extraction, preview mirror, and verifier"
```

---

### Task 2: Pure Palette & Filter/Pagination Utilities (TDD)

**Files:**
- Create: `utils/toolTrimPalette.ts`
- Create: `utils/encyclopediaFilters.ts`
- Create: `tests/tool-trim-palette.test.mjs`
- Create: `tests/encyclopedia-filters.test.mjs`

**Interfaces:**
- Produces:
  - `utils/toolTrimPalette.ts`:
    - `export function buildPaletteMap(keyRgba: Uint8ClampedArray, targetRgba: Uint8ClampedArray): Map<string, [number, number, number]>`
    - `export function remapTrimPixels(overlayRgba: Uint8ClampedArray, paletteMap: Map<string, [number, number, number]>): Uint8ClampedArray`
    - `export function formatTrimComboSummary(toolLabel: string, templateLabel: string, materialLabel: string): string`
  - `utils/encyclopediaFilters.ts`:
    - Types: `LocalizedText = { id: string; en: string }`, `AvailabilityStatus = 'ACTIVE' | 'LOCKED_PREVIEW' | 'TEMPORARILY_DISABLED' | 'ADMIN_ONLY'`, `RecipeData`, `ItemEntry`, `ItemFilterState`, `DungeonEntry`, `DungeonFilterState`.
    - `export function localizeText(val: LocalizedText | string | null | undefined, isEn: boolean): string`
    - `export function filterItems(items: ItemEntry[], state: ItemFilterState, isEn: boolean): ItemEntry[]`
    - `export function filterDungeons(dungeons: DungeonEntry[], state: DungeonFilterState, isEn: boolean): DungeonEntry[]`
    - `export function paginateList<T>(list: T[], page: number, pageSize: number): { page: number; totalPages: number; items: T[] }`
    - `export function resolveDeepLinkPage<T>(list: T[], targetId: string, getId: (item: T) => string, pageSize: number): { found: boolean; page: number; item: T | null }`

- [ ] **Step 1: Write failing tests in `tests/tool-trim-palette.test.mjs` and `tests/encyclopedia-filters.test.mjs`**

Assert:
- `tool-trim-palette`: `buildPaletteMap` maps 8 RGB triplets index-for-index; `remapTrimPixels` replaces key pixels, leaves non-key RGB pixels untouched, preserves transparent pixels (`alpha === 0`) and original non-zero alpha; returns clean copy when map is empty; `formatTrimComboSummary('Diamond Sword', 'Charge', 'Amethyst') === 'Diamond Sword • Charge Trim • Amethyst'`.
- `encyclopedia-filters`: `localizeText` handles `{ id, en }`, string, null; `filterItems` filters by search across name/id/effect/boss in both ID & EN, category, rarity, obtainSource, `craftableOnly`, `availability`; `filterDungeons` filters by search, dimension, sourcePack, vaultKeyType, difficulty, availability; `paginateList` clamps out-of-range page (`0 -> 1`, `99 -> totalPages`); `resolveDeepLinkPage` returns `page: 2` for item at index `38` with `pageSize: 36` and `found: false` when missing.

- [ ] **Step 2: Run tests to verify failure**

Run: `node --test tests/tool-trim-palette.test.mjs tests/encyclopedia-filters.test.mjs`
Expected: FAIL (`Cannot find module`).

- [ ] **Step 3: Implement `utils/toolTrimPalette.ts` and `utils/encyclopediaFilters.ts`**

Keep both files pure (no DOM, no Vue auto-imports) so Node `--test` imports them directly with TypeScript strip-types or compiled `.mjs` check (verify `node --experimental-strip-types` or write clean erasable TS syntax supported natively by Node `v22.23.5`!).

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test tests/tool-trim-palette.test.mjs tests/encyclopedia-filters.test.mjs`
Expected: PASS (all assertions green).

- [ ] **Step 5: Commit Task 2**

```bash
git add utils/toolTrimPalette.ts utils/encyclopediaFilters.ts tests/tool-trim-palette.test.mjs tests/encyclopedia-filters.test.mjs
git commit -m "feat(wiki): add pure Tool Trim palette and encyclopedia filter utilities"
```

---

### Task 3: Tool Trims Database & Shared Recipe/Simulator/Lightbox Components

**Files:**
- Create: `data/wiki/tool-trims-db.json`
- Modify: `components/CraftingGrid3x3.vue`
- Create: `components/SmithingRecipeCard.vue`
- Create: `components/ToolTrimSimulator.vue`
- Create: `components/WikiImageLightbox.vue`

**Interfaces:**
- Consumes: `public/wiki/assets/tool-trims/*`, `scripts/preview-manifest.json`, `utils/toolTrimPalette.ts`, `useAssetUrl()`, `useI18n()`.
- Produces:
  - `data/wiki/tool-trims-db.json` with keys `meta`, `credit`, `templates` (4), `materials` (11), `tools` (46 grouped by sword/pickaxe/axe/shovel/hoe/ranged), `duplicationRecipes` (4), `dropTables` (`vanillaDefaults`, `amorfatiChests`, `amorfatiMobs`, `amorfatiFishing`), `protectedWeapons`, `advancements` (2), `gallery` (5 mirrored WebP items).
  - `CraftingGrid3x3.vue` optional props: `badgeLabel?: string`, `badgeTone?: 'overworld' | 'netherite' | 'neutral'`, `resultAmount?: number` (defaults preserve existing `/wiki/armors` behavior verbatim).
  - `SmithingRecipeCard.vue` props: `templateIcon`, `templateLabel`, `baseIcon`, `baseLabel`, `materialIcon`, `materialLabel`, `resultIcon?`, `resultLabel?` + optional `#result` slot so `ToolTrimSimulator` renders the live `<canvas>` right in the result slot.
  - `ToolTrimSimulator.vue` props: `templates`, `materials`, `tools`, `keyPalettePath`, `modelValue` / emits `update:selection` (`{ templateId, materialId, toolId }`), using `renderSeq` monotonic counter so rapid clicks never let an older bitmap overwrite the active canvas, and `ctx.imageSmoothingEnabled = false`.
  - `WikiImageLightbox.vue` props: `images: Array<{ src, caption, creditName?, creditUrl?, sourceUrl? }>`, `modelValue: number | null` (supports `Esc`, `ArrowLeft`, `ArrowRight`, backdrop click, creator link).

- [ ] **Step 1: Author `data/wiki/tool-trims-db.json` using extracted Tool Trims files & verified `ToolTrimsModule.java` + Modrinth v3.0.8 rates**

Exact pinned values:
- Vanilla v3.0.8 chests: Linear `7.6%` Trail Ruins / `5.6%` Mineshaft; Tracks `37.5%` Pillager Outpost / `50%` Mansion; Charge `5%` Ancient City; Frost `40%` Igloo.
- AMORFATI `ToolTrimsModule.java`: Chests (`Linear 8%`, `Tracks 10%`, `Charge 5%`, `Frost 12%` + exact loot-table keywords), Mobs (`1.5%`, `180s` CD, non-spawner player kill + exact mob/biome routing), Fishing (`0.8%` base + `0.4%` per Luck of the Sea, cap `3.0%`, `300s` CD, biome weights + `50%/20%/20%/10%` fallback).
- Duplication recipes: `7× Diamond` + theme block (`Terracotta` / `Cobblestone` / `Cobbled Deepslate` / `Snow Block`) + `1× Template` -> `2× Template`.
- `tools`: exact `46` trimmable tools present under `public/wiki/assets/tool-trims/bases/`.
- `protectedWeapons`: keywords & examples from `ToolTrimsModule.java` (`Sword of Godness`, `Sword of Abyssal`, `Boss Exclusives`, `MoreSwords`, custom `item_model` / `CMD` outside `311001–311044`).

- [ ] **Step 2: Validate Tool Trims DB via verifier**

Run: `node scripts/verify-encyclopedia.mjs --scope=tool-trims`
Expected: PASS (all template/base/overlay/palette/gallery paths exist on disk, exact counts `4 / 11 / 46`).

- [ ] **Step 3: Extend `CraftingGrid3x3.vue` and create `SmithingRecipeCard.vue`, `ToolTrimSimulator.vue`, `WikiImageLightbox.vue`**

All image `src` attributes wrap `assetUrl(...)`. Keep `DESIGN_SYSTEM.md` colors & `image-rendering: pixelated`. Guard `ToolTrimSimulator.vue` canvas rendering with `const seq = ++renderSeq; ... if (seq !== renderSeq) return;` and cache decoded `HTMLImageElement` objects in a `Map<string, HTMLImageElement>`.

- [ ] **Step 4: Commit Task 3**

```bash
git add data/wiki/tool-trims-db.json components/CraftingGrid3x3.vue components/SmithingRecipeCard.vue components/ToolTrimSimulator.vue components/WikiImageLightbox.vue
git commit -m "feat(wiki): add Tool Trims database and shared recipe/simulator/lightbox components"
```

---

### Task 4: `/wiki/tool-trims` Page & `tt.*` Bilingual Locales

**Files:**
- Create: `pages/wiki/tool-trims.vue`
- Modify: `locales/id.json`
- Modify: `locales/en.json`

**Interfaces:**
- Consumes: `data/wiki/tool-trims-db.json`, `ToolTrimSimulator.vue`, `SmithingRecipeCard.vue`, `CraftingGrid3x3.vue`, `WikiImageLightbox.vue`, `PageHeader.vue`, `ChronicleFrame.vue`, `useI18n()`, `useAssetUrl()`.
- Produces: `/wiki/tool-trims` page and `tt.*` translation group in both `locales/id.json` & `locales/en.json`.

- [ ] **Step 1: Add complete `tt.*` translation keys to `locales/id.json` and `locales/en.json`**

Include breadcrumb, hero, KPI labels, simulator controls, smithing/duplication headings, drop table labels, protection warning, advancements, Java/Bedrock notes, gallery, and JoeFly credit text.

- [ ] **Step 2: Create `pages/wiki/tool-trims.vue`**

Render in order: `PageHeader` with JoeFly Modrinth link & navigation actions -> KPI strip (`4 Templates`, `11 Trim Materials`, `46 Trimmable Tools`, `2,024 Combinations`) -> Interactive `ToolTrimSimulator` paired side-by-side with `SmithingRecipeCard` (`#result` slot displaying zoomed trim preview + copyable combo summary) -> 4 Duplication `CraftingGrid3x3` cards (`resultAmount: 2`, `badgeLabel` theme block) -> Vanilla vs AMORFATI drop table (`Chests`, `Mobs & Bosses`, `Fishing`) -> Custom Weapon Protection Guard table -> 2 Advancements (`Shiny!`, `Tools of All Styles`) & Java/Bedrock notes -> Official Modrinth Gallery grid wired to `WikiImageLightbox`.

- [ ] **Step 3: Run verifier for Tool Trims & locales**

Run: `node scripts/verify-encyclopedia.mjs --scope=tool-trims && node scripts/verify-encyclopedia.mjs --scope=locales`
Expected: PASS (`0` errors).

- [ ] **Step 4: Commit Task 4**

```bash
git add pages/wiki/tool-trims.vue locales/id.json locales/en.json
git commit -m "feat(wiki): add /wiki/tool-trims encyclopedia page and bilingual locales"
```

---

### Task 5: Full-Coverage Custom Items Database (`data/wiki/items-db.json`)

**Files:**
- Create: `data/wiki/items-db.json`
- Create (optional helper if parsing raw configs): `scripts/build-items-db.mjs`

**Interfaces:**
- Consumes: `AmorfatiCore` modules (`CustomTrinketExpansionModule.java`, `BossExclusiveDropModule.java`, `TrinketSlotProgressionModule.java`, `SwordOfGodnessModule.java`, `SwordOfAbyssalModule.java`, `StoneVariantRecipeModule.java`, `DungeonKeyVaultModule.java`), `data/wiki/server-data.json` (`trinketCatalog`, `moreSwordsCatalog`), read-only live MoreSwords plugin config from Pterodactyl (if accessible via authenticated browser subagent), `https://wiki.catter.dev/` (Incendium), `https://prismaticshards.wiki.gg/` (Stellarity), and `public/wiki/assets/items/*`.
- Produces: `data/wiki/items-db.json` containing `meta`, `categories`, `rarities`, `trinketSlotProgression` (max `7` slots, Slots `1–3` open, Slots `4–7` unlock requirements), `items: ItemEntry[]`, and `armorsBridge` pointing to `/wiki/armors`.

- [ ] **Step 1: Inspect live MoreSwords config (read-only) & gather official Incendium (`wiki.catter.dev`) + Stellarity (`prismaticshards.wiki.gg`) player-obtainable item lists & recipes**

Do NOT modify any server file or click any power button. Record any MoreSwords fields absent from config explicitly as unconfigured (zero guessing). Exclude internal dummy/technical markers and duplicate animation frames.

- [ ] **Step 2: Author `data/wiki/items-db.json` covering all 6 item categories + `/wiki/armors` bridge**

Exact required items:
1. **37 Trinkets** (`16` AMORFATI custom from `CustomTrinketExpansionModule.java` + `21` ValhallaTrinkets from `server-data.json`).
2. **16 Boss Exclusive Drops** from `BossExclusiveDropModule.java` (`boss_voidrend_greatsword` marked `availabilityStatus: "LOCKED_PREVIEW"`).
3. **Mythic Relics & 10 Custom Stone Recipes:** `Sword of Godness` (`ADMIN_ONLY`, `100,000 DMG` / `25,000` splash, restricted), `Sword of Abyssal` (`ACTIVE`, `1,000 DMG`, `0.1%` Destiny Crate, vanilla Lv.10 + 12 custom enchants, Ender Dragon `peerless-immunity: true`), plus all `10` `StoneVariantRecipeModule` recipes (`4` shapeless + `6` stonecutting).
4. **64 MoreSwords** matched 1:1 to `public/wiki/assets/items/moreswords/*.png`.
5. **All player-obtainable Incendium & Stellarity artifacts, weapons, armor, tools, spellbooks, brews, relics, and Altar crafts** (with `crafting_3x3` / `smithing` / `altar` recipes where craftable; custom Elytra items tagged `TEMPORARILY_DISABLED`; The-End-exclusive Stellarity items tagged `LOCKED_PREVIEW`).
6. **26 Keys** (`21` DnT keys from `DungeonKeyVaultModule.KNOWN_DNT_KEYS` linked to `/wiki/dungeons#dg-<slug>` + `5` Gacha Crate keys `Wave`, `Amber`, `Echo`, `Lumina`, `Destiny`).

- [ ] **Step 3: Validate `items-db.json` thoroughly**

Run: `node scripts/verify-encyclopedia.mjs --scope=items`
Expected: PASS (exact counts `16+21`, `16`, `64`, `21+5`, `10`; 100% existing local icons; zero technical markers; every Incendium/Stellarity item has non-empty `obtain`, `effects`, `usage`, valid `availabilityStatus`; every `craftable: true` has non-null valid `recipe`).

- [ ] **Step 4: Commit Task 5**

```bash
git add data/wiki/items-db.json
git commit -m "feat(wiki): add full-coverage custom items database"
```

---

### Task 6: `/wiki/items` Page & `items.*` Bilingual Locales

**Files:**
- Create: `pages/wiki/items.vue`
- Modify: `locales/id.json`
- Modify: `locales/en.json`

**Interfaces:**
- Consumes: `data/wiki/items-db.json`, `utils/encyclopediaFilters.ts` (`filterItems`, `paginateList`, `resolveDeepLinkPage`, `localizeText`), `CraftingGrid3x3.vue`, `SmithingRecipeCard.vue`, `PageHeader.vue`, `ChronicleFrame.vue`, `useAssetUrl()`, `useI18n()`.
- Produces: `/wiki/items` page with `#item-<id>` deep-link support and `items.*` translation keys in `locales/{id,en}.json`.

- [ ] **Step 1: Add complete `items.*` keys to `locales/id.json` and `locales/en.json`**

Cover filters (`search`, `category`, `rarity`, `obtainSource`, `availability`, `craftableOnly`), badges (`ACTIVE`, `LOCKED_PREVIEW`, `TEMPORARILY_DISABLED`, `ADMIN_ONLY`), pagination, Trinket 7-slot banner, Trial Key separation callout, recipe headers (`Crafting 3×3`, `Smithing`, `Stonecutter`, `Altar of the Accursed`), detail modal labels, and `/wiki/armors` bridge card.

- [ ] **Step 2: Create `pages/wiki/items.vue`**

Features:
- KPI row (total items, categories, craftable count, keys).
- Prominent callout banners: **Trinket 7-Slot Progression** (`1–3` default, `4–7` via `/trinketslots unlock <4-7>` + Bedrock UUID sync note) and **Trial Key Separation Guard** (Vanilla Trial Key vs Custom Dungeon Keys).
- Featured Maritime Gold **Custom 3D Armors Bridge Card** linking to `/wiki/armors`.
- Multi-filter toolbar backed by `filterItems(...)`, paginated `36`/page via `paginateList(...)`.
- Clicking any item card (or landing on `#item-<id>`) resets incompatible filters, jumps to the item's page via `resolveDeepLinkPage`, scrolls into view, and opens the accessible detail modal (`Esc` to close) showing real pixelated sprite, rarity/availability badges, stats, effects, cooldown, obtain, inline recipe (`CraftingGrid3x3` / `SmithingRecipeCard` / `Stonecutter` / `Altar` visual grid), Java/Bedrock usage guide, and cross-links.

- [ ] **Step 3: Run verifier for items & locales**

Run: `node scripts/verify-encyclopedia.mjs --scope=items && node scripts/verify-encyclopedia.mjs --scope=locales`
Expected: PASS (`0` errors).

- [ ] **Step 4: Commit Task 6**

```bash
git add pages/wiki/items.vue locales/id.json locales/en.json
git commit -m "feat(wiki): add /wiki/items catalog page and bilingual locales"
```

---

### Task 7: Dungeons & Raids Database (`data/wiki/dungeons-db.json`), `/wiki/dungeons` Page & `dungeons.*` Locales

**Files:**
- Create: `data/wiki/dungeons-db.json`
- Create: `pages/wiki/dungeons.vue`
- Modify: `locales/id.json`
- Modify: `locales/en.json`

**Interfaces:**
- Consumes: `scripts/preview-manifest.json`, `public/wiki/assets/dungeons/**`, `public/wiki/assets/items/keys/*.png`, `DungeonKeyVaultModule.KNOWN_DNT_KEYS`, `AmorfatiCore/src/main/resources/config.yml` & `EnderDragonModule.java` numbers, `data/wiki/datapacks-db.json`, `utils/encyclopediaFilters.ts`, `WikiImageLightbox.vue`, `PageHeader.vue`, `ChronicleFrame.vue`, `useAssetUrl()`, `useI18n()`.
- Produces: `data/wiki/dungeons-db.json`, `/wiki/dungeons` page (`#dg-<slug>` deep-links), and `dungeons.*` translation keys in `locales/{id,en}.json`.

- [ ] **Step 1: Author `data/wiki/dungeons-db.json` with official mirrored previews & creator attribution**

Include:
1. **Dungeons & Taverns / Nova Structures** (every structure tied to the `21` `KNOWN_DNT_KEYS` mapped from official Modrinth/Nova docs + major key-free DnT dungeons; `End Castle` and `End Ship` marked `LOCKED_PREVIEW`).
2. **Vanilla & Overhaul:** `Vanilla Trial Chambers` (explicit Vanilla Trial Key separation), `DnT Ancient City Overhaul`, `DnT Woodland Mansion Overhaul`, `DeCubed Dungeons`.
3. **Overworld Megastructures & Shrines:** `Free Elite Shrines — Flagship Shrine Boss` (`350,000 HP`, dedicated entry), `Free Elite Shrines — 50 Miniboss Shrines Pack` (`90,000–135,000 HP`, 1 consolidated pack entry), 5 BetterStructures packs (`103 Default`, `Caves & Lost Civilizations`, `Exploration Pack`, `Dungeoneering Modules`, `Tommyknockers Modules` — 1 entry each), `Deadly Deadly Dungeon (DDD)`, `Grim Kingdoms`, `Explorify`.
4. **The Nether (`Incendium`, `wiki.catter.dev`):** `Forbidden Castle`, `Sanctum`, `Infernal Altar`, `Pipeline`, `Abandoned Tower`, `Ruined Lab`, `Piglin Village` (all noting mandatory Nether `3×` / speed `1.20×` scaling).
5. **The End (`Stellarity` + `True Ending` + `EnderDragonModule`, ALL marked `LOCKED_PREVIEW`):** `Stellarity End Structures & End Cities`, `Altar of the Accursed`, and **`The End — Ender Dragon 5-Stage Apex Raid`** with exact authoritative figures (`1,500,000 HP`, 5 stages × `300,000 HP`, `min-players: 10`, `max-incoming-hit: 1,275`, `solo-max-incoming-hit: 640`, `solo-void-regen: 1,750 HP/s`, Stage 1–2 `120 / 165`, Stage 3–5 `1.40× / 1.70× / 2.00×`, Party `+15% / +30%`, Party MMR share, `peerless-immunity: true`, `custom-model.enabled: false` Magex RP note, `Voidrend Greatsword` `25%` drop).
Caption any shared pack-level screenshot transparently (e.g., `"Galeri resmi Dungeons & Taverns — tampilan struktur pack"`).

- [ ] **Step 2: Validate `dungeons-db.json` via verifier**

Run: `node scripts/verify-encyclopedia.mjs --scope=dungeons`
Expected: PASS (all 21 DnT keys referenced, 100% local WebP/PNG paths exist, zero external image hotlinks, creator credit + official URL on every entry).

- [ ] **Step 3: Add `dungeons.*` keys to `locales/id.json` & `locales/en.json` and create `pages/wiki/dungeons.vue`**

Render: `PageHeader` -> KPI strip -> Multi-filter toolbar (`filterDungeons`: search, dimension, sourcePack, vaultKeyType, difficulty, availability) -> Jump chips -> Dungeon cards (`<details>` / expandable anchored by `#dg-<slug>`, auto-reset filter & scroll/open on hash navigation) featuring mirrored WebP gallery + `WikiImageLightbox`, availability banner when `LOCKED_PREVIEW`, Location/Biomes/Chunk Policy, Mobs & Bosses (links to `/wiki/mobs`), Vault & Keys matrix with real key sprites & links to `/wiki/items#item-<keyId>` + Vanilla vs Custom key separation notice, and step-by-step Raid Guide.

- [ ] **Step 4: Run verifier for dungeons & locales**

Run: `node scripts/verify-encyclopedia.mjs --scope=dungeons && node scripts/verify-encyclopedia.mjs --scope=locales`
Expected: PASS (`0` errors).

- [ ] **Step 5: Commit Task 7**

```bash
git add data/wiki/dungeons-db.json pages/wiki/dungeons.vue locales/id.json locales/en.json
git commit -m "feat(wiki): add dungeons database, /wiki/dungeons page, and bilingual locales"
```

---

### Task 8: Navigation, `Ctrl+K` Search, Cross-Links, Ender Dragon `server-data` Sync & Full Verification

**Files:**
- Modify: `nuxt.config.ts`
- Modify: `pages/wiki/index.vue`
- Modify: `pages/wiki/datapacks.vue`
- Modify: `pages/wiki/armors.vue`
- Modify: `pages/wiki/mobs.vue`
- Modify: `data/wiki/server-data.json`
- Modify: `data/wiki/server-data.en.json`
- Modify: `locales/id.json`
- Modify: `locales/en.json`

**Interfaces:**
- Consumes: `data/wiki/{tool-trims,items,dungeons}-db.json`, `utils/encyclopediaFilters.ts` (`localizeText`).
- Produces: Prerendered `/wiki/tool-trims`, `/wiki/items`, `/wiki/dungeons`; sidebar links `TT` / `IT` / `DG`; global `Ctrl+K` search indexing all 3 new DBs with cross-page navigation; synced Ender Dragon numbers in `server-data.json` & `server-data.en.json`.

- [ ] **Step 1: Register prerender routes in `nuxt.config.ts`**

Add `'/wiki/tool-trims'`, `'/wiki/items'`, `'/wiki/dungeons'` to `nitro.prerender.routes`.

- [ ] **Step 2: Wire sidebar links & `Ctrl+K` search in `pages/wiki/index.vue` + add `wiki.extra*` keys to `locales/{id,en}.json`**

- Add `TT` (`/wiki/tool-trims`), `IT` (`/wiki/items`), and `DG` (`/wiki/dungeons`) entries matching the existing `EN` / `DP` / `MB` / `AR` sidebar links.
- Index Tool Trims templates/materials, every `items-db.json` entry (`route: '/wiki/items#item-' + it.id`), and every `dungeons-db.json` entry (`route: '/wiki/dungeons#dg-' + dg.slug`) inside `searchIndex`.
- Update `jumpToHit(id: string)` so routes starting with `'/'` call `navigateTo(id)` instead of `selectSection(id)`.

- [ ] **Step 3: Add cross-links in `pages/wiki/datapacks.vue`, `pages/wiki/armors.vue`, and `pages/wiki/mobs.vue`**

- `/wiki/datapacks`: link Tool Trims card -> `/wiki/tool-trims` and dungeon pack cards -> `/wiki/dungeons`.
- `/wiki/armors`: add button -> `/wiki/items`.
- `/wiki/mobs`: add link for boss entries -> `/wiki/dungeons`.

- [ ] **Step 4: Sync stale Ender Dragon numbers in `data/wiki/server-data.json` and `data/wiki/server-data.en.json`**

Replace stale `Max In 1.100 | Solo 550` references with authoritative `AmorfatiCore/src/main/resources/config.yml` figures (`1,275 / 640`, `min-players: 10`, `solo-void-regen: 1,750 HP/s`, `stage1/2: 120 / 165`, `1.40× / 1.70× / 2.00×`).

- [ ] **Step 5: Run full automated verification gate**

Run:
```powershell
npm.cmd run test:wiki; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm.cmd run verify:download-links; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm.cmd run verify:encyclopedia; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm.cmd run generate; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
```
Expected: ALL four commands exit `0`, static output includes `.output/public/wiki/{tool-trims,items,dungeons}/index.html`.

- [ ] **Step 6: Visual & functional smoke check on generated static output**

Serve `.output/public` locally (or `npx nuxt preview` if supported for subpath) and inspect via browser subagent across desktop (`1440px`) and mobile (`390px`) in both **ID** and **EN**:
1. `/wiki/tool-trims` — live `<canvas>` trim simulator changes pixel output cleanly on template/material/tool switch; 4 duplication grids render; lightbox opens on gallery click.
2. `/wiki/items` — filters, pagination, `#item-toxic_key` deep-link opens page & modal with real sprite, `Voidrend Greatsword` shows `LOCKED_PREVIEW`, `Sword of Godness` shows `ADMIN_ONLY`, custom Elytras show `TEMPORARILY_DISABLED`.
3. `/wiki/dungeons` — `#dg-ender-dragon-raid` expands with `1,500,000 HP` / `1,275` / `640` / `LOCKED_PREVIEW`; Vault & Keys sprites load with zero broken images (`naturalWidth > 0`).
4. `/wiki` — sidebar shows `TT`, `IT`, `DG`; `Ctrl+K` finds & jumps to a Tool Trim, Custom Item, and Dungeon.

- [ ] **Step 7: Commit Task 8**

```bash
git add nuxt.config.ts pages/wiki/index.vue pages/wiki/datapacks.vue pages/wiki/armors.vue pages/wiki/mobs.vue data/wiki/server-data.json data/wiki/server-data.en.json locales/id.json locales/en.json
git commit -m "feat(wiki): integrate new encyclopedia pages, search, cross-links, and dragon sync"
```

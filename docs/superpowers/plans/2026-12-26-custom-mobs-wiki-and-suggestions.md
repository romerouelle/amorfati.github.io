# Custom Mobs & Spawn Rules Wiki + Spreadsheet Suggestions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add integrated Suggestion (`Saran / Masukan Fitur`) support to the live Bug Report Google Sheet (`18lC6Qz-nheFgdSzlYslO2Qj8BdxyM3D6xnxk_7_t8NU`) and local workbook, and publish a verified bilingual (`ID`/`EN`) Custom Mobs & Spawn Rules Encyclopedia at `wiki/mobs/` with main Wiki & Datapack consistency sync.

**Architecture:**
1. Spreadsheet updates use narrow range updates (`gsheets mutate raw-batch` + `data-validation`) in `id_ID` semicolon formula syntax while leaving existing `KreonZer0` `BUG-001` data, Row 2 contact (`+62 857-2706-1545 (Rakha)`), and all 9 `rakzzpanzer@gmail.com` strict protections (`warningOnly: false`) intact, then mirror changes into `build_bug_tracker.mjs`, `.xlsx`, and markdown guides.
2. Wiki `wiki/mobs/` mirrors the `wiki/datapacks/` + `wiki/enchantments/` pattern (`index.html`, `mobs.css`, `mobs.js`, `data/mobs-db.json`, `data/mobs-db.js`) with live search, category/dimension filters, AMORFATI color tokens, sidebar/footer/cross-links, verified `07-dungeon-boss` & `datapacks-db` corrections, and automated bilingual verification via `sync-docs.mjs` + `verify-i18n.mjs`.

**Tech Stack:** Google Sheets CLI (`gsheets`), Node.js (`exceljs`, `verify-i18n.mjs`, `sync-docs.mjs`), static HTML5/CSS3/Vanilla JS (`AmorfatiI18n`).

**Spec:** [2026-12-26-custom-mobs-wiki-and-suggestions-design.md](../specs/2026-12-26-custom-mobs-wiki-and-suggestions-design.md)

## Global Constraints

- Preserve row 6 (`BUG-001`, `KreonZer0`) and Row 2 WhatsApp contact (`+62 857-2706-1545 (Rakha)`) in live Google Sheet `18lC6Qz-nheFgdSzlYslO2Qj8BdxyM3D6xnxk_7_t8NU`.
- Keep all 9 `protectedRanges` with `warningOnly: false` and `editors.users: ["rakzzpanzer@gmail.com"]`.
- Every stat, biome, percentage, cooldown, and drop rate in `mobs-db.json` must come verbatim from verified `AmorfatiCore` modules and live 2026-12-26 server YAML configs.
- Zero `verify-i18n.mjs` failures or English-text Indonesian-leak warnings across `wiki/mobs/`, `locales/`, `server-data*.json`, and `datapacks-db.json`.
- Do NOT `git commit` or `git push` `amorfati.github.io` unless explicitly instructed.

## Review Focus

- Formula locale mismatch: live sheet uses `id_ID` (`;` argument separator in `=IF(...)`, `=COUNTIF(...)`), whereas ExcelJS expects `,` locally — test both Google Sheet live evaluated values/formulas (`--value-render-option FORMULA` + calculated values + PNG export) AND local `.xlsx` generation.
- Dashboard row collision in Tab 3 (`RINGKASAN STATUS`): adding `Saran / Masukan Fitur` and extra statuses shifts Sections 3 & 4 downward (`A19`, `D19`, footer `A26`) so no cell formula or merged title overlaps.
- Existing data validation on `BUG-001` (`Item & Texture/Model`, `Sedang / Mengganggu`, `Java`): updated dropdown lists must remain a superset of existing values so no invalid-cell warning triggers.
- Bilingual DOM & bundle sync: registering `wiki/mobs/index.html`, `wiki/mobs/mobs.js`, and `wiki/mobs/data/mobs-db.json` in `verify-i18n.mjs` + rebuilding `locales-bundle.js`, `wiki-bundle.js`, `wiki-bundle.en.js`, and `mobs-db.js` guarantees `ID` & `EN` parity.
- Broken link / script load order on subpage: `wiki/mobs/index.html` (`data-base="../.."`) must load `locales-bundle.js` -> `i18n.js` -> `site-shell.js` in exact order required by `verify-i18n.mjs`.

---

### Task 1: Update Live Google Sheet (`18lC6Qz-nheFgdSzlYslO2Qj8BdxyM3D6xnxk_7_t8NU`) & Sync Local Tracker

**Files:**
- Remote: Google Sheet `18lC6Qz-nheFgdSzlYslO2Qj8BdxyM3D6xnxk_7_t8NU` (`sheetIds`: `9687555`, `1623983705`, `1337422594`)
- Modify: `C:\Users\ASUS\.gemini\antigravity\brain\cdf83cb3-74d7-4b96-b30f-54481d469d37\scratch\xlsx_tools\build_bug_tracker.mjs`
- Regenerate: `C:\Users\ASUS\.gemini\antigravity\scratch\amorfati-bug-tracker\AMORFATI_Bug_Report_Tracker.xlsx`
- Modify: `C:\Users\ASUS\.gemini\antigravity\scratch\amorfati-bug-tracker\PANDUAN_GOOGLE_SHEETS.md`
- Modify: `C:\Users\ASUS\.gemini\antigravity\scratch\amorfati-bug-tracker\ANNOUNCEMENT_BUG_REPORT_DISCORD.md`

- [ ] **Step 1: Prepare and verify `raw-batch` JSON payload for Live Sheet**
  Write a Node builder script in scratch that reads `sheet_info.json` exact sheetIds/range metadata and outputs:
  - Tab 1 (`BACA DULU & BUG WAJAR`): updated title (`A1`) & 4-step instructions (`A7:A11`) explaining both Bug (`BUG-xxx`) & Saran (`SRN-xxx`) submission (`Saran / Masukan Fitur`, `Saran / Usulan Baru`, screenshot/koordinat optional for suggestions).
  - Tab 2 (`LAPORAN BUG PLAYER`): update `A1:M3` headers (preserving Rakha's WA in `A2` and `[CONTOH-1]..[CONTOH-2]` in rows 4–5 and leaving `B6:J6` `KreonZer0` completely untouched), update `A6:A205` formula to `=IF(C{r}="";"";(IF(E{r}="Saran / Masukan Fitur";"SRN-";"BUG-"))&TEXT(ROW()-5;"000"))`, update Data Validations (`D6:D205` `Java,Bedrock,Semua Platform`, `E6:E205` adding `Saran / Masukan Fitur`, `F6:F205` adding `Saran / Usulan Baru`, `K6:K205` adding `Saran Diterima,Sudah Diterapkan`), and append conditional formatting rules for suggestion category/priority/statuses without losing existing rules.
  - Tab 3 (`RINGKASAN STATUS`): clear & rewrite `A1:F26` cleanly with `Total Saran Masuk` KPI + non-overlapping `RINGKASAN PER STATUS` (`A7:C17`), `RINGKASAN PER KATEGORI` (`D7:F16`), `RINGKASAN PER PLATFORM` (`A19:C23`), `RINGKASAN PER DAMPAK / PRIORITAS` (`D19:F24`), and footer (`A26`).
- [ ] **Step 2: Apply updates to Live Sheet via `gsheets mutate`**
  Run `gsheets mutate raw-batch 18lC6Qz-nheFgdSzlYslO2Qj8BdxyM3D6xnxk_7_t8NU -f <payload.json>` (plus `gsheets mutate write` if needed).
  Expected: Command exits 0 without disturbing `protectedRanges`.
- [ ] **Step 3: Read back & visually verify Live Sheet**
  Run `gsheets readonly read` on Tab 1 `A1:A12`, Tab 2 `A1:M7` (normal + `FORMULA`), Tab 3 `A1:F26` (calculated + `FORMULA`), `gsheets readonly info --json` (confirm all 9 `protectedRanges` active with `warningOnly: false`, only `rakzzpanzer@gmail.com`), and `gsheets readonly export ... --format png` on pages 2 & 3 to inspect with `read_file`.
- [ ] **Step 4: Sync `build_bug_tracker.mjs`, regenerate local `.xlsx`, and update docs**
  Update `build_bug_tracker.mjs` constants (`PLATFORMS`, `CATEGORIES`, `IMPACTS`, `STATUSES`, Col A formula, conditional formats, Tab 1 copy, Tab 3 layout), run `node build_bug_tracker.mjs`, verify `.xlsx` opens cleanly via `exceljs` check script, and update `PANDUAN_GOOGLE_SHEETS.md` + `ANNOUNCEMENT_BUG_REPORT_DISCORD.md`.

---

### Task 2: Build Verified Custom Mobs & Spawn Rules Database (`mobs-db.json` & `mobs-db.js`)

**Files:**
- Create: `C:\Users\ASUS\.gemini\antigravity\scratch\amorfati.github.io\wiki\mobs\data\mobs-db.json`
- Create: `C:\Users\ASUS\.gemini\antigravity\scratch\amorfati.github.io\wiki\mobs\data\mobs-db.js`

- [ ] **Step 1: Define verified bilingual schema in `mobs-db.json` & generator helper**
  Write `mobs-db.json` covering:
  - `meta` (`updatedAt: "2026-12-26"`, `serverVersion: "Paper 26.3"`, verified counts).
  - `spawnRules` (ID + EN cards for Global World Whitelist & Protected Regions, Spawner Limits Disabled vs Replaced Spawner Rules, Chunk Farm Caps across `alonso-mmr` & `LevelledMobs`, Adaptive Target Ecosystem + Nether `3x` + Strong Combat Mob `1/3 HP` rule, and Strict Anti-Stacking Priority).
  - `mobs` entries across 6 categories (`legendary`, `mythic`, `shrines`, `elitemobs`, `infernal`, `levelled-apex`) with bilingual `id`/`en` fields: `summary`, `stats`, `spawnRules`, `abilities`, `dropsAndMmr`, `strategy`, `knownNotes`, plus filter attributes `category`, `dimension`, `mmr`, `hpRange`, `verifiedSource`.
- [ ] **Step 2: Generate `mobs-db.js` (`window.AMORFATI_MOBS_DB = ...`)**
  Verify JSON validity and matching bilingual completeness via Node check script (0 missing ID/EN fields, 0 duplicate slugs).

---

### Task 3: Create `wiki/mobs/` Bilingual UI, Wire Site Navigation & Sync Existing Wiki Data

**Files:**
- Create: `C:\Users\ASUS\.gemini\antigravity\scratch\amorfati.github.io\wiki\mobs\index.html`
- Create: `C:\Users\ASUS\.gemini\antigravity\scratch\amorfati.github.io\wiki\mobs\mobs.css`
- Create: `C:\Users\ASUS\.gemini\antigravity\scratch\amorfati.github.io\wiki\mobs\mobs.js`
- Modify: `C:\Users\ASUS\.gemini\antigravity\scratch\amorfati.github.io\wiki\assets\app.js`
- Modify: `C:\Users\ASUS\.gemini\antigravity\scratch\amorfati.github.io\assets\js\site-shell.js`
- Modify: `C:\Users\ASUS\.gemini\antigravity\scratch\amorfati.github.io\locales\id.json`
- Modify: `C:\Users\ASUS\.gemini\antigravity\scratch\amorfati.github.io\locales\en.json`
- Modify: `C:\Users\ASUS\.gemini\antigravity\scratch\amorfati.github.io\wiki\data\server-data.json`
- Modify: `C:\Users\ASUS\.gemini\antigravity\scratch\amorfati.github.io\wiki\data\server-data.en.json`
- Modify: `C:\Users\ASUS\.gemini\antigravity\scratch\amorfati.github.io\wiki\datapacks\data\datapacks-db.json`
- Modify: `C:\Users\ASUS\.gemini\antigravity\scratch\amorfati.github.io\wiki\scripts\sync-docs.mjs`
- Modify: `C:\Users\ASUS\.gemini\antigravity\scratch\amorfati.github.io\wiki\scripts\verify-i18n.mjs`

- [ ] **Step 1: Extend `verify-i18n.mjs` and `sync-docs.mjs` first (verification harness)**
  Add `'wiki/mobs/index.html'` to `HTML_FILES`, `'wiki/mobs/mobs.js'` to JS `tr()` scan, `wiki/mobs/data/mobs-db.json` + `mobs-db.js` parity & EN leak checks inside `verify-i18n.mjs`, and `mobs-db.json -> mobs-db.js` bundling inside `sync-docs.mjs`.
  Run `node wiki/scripts/verify-i18n.mjs` before creating `wiki/mobs/index.html` to confirm it catches missing files/keys as expected.
- [ ] **Step 2: Create `wiki/mobs/index.html`, `mobs.css`, and `mobs.js`**
  Implement responsive deep-ocean layout, KPI cards, global spawn-rules grid, search + Category/Dimension dropdowns, Expand/Collapse All, quick jump chips, and live language switching (`amorfati:langchange`).
- [ ] **Step 3: Wire navigation & locale keys + sync existing Wiki facts**
  Add `wiki.extraMobsLabel`, `footer.mobs`, `meta.mobs.*`, and `mobs.*` keys symmetrically in `locales/id.json` & `locales/en.json`; add sidebar item `MB | Mobs & Spawn Rules` in `wiki/assets/app.js` and footer link in `assets/js/site-shell.js`; update `07-dungeon-boss` in `server-data.json` & `server-data.en.json` (`Ender Dragon` single-hit cap `85.0` -> `240.0`, add banner/link to `mobs/`, update spawner-limits status); fix `free-elite-shrines` stale `60.000 HP` note in `datapacks-db.json` (and regenerate `datapacks-db.js`).
- [ ] **Step 4: Run `sync-docs.mjs` and `verify-i18n.mjs` + fix any warnings/failures**
  Run `node wiki/scripts/sync-docs.mjs` then `node wiki/scripts/verify-i18n.mjs`.
  Expected: `ALL HARD i18n VERIFICATION CHECKS PASSED!` with 0 failures and 0 unintended EN-leak warnings.

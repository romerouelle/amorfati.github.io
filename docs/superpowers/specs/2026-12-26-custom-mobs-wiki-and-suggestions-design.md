# Design: Custom Mobs & Spawn Rules Wiki Encyclopedia + Spreadsheet Suggestion Support

**Date:** 2026-12-26
**Author:** Antigravity (approved approach: Wiki Option A, Spreadsheet Option A)
**Targets:**
- Website / Wiki: `C:\Users\ASUS\.gemini\antigravity\scratch\amorfati.github.io`
- Bug Tracker Spreadsheet: Live Google Sheet `18lC6Qz-nheFgdSzlYslO2Qj8BdxyM3D6xnxk_7_t8NU` (`ᴀᴍᴏʀꜰᴀᴛɪ ʙᴜɢ ʀᴇᴘᴏʀᴛ`) + Local generator `build_bug_tracker.mjs`

---

## 1. Intent & Why

Players on AMORFATI cross-play (Java & Bedrock) need an accurate, searchable reference for every custom mob, boss tier, dimension rule, natural spawn condition, cooldown, drop table, and spawner/farm cap so they know where bosses appear and how difficulty scales without guessing. At the same time, the public Bug Report spreadsheet needs a clean way for players to submit **feature/gameplay suggestions (`Saran`)** alongside bugs, counted on the staff summary dashboard without weakening the 2-layer sheet protections or disturbing existing bug submissions (`BUG-001` by `KreonZer0`).

---

## 2. Goals, Non-Goals & Constraints

### Goals
- Publish a bilingual (`ID` & `EN`) **Custom Mobs & Spawn Rules Encyclopedia** at `wiki/mobs/` matching AMORFATI's visual tokens (`#102A43`, `#173F5F`, `#55C7D9`, `#D9A441`, `#F3EBDD`, `#9274C8`) and the existing `wiki/enchantments/` + `wiki/datapacks/` architecture.
- Link `wiki/mobs/` from the main Wiki sidebar, global footer, and section `07-dungeon-boss`, and fix stale HP/damage discrepancies in `07-dungeon-boss` (`max-single-hit-damage` `85.0` -> `240.0`) and `datapacks-db` (`free-elite-shrines` updated from `60.000` to live `700k / 450k–650k / 350k / 100k`).
- Add integrated **`Saran / Masukan Fitur`** support (Option A) inside the live Google Sheet `18lC6Qz-nheFgdSzlYslO2Qj8BdxyM3D6xnxk_7_t8NU` and sync local generator/docs.

### Non-Goals
- Do **not** alter live server plugin configs, spawns, HP, or balance.
- Do **not** commit or push `amorfati.github.io` unless explicitly instructed.
- Do **not** rewrite existing row `BUG-001` (`KreonZer0`) or remove Rakha's WA contact (`+62 857-2706-1545`) in `LAPORAN BUG PLAYER!A2`.
- Do **not** weaken or remove the 2-layer strict `rakzzpanzer@gmail.com` protections (`warningOnly: false`).

### Constraints (Verified Ground Truth Only)
- Every number, biome, world, percentage, cooldown, and boss tier on the Wiki comes strictly from verified `AmorfatiCore` modules and live server configs read on 2026-12-26 (`MythicMobs`, `LevelledMobs`, `InfernalMobsPlus`, `EliteMobs`, `AmorfatiCore/config.yml`).
- MythicMobs custom bosses without `RandomSpawns` (`TidebreakerLeviathanBoss`, `TempestArchonBoss`, `NetherSovereignBoss`, `AmberColossusBoss`, `AbyssalWardenBoss`) are documented honestly as summon/event bosses (`/amorfati boss summon`), while `SkeletonKing` (`0.1%`) and `SkeletalKnight` (`0.8%`) document their exact `ExampleRandomSpawns.yml` spawn rules.
- Google Sheets formulas use `id_ID` semicolon syntax internally (`;` on API / Excel-compatible conversion) and narrow range updates (`raw-batch` / `data-validation` / `protect`).

---

## 3. Approaches Considered & Chosen

### Wiki Custom Mobs & Spawn Rules
- **Chosen — Option A (`wiki/mobs/` Encyclopedia + `07-dungeon-boss` sync):** Dedicated interactive page with search, category & dimension filters, KPI strip, spawn rules overview, and expandable bilingual cards, aligned with `wiki/enchantments/` and `wiki/datapacks/`.
- **Rejected — Option B (Inline `07-dungeon-boss` only):** Adding all 7+ boss tiers, Shrine archetypes, 8 EliteMobs customspawns, InfernalMobsPlus, LevelledMobs, and Ecosystem rules inside one prose/table section clutters the main Wiki SPA and lacks category/dimension filtering.

### Spreadsheet Suggestion Option
- **Chosen — Option A (Integrated in `LAPORAN BUG PLAYER` + `RINGKASAN STATUS`):** Keeps one single player entry workflow while cleanly distinguishing bugs (`BUG-xxx`) from suggestions (`SRN-xxx`), adding dedicated suggestion dropdown values, cyan/green conditional colors, and dashboard counters.
- **Rejected — Option B (Separate Tab 4):** Splits player attention across multiple input tabs and requires separate Google Form wiring, though it remains easy to add later if volume explodes.

---

## 4. Architecture & Detailed Design

### Part 1 — Wiki `wiki/mobs/` (`amorfati.github.io`)
1. **Data Layer (`wiki/mobs/data/mobs-db.json` + `mobs-db.js`):**
   - `meta`: verified audit date (`2026-12-26`), server version (`Paper 26.3`), category counts, source summary.
   - `spawnRulesOverview` (ID + EN):
     - **Spawner & Farm Limits:** `spawner-limits.enabled: false` (spawner kecepatan normal), tetapi spawner pindahan `1.0x` XP, `0` bonus loot, `0` MMR, `doSpawnersSpawnEliteMobs: false`; farm limiter `LevelledMobs` (`15` death/chunk across `5` adjacent chunks -> `10m` cooldown); `alonso-mmr` chunk cap (`20` soft / `40` hard; passive `8` / `15`).
     - **World Whitelist & Safe Regions:** `pvp_arenas` & `fishing` (Lobby) nonaktif untuk EliteMobs & Legendary natural spawns; spawn/gacha dilindungi.
     - **Adaptive Ecosystem & Strong Combat Mobs:** Overworld `20–10.000` HP (`1.00x` speed, cap `44.0` hit), Nether `3.0x` base min `60` HP (`1.20x` speed, cap `65.0` hit + explicit max HP per spesies), The End Enderman `40–180` HP (`1.00x` speed), plus aturan Strong Mob (`>= 1/3` s/d `45%` HP maksimal pemain).
     - **Single-Pipeline Anti-Stacking:** Hierarki ketat `MythicMob > EliteMob > InfernalMob > LevelledMob > CustomMob > Vanilla` untuk statistik maupun MMR (`min 20` s/d `500.000`).
   - `entries` across **6 categories**:
     1. `legendary` (`Blue Dragon` 700k, `Zelvadia` 100k, `Stormrake Wyvern` 100k — lengkap dengan 9 biome pegunungan, cooldown 180s/300s, global cap 4/3, badai petir 15s debounce & 45s post-storm despawn).
     2. `mythic` (`TidebreakerLeviathanBoss` 700k, `TempestArchonBoss` 600k, `NetherSovereignBoss` 550k, `AmberColossusBoss` 450k, `AbyssalWardenBoss` 350k, `SkeletonKing` 100k, `SkeletalKnight` 25k — lengkap dengan skill, equipment, drop table, MMR, serta status spawn summon vs RandomSpawn `0.1%` / `0.8%`).
     3. `shrines` (`BB_Flagship_Grasslands_Boss` 700k, `50 Shrine Minibosses` 450k–650k across 8 arena archetypes × 6 biome themes, `Modular Dungeon Flesh Egg p1–p3` 350k, `Named World/Pack Bosses` 100k: `debt_collector`, `snoopy`, `crooked_tommy`, `diggs_tommy`, `gloomlight_tommy`).
     4. `elitemobs` (Natural Elite Spawns `10%` rate, Level Cap `120`, 8 active `customspawns/*.yml` rules including `ocean_spawn`, `full_moon`, `dead_moon`, `nether_spawn`, `the_end_surface`, plus Action/Timed events cooldown `4m`, Natural HP floor `500` & `1.85x` cap `35k`).
     5. `infernal` (`InfernalMobsPlus`: Tier 1 `5%` & Tier 2 `Super Infernal 0.01%`, `7` allowed entity types, kategori Small `10k+` / Medium `25k+` / Strong `50k–100k` / Warden `250k+`, loot Emerald/Diamond/Netherite Scrap, power Windstep `12%`).
     6. `levelled-apex` (`LevelledMobs Lv 1–100` distance/Y/skill scaling + Nether `Y 100..60` + End `buffer 1000` + `VanillaMobs.yml` Mythic override disabled note; plus **Apex Vanilla Bosses**: `Ender Dragon` 1M HP [The End locked], `Wither` 500k–700k HP, `Warden` 250k–450k HP).
2. **UI & Navigation (`wiki/mobs/index.html`, `mobs.css`, `mobs.js`):**
   - Responsive dark-ocean hero, KPI strip, spawn-rules quick guide cards, sticky search bar + Category & Dimension `<select>` filters + Expand/Collapse controls, bilingual rendering listening to `amorfati:langchange`.
   - Navigation wiring in `wiki/assets/app.js`, `assets/js/site-shell.js` (footer link), `locales/id.json` & `locales/en.json`.
   - Sync fixes in `wiki/data/server-data.json`, `wiki/data/server-data.en.json`, and `wiki/datapacks/data/datapacks-db.json` + bundle rebuild via `sync-docs.mjs` and strict check via extended `verify-i18n.mjs`.

### Part 2 — Google Sheets Option A (`18lC6Qz-nheFgdSzlYslO2Qj8BdxyM3D6xnxk_7_t8NU`)
1. **Tab 1 (`BACA DULU & BUG WAJAR`):**
   - Update steps text subtly (`Langkah 2–3`) so players know they can submit both bugs and **`Saran / Masukan Fitur`** in Tab 2 (`Kategori: Saran / Masukan Fitur`, `Prioritas: Saran / Usulan Baru`, screenshot/koordinat optional for ideas).
2. **Tab 2 (`LAPORAN BUG PLAYER`, preserving Row 6 `BUG-001 / KreonZer0` untouched!):**
   - **Headers (`A1:M3`):**
     - `A1`: `AMORFATI — FORMULIR LAPORAN BUG & SARAN PLAYER (ISI MULAI BARIS 6  |  JANGAN UBAH CONTOH & AREA STAFF)`
     - `A2`: `AREA PENGISIAN PLAYER  •  ID Otomatis (BUG/SRN) terisi saat Username diisi). Tidak Jelas? Hubungi +62 857-2706-1545 (Rakha)`
     - `A3..M3`: `ID Laporan`, `Tanggal`, `Username / Gamertag`, `Platform`, `Kategori (Bug / Saran)`, `Dampak / Prioritas`, `World & Koordinat (Opsional u/ Saran)`, `Deskripsi Bug / Saran`, `Langkah Kejadian / Detail Saran`, `Link Bukti / Referensi (Opsional)`, `Status`, `Ditangani Oleh`, `Catatan Dev`.
   - **Dynamic ID Formula (`A6:A205`):**
     - `=IF(C{r}="";"";(IF(E{r}="Saran / Masukan Fitur";"SRN-";"BUG-"))&TEXT(ROW()-5;"000"))`
     - Preserves `BUG-001` for Row 6 (`KreonZer0`) while auto-tagging suggestions as `SRN-xxx`.
   - **Updated Data Validations (`D6:D205`, `E6:E205`, `F6:F205`, `K6:K205`):**
     - `Platform` (`D`): `Java`, `Bedrock`, `Semua Platform`
     - `Kategori` (`E`): `Boss & Mob`, `Skill & ValhallaMMO`, `Ekonomi / Shop / AH`, `Item & Texture/Model`, `Map & World`, `Lag & Koneksi`, `Saran / Masukan Fitur`, `Lainnya`
     - `Dampak / Prioritas` (`F`): `Kecil / Visual`, `Sedang / Mengganggu`, `Parah / Game-Breaking`, `Saran / Usulan Baru`
     - `Status` (`K`): `Menunggu Dicek`, `Sedang Dikerjakan`, `Sudah Di-Fix`, `Wajar / Tidak Bisa Di-Fix`, `Duplikat`, `Butuh Info Tambahan`, `Saran Diterima`, `Sudah Diterapkan`
   - **Conditional Formatting:** Add styling rules for `Saran / Masukan Fitur` (`E6:E205`), `Saran / Usulan Baru` (`F6:F205`), `Saran Diterima` & `Sudah Diterapkan` (`K6:K205`).
3. **Tab 3 (`RINGKASAN STATUS`):**
   - Update title to `AMORFATI — DASHBOARD RINGKASAN BUG & SARAN (OTOMATIS)`.
   - Re-layout cleanly without overlapping sections:
     - Row 4–5 KPI cards (6 cards): `Total Masuk`, `Menunggu Dicek`, `Sedang Dikerjakan`, `Selesai (Fix / Terap)`, `Total Saran Masuk` (`COUNTIF` on `E6:E205 = "Saran / Masukan Fitur"`), `Parah (Belum Selesai)`.
     - `RINGKASAN PER STATUS` (`A7:C17` — 8 statuses + `Belum Berstatus`).
     - `RINGKASAN PER KATEGORI` (`D7:F16` — all 8 categories incl. `Saran / Masukan Fitur`).
     - `RINGKASAN PER PLATFORM` (`A19:C23` — `Java`, `Bedrock`, `Semua Platform`).
     - `RINGKASAN PER DAMPAK / PRIORITAS` (`D19:F24` — 4 items incl. `Saran / Usulan Baru`).
     - Footer note shifted to Row `26`.
4. **Protections & Local Artifacts:**
   - Verify all 9 `protectedRanges` remain intact with `warningOnly: false` and `editors: ["rakzzpanzer@gmail.com"]` (re-verify via `gsheets readonly info --json` + visual PNG export!).
   - Sync [build_bug_tracker.mjs](file:///C:/Users/ASUS/.gemini/antigravity/brain/cdf83cb3-74d7-4b96-b30f-54481d469d37/scratch/xlsx_tools/build_bug_tracker.mjs), regenerate local `.xlsx`, and update [PANDUAN_GOOGLE_SHEETS.md](file:///C:/Users/ASUS/.gemini/antigravity/scratch/amorfati-bug-tracker/PANDUAN_GOOGLE_SHEETS.md) + [ANNOUNCEMENT_BUG_REPORT_DISCORD.md](file:///C:/Users/ASUS/.gemini/antigravity/scratch/amorfati-bug-tracker/ANNOUNCEMENT_BUG_REPORT_DISCORD.md).

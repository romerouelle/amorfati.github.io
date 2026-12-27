window.AMORFATI_MOBS_DB = {
  "meta": {
    "version": "1.2.0",
    "updatedAt": "2026-12-27",
    "serverVersion": "Paper 26.3",
    "totalEntries": 20,
    "categoriesCount": 6,
    "spawnRulesCount": 6
  },
  "spawnRules": [
    {
      "slug": "worlds-and-safezones",
      "category": "worlds",
      "dimension": "multi",
      "badge": {
        "id": "WILAYAH & SAFE ZONE",
        "en": "WORLDS & SAFE ZONES"
      },
      "id": {
        "title": "Whitelist Dimensi & Zona Aman",
        "summary": "Seluruh boss (termasuk Ancient Blue Dragon & 5 MythicMobs World Boss) spawn alami di dunia survival aktif; Lobby & PvP bebas mob.",
        "details": "ValidWorlds EliteMobs mengaktifkan world (Overworld), world_nether, dan world_the_end (saat ini The End masih dikunci sementara oleh DimensionalLock), sedangkan pvp_arenas dan fishing (Lobby Pelabuhan) disetel nonaktif. Seluruh 6 World Boss (Ancient Blue Dragon, Tidebreaker Leviathan, Tempest Archon, Nether Sovereign, Amber Colossus, Abyssal Warden) spawn alami terkontrol di world atau world_nether dengan proteksi penuh: jarak >= 250 blok dari spawn world, bebas klaim GriefPrevention, bebas region Spawn/Gacha/Arena, skip pemain AFK, dan despawn bersih 180 detik jika ditinggalkan."
      },
      "en": {
        "title": "Dimension Whitelist & Safe Zones",
        "summary": "All world bosses (including Ancient Blue Dragon and 5 MythicMobs bosses) spawn naturally in survival worlds; Lobby Harbor and PvP arenas stay mob-free.",
        "details": "EliteMobs ValidWorlds enables world (Overworld), world_nether, and world_the_end (The End remains temporarily gated behind DimensionalLock), while pvp_arenas and fishing (Harbor Lobby) are disabled. All 6 World Bosses (Ancient Blue Dragon, Tidebreaker Leviathan, Tempest Archon, Nether Sovereign, Amber Colossus, Abyssal Warden) spawn naturally inside world or world_nether with strict safeguards: >= 250 blocks from world spawn, outside GriefPrevention claims, outside Spawn/Gacha/Arena regions, AFK players excluded, and clean 180s idle despawn."
      }
    },
    {
      "slug": "spawner-rules",
      "category": "spawners",
      "dimension": "multi",
      "badge": {
        "id": "ATURAN SPAWNER",
        "en": "SPAWNER RULES"
      },
      "id": {
        "title": "Spawner Normal Tanpa Batas vs Spawner Pindahan",
        "summary": "Batas jumlah spawner per radius telah dihapus, tetapi spawner yang dipindahkan tetap terkunci agar tidak dieksploitasi.",
        "details": "spawner-limits.enabled bernilai false di server live sehingga seluruh spawner berjalan pada kecepatan vanilla normal. Namun melalui SpawnerTrackerModule, mob yang berasal dari spawner pindahan dikunci pada 1,0× EXP, 0 bonus loot, 0 MMR AlonsoLeagues (replaced-spawner-multiplier: 0.0), tidak menjadi Infernal/Strong Mob, dan doSpawnersSpawnEliteMobs bernilai false."
      },
      "en": {
        "title": "Unrestricted Normal Spawners vs Relocated Spawners",
        "summary": "Radius spawner caps are disabled, while relocated Silk-Touched spawners stay locked against progression exploits.",
        "details": "spawner-limits.enabled is set to false live so spawners operate at normal vanilla cadence. However, SpawnerTrackerModule locks mobs from relocated spawners to 1.0x EXP, 0 bonus loot, 0 AlonsoLeagues MMR (replaced-spawner-multiplier: 0.0), no Infernal/Strong Mob upgrades, and doSpawnersSpawnEliteMobs remains false."
      }
    },
    {
      "slug": "chunk-farm-limits",
      "category": "anti-farm",
      "dimension": "multi",
      "badge": {
        "id": "ANTI-FARM CHUNK",
        "en": "CHUNK FARM LIMITS"
      },
      "id": {
        "title": "Batas Kill Per Chunk (MMR & Farm Limiter)",
        "summary": "Batas 25 hostile mob / cooldown 10 menit per UUID, penalti Chief+ -80% MMR, plus batas chunk anti-grinder.",
        "details": "AlonsoLeagues menerapkan batas per-player (UUID) maksimal 25 hostile/levelled/infernal/normal-elite mob sebelum cooldown MMR 10 menit (tersimpan persisten; Boss & mob pasif bebas limit, EXP/loot tetap berjalan). Mulai rank Chief V (330.000+ poin) hingga Conqueror, MMR dari kill mob berkurang 80% (× 0,20). Selain itu, batas chunk anti-grinder tetap aktif (soft-cap 20 / hard-cap 40; pasif 8/15; LevelledMobs limiter 15 kematian/5 chunk)."
      },
      "en": {
        "title": "Per-Chunk Kill Limits (MMR & Farm Limiter)",
        "summary": "Per-UUID 25 hostile-mob / 10-minute MMR cooldown, Chief+ -80% MMR scaling, plus per-chunk farm limits.",
        "details": "AlonsoLeagues enforces a persistent per-UUID limit of 25 hostile/levelled/infernal/normal-elite kills before a 10-minute MMR cooldown (Bosses and passive mobs are exempt; XP/loot stay active). Starting at Chief V (330,000+ points) through Conqueror, mob-kill MMR is reduced by 80% (× 0.20). Chunk anti-farm limits remain active (soft-cap 20 / hard-cap 40; passive 8/15; LevelledMobs 15-kill limiter)."
      }
    },
    {
      "slug": "adaptive-ecosystem",
      "category": "scaling",
      "dimension": "multi",
      "badge": {
        "id": "ADAPTIVE ECOSYSTEM",
        "en": "ADAPTIVE ECOSYSTEM"
      },
      "id": {
        "title": "Skala Target Adaptif & Ancaman Nether 3×",
        "summary": "Statistik mob menyesuaikan skor pemain yang ditarget (radius 48 blok) tanpa double-scaling antar plugin.",
        "details": "MobEcosystem membaca skor target (batas puncak Top Player 1,50×, cooldown switch 3 detik, anti-cheese lock 20 detik). Di Overworld mob berskala 20–10.000 HP, kecepatan terkunci 1,00× vanilla, max hit 44,0. Di Nether wajib 3,0× base HP/Damage/Ability (min 60 HP, kecepatan 1,20×, max hit 65,0, dengan cap spesies eksplisit hingga Piglin Brute 5.500 HP). Enderman khusus The End dibatasi 40–180 HP dan kecepatan 1,00×."
      },
      "en": {
        "title": "Adaptive Target Scaling & Nether 3x Threat",
        "summary": "Mob stats follow the engaged player's progression score (48-block scan) through one unified pipeline without double scaling.",
        "details": "MobEcosystem evaluates target profiles (Top Player cap 1.50x, 3s retarget cooldown, 20s anti-cheese lock). Overworld mobs span 20–10,000 HP at locked 1.00x vanilla speed (single-hit cap 44.0). Nether enforces 3.0x base HP/Damage/Ability (min 60 HP, 1.20x speed, single-hit cap 65.0, plus explicit species caps up to 5,500 HP Piglin Brute). Endermen inside The End are scoped to 40–180 HP at 1.00x speed."
      }
    },
    {
      "slug": "strong-combat-mobs",
      "category": "combat",
      "dimension": "multi",
      "badge": {
        "id": "STRONG MOB 1/3 HP",
        "en": "STRONG MOB 1/3 HP"
      },
      "id": {
        "title": "Aturan Serangan Strong Mob (>= 1/3 HP Pemain)",
        "summary": "Mob kuat tertentu dikalibrasi agar serangannya tetap terasa mematikan hingga endgame.",
        "details": "Daftar Strong Combat Mob (Piglin Brute, Ravager, Vindicator, Evoker, Hoglin, Zoglin, Wither Skeleton, Elder Guardian, Iron Golem, dan Enderman di luar The End) dikalibrasi setelah mitigasi armor menjadi minimal 1/3 (33,3%) hingga 45% Max HP pemain per hit. Elite Mob Lv >= 25 (1/3–45%), Infernal Strong/Medium (1/3–44%), dan Super Infernal (35%–48%) mengikuti aturan serupa."
      },
      "en": {
        "title": "Strong Mob Strike Calibration (>= 1/3 Player HP)",
        "summary": "Heavy hitters retain lethal impact across high-defense endgame armor.",
        "details": "Designated Strong Combat Mobs (Piglin Brute, Ravager, Vindicator, Evoker, Hoglin, Zoglin, Wither Skeleton, Elder Guardian, Iron Golem, and non-End Enderman) calibrate post-mitigation damage to 1/3 (33.3%) up to 45% of the target player's Max HP per strike. Elite Mobs Lv >= 25 (1/3–45%), Strong/Medium Infernals (1/3–44%), and Super Infernals (35%–48%) follow tuned tiers."
      }
    },
    {
      "slug": "priority-hierarchy",
      "category": "priority",
      "dimension": "multi",
      "badge": {
        "id": "PRIORITAS TUNGGAL",
        "en": "SINGLE PRIORITY"
      },
      "id": {
        "title": "Hierarki Deteksi Anti-Hitung-Ganda",
        "summary": "Setiap mob hanya diproses oleh satu tier tertinggi (Priority 0 Legendary) untuk stats & MMR (20–500.000).",
        "details": "Urutan prioritas resmi di AmorfatiCore (fix BUG-006): Legendary/Apex (Zelvadia, Stormrake Wyvern, Blue Dragon, Ender Dragon, Warden, Wither) > MythicMob > EliteMob > InfernalMob > LevelledMob > CustomMob > VanillaHostile > VanillaPassive. Metadata anti-scaling tidak lagi menimpa MMR Legendary, dan HP Zelvadia/Stormrake dikunci sebelum CreatureSpawnEvent agar kebal override LevelledMobs."
      },
      "en": {
        "title": "Anti-Double-Counting Detection Hierarchy",
        "summary": "Every mob resolves under strictly one authority tier (Priority 0 Legendary) for stats & MMR (20–500,000).",
        "details": "AmorfatiCore authoritative priority (BUG-006 fix): Legendary/Apex (Zelvadia, Stormrake Wyvern, Blue Dragon, Ender Dragon, Warden, Wither) > MythicMob > EliteMob > InfernalMob > LevelledMob > CustomMob > VanillaHostile > VanillaPassive. Anti-scaling metadata never overrides Legendary MMR, and Zelvadia/Stormrake HP is stamped before CreatureSpawnEvent."
      }
    }
  ],
  "mobs": [
    {
      "slug": "blue-dragon",
      "name": "Ancient Blue Dragon",
      "internalId": "amorfati_blue_dragon",
      "category": "legendary",
      "categoryLabel": {
        "id": "Legendary Creatures",
        "en": "Legendary Creatures"
      },
      "dimension": "overworld",
      "dimensionLabel": {
        "id": "Overworld (Es & Laut Dalam)",
        "en": "Overworld (Ice & Deep Ocean)"
      },
      "hpRange": "700.000 HP",
      "mmr": "500.000 MMR",
      "verifiedSource": "AmorfatiCore (LegendaryCreaturesModule) + FMM",
      "id": {
        "summary": "Boss naga samudra berkaliber penuh dengan HP 700.000 dan model 3D FreeMinecraftModels.",
        "stats": "Max HP 700.000 • Armor 28 • Toughness 18 • Hit masuk cap 3.850 • Melee adaptif maks 220,0 • Ice Breath maks 110,0 • Leash Arena 45 blok • Skala final hit 48%–68% HP pemain (Enrage <= 40%: 58%–78%).",
        "spawnRules": "Spawn alami SANGAT LANGKA (peluang 2% per cek) di 7 bioma asal: Deep Ocean, Cold Ocean, Deep Cold Ocean, Frozen Ocean, Deep Frozen Ocean, Frozen Peaks, dan Jagged Peaks (langit terbuka). Dikunci tetap di bioma asalnya (tidak pindah bioma saat mengejar pemain). Cap global 1 ekor, radius area 200 blok, cooldown spawn 15 menit, cooldown kalah 30 menit, >= 250 blok dari spawn world, bebas klaim GriefPrevention & region Spawn/Gacha/Arena, serta despawn 180 detik jika ditinggalkan.",
        "abilities": "Ice Breath berbentuk cone setiap 12 detik yang memberi efek Slowness II serta pembekuan (Freeze ticks), ditambah serangan jarak dekat adaptif terhadap tier pemain target.",
        "dropsAndMmr": "Memberikan 500.000 MMR AlonsoLeagues kepada kontributor sah (setara hadiah MMR tertinggi server).",
        "strategy": "Pertahankan pertarungan tetap di dalam bioma asal dan radius 45 blok agar naga tidak kembali ke titik asal. Siapkan perlindungan dingin/potions, Totem, dan formasi /party.",
        "knownNotes": "Menjadi acuan paritas kekuatan bagi Flagship Shrine Boss dan Tidebreaker Leviathan. Tidak meninggalkan bioma tempat ia muncul secara alami."
      },
      "en": {
        "summary": "Premier oceanic dragon boss at 700,000 HP rendered with a custom FreeMinecraftModels 3D model.",
        "stats": "Max HP 700,000 • Armor 28 • Toughness 18 • Incoming hit cap 3,850 • Adaptive Melee cap 220.0 • Ice Breath cap 110.0 • Arena leash 45 blocks • Calibrated hit 48%–68% player HP (<= 40% Enrage: 58%–78%).",
        "spawnRules": "Rare natural spawn (2% roll per check) across 7 native cold/ocean biomes: Deep Ocean, Cold Ocean, Deep Cold Ocean, Frozen Ocean, Deep Frozen Ocean, Frozen Peaks, and Jagged Peaks under open skies. Strictly tethered to its native biome (will not chase players into other biomes). Global cap 1, 200-block area cap, 15m spawn cooldown, 30m defeat cooldown, >= 250 blocks from world spawn, outside GriefPrevention claims and protected Spawn/Gacha/Arena regions, despawns after 180s idle.",
        "abilities": "Telegraphed Ice Breath cone on a 12-second cooldown inflicting Slowness II and Freeze ticks, paired with target-adaptive melee strikes.",
        "dropsAndMmr": "Awards 500,000 AlonsoLeagues MMR across eligible contributors (top server MMR benchmark).",
        "strategy": "Keep the fight inside the native biome and within the 45-block tether radius so the boss stays engaged. Bring healing, Totems, and a coordinated /party.",
        "knownNotes": "Serves as the flagship HP and damage parity tier for Flagship Shrine and Tidebreaker Leviathan. Naturally spawned dragons stay strictly within their home biome."
      }
    },
    {
      "slug": "stormrake-wyvern",
      "name": "Stormrake Wyvern",
      "internalId": "amorfati_stormrake_wyvern",
      "category": "legendary",
      "categoryLabel": {
        "id": "Legendary Creatures",
        "en": "Legendary Creatures"
      },
      "dimension": "overworld",
      "dimensionLabel": {
        "id": "Pegunungan (Badai Petir)",
        "en": "Mountains (Thunderstorm)"
      },
      "hpRange": "7.000 – 10.000 HP (Swarm 10–20)",
      "mmr": "1.500 MMR / ekor",
      "verifiedSource": "AmorfatiCore (LegendaryCreaturesModule) + FMM",
      "id": {
        "summary": "Wyvern badai petir yang turun dalam kawanan (swarm) 10–20 ekor di pegunungan saat badai guntur aktif.",
        "stats": "Max HP 7.000–10.000 per ekor (dikunci sebelum CreatureSpawnEvent) • Armor 20 • Toughness 12 • Hitbox size 5 • Leash 54 blok • Hit adaptif 18%–26% (spesial 14%–22%) • Non-emissive Ghast carrier.",
        "spawnRules": "Spawn alami berbentuk kawanan 10–20 ekor HANYA di 9 bioma pegunungan SAAT BADAI PETIR (Thunderstorm) aktif melewati debounce 15 detik. Cap global 40 ekor, radius area 120 blok, cooldown spawn 120 detik, cooldown kalah 180 detik. Despawn 45 detik setelah badai reda atau 60 detik tanpa pemain.",
        "abilities": "Lightning Strike jarak hingga 20 blok (peluang 15% per serangan eligible, cooldown 12 detik, nol api/kerusakan claim) dan Electric Shock pada serangan cakar (cooldown 10 detik, Slowness III + Mining Fatigue).",
        "dropsAndMmr": "Memberikan tepat 1.500 MMR AlonsoLeagues per ekor (Priority 0). Rank Chief V+ menerima penyesuaian -80% MMR.",
        "strategy": "Perhatikan lingkaran peringatan petir biru muda (1,2 detik) dan jangan terpojok oleh kawanan 10–20 ekor di tebing sempit.",
        "knownNotes": "Aman terhadap base pemain (tanpa api/hancur blok). Carrier diganti ke Ghast non-emissive agar bebas siluet Phantom."
      },
      "en": {
        "summary": "Tempest wyvern descending in swarms of 10–20 over mountain biomes during active thunderstorms.",
        "stats": "Max HP 7,000–10,000 each (stamped before CreatureSpawnEvent) • Armor 20 • Toughness 12 • Hitbox size 5 • Leash 54 blocks • Adaptive hit 18%–26% (special 14%–22%) • Non-emissive Ghast carrier.",
        "spawnRules": "Natural swarm spawn (10–20 per wave) ONLY in the 9 mountain biomes DURING ACTIVE THUNDERSTORMS past a 15s debounce. Global cap 40, 120-block area cap, 120s spawn cooldown, 180s defeat cooldown. Despawns 45s after storms clear or 60s idle.",
        "abilities": "Targeted Lightning Strike up to 20 blocks (15% roll, 12s CD, zero block/fire/claim damage) plus Electric Shock melee proc (10s CD, Slowness III + Mining Fatigue).",
        "dropsAndMmr": "Awards exactly 1,500 AlonsoLeagues MMR per kill (Priority 0). Chief V+ players receive -80% MMR scaling.",
        "strategy": "Dodge the 1.2s cyan telegraph ring and keep space when engaging a full storm swarm.",
        "knownNotes": "Base-safe by design. Switched to non-emissive Ghast carrier to eliminate phantom silhouettes."
      }
    },
    {
      "slug": "zelvadia",
      "name": "Zelvadia",
      "internalId": "amorfati_zelvadia",
      "category": "legendary",
      "categoryLabel": {
        "id": "Legendary Creatures",
        "en": "Legendary Creatures"
      },
      "dimension": "overworld",
      "dimensionLabel": {
        "id": "Pegunungan (Overworld)",
        "en": "Mountains (Overworld)"
      },
      "hpRange": "5.000 – 8.000 HP (Swarm 10–20)",
      "mmr": "1.000 MMR / ekor",
      "verifiedSource": "AmorfatiCore (LegendaryCreaturesModule) + FMM",
      "id": {
        "summary": "Naga penjaga pegunungan yang menyerang dalam kawanan (swarm) 10–20 ekor di puncak Overworld.",
        "stats": "Max HP 5.000–8.000 per ekor (dikunci sebelum CreatureSpawnEvent agar kebal override, fix BUG-006) • Armor 18 • Toughness 10 • Hitbox size 4 • Leash 48 blok • Skala hit adaptif 15%–24% HP target per ekor • Non-emissive Ghast carrier.",
        "spawnRules": "Spawn alami berbentuk kawanan (10–20 ekor/gelombang) dengan peluang 55% di 9 bioma pegunungan Overworld (Windswept Hills/Gravelly Hills/Forest, Stony/Jagged/Frozen Peaks, Snowy Slopes, Grove, Meadow). Cap global 40 ekor, radius cap area 120 blok, cooldown spawn 120 detik, cooldown kalah 180 detik, despawn 60 detik tanpa pemain atau 90 detik AFK.",
        "abilities": "Serangan cakar udara agresif secara berkelompok di lereng gunung.",
        "dropsAndMmr": "Memberikan tepat 1.000 MMR AlonsoLeagues per ekor (Priority 0 — tidak lagi tertimpa metadata Mythic/Levelled). Bagi rank Chief V+ berlaku penyesuaian -80% MMR.",
        "strategy": "Karena menyerang dalam kawanan 10–20 ekor sekaligus, wajib bawa senjata AoE/Sweeping, Totem, dan formasi /party di medan terbuka.",
        "knownNotes": "BUG-006 (HP & MMR Zelvadia) diperbaiki penuh pada MT 15:30 WIB (27 Des 2026). Carrier Phantom telah diganti Ghast non-emissive agar bebas siluet hijau."
      },
      "en": {
        "summary": "Mountain guardian wyvern attacking in natural swarms of 10–20 across Overworld highlands.",
        "stats": "Max HP 5,000–8,000 each (stamped before CreatureSpawnEvent, BUG-006 fix) • Armor 18 • Toughness 10 • Hitbox size 4 • Leash 48 blocks • Calibrated hit 15%–24% target HP per wyvern • Non-emissive Ghast carrier.",
        "spawnRules": "Natural swarm spawn (10–20 per wave, 55% roll) inside the 9 Overworld mountain biomes. Global cap 40, 120-block area cap, 120s spawn cooldown, 180s defeat cooldown, 60s idle / 90s AFK despawn.",
        "abilities": "Coordinated aerial claw strikes across steep ridge terrain.",
        "dropsAndMmr": "Awards exactly 1,000 AlonsoLeagues MMR per kill (Priority 0 override). Chief V+ players receive the -80% high-rank MMR multiplier.",
        "strategy": "Bring AoE/Sweeping weapons, Totems, and /party backup when facing a full 10–20 swarm.",
        "knownNotes": "BUG-006 (Zelvadia HP & MMR mismatch) fixed in MT 15:30 WIB (Dec 27, 2026). Phantom carrier replaced with non-emissive Ghast."
      }
    },
    {
      "slug": "tidebreaker-leviathan",
      "name": "Tidebreaker Leviathan",
      "internalId": "TidebreakerLeviathanBoss (amorfati_deepcoil_leviathan)",
      "category": "mythic",
      "categoryLabel": {
        "id": "MythicMobs Bosses",
        "en": "MythicMobs Bosses"
      },
      "dimension": "overworld",
      "dimensionLabel": {
        "id": "Overworld (Laut Dalam)",
        "en": "Overworld (Deep Ocean)"
      },
      "hpRange": "700.000 HP",
      "mmr": "500.000 MMR",
      "verifiedSource": "MythicMobs (amorfati_bosses.yml) + MythicBossModelBridgeModule",
      "id": {
        "summary": "Boss MythicMobs terkuat berwujud Leviathan samudra dalam dengan model 3D amorfati_deepcoil_leviathan.",
        "stats": "Max HP 700.000 • Base Damage 120 • Armor 28 • Toughness 18 • KBRes 0,90 • FollowRange 54 • Entity Scale 1,60× • BossBar Ungu (Range 64) • Hit final 48%–68% HP (Enrage <= 40%: 58%–78%).",
        "spawnRules": "Spawn alami terkontrol (peluang 6% per cek 10 detik) di permukaan laut terbuka pada bioma Deep Ocean, Deep Cold Ocean, Deep Lukewarm Ocean, dan Deep Frozen Ocean. Cap global 1 ekor, radius area 180 blok, cooldown spawn 10 menit, cooldown kalah 20 menit, >= 250 blok dari spawn world, bebas klaim GriefPrevention & safezone, serta despawn 180 detik jika ditinggalkan.",
        "abilities": "AmorfatiAbyssalMaelstrom (tarikan pusaran radius 18 blok + 68 damage radius 8), AmorfatiRiptideSurge (terjangan 80 damage), AmorfatiDrownPrison (Slowness + Mining Fatigue + 42 damage radius 14), AmorfatiMaelstromWrath (buff Speed + lemparan area).",
        "dropsAndMmr": "Drop Table amorfati_leviathan_drops: Netherite Ingot 2–3 (100%), Heart of the Sea 1–2 (100%), Nautilus Shell 4–8 (100%), Echo Shard 6–12 (100%), Enchanted Golden Apple 2 (80%). Hadiah: 500.000 MMR.",
        "strategy": "Pertarungan wajib membawa /party, efek tahan air/mobilitas, dan healing karena kombinasi tarikan Maelstrom + Riptide sangat mematikan di fase Enrage <= 40%.",
        "knownNotes": "Paritas penuh dengan Ancient Blue Dragon (700k HP)."
      },
      "en": {
        "summary": "Apex MythicMobs boss forged as a deep-sea Leviathan using 3D model amorfati_deepcoil_leviathan.",
        "stats": "Max HP 700,000 • Base Damage 120 • Armor 28 • Toughness 18 • KBRes 0.90 • FollowRange 54 • Entity Scale 1.60x • Purple BossBar (Range 64) • Calibrated hit 48%–68% HP (<= 40% Enrage: 58%–78%).",
        "spawnRules": "Controlled natural spawn (6% roll per 10s check) on open water surfaces across Deep Ocean, Deep Cold Ocean, Deep Lukewarm Ocean, and Deep Frozen Ocean. Global cap 1, 180-block area cap, 10m spawn cooldown, 20m defeat cooldown, >= 250 blocks from world spawn, outside GriefPrevention claims and safe zones, despawns after 180s idle.",
        "abilities": "AmorfatiAbyssalMaelstrom (18-block vortex pull + 68 damage in 8 blocks), AmorfatiRiptideSurge (80 damage leap), AmorfatiDrownPrison (Slowness + Mining Fatigue + 42 damage in 14 blocks), AmorfatiMaelstromWrath (Speed self-buff + knock-up).",
        "dropsAndMmr": "Drop table amorfati_leviathan_drops: Netherite Ingot 2–3 (100%), Heart of the Sea 1–2 (100%), Nautilus Shell 4–8 (100%), Echo Shard 6–12 (100%), Enchanted Golden Apple 2 (80%). Reward: 500,000 MMR.",
        "strategy": "Requires a full /party, strong burst sustain, and crowd-control recovery when Maelstrom pulls players under 40% Enrage.",
        "knownNotes": "Matches Ancient Blue Dragon's 700k HP apex tier."
      }
    },
    {
      "slug": "tempest-archon",
      "name": "Tempest Archon",
      "internalId": "TempestArchonBoss (amorfati_tempest_magus)",
      "category": "mythic",
      "categoryLabel": {
        "id": "MythicMobs Bosses",
        "en": "MythicMobs Bosses"
      },
      "dimension": "overworld",
      "dimensionLabel": {
        "id": "Overworld (Puncak & Badai)",
        "en": "Overworld (Peaks & Storms)"
      },
      "hpRange": "600.000 HP",
      "mmr": "425.000 MMR",
      "verifiedSource": "MythicMobs (amorfati_bosses.yml) + MythicBossModelBridgeModule",
      "id": {
        "summary": "Boss penyihir badai MythicMobs berbalut model 3D amorfati_tempest_magus dengan serangan petir berantai.",
        "stats": "Max HP 600.000 • Base Damage 105 • Armor 26 • Toughness 16 • KBRes 0,80 • FollowRange 50 • Entity Scale 1,35× • BossBar Putih (Range 60) • Calibrated hit 46%–66% (Enrage 56%–76%).",
        "spawnRules": "Spawn alami terkontrol di Jagged Peaks, Frozen Peaks, Stony Peaks, Windswept Hills/Gravelly Hills/Forest, Snowy Slopes, dan Meadow: peluang 12% saat hujan/badai (3% saat malam cerah). Cap global 2 ekor, radius area 180 blok, cooldown spawn 8 menit, cooldown kalah 15 menit, >= 250 blok dari spawn world, bebas klaim GriefPrevention, serta despawn 180 detik jika ditinggalkan.",
        "abilities": "AmorfatiStormStrike (petir langsung + 62 damage), AmorfatiGaleVortex (hempasan angin radius 10 blok + 50 damage), dan AmorfatiChainLightning (sambaran listrik radius 12 blok, 45 damage).",
        "dropsAndMmr": "Drop Table amorfati_archon_drops: Diamond Block 2–5 (100%), Echo Shard 4–8 (100%), Wind Charge 16–32 (100%), Totem of Undying 1 (70%). Hadiah: 425.000 MMR.",
        "strategy": "Jangan berkerumun terlalu rapat agar Chain Lightning tidak menjatuhkan banyak anggota party sekaligus.",
        "knownNotes": "PreventRandomEquipment dan PreventOtherDrops aktif."
      },
      "en": {
        "summary": "MythicMobs tempest spellcaster boss rendered via 3D model amorfati_tempest_magus with chained lightning.",
        "stats": "Max HP 600,000 • Base Damage 105 • Armor 26 • Toughness 16 • KBRes 0.80 • FollowRange 50 • Entity Scale 1.35x • White BossBar (Range 60) • Calibrated hit 46%–66% (Enrage 56%–76%).",
        "spawnRules": "Controlled natural spawn across Jagged Peaks, Frozen Peaks, Stony Peaks, Windswept Hills/Gravelly Hills/Forest, Snowy Slopes, and Meadow: 12% chance during rain/storms (3% on clear nights). Global cap 2, 180-block area cap, 8m spawn cooldown, 15m defeat cooldown, >= 250 blocks from world spawn, outside GriefPrevention claims, despawns after 180s idle.",
        "abilities": "AmorfatiStormStrike (targeted lightning + 62 damage), AmorfatiGaleVortex (10-block wind knockback + 50 damage), and AmorfatiChainLightning (12-block lightning burst for 45 damage).",
        "dropsAndMmr": "Drop table amorfati_archon_drops: Diamond Block 2–5 (100%), Echo Shard 4–8 (100%), Wind Charge 16–32 (100%), Totem of Undying 1 (70%). Reward: 425,000 MMR.",
        "strategy": "Spread out between vortex cooldowns so Chain Lightning does not hit stacked party members.",
        "knownNotes": "Runs with PreventRandomEquipment and PreventOtherDrops enabled."
      }
    },
    {
      "slug": "nether-sovereign",
      "name": "Nether Sovereign",
      "internalId": "NetherSovereignBoss (Piglin Brute)",
      "category": "mythic",
      "categoryLabel": {
        "id": "MythicMobs Bosses",
        "en": "MythicMobs Bosses"
      },
      "dimension": "nether",
      "dimensionLabel": {
        "id": "The Nether",
        "en": "The Nether"
      },
      "hpRange": "550.000 HP",
      "mmr": "375.000 MMR",
      "verifiedSource": "MythicMobs (amorfati_bosses.yml) + MythicBossModelBridgeModule",
      "id": {
        "summary": "Penguasa Nether berwujud Piglin Brute berskala besar dengan armor Netherite-Emas dan kapak api.",
        "stats": "Max HP 550.000 • Base Damage 95 • Armor 26 • Toughness 16 • KBRes 0,80 • Entity Scale 1,30× • BossBar Merah (Range 58) • PreventZombification aktif • Hit 46%–65% (Enrage 55%–75%).",
        "spawnRules": "Spawn alami terkontrol (peluang 8% per cek 10 detik) di world_nether pada bioma Nether Wastes, Crimson Forest, Basalt Deltas, dan Soul Sand Valley di lantai aman Y 32–119 (bukan lava atau atap bedrock Nether). Cap global 2 ekor, radius area 180 blok, cooldown spawn 8 menit, cooldown kalah 15 menit, >= 250 blok dari spawn, bebas klaim GriefPrevention, serta despawn 180 detik jika ditinggalkan.",
        "abilities": "AmorfatiInfernoCleave (membakar 60 ticks + 65 damage), AmorfatiLavaGeyser (partikel lava + lemparan + 54 damage radius 6), AmorfatiSovereignRoar (buff Strength 6 detik).",
        "dropsAndMmr": "Drop Table amorfati_sovereign_drops: Netherite Ingot 1–2 (85%), Netherite Scrap 3–6 (100%), Blaze Rod 12–24 (100%), Enchanted Golden Apple 1–2 (50%). Hadiah: 375.000 MMR.",
        "strategy": "Gunakan potion Fire Resistance penuh untuk meredam burn Inferno Cleave serta jaga jarak saat Roar mengaktifkan Strength.",
        "knownNotes": "Sengaja mempertahankan wujud asli Piglin Brute berzirah (tidak memakai model FMM tambahan)."
      },
      "en": {
        "summary": "Upscaled Piglin Brute warlord clad in gold-netherite armor and wielding a Netherite Axe.",
        "stats": "Max HP 550,000 • Base Damage 95 • Armor 26 • Toughness 16 • KBRes 0.80 • Entity Scale 1.30x • Red BossBar (Range 58) • PreventZombification active • Hit 46%–65% (Enrage 55%–75%).",
        "spawnRules": "Controlled natural spawn (8% roll per 10s check) inside world_nether across Nether Wastes, Crimson Forest, Basalt Deltas, and Soul Sand Valley on safe solid floors Y 32–119 (never lava or Nether roof). Global cap 2, 180-block area cap, 8m spawn cooldown, 15m defeat cooldown, >= 250 blocks from world spawn, outside GriefPrevention claims, despawns after 180s idle.",
        "abilities": "AmorfatiInfernoCleave (60-tick ignite + 65 damage), AmorfatiLavaGeyser (6-block upward launch + 54 damage), AmorfatiSovereignRoar (6s Strength buff).",
        "dropsAndMmr": "Drop table amorfati_sovereign_drops: Netherite Ingot 1–2 (85%), Netherite Scrap 3–6 (100%), Blaze Rod 12–24 (100%), Enchanted Golden Apple 1–2 (50%). Reward: 375,000 MMR.",
        "strategy": "Maintain permanent Fire Resistance and kite during the Strength Roar window.",
        "knownNotes": "Intentionally retains armored vanilla Piglin Brute visuals (no FMM override assigned)."
      }
    },
    {
      "slug": "amber-colossus",
      "name": "Amber Colossus",
      "internalId": "AmberColossusBoss (amorfati_molten_colossus)",
      "category": "mythic",
      "categoryLabel": {
        "id": "MythicMobs Bosses",
        "en": "MythicMobs Bosses"
      },
      "dimension": "overworld",
      "dimensionLabel": {
        "id": "Overworld (Badlands & Savanna)",
        "en": "Overworld (Badlands & Savanna)"
      },
      "hpRange": "450.000 HP",
      "mmr": "300.000 MMR",
      "verifiedSource": "MythicMobs (amorfati_bosses.yml) + MythicBossModelBridgeModule",
      "id": {
        "summary": "Golem kolosal amber berdaya tahan tinggi dengan model 3D amorfati_molten_colossus.",
        "stats": "Max HP 450.000 • Base Damage 75 • Armor 26 • Toughness 16 • KBRes 0,90 • FollowRange 46 • Entity Scale 1,20× • BossBar Kuning (Range 56) • Hit 45%–63% (Enrage 54%–72%).",
        "spawnRules": "Spawn alami terkontrol (peluang 10% per cek 10 detik) di Badlands, Eroded Badlands, Wooded Badlands, Desert, Savanna, Savanna Plateau, dan Windswept Savanna. Cap global 2 ekor, radius area 180 blok, cooldown spawn 8 menit, cooldown kalah 12 menit, >= 250 blok dari spawn world, bebas klaim GriefPrevention & safezone, serta despawn 180 detik jika ditinggalkan.",
        "abilities": "AmorfatiAmberQuake (ledakan area radius 8 blok + 48 damage), AmorfatiSolarSlam (hantaman target 60 damage), dan AmorfatiMoltenShield (Resistance II selama 5 detik).",
        "dropsAndMmr": "Drop Table amorfati_colossus_drops: Gold Block 4–8 (100%), Netherite Scrap 2–4 (100%), Golden Apple 4–8 (100%), Totem of Undying 1 (45%). Hadiah: 300.000 MMR.",
        "strategy": "Hentikan spam melee saat efek Resistance Molten Shield menyala dan manfaatkan jarak aman saat animasi Quake.",
        "knownNotes": "Menggunakan base IRON_GOLEM tersembunyi tanpa equipment vanilla."
      },
      "en": {
        "summary": "Heavy amber colossus tank rendered with 3D model amorfati_molten_colossus.",
        "stats": "Max HP 450,000 • Base Damage 75 • Armor 26 • Toughness 16 • KBRes 0.90 • FollowRange 46 • Entity Scale 1.20x • Yellow BossBar (Range 56) • Hit 45%–63% (Enrage 54%–72%).",
        "spawnRules": "Controlled natural spawn (10% roll per 10s check) across Badlands, Eroded Badlands, Wooded Badlands, Desert, Savanna, Savanna Plateau, and Windswept Savanna. Global cap 2, 180-block area cap, 8m spawn cooldown, 12m defeat cooldown, >= 250 blocks from world spawn, outside GriefPrevention claims and safe zones, despawns after 180s idle.",
        "abilities": "AmorfatiAmberQuake (8-block shockwave launch + 48 damage), AmorfatiSolarSlam (60-damage heavy strike), and AmorfatiMoltenShield (5s Resistance II buff).",
        "dropsAndMmr": "Drop table amorfati_colossus_drops: Gold Block 4–8 (100%), Netherite Scrap 2–4 (100%), Golden Apple 4–8 (100%), Totem of Undying 1 (45%). Reward: 300,000 MMR.",
        "strategy": "Save burst cooldowns until Molten Shield fades and step outside the 8-block Quake shockwave.",
        "knownNotes": "Backed by an invisible Iron Golem carrier with zero vanilla equipment."
      }
    },
    {
      "slug": "abyssal-warden",
      "name": "Abyssal Warden",
      "internalId": "AbyssalWardenBoss (amorfati_abyssal_sentinel)",
      "category": "mythic",
      "categoryLabel": {
        "id": "MythicMobs Bosses",
        "en": "MythicMobs Bosses"
      },
      "dimension": "overworld",
      "dimensionLabel": {
        "id": "Overworld (Deep Dark & Malam)",
        "en": "Overworld (Deep Dark & Night)"
      },
      "hpRange": "350.000 HP",
      "mmr": "225.000 MMR",
      "verifiedSource": "MythicMobs (amorfati_bosses.yml) + MythicBossModelBridgeModule",
      "id": {
        "summary": "Sentinel penjaga abyssal dengan kemampuan tarikan gravitasi air dan model 3D amorfati_abyssal_sentinel.",
        "stats": "Max HP 350.000 • Base Damage 60 • Armor 24 • Toughness 14 • KBRes 0,75 • FollowRange 44 • Entity Scale 1,30× • BossBar Biru (Range 52) • Hit 44%–60% (Enrage 52%–68%).",
        "spawnRules": "Spawn alami terkontrol (peluang 12% per cek 10 detik) kapan saja di Deep Dark, atau malam hari (13.000–23.000 ticks) di Swamp, Mangrove Swamp, Ocean, Deep Ocean, Cold Ocean, dan Deep Cold Ocean. Cap global 2 ekor, radius area 180 blok, cooldown spawn 6 menit, cooldown kalah 10 menit, >= 250 blok dari spawn world, bebas klaim GriefPrevention & safezone, serta despawn 180 detik jika ditinggalkan.",
        "abilities": "AmorfatiWardenPull (tarik pemain radius 18 blok + 35 damage), AmorfatiDepthCrusher (serangan kritis 52 damage), AmorfatiBrineNova (peluang 20% saat terpukul melempar pemain radius 6 + 40 damage).",
        "dropsAndMmr": "Drop Table amorfati_warden_drops: Diamond 8–16 (100%), Echo Shard 2–5 (100%), Heart of the Sea 1 (50%), Netherite Scrap 1–3 (75%), Enchanted Golden Apple 1 (35%). Hadiah: 225.000 MMR.",
        "strategy": "Jangan selalu menyerang terus-menerus di jarak ultra-dekat karena Brine Nova aktif ketika boss menerima damage.",
        "knownNotes": "Menggunakan base WITHER_SKELETON tersembunyi di balik model sentinel."
      },
      "en": {
        "summary": "Abyssal sentinel boss featuring water vortex pulls and 3D model amorfati_abyssal_sentinel.",
        "stats": "Max HP 350,000 • Base Damage 60 • Armor 24 • Toughness 14 • KBRes 0.75 • FollowRange 44 • Entity Scale 1.30x • Blue BossBar (Range 52) • Hit 44%–60% (Enrage 52%–68%).",
        "spawnRules": "Controlled natural spawn (12% roll per 10s check) anytime in Deep Dark, or at night (13,000–23,000 ticks) across Swamp, Mangrove Swamp, Ocean, Deep Ocean, Cold Ocean, and Deep Cold Ocean. Global cap 2, 180-block area cap, 6m spawn cooldown, 10m defeat cooldown, >= 250 blocks from world spawn, outside GriefPrevention claims and safe zones, despawns after 180s idle.",
        "abilities": "AmorfatiWardenPull (18-block pull + 35 damage), AmorfatiDepthCrusher (52-damage heavy blow), AmorfatiBrineNova (20% counter on hit knocking players back within 6 blocks for 40 damage).",
        "dropsAndMmr": "Drop table amorfati_warden_drops: Diamond 8–16 (100%), Echo Shard 2–5 (100%), Heart of the Sea 1 (50%), Netherite Scrap 1–3 (75%), Enchanted Golden Apple 1 (35%). Reward: 225,000 MMR.",
        "strategy": "Expect frequent knockback pulses whenever melee hits trigger Brine Nova counters.",
        "knownNotes": "Invisible Wither Skeleton carrier rendered inside the sentinel FMM model."
      }
    },
    {
      "slug": "skeleton-king",
      "name": "Skeleton King",
      "internalId": "SkeletonKing (amorfati_gravecrown_lich)",
      "category": "mythic",
      "categoryLabel": {
        "id": "MythicMobs Bosses",
        "en": "MythicMobs Bosses"
      },
      "dimension": "overworld",
      "dimensionLabel": {
        "id": "Overworld (0,1% Spawn)",
        "en": "Overworld (0.1% Spawn)"
      },
      "hpRange": "100.000 HP",
      "mmr": "55.000 MMR",
      "verifiedSource": "ExampleMobs.yml + ExampleRandomSpawns.yml + MythicBossModelBridgeModule",
      "id": {
        "summary": "Raja Lich tulang berjubah ungu (amorfati_gravecrown_lich) yang bisa muncul alami di permukaan Overworld.",
        "stats": "Max HP 100.000 • Base Damage 55 • Armor 18 • Toughness 10 • Entity Scale 1,20× • Hit 40%–56% (Enrage <= 40%: 46%–62%).",
        "spawnRules": "Natural RandomSpawn (ExampleRandomSpawns.yml): muncul di world (Overworld) dengan peluang 0,1% (Chance: 0.001, Priority 1, Action: REPLACE) menggantikan mob liar ketika syarat outside: true terpenuhi (area terbuka).",
        "abilities": "Memanggil 6 SkeletalMinion (10 HP) secara bertahap lewat SummonSkeletons dan melancarkan SmashAttack (teleport ke target + damage menembus armor + ledakan knockback).",
        "dropsAndMmr": "Drop Table SkeletonKingDrops (syarat radius 40 blok): King's Crown (1%), Skeleton King Sword (10%), Gold Nugget 32–64 (100%), Diamond 1–12 (80%), plus EXP. Hadiah: 55.000 MMR.",
        "strategy": "Bersihkan SkeletalMinion cepat dengan AoE agar tidak mengganggu fokus, dan waspadai teleport SmashAttack.",
        "knownNotes": "Bisa muncul spontan saat eksplorasi malam/tempat terbuka maupun di-summon admin."
      },
      "en": {
        "summary": "Risen Lich king rendered as amorfati_gravecrown_lich with rare natural Overworld spawns.",
        "stats": "Max HP 100,000 • Base Damage 55 • Armor 18 • Toughness 10 • Entity Scale 1.20x • Hit 40%–56% (<= 40% Enrage: 46%–62%).",
        "spawnRules": "Natural RandomSpawn (ExampleRandomSpawns.yml): spawns in Overworld (world) at a 0.1% chance (Chance: 0.001, Priority 1, Action: REPLACE) on open-sky spawns meeting outside: true.",
        "abilities": "Summons waves of 6 SkeletalMinion adds (10 HP) via SummonSkeletons and executes SmashAttack (teleport to target + armor-ignoring blast and launch).",
        "dropsAndMmr": "Drop table SkeletonKingDrops (within 40 blocks): King's Crown (1%), Skeleton King Sword (10%), Gold Nugget 32–64 (100%), Diamond 1–12 (80%), plus XP. Reward: 55,000 MMR.",
        "strategy": "Clear SkeletalMinion adds promptly with sweeping AoE and keep healing ready for SmashAttack.",
        "knownNotes": "Spawns both naturally under open skies and via admin summons."
      }
    },
    {
      "slug": "skeletal-knight",
      "name": "Skeletal Knight",
      "internalId": "SkeletalKnight (amorfati_cryptbound_revenant)",
      "category": "mythic",
      "categoryLabel": {
        "id": "MythicMobs Bosses",
        "en": "MythicMobs Bosses"
      },
      "dimension": "overworld",
      "dimensionLabel": {
        "id": "Overworld (0,8% Spawn)",
        "en": "Overworld (0.8% Spawn)"
      },
      "hpRange": "25.000 HP",
      "mmr": "15.000 MMR",
      "verifiedSource": "ExampleMobs.yml + ExampleRandomSpawns.yml + MythicBossModelBridgeModule",
      "id": {
        "summary": "Ksatria makam tangguh dengan pedang dan perisai (amorfati_cryptbound_revenant) sebagai mini-boss roaming Overworld.",
        "stats": "Max HP 25.000 • Base Damage 28 • Armor 14 • Toughness 6 • Entity Scale 1,10× • Hit 34%–46% (Enrage <= 40%: 38%–52%).",
        "spawnRules": "Natural RandomSpawn (ExampleRandomSpawns.yml): muncul di Overworld (world) dengan peluang 0,8% (Chance: 0.008, Priority 1, Action: REPLACE) baik di permukaan maupun gua.",
        "abilities": "LevelModifiers aktif (health +5, damage +0.5 per level) dan serangan jarak dekat konsisten.",
        "dropsAndMmr": "Drop Gold Coin (Gold Nugget) 1–2 butir (50% peluang). Hadiah: 15.000 MMR.",
        "strategy": "Relatif lambat (MovementSpeed 0.1), cocok dilawan memakai senjata ranged atau combo melee dengan perisai.",
        "knownNotes": "Sering menjadi pertemuan boss 3D pertama bagi pemain di Overworld."
      },
      "en": {
        "summary": "Cryptbound armored knight (amorfati_cryptbound_revenant) roaming the Overworld as a mini-boss.",
        "stats": "Max HP 25,000 • Base Damage 28 • Armor 14 • Toughness 6 • Entity Scale 1.10x • Hit 34%–46% (<= 40% Enrage: 38%–52%).",
        "spawnRules": "Natural RandomSpawn (ExampleRandomSpawns.yml): spawns in Overworld (world) at a 0.8% chance (Chance: 0.008, Priority 1, Action: REPLACE) both underground and above ground.",
        "abilities": "Uses LevelModifiers (+5 HP and +0.5 damage per level) with steady close-range strikes.",
        "dropsAndMmr": "Drops 1–2 Gold Coin (Gold Nugget, 50% chance). Reward: 15,000 MMR.",
        "strategy": "Low base movement speed (0.1) makes kiting with bows or timed shield parries reliable.",
        "knownNotes": "Commonly serves as a player's earliest 3D MythicMobs encounter in the Overworld."
      }
    },
    {
      "slug": "shrine-flagship-boss",
      "name": "Flagship Shrine Boss (Mortician Tier)",
      "internalId": "BB_Flagship_Grasslands_Boss (amorfati_cryptbound_revenant)",
      "category": "shrines",
      "categoryLabel": {
        "id": "Elite Shrines & Packs",
        "en": "Elite Shrines & Packs"
      },
      "dimension": "overworld",
      "dimensionLabel": {
        "id": "Shrine Arena (Overworld)",
        "en": "Shrine Arena (Overworld)"
      },
      "hpRange": "700.000 HP",
      "mmr": "500.000 MMR",
      "verifiedSource": "EliteShrineBossModule + EliteShrinePlacementModule",
      "id": {
        "summary": "Boss utama tertinggi di Free Elite Shrines yang disetarakan penuh dengan Ancient Blue Dragon.",
        "stats": "Max HP 700.000 • Armor 26 • Toughness 16 • Adaptive Outgoing 85–185 (single-hit cap 220) • Calibrated final hit 48%–68% (Enrage 58%–78%) • Incoming hit cap 3.850.",
        "spawnRules": "Terbentuk di arena Flagship Grasslands Shrine dari content pack BetterStructures Free Elite Shrines v12. Penempatan otomatis aman memakai EliteShrinePlacementModule: hanya di chunk ter-generate tanpa klaim (>= 80 blok buffer AABB dari seluruh klaim GriefPrevention), > 250 blok dari Spawn, dan jarak antar-shrine >= 500 blok.",
        "abilities": "Skill EliteMobs Flagship Shrine dipadukan dengan incoming DR 25%–35% dan kekebalan penuh terhadap cheese damage (lava/drown/suffocation).",
        "dropsAndMmr": "Loot relik Free Elite Shrines, mata uang, EXP besar, serta 500.000 MMR AlonsoLeagues.",
        "strategy": "Jangan pancing keluar terlalu jauh dan hadapi bersama tim karena tingkat ancamannya setara Blue Dragon 700k.",
        "knownNotes": "Catatan: versi awal wiki Datapack sempat mencantumkan 60.000 HP sebelum upgrade terbaru ke 700.000 HP."
      },
      "en": {
        "summary": "Top flagship encounter of Free Elite Shrines matched directly to Ancient Blue Dragon parity.",
        "stats": "Max HP 700,000 • Armor 26 • Toughness 16 • Adaptive outgoing 85–185 (single-hit cap 220) • Final hit 48%–68% (Enrage 58%–78%) • Incoming hit cap 3,850.",
        "spawnRules": "Guards the Flagship Grasslands Shrine in BetterStructures Free Elite Shrines v12. Safe placement via EliteShrinePlacementModule guarantees existing unclaimed chunks (>= 80 blocks from all GriefPrevention claims, > 250 blocks from spawn, >= 500 blocks spacing between shrines) alongside new-chunk generation.",
        "abilities": "EliteMobs Flagship boss powers reinforced with 25%–35% damage mitigation and full environmental cheese immunities.",
        "dropsAndMmr": "Free Elite Shrines relic weapons/armor, coins, bonus XP, and 500,000 AlonsoLeagues MMR.",
        "strategy": "Treat as a full 700k raid boss alongside /party coordination and spare Totems.",
        "knownNotes": "Replaces older 60,000 HP notes following the 700k / 450k–650k Shrine rebalance."
      }
    },
    {
      "slug": "shrine-50-minibosses",
      "name": "50 Shrine Arena Bosses (8 Arsitektur × 6 Bioma)",
      "internalId": "BB_<Structure>_<Biome>_Boss (48 + 2 Flagship Minibosses)",
      "category": "shrines",
      "categoryLabel": {
        "id": "Elite Shrines & Packs",
        "en": "Elite Shrines & Packs"
      },
      "dimension": "multi",
      "dimensionLabel": {
        "id": "Shrine Arenas (OW / Nether / End)",
        "en": "Shrine Arenas (OW / Nether / End)"
      },
      "hpRange": "450.000 – 650.000 HP",
      "mmr": "300.000 – 425.000 MMR",
      "verifiedSource": "EliteShrineBossModule + EliteMobs (56 Shrine YMLs)",
      "id": {
        "summary": "50 boss arena Shrine (ditambah 5 reinforcement non-boss) lintas 8 bentuk bangunan dan 6 tema elemen.",
        "stats": "Max HP 450.000–650.000 (diskalakan menurut level Elite 10..150) • Armor 26 • Toughness 16 • Calibrated final hit 44%–62% (Enrage 52%–70%).",
        "spawnRules": "Muncul secara regional di arena shrine BetterStructures (CircleTemple, FloatingCave, HiddenChamber, SurfaceDungeon, TeethArena, ThroneRoom, Tower, WaterTubes) varian tema Barren, Desert, End, Grasslands, Nether, dan Tundra (termasuk Flagship Miniboss 1 & 2). 33 file utama telah memiliki model 3D FreeMinecraftModels (Sandstone Sphinx, Frostmaw Yeti, Rimevein/Emberbelly Golem, Fallen Angel, Manygaze Watcher, Hollow Halo, Dunemaw Sandworm, Drowned Constellation).",
        "abilities": "Beragam custom power EliteMobs spesifik kuil (LightningZone, Fire/Taze, Teleport) dan respawn/leash arena (leashRadius ~18 blok).",
        "dropsAndMmr": "Loot relik khusus Free Elite Shrines (pedang/kapak/armor kelas tier) + 300.000–425.000 MMR AlonsoLeagues.",
        "strategy": "Tetap berada di dalam area kuil saat bertarung karena boss mereset HP penuh jika ditinggal keluar jangkauan lebih dari 10 detik.",
        "knownNotes": "5 unit Reinforcement (*_Reinforcement.yml) tetap dibiarkan sebagai minion pendukung non-boss tanpa pembesaran HP 450k."
      },
      "en": {
        "summary": "50 Shrine arena minibosses (plus 5 non-boss reinforcements) spanning 8 structure archetypes and 6 biome themes.",
        "stats": "Max HP 450,000–650,000 (scales with Elite level 10..150) • Armor 26 • Toughness 16 • Calibrated final hit 44%–62% (Enrage 52%–70%).",
        "spawnRules": "Regional bosses tied to BetterStructures shrines (CircleTemple, FloatingCave, HiddenChamber, SurfaceDungeon, TeethArena, ThroneRoom, Tower, WaterTubes) across Barren, Desert, End, Grasslands, Nether, and Tundra themes plus Flagship Minibosses 1–2. 33 primary bosses carry bespoke 3D FMM models (Sandstone Sphinx, Frostmaw Yeti, Rimevein/Emberbelly Golem, Fallen Angel, Manygaze Watcher, Hollow Halo, Dunemaw Sandworm, Drowned Constellation).",
        "abilities": "Biome-tailored EliteMobs shrine powers (LightningZone, Taze, Fire, Movement Speed) with tight arena leashes.",
        "dropsAndMmr": "Exclusive Free Elite Shrines relic gear + 300,000–425,000 AlonsoLeagues MMR.",
        "strategy": "Stay inside the shrine arena because bosses regenerate to full HP after 10 seconds out of combat range.",
        "knownNotes": "The 5 *_Reinforcement.yml spawns stay standard minion tier rather than inheriting 450k+ boss HP."
      }
    },
    {
      "slug": "modular-flesh-egg",
      "name": "Modular Dungeon Boss: Flesh Egg (Phase 1–3)",
      "internalId": "bs_modular_dungeons_flesh_egg_p1 / p2 / p3",
      "category": "shrines",
      "categoryLabel": {
        "id": "Elite Shrines & Packs",
        "en": "Elite Shrines & Packs"
      },
      "dimension": "overworld",
      "dimensionLabel": {
        "id": "Modular Dungeons (Overworld)",
        "en": "Modular Dungeons (Overworld)"
      },
      "hpRange": "350.000 HP",
      "mmr": "200.000 MMR",
      "verifiedSource": "EliteShrineBossModule + EliteMobs (bs_modular_dungeons_flesh_egg)",
      "id": {
        "summary": "Boss dungeon modular bertahap (3 fase) dengan model FMM khusus dan mekanik penetasan laba-laba.",
        "stats": "Max HP 350.000 per fase (p1/p2/p3) • Armor 24 • Toughness 14 • Hit final 44%–60% (Enrage 52%–68%).",
        "spawnRules": "Muncul di ruangan inti dungeon bawah tanah dari content pack BetterStructures Dungeoneering Modules v3 / Exploration Pack.",
        "abilities": "Tiga fase evolusi berurutan sambil memunculkan bs_modular_dungeons_flesh_egg_sac dan spider_reinforcement.",
        "dropsAndMmr": "Loot dungeon modular dari fase akhir spider reinforcement drops + 200.000 MMR AlonsoLeagues.",
        "strategy": "Bawa senjata AoE/Cleaving untuk membersihkan laba-laba tambahan selama transisi fase p1 ke p3.",
        "knownNotes": "Spider reinforcement dan egg sac tidak memakai HP 350k agar pertarungan tetap seimbang."
      },
      "en": {
        "summary": "Three-phase modular dungeon boss featuring bespoke FMM organic models and spider brood mechanics.",
        "stats": "Max HP 350,000 per phase (p1/p2/p3) • Armor 24 • Toughness 14 • Final hit 44%–60% (Enrage 52%–68%).",
        "spawnRules": "Spawns inside the core chamber of BetterStructures Dungeoneering Modules v3 / Exploration Pack underground dungeons.",
        "abilities": "Progresses sequentially through phases p1, p2, and p3 while spawning egg sacs and spider reinforcements.",
        "dropsAndMmr": "Modular dungeon loot tables + 200,000 AlonsoLeagues MMR.",
        "strategy": "Bring sweeping AoE weapons to manage spider spawns across phase transitions.",
        "knownNotes": "Supporting sacs and spider reinforcements remain normal add tier rather than 350k HP."
      }
    },
    {
      "slug": "world-pack-bosses",
      "name": "Named World & Pack Bosses (Tommyknockers, Debt Collector, Snoopy)",
      "internalId": "crooked_tommy / diggs_tommy / gloomlight_tommy / debt_collector / snoopy",
      "category": "shrines",
      "categoryLabel": {
        "id": "Elite Shrines & Packs",
        "en": "Elite Shrines & Packs"
      },
      "dimension": "overworld",
      "dimensionLabel": {
        "id": "Modular Caves & Overworld",
        "en": "Modular Caves & Overworld"
      },
      "hpRange": "100.000 HP",
      "mmr": "50.000 MMR",
      "verifiedSource": "EliteShrineBossModule + EliteMobs (Tommyknockers / root custombosses)",
      "id": {
        "summary": "Kelompok boss bernama 100.000 HP yang terdiri dari trio Tommyknockers (model 3D FMM) serta Debt Collector & Snoopy.",
        "stats": "Max HP 100.000 • Armor 18 • Toughness 10 • Hit final 40%–56% (Enrage 46%–62%).",
        "spawnRules": "Trio Tommyknockers (Crooked Tommy, Diggs Tommy, Gloomlight Tommy) muncul regional di modul gua bawah tanah pack Betterstructures Tommyknockers Free Pack v2 (memakai customModel FMM masing-masing). Debt Collector dan Snoopy merupakan custom boss EliteMobs khusus.",
        "abilities": "Crooked Tommy memiliki hook & hex orbit Lua scripts + kebal api (uniqueLoot tomyknocker_crooked_* berpeluang 1,6%–3%); Debt Collector memakai attack_push, blinding, gravity, dan spirit_walk.",
        "dropsAndMmr": "Set perlengkapan tematik Tommyknockers (topi hex brim, tongkat bent_cane, dll) serta 50.000 MMR AlonsoLeagues.",
        "strategy": "Pertempuran di ruang tambang bawah tanah Tommyknockers relatif sempit—siapkan knockback resistance dan air bucket.",
        "knownNotes": "Ambient audio custom Tommyknockers sengaja dinonaktifkan sementara menunggu aset .ogg resmi."
      },
      "en": {
        "summary": "Named 100,000 HP pack bosses covering the FMM-modeled Tommyknockers trio plus Debt Collector and Snoopy.",
        "stats": "Max HP 100,000 • Armor 18 • Toughness 10 • Final hit 40%–56% (Enrage 46%–62%).",
        "spawnRules": "The Tommyknockers trio (Crooked Tommy, Diggs Tommy, Gloomlight Tommy) spawn regionally inside Betterstructures Tommyknockers Free Pack v2 underground mine modules with bespoke FMM models. Debt Collector and Snoopy are special EliteMobs encounters.",
        "abilities": "Crooked Tommy casts hook and hex-orbit scripts with fire immunity; Debt Collector uses push, blinding, gravity, and spirit walk powers.",
        "dropsAndMmr": "Unique Tommyknocker cosmetics/gear drops (1.6%–3% unique loot) + 50,000 AlonsoLeagues MMR.",
        "strategy": "Watch footing inside narrow mine shafts against gravity/push abilities.",
        "knownNotes": "Custom bs_tommyknocker .ogg sound scripts are intentionally commented out until sound assets exist."
      }
    },
    {
      "slug": "natural-elite-mobs",
      "name": "Natural EliteMobs & 8 Custom Spawns",
      "internalId": "EliteMobs (Natural Levelled 1–120)",
      "category": "elitemobs",
      "categoryLabel": {
        "id": "EliteMobs System",
        "en": "EliteMobs System"
      },
      "dimension": "multi",
      "dimensionLabel": {
        "id": "OW / Nether / End (Spawn 10%)",
        "en": "OW / Nether / End (10% Spawn)"
      },
      "hpRange": "500 – 35.000 HP",
      "mmr": "250 – 8.000 MMR (Normal)",
      "verifiedSource": "EliteMobs (MobCombatSettings.yml + 8 customspawns/*.yml) + MobEcosystemModule",
      "id": {
        "summary": "Hostile mob alami yang berevolusi menjadi Elite (Lv 1–120) dengan kekuatan khusus dan 8 kondisi spawn.",
        "stats": "Floor HP >= 500 HP (buff 1,85× hingga cap 35.000 HP untuk Elite alami) • Level Cap 120 • Damage multiplier player->elite 0,65×, elite->player 2,85× (maks crit player 40%).",
        "spawnRules": "Peluang konversi spawn alami 10% (eliteMobsSpawnPercentage: 0.1). Spawn dari Spawner dinonaktifkan (false), dan mob ber-nametag dilewati. Aktif di Overworld, Nether, The End (nonaktif di pvp_arenas & fishing) melalui 8 aturan customspawns aktif: Normal Surface, Normal Underground, Nighttime Surface (>= 12000 ticks), Full Moon, Dead/New Moon, Ocean Spawn (8 bioma laut, canSpawnOnWater: true), Nether Underground, dan The End Surface. Action & Timed Events cooldown min 4 menit.",
        "abilities": "Memiliki EliteMobPowers acak yang disembunyikan sampai ter-aggro. Dilengkapi anti-autoclicker (batas > 5 hit/detik terkena lockout 5 detik) dan Full Heal jika target keluar area 10 detik.",
        "dropsAndMmr": "Loot item RPG & EXP ValhallaMMO ditingkatkan + 250–8.000 MMR (1.500–250.000 MMR untuk custom boss).",
        "strategy": "Pukul sesuai ritme stabil (< 5 klik/detik) agar tidak terkena penalti anti-autoclicker.",
        "knownNotes": "Level Elite alami didasarkan pada tier perlengkapan/skala pemain sekitar (useScaledCombatForNaturalElites: true), bukan jarak dari spawn."
      },
      "en": {
        "summary": "Natural hostile mobs promoted into levelled Elites (Lv 1–120) governed by 8 custom spawn rules.",
        "stats": "HP floor >= 500 HP (1.85x buff capped at 35,000 HP for natural Elites) • Level cap 120 • Combat tuning: 0.65x incoming multiplier, 2.85x outgoing multiplier (40% max crit chance).",
        "spawnRules": "10% natural conversion rate (eliteMobsSpawnPercentage: 0.1); spawner-born Elites disabled and named mobs exempt. Active in world, world_nether, and world_the_end (off in pvp_arenas & fishing) across all 8 enabled customspawns rules: Normal Surface, Normal Underground, Nighttime Surface (>= 12000 ticks), Full Moon, Dead/New Moon, Ocean Surface (8 ocean biomes, water-capable), Nether Underground, and The End Surface. Action & Timed Events enforce a 4-minute min cooldown.",
        "abilities": "Elite powers stay hidden until aggro. Includes autoclicker throttle (> 5 hits/s triggers a 5s damage lockout) and Full Heal 10s after losing targets.",
        "dropsAndMmr": "Scaled EliteMobs gear, boosted ValhallaMMO skill EXP, and 250–8,000 MMR (1,500–250,000 MMR on custom bosses).",
        "strategy": "Maintain clean timed hits (< 5 clicks/s) to avoid triggering the 5-second autoclicker lockout.",
        "knownNotes": "Natural Elite levels follow scaled player combat rating (useScaledCombatForNaturalElites: true) rather than spawn distance."
      }
    },
    {
      "slug": "infernal-mobs-plus",
      "name": "Infernal & Super Infernal Mobs",
      "internalId": "InfernalMobsPlus (Tier 1 & Tier 2)",
      "category": "infernal",
      "categoryLabel": {
        "id": "InfernalMobsPlus",
        "en": "InfernalMobsPlus"
      },
      "dimension": "multi",
      "dimensionLabel": {
        "id": "Semua Dimensi Survival",
        "en": "All Survival Dimensions"
      },
      "hpRange": "10.000 – 100.000 HP",
      "mmr": "500 – 45.000 MMR",
      "verifiedSource": "InfernalMobsPlus/config.yml + MobEcosystemModule",
      "id": {
        "summary": "Varian monster super langka dengan beberapa power khusus dan jaminan drop mineral bernilai tinggi.",
        "stats": "Tier 1 Infernal: 10.000–100.000 HP (Small >= 10k, Medium >= 25k, Strong >= 50k) • Tier 2 Super Infernal: 1,50× floor (tetap cap 100.000 HP) • Khusus Infernal Warden tetap >= 250.000 HP • Damage 1,25×–2,00× non-linear (1/3–48% HP player).",
        "spawnRules": "Peluang alami Tier 1 Infernal sebesar 5% (spawn-chance: 0.05) dan Tier 2 Super Infernal sebesar 0,01% / 1 banding 10.000 (super-infernal-chance: 0.0001). Hanya berlaku pada 7 spesies resmi di config: SPIDER, ZOMBIE, CREEPER, WITHER_SKELETON, SILVERFISH, SLIME, dan WARDEN. Dikecualikan dari mob spawner pindahan.",
        "abilities": "Hingga 4 modifier power InfernalMobsPlus (termasuk windstep-chance 12% yang sudah dikalibrasi agar tidak terlalu sering meloncat).",
        "dropsAndMmr": "Drop wajib per tier: Emerald 3–9 (100%/tier), Diamond 1–3 (100%/tier), Netherite Scrap 1 (20%/tier khusus kill oleh player), + death broadcast global. MMR: Tier 1 (500–12.000), Tier 2 Super (15.000–45.000).",
        "strategy": "Jangan meremehkan Wither Skeleton atau Creeper Infernal; bawa perlindungan ledakan dan perisai sebelum mendesak.",
        "knownNotes": "Jika plugin InfernalMobsPlus tidak mendeteksi mob lain, MobEcosystem tetap memiliki fallback trait Infernal bawaan (10% OW / 18% Nether untuk tier Advanced+)."
      },
      "en": {
        "summary": "Rare empowered monsters carrying multi-power modifiers and guaranteed high-value mineral drops.",
        "stats": "Tier 1 Infernal: 10,000–100,000 HP (Small >= 10k, Medium >= 25k, Strong >= 50k) • Tier 2 Super Infernal: 1.50x floor (capped at 100,000 HP) • Infernal Warden exception stays >= 250,000 HP • Damage 1.25x–2.00x (1/3–48% player HP).",
        "spawnRules": "Natural conversion rate is 5% for Tier 1 Infernal (0.05) and 0.01% / 1-in-10,000 for Tier 2 Super Infernal (0.0001). Strictly restricted to 7 allowed types: SPIDER, ZOMBIE, CREEPER, WITHER_SKELETON, SILVERFISH, SLIME, and WARDEN. Relocated spawner mobs never turn Infernal.",
        "abilities": "Up to 4 active InfernalMobsPlus powers (with windstep tuned down to 12% chance).",
        "dropsAndMmr": "Guaranteed per-tier loot: 3–9 Emeralds (100%/tier), 1–3 Diamonds (100%/tier), 1 Netherite Scrap (20%/tier, player kills only), plus server-wide kill broadcast. MMR: Tier 1 (500–12,000), Tier 2 (15,000–45,000).",
        "strategy": "Respect Medium/Strong Infernals such as Wither Skeletons and Creepers—carry shields and blast protection.",
        "knownNotes": "On non-whitelisted vanilla hostiles in Advanced+ encounters, MobEcosystem may assign native traits (10% OW / 18% Nether)."
      }
    },
    {
      "slug": "levelled-mobs-system",
      "name": "LevelledMobs Dynamic Levelling (Lv 1–100)",
      "internalId": "LevelledMobs (rules.yml default + dimension strategies)",
      "category": "levelled-apex",
      "categoryLabel": {
        "id": "LevelledMobs & Apex",
        "en": "LevelledMobs & Apex"
      },
      "dimension": "multi",
      "dimensionLabel": {
        "id": "Overworld / Nether / End",
        "en": "Overworld / Nether / End"
      },
      "hpRange": "20 – 10.000 HP (OW)",
      "mmr": "20 – 100 MMR",
      "verifiedSource": "LevelledMobs (settings.yml & rules.yml) + MobEcosystemModule",
      "id": {
        "summary": "Sistem label level Lv 1–100 berdasarkan jarak dari Spawn, kedalaman Y, dimensi, dan perkembangan pemain.",
        "stats": "Rentang Level 1–100 dengan warna tier level (1–9 Hijau, 10–19 Biru, 20–29 Kuning, 30–39 Merah, 40–49 Ungu, 50 Gold). Stat multiplier LevelledMobs disetel 0,0 (challenge-vanilla) agar HP, kecepatan, dan damage mengikuti satu jalur resmi AmorfatiCore MobEcosystem.",
        "spawnRules": "Aktif pada seluruh world (*) dan mengecualikan mythics/elites/infernals, mob bernama/tamed/leashed/villager, serta passive mobs yang memakai nametag minimalis. Rumus Overworld memakai Jarak dari Spawn (buffer 250 blok, kelipatan tiap 750 blok + faktor kedalaman di bawah Y 62), Weighted Random (dominan 1–2 & 2–4), Level Player (cap +25), dan varian acak (-5..+5). Nether memakai skala ketinggian Y 100..60; The End memakai buffer 1000 & ring 200. Monster dari spawner kubus diberi label 'Spawner <Nama>'.",
        "abilities": "Menggunakan Custom Drops tabel armor_and_weapons bagi Zombie/Husk/Piglin/Zombified Piglin dan pengawasan death limiter chunk.",
        "dropsAndMmr": "Memberikan 20–100 MMR AlonsoLeagues sesuai Max HP mob (passive netral 20, hostile/levelled 20–100, spawner pindahan 0 MMR).",
        "strategy": "Semakin jauh menjelajah dari titik Spawn atau semakin dalam menggali di bawah Y 62, level mob di sekitar akan merangkak naik.",
        "knownNotes": "Override VanillaMobs.yml di MythicMobs (Cave Spider, Wither Skeleton, Giant) sengaja dimatikan sejak 2026-12-25 agar sistem LevelledMobs & MobEcosystem berjalan mulus."
      },
      "en": {
        "summary": "Dynamic Lv 1–100 mob level labelling driven by spawn distance, depth, dimension, and nearby player level.",
        "stats": "Levels 1–100 with color-coded tiers (1–9 Green, 10–19 Blue, 20–29 Yellow, 30–39 Red, 40–49 Purple, 50 Gold). Built-in LevelledMobs stat scaling uses 0.0 (challenge-vanilla) so actual HP, speed, and damage run cleanly through AmorfatiCore MobEcosystem.",
        "spawnRules": "Applies across all worlds (*) while excluding MythicMobs, EliteMobs, InfernalMobs, named/tamed/leashed/villager entities, and minimized-tag passives. Overworld formula combines Distance from Spawn (250-block buffer, 750-block rings, depth scaling below Y 62), Weighted Random, Player Level Modifier (+25 cap), and random variance (-5..+5). Nether scales by Y height (100..60); The End uses 1,000-block buffer and 200-block rings. Spawner-born mobs show 'Spawner <Name>'.",
        "abilities": "Applies custom drop table armor_and_weapons to Zombie, Husk, Piglin, and Zombified Piglin alongside the 15-kill chunk farm limiter.",
        "dropsAndMmr": "Grants 20–100 AlonsoLeagues MMR scaled by mob HP (passives 20, relocated spawners 0 MMR).",
        "strategy": "Exploring deeper caves below Y 62 or farther than 250+ blocks from spawn steadily raises local mob levels.",
        "knownNotes": "MythicMobs VanillaMobs.yml overrides were disabled on 2026-12-25 to prevent double scaling."
      }
    },
    {
      "slug": "ender-dragon-apex",
      "name": "Ender Dragon (Final Raid Boss)",
      "internalId": "minecraft:ender_dragon (EnderDragonModule)",
      "category": "levelled-apex",
      "categoryLabel": {
        "id": "LevelledMobs & Apex",
        "en": "LevelledMobs & Apex"
      },
      "dimension": "end",
      "dimensionLabel": {
        "id": "The End (TERKUNCI)",
        "en": "The End (LOCKED)"
      },
      "hpRange": "3.000.000 HP",
      "mmr": "500.000 MMR",
      "verifiedSource": "AmorfatiCore (config.yml & EnderDragonModule.java)",
      "id": {
        "summary": "Final Boss tertinggi AMORFATI dengan 3.000.000 HP, kebal senjata Peerless, dan rekomendasi raid 10–20 player Lv.500+.",
        "stats": "Max HP 3.000.000 • Damage Multiplier: Melee 6,5×, Fireball 7,5×, Breath 6,5× • Enrage <= 40% HP (1,75×) • Single-Hit Cap: 600,0 • Void-piercing raid balancing • Non-emissive Ghast carrier + partikel ungu.",
        "spawnRules": "Boss resmi dimensi world_the_end (Dragon Fight State telah dipulihkan pada MT 15:30 WIB). Dimensi The End tetap TERKUNCI penuh bagi pemain biasa (`EndGuard=LOCKED`) hingga pengumuman pembukaan resmi dari Admin.",
        "abilities": "Kebal terhadap senjata kualitas Peerless (kecuali senjata khusus admin Sword of Godness), anti-solo scaling, Fireball 7,5×, Breath 6,5×, serta Enrage ganas pada <= 1.200.000 HP.",
        "dropsAndMmr": "Dragon Egg / EXP masif + 500.000 MMR AlonsoLeagues (min kontribusi 3% damage agar anggota raid 10–20 player kebagian; Chief V+ -80%).",
        "strategy": "Wajib membentuk raid 10–20 player minimal Lv.500 dengan full max-enchant armor/non-Peerless senjata, hancurkan End Crystal terlebih dahulu, dan siapkan banyak Totem.",
        "knownNotes": "The End TIDAK dibuka pada MT 15:30 WIB; akses dibatasi ketat untuk Java & Bedrock (`amorfati.end.bypass` khusus admin)."
      },
      "en": {
        "summary": "Ultimate AMORFATI Final Boss at 3,000,000 HP, immune to Peerless weapons, tuned for 10–20 Lv.500+ raiders.",
        "stats": "Max HP 3,000,000 • Multipliers: Melee 6.5x, Fireball 7.5x, Breath 6.5x • <= 40% HP Enrage (1.75x) • Single-Hit Cap: 600.0 • Void-piercing raid tuning • Non-emissive Ghast carrier + purple particles.",
        "spawnRules": "Native Final Boss of world_the_end (Dragon Fight State restored in MT 15:30 WIB). The End remains STRICTLY LOCKED for all normal Java & Bedrock players (`EndGuard=LOCKED`) until official admin opening.",
        "abilities": "Immune to Peerless-quality weapons (except admin Sword of Godness), anti-solo defenses, 7.5x Fireball, 6.5x Breath, and 1.75x Enrage below 1,200,000 HP.",
        "dropsAndMmr": "Massive XP, Dragon Egg + 500,000 AlonsoLeagues MMR (3% contributor threshold for 10–20 player raids; Chief V+ -80%).",
        "strategy": "Requires 10–20 Lv.500+ players with maxed non-Peerless gear, coordinated End Crystal clears, and abundant Totems.",
        "knownNotes": "The End stays closed until official admin announcement (`amorfati.end.bypass` staff only)."
      }
    },
    {
      "slug": "wither-apex",
      "name": "Wither (Apex Boss Overhaul)",
      "internalId": "minecraft:wither (WardenWitherBossModule)",
      "category": "levelled-apex",
      "categoryLabel": {
        "id": "LevelledMobs & Apex",
        "en": "LevelledMobs & Apex"
      },
      "dimension": "multi",
      "dimensionLabel": {
        "id": "Summon Pemain (Mana Saja)",
        "en": "Player Summon (Any World)"
      },
      "hpRange": "500.000 – 700.000 HP",
      "mmr": "300.000 – 400.000 MMR",
      "verifiedSource": "AmorfatiCore (config.yml & WardenWitherBossModule.java)",
      "id": {
        "summary": "Boss Wither hasil overhaul dengan 500.000–700.000 HP, regenerasi, dan ketahanan fase 2 yang sangat mematikan.",
        "stats": "Max HP 500.000–700.000 (adaptif sesuai tier target) • Armor 28 • Toughness 18 • KBRes 1,0 • DR 42% (Phase 1) / 54% (Phase 2 <= 50% HP) • Hit masuk cap 2.750 • Hit keluar maks 200,0 (kalibrasi 34%–40%+ HP pemain).",
        "spawnRules": "Muncul kapan saja melalui konstruksi ritual Soul Sand + 3 Wither Skeleton Skull milik pemain (seluruh modifier ValhallaMMO yang bertumpuk dibersihkan agar HP tetap akurat).",
        "abilities": "Serangan Wither Skull bertenaga 2,85× di Phase 2 (<= 50% HP), regenerasi aktif bertahap, serta kekebalan terhadap cheese (api, lava, drown, jatuh, suffocation).",
        "dropsAndMmr": "Nether Star + 300.000–400.000 MMR AlonsoLeagues.",
        "strategy": "Jangan melawannya di ruang base atau klaim terbuka karena ledakan blok aktif di luar area dilindungi. Bawa susu/Golden Apple & senjata Smite.",
        "knownNotes": "Batas incoming damage cap dirancang agar tidak dapat di-oneshot bahkan oleh senjata endgame."
      },
      "en": {
        "summary": "Overhauled Wither boss spanning 500,000–700,000 HP with fortified Phase 2 durability and skull lethality.",
        "stats": "Max HP 500,000–700,000 (adaptive scaling) • Armor 28 • Toughness 18 • KBRes 1.0 • DR 42% (Phase 1) / 54% (Phase 2 <= 50% HP) • Incoming hit cap 2,750 • Outgoing cap 200.0 (calibrated >= 34%–40% player HP).",
        "spawnRules": "Player-constructed Soul Sand and 3 Wither Skeleton Skulls in any valid world; strips conflicting ValhallaMMO HP modifiers to prevent double scaling.",
        "abilities": "Heavy Wither Skull volleys escalating in Phase 2 (<= 50% HP), enhanced passive regen, and environmental cheese immunity (fire, lava, suffocation, drowning).",
        "dropsAndMmr": "Nether Star + 300,000–400,000 AlonsoLeagues MMR.",
        "strategy": "Summon far from player bases or claims and pair Smite weapons with Milk Buckets and Golden Apples.",
        "knownNotes": "Incoming damage caps prevent burst cheese kills even with endgame gear."
      }
    },
    {
      "slug": "warden-apex",
      "name": "Warden (Apex Deep Dark Boss)",
      "internalId": "minecraft:warden (WardenWitherBossModule)",
      "category": "levelled-apex",
      "categoryLabel": {
        "id": "LevelledMobs & Apex",
        "en": "LevelledMobs & Apex"
      },
      "dimension": "overworld",
      "dimensionLabel": {
        "id": "Deep Dark / Ancient City",
        "en": "Deep Dark / Ancient City"
      },
      "hpRange": "250.000 – 450.000 HP",
      "mmr": "175.000 – 250.000 MMR",
      "verifiedSource": "AmorfatiCore (config.yml & WardenWitherBossModule.java)",
      "id": {
        "summary": "Apex predator Deep Dark ber-HP 250.000–450.000 lengkap dengan Sonic Boom tembus dinding dan peluang menjadi Infernal.",
        "stats": "Max HP 250.000–450.000 • Armor 26 • Toughness 18 • KBRes 1,0 • DR 38% (Enrage <= 40%: 48%) + ekstra 25% DR proyektil • Hit masuk cap 1.375 • Max Melee 180,0 & Sonic Boom 140,0.",
        "spawnRules": "Muncul alami ketika Sculk Shrieker mencapai peringatan ke-4 di bioma Deep Dark atau Ancient City. Karena WARDEN juga termasuk daftar allowed-infernal-mobs di InfernalMobsPlus, Warden tetap bisa muncul berstatus Infernal namun HP-nya dijaga minimal 250.000 HP.",
        "abilities": "Sonic Boom jarak jauh menembus blok, regenerasi pasif Sculk, Enrage <= 40% HP, kalibrasi serangan 35%–42%+ HP target, serta anti-cheese immunity.",
        "dropsAndMmr": "Sculk Catalyst, bonus mineral jika berstatus Infernal, dan 175.000–250.000 MMR AlonsoLeagues.",
        "strategy": "Hancurkan Sculk Shrieker atau gunakan Wool untuk berjalan senyap bila belum siap bertarung; jangan berlindung di balik pilar tipis karena Sonic Boom menembusnya.",
        "knownNotes": "Menggabungkan perlindungan WardenWitherBossModule dan floor Infernal >= 250.000 HP."
      },
      "en": {
        "summary": "Deep Dark apex hunter running 250,000–450,000 HP with wall-piercing Sonic Booms and Infernal compatibility.",
        "stats": "Max HP 250,000–450,000 • Armor 26 • Toughness 18 • KBRes 1.0 • DR 38% (<= 40% Enrage: 48%) + 25% extra projectile DR • Incoming hit cap 1,375 • Max Melee 180.0 & Sonic Boom 140.0.",
        "spawnRules": "Spawns naturally at Sculk Shrieker warning level 4 inside Deep Dark biomes and Ancient Cities. WARDEN is also whitelisted in InfernalMobsPlus (retaining >= 250,000 HP floor if promoted to Infernal).",
        "abilities": "Wall-piercing Sonic Boom, passive sculk regeneration, <= 40% HP Enrage, calibrated strikes (>= 35%–42% target HP), and cheese damage immunities.",
        "dropsAndMmr": "Sculk Catalyst, Infernal mineral drops if Infernal, and 175,000–250,000 AlonsoLeagues MMR.",
        "strategy": "Sneak over Wool around Shriekers unless geared for a 250k+ boss fight; thin walls do not block Sonic Boom.",
        "knownNotes": "Combines WardenWitherBossModule scaling with the >= 250k HP Infernal Warden floor."
      }
    }
  ]
};

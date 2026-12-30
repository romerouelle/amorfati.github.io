import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import YAML from 'yaml'

const WEB_ROOT = process.cwd()
const ARMOR_ROOT = 'C:/Users/ASUS/.gemini/antigravity/scratch/AmorfatiArmor'
const RES_ROOT = path.join(ARMOR_ROOT, 'src/main/resources')
const RP_ZIP = path.join(ARMOR_ROOT, 'build/rp/AmorfatiArmor-RP-Java.zip')
const RP_BEDROCK = path.join(ARMOR_ROOT, 'build/rp/AmorfatiArmor-RP-Bedrock.mcpack')
const PREVIEWS_SRC = path.join(ARMOR_ROOT, 'build/rp/previews')
const MIT_FULL_GEO_SETS = new Set(['ignis_dragon', 'void_dragon', 'frost_dragon'])

const PUBLIC_ARMORS = path.join(WEB_ROOT, 'public/wiki/assets/armors')
const OUT_DB = path.join(WEB_ROOT, 'data/wiki/armors-db.json')

// 1. Clean & create target directories
fs.rmSync(PUBLIC_ARMORS, { recursive: true, force: true })
for (const sub of ['humanoid', 'humanoid_leggings', 'items', 'previews', 'vanilla']) {
  fs.mkdirSync(path.join(PUBLIC_ARMORS, sub), { recursive: true })
}
fs.mkdirSync(path.dirname(OUT_DB), { recursive: true })

// 1b. Extract & render all 59 real MC 26.3 vanilla recipe/forge/repair icons
const EXTRACT_VANILLA_PS1 = path.join(WEB_ROOT, 'wiki/scripts/extract-vanilla-icons.ps1')
execFileSync('powershell.exe', [
  '-NoProfile',
  '-ExecutionPolicy', 'Bypass',
  '-File', EXTRACT_VANILLA_PS1,
  '-OutDir', path.join(PUBLIC_ARMORS, 'vanilla')
], { stdio: 'inherit' })

// 2. Copy preview sheets
for (const f of ['3d_silhouettes_preview.png', 'armor_layers_sheet.png', 'icons_sheet.png']) {
  const src = path.join(PREVIEWS_SRC, f)
  if (!fs.existsSync(src)) throw new Error(`Missing preview PNG: ${src}`)
  fs.copyFileSync(src, path.join(PUBLIC_ARMORS, 'previews', f))
}

// 3. Extract PNG textures & 3D model JSONs from AmorfatiArmor-RP-Java.zip via PowerShell ZipFile
const tmpExtract = path.join(WEB_ROOT, '.cache_armor_rp_extract')
const tmpBedrock = path.join(WEB_ROOT, '.cache_armor_bedrock_extract')
fs.rmSync(tmpExtract, { recursive: true, force: true })
fs.rmSync(tmpBedrock, { recursive: true, force: true })
fs.mkdirSync(tmpExtract, { recursive: true })
fs.mkdirSync(tmpBedrock, { recursive: true })
execFileSync('powershell.exe', [
  '-NoProfile',
  '-Command',
  `Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::ExtractToDirectory('${RP_ZIP.replace(/\//g, '\\')}', '${tmpExtract.replace(/\//g, '\\')}'); [System.IO.Compression.ZipFile]::ExtractToDirectory('${RP_BEDROCK.replace(/\//g, '\\')}', '${tmpBedrock.replace(/\//g, '\\')}')`
])

const readBedrockGeo = (pieceId, isFullGeoReplace) => {
  if (!pieceId) return null
  const p = path.join(tmpBedrock, 'models/entity', `amorfatiarmor_${pieceId}.geo.json`)
  if (!fs.existsSync(p)) return null
  const raw = JSON.parse(fs.readFileSync(p, 'utf8'))
  const g = raw?.['minecraft:geometry']?.[0]
  if (!g || !Array.isArray(g.bones)) return null

  const filteredBones = g.bones.map((b) => {
    const rawCubes = Array.isArray(b.cubes) ? b.cubes : []
    const cubes = isFullGeoReplace
      ? rawCubes
      : rawCubes.filter((c) => {
          // Drop duplicate base 64x32 armor shells (already rendered by activeArmorBoxes)
          // while KEEPING all dilated upper shells (uv[1] >= 64) and ALL 3D ornaments!
          if (Array.isArray(c.uv) && c.uv[1] < 64 && Number(c.inflate || 0) <= 0.6) {
            return false
          }
          return true
        })
    return {
      name: b.name,
      parent: b.parent || null,
      pivot: b.pivot || [0, 0, 0],
      rotation: b.rotation || null,
      cubes: cubes.map((c) => ({
        origin: c.origin,
        size: c.size,
        inflate: Number(c.inflate || 0),
        pivot: c.pivot || null,
        rotation: c.rotation || null,
        mirror: Boolean(c.mirror),
        uv: c.uv
      }))
    }
  })

  // Prune empty leaf bones (keep bones with cubes + their ancestor chain)
  const byName = new Map(filteredBones.map((b) => [b.name, b]))
  const keep = new Set()
  for (const b of filteredBones) {
    if (b.cubes.length === 0) continue
    let cur = b
    let guard = 0
    while (cur && guard++ < 32) {
      keep.add(cur.name)
      cur = cur.parent ? byName.get(cur.parent) : null
    }
  }
  const bones = filteredBones.filter((b) => keep.has(b.name))
  if (bones.length === 0) return null
  return {
    textureSize: [g.description?.texture_width || 128, g.description?.texture_height || 128],
    bones
  }
}

const rpAssets = path.join(tmpExtract, 'assets/amorfatiarmor')
const copyPngDir = (srcRel, dstSub) => {
  const srcDir = path.join(rpAssets, srcRel)
  if (!fs.existsSync(srcDir)) return
  for (const f of fs.readdirSync(srcDir)) {
    if (f.endsWith('.png')) {
      fs.copyFileSync(path.join(srcDir, f), path.join(PUBLIC_ARMORS, dstSub, f))
    }
  }
}
copyPngDir('textures/entity/equipment/humanoid', 'humanoid')
copyPngDir('textures/entity/equipment/humanoid_leggings', 'humanoid_leggings')
copyPngDir('textures/item', 'items')

const readModel3d = (modelName) => {
  if (!modelName) return null
  const p = path.join(rpAssets, 'models/item', `${modelName}.json`)
  if (!fs.existsSync(p)) return null
  const raw = JSON.parse(fs.readFileSync(p, 'utf8'))
  if (!Array.isArray(raw.elements) || raw.elements.length === 0) return null
  return {
    name: modelName,
    textureSize: raw.texture_size || [128, 128],
    elements: raw.elements.map((el) => ({
      from: el.from,
      to: el.to,
      rotation: el.rotation || null,
      faces: el.faces || {}
    })),
    display: raw.display || {}
  }
}

// 4. Parse canonical YAMLs
const readYaml = (rel) => YAML.parse(fs.readFileSync(path.join(RES_ROOT, rel), 'utf8'))
const configYml = readYaml('config.yml')
const raritiesYml = readYaml('rarities.yml').rarities
const tiersYml = readYaml('tiers.yml').tiers
const materialsYml = readYaml('materials.yml').materials
const recipesYml = readYaml('recipes.yml').recipes

const stripMcHex = (s) => String(s || '').replace(/&#[0-9A-Fa-f]{6}/g, '').replace(/&[0-9a-fk-or]/gi, '').trim()

const titleCase = (id) =>
  String(id || '')
    .replace(/^custom:/, '')
    .toLowerCase()
    .split('_')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')

const customIconIds = new Set(
  fs.readdirSync(path.join(PUBLIC_ARMORS, 'items'))
    .filter((f) => f.endsWith('.png'))
    .map((f) => f.replace(/\.png$/, ''))
)
const vanillaIconIds = new Set(
  fs.readdirSync(path.join(PUBLIC_ARMORS, 'vanilla'))
    .filter((f) => f.endsWith('.png'))
    .map((f) => f.replace(/\.png$/, ''))
)

const resolveMaterialIcon = (id, isCustom, contextLabel) => {
  const lowId = String(id || '').replace(/^custom:/, '').toLowerCase()
  if (isCustom) {
    if (customIconIds.has(lowId)) return `wiki/assets/armors/items/${lowId}.png`
  } else {
    if (vanillaIconIds.has(lowId)) return `wiki/assets/armors/vanilla/${lowId}.png`
  }
  throw new Error(`Missing icon for ${contextLabel}: ${isCustom ? 'custom:' : ''}${lowId}`)
}

const customItemDisplayMap = new Map()
for (const [id, m] of Object.entries(materialsYml)) {
  customItemDisplayMap.set(id, stripMcHex(m['display-name']))
}
for (const [id, t] of Object.entries(tiersYml)) {
  customItemDisplayMap.set(id, stripMcHex(t['display-name']))
}

const parseGridSlot = (rawSlot) => {
  if (rawSlot === null || rawSlot === undefined || rawSlot === '' || rawSlot === '_') return null
  const s = String(rawSlot).trim()
  let isCustom = false
  let rest = s
  if (rest.startsWith('custom:')) {
    isCustom = true
    rest = rest.slice(7)
  }
  let amount = 1
  if (rest.includes(':')) {
    const [idPart, amtPart] = rest.split(':')
    rest = idPart
    amount = Math.max(1, Number.parseInt(amtPart, 10) || 1)
  }
  const lowId = rest.toLowerCase()
  const icon = resolveMaterialIcon(lowId, isCustom, 'recipe slot')
  const label = isCustom ? (customItemDisplayMap.get(lowId) || titleCase(lowId)) : titleCase(rest)
  return {
    id: isCustom ? `custom:${lowId}` : rest,
    rawId: rest,
    label,
    amount,
    isCustom,
    icon
  }
}

const buildRecipeObject = (recipeId) => {
  const r = recipesYml[recipeId]
  if (!r) return null
  const grid = (r.grid || []).map(parseGridSlot)
  const totalsMap = new Map()
  for (const slot of grid) {
    if (!slot) continue
    const key = slot.id
    const prev = totalsMap.get(key)
    if (prev) prev.amount += slot.amount
    else totalsMap.set(key, { ...slot })
  }
  return {
    id: recipeId,
    resultKind: r['result-kind'],
    resultId: r['result-id'],
    shaped: Boolean(r.shaped),
    allowNetherite: Boolean(r['allow-netherite']),
    unlockPerm: r['unlock-perm'] || '',
    grid,
    totals: [...totalsMap.values()],
    totalItemCount: [...totalsMap.values()].reduce((acc, x) => acc + x.amount, 0)
  }
}

// Bilingual rich descriptions verified against AmorfatiArmor YAML + Owner Willy Amor specs
const SET_META_BILINGUAL = {
  metal: {
    role: { id: 'Heavy Tank • Benteng Fisik', en: 'Heavy Tank • Physical Fortress' },
    summary: {
      id: 'Zirah benteng besi-obsidian dengan pertahanan fisik dan durabilitas tertinggi di server. Kebal penuh knockback (100% di 4/4) namun berat dan lambat.',
      en: 'Obsidian-plated iron fortress armor boasting the highest physical defense and durability. Grants 100% knockback immunity at 4/4 with heavy mobility trade-offs.'
    },
    strengths: {
      id: ['25 Base Armor / 18 Toughness (tertinggi; mencapai cap tepat 30/20 saat max upgrade)', '100% Kebal Knockback di 4/4 + Iron Bastion (Resistance II, +Absorption 4/4★)', 'Durabilitas 650–800 per bagian (repair pakai Obsidian / Crying Obsidian)'],
      en: ['25 Base Armor / 18 Toughness (highest; hits exact 30/20 cap at max upgrade)', '100% Knockback immunity at 4/4 + Iron Bastion (Resistance II, +Absorption 4/4★)', '650–800 durability per piece (repair with Obsidian / Crying Obsidian)']
    },
    weaknesses: {
      id: ['Penalti -22% Move Speed (-5.5% per bagian)', 'Tenggelam lebih cepat & Mining Fatigue di dalam air', 'Tidak ada sinergi Elytra & tidak tahan api/lava saat jatuh'],
      en: ['-22% Move Speed penalty (-5.5% per piece)', 'Sinks faster & suffers Mining Fatigue underwater', 'No Elytra synergy and not fireproof as a dropped item']
    },
    abilityLabel: { id: 'Iron Bastion (Shift+F)', en: 'Iron Bastion (Shift+F)' },
    abilityDesc: {
      id: 'Resistance II selama 3s (CD 35s). Versi 4/4★: Resistance II + Absorption I selama 4s + 5% reduksi damage fisik.',
      en: 'Resistance II for 3s (35s CD). 4/4★ evolved: Resistance II + Absorption I for 4s + 5% flat physical damage reduction.'
    },
    counterNote: { id: 'Unggul menahan burst damage fisik, rentan dikiting oleh Void Dragon.', en: 'Excels at tanking physical burst; vulnerable to Void Dragon kiting.' }
  },
  berserk: {
    role: { id: 'Melee Bruiser • Tanpa Shield', en: 'Melee Bruiser • Shieldless DPS' },
    summary: {
      id: 'Zirah perang Viking bertanduk yang menukar pertahanan tipis dengan bonus damage besar pada Axe, Trident, dan Spear.',
      en: 'Horned Viking battle-gear trading defense for massive heavy-weapon mastery with Axe, Trident, and Spear.'
    },
    strengths: {
      id: ['Weapon Mastery: +6% (2/4) / +12% (3/4) / +18% (4/4) melee damage dengan Axe/Trident/Spear', 'Berserk Rage (<50% HP): +10% Attack Speed & +10% Damage', 'Active Viking Warcry (Shift+F, CD 28s) + repair Iron Block / Goat Horn'],
      en: ['Weapon Mastery: +6% (2/4) / +12% (3/4) / +18% (4/4) melee damage with Axe/Trident/Spear', 'Berserk Rage (<50% HP): +10% Attack Speed & +10% Damage', 'Active Viking Warcry (Shift+F, 28s CD) + repair with Iron Block / Goat Horn']
    },
    weaknesses: {
      id: ['Pertahanan lebih tipis (20 Armor / 10 Toughness)', 'Memegang Shield di off-hand memotong -10% Armor & mematikan Weapon Mastery'],
      en: ['Lighter defense (20 Armor / 10 Toughness)', 'Holding an off-hand Shield inflicts -10% Armor and disables Weapon Mastery']
    },
    abilityLabel: { id: 'Viking Warcry (Shift+F)', en: 'Viking Warcry (Shift+F)' },
    abilityDesc: {
      id: 'Buff tempur selama 4s (CD 28s). Versi 4/4★: kekuatan Warcry tingkat II.',
      en: 'Battle cry buff for 4s (28s CD). 4/4★ evolved: Rank II Warcry surge.'
    },
    counterNote: { id: 'DPS jarak dekat luar biasa, namun terhenti oleh Frostbite Aura milik Frost Dragon.', en: 'High melee DPS, countered by Frost Dragon Frostbite Aura.' }
  },
  guardian: {
    role: { id: 'Aquatic Control • Thorns', en: 'Aquatic Control • Thorns' },
    summary: {
      id: 'Zirah laut dalam berbahan prismarine & kuningan yang mendominasi pertempuran di air dan hujan.',
      en: 'Deep-sea prismarine and brass armor engineered to dominate ocean and rain combat.'
    },
    strengths: {
      id: ['Permanent Depth Strider (+0.85 water move efficiency total)', 'Water Breathing otomatis 20s (CD 38s) saat di dalam air', 'Guardian Thorns (4/4): memantulkan 2–4 damage ke penyerang jarak dekat'],
      en: ['Permanent Depth Strider (+0.85 total water move efficiency)', 'Automatic 20s Water Breathing cycle (38s CD) underwater', 'Guardian Thorns (4/4): reflects 2–4 melee damage back to attackers']
    },
    weaknesses: {
      id: ['Penalti -12% Move Speed di darat kering (hilang saat di air atau hujan)', 'Repair butuh Prismarine Crystals'],
      en: ['-12% Move Speed penalty on dry land (lifted in water or rain)', 'Repairs require Prismarine Crystals']
    },
    abilityLabel: { id: 'Tidal Spines (Shift+F)', en: 'Tidal Spines (Shift+F)' },
    abilityDesc: {
      id: 'Gelombang duri laut (4 dmg, 4s, CD 28s). Versi 4/4★: 6 dmg selama 5s.',
      en: 'Aquatic spine burst (4 dmg, 4s, 28s CD). 4/4★ evolved: 6 dmg for 5s.'
    },
    counterNote: { id: 'Counter alami Ignis Dragon karena unggul di air dan hujan.', en: 'Natural counter to Ignis Dragon through aquatic dominance.' }
  },
  divine: {
    role: { id: 'Radiant Paladin • Glass Cannon', en: 'Radiant Paladin • Glass Cannon' },
    summary: {
      id: 'Jubah kebesaran merah-emas dengan bonus kecepatan gerak, netralitas Piglin, dan Divine Aegis penangkis 1 serangan penuh.',
      en: 'Crimson-gold royal vestments pairing mobility, Piglin neutrality, and Divine Aegis full-hit negation.'
    },
    strengths: {
      id: ['+12% Move Speed (+3% per bagian) & 22 Armor / 16 Toughness', 'Divine Aegis (4/4): menangkis 1 serangan penuh tiap 50s', 'High Enchantability (+1 level enchant di Enchanting Table) & Piglin netral'],
      en: ['+12% Move Speed (+3% per piece) & 22 Armor / 16 Toughness', 'Divine Aegis (4/4): negates 1 full incoming hit every 50s', 'High Enchantability (+1 enchant tier at Enchanting Table) & neutral Piglins']
    },
    weaknesses: {
      id: ['Durabilitas pendek setara Iron (180–240)', 'MENDING DIKUNCI permanen (diblok di Anvil, Enchanting Table & XP Orb)', '0% Knockback Resistance & repair mahal (Gold Block / Golden Apple)'],
      en: ['Short iron-tier durability (180–240)', 'MENDING LOCKED permanently (blocked in Anvil, Table & XP Mending)', '0% Knockback Resistance & costly repairs (Gold Block / Golden Apple)']
    },
    abilityLabel: { id: 'Radiant Vow (Shift+F)', en: 'Radiant Vow (Shift+F)' },
    abilityDesc: {
      id: 'Absorption I selama 6s (CD 40s). Versi 4/4★: Absorption II selama 8s.',
      en: 'Absorption I for 6s (40s CD). 4/4★ evolved: Absorption II for 8s.'
    },
    counterNote: { id: 'Sangat lincah untuk duel pendek & boss fight, wajib bawa bahan repair.', en: 'Agile burst-duel set; bring backup Gold Blocks/Apples for long fights.' }
  },
  skeleton: {
    role: { id: 'Light Skirmisher • Mid-Game', en: 'Light Skirmisher • Mid-Game' },
    summary: {
      id: 'Zirah tulang ringan untuk mobilitas mid-game dan kamuflase dari Skeleton, Stray, serta Bogged.',
      en: 'Lightweight bone plating built for nimble mid-game skirmishes and undead camouflage.'
    },
    strengths: {
      id: ['+12% Move Speed (+3% per bagian) & Undead Camouflage (2/4)', 'Bone Thorns (4/4): memantulkan 1–2 damage melee tanpa menguras durabilitas', 'Mudah dirawat memakai Bone Block'],
      en: ['+12% Move Speed (+3% per piece) & Undead Camouflage (2/4)', 'Bone Thorns (4/4): reflects 1–2 melee damage without extra durability drain', 'Easily repaired with Bone Blocks']
    },
    weaknesses: {
      id: ['Pertahanan & toughness rendah (17 Armor / 4 Toughness)', 'Durabilitas rendah (150–200), rentan burst damage besar'],
      en: ['Low defense & toughness (17 Armor / 4 Toughness)', 'Low durability (150–200), vulnerable to heavy burst']
    },
    abilityLabel: { id: 'Rattle Dash (Shift+F)', en: 'Rattle Dash (Shift+F)' },
    abilityDesc: {
      id: 'Speed II selama 3s (CD 22s). Versi 4/4★: Speed II + Jump Boost I selama 4.5s.',
      en: 'Speed II for 3s (22s CD). 4/4★ evolved: Speed II + Jump Boost I for 4.5s.'
    },
    counterNote: { id: 'Alternatif ringan sebelum crafting Wither Skeleton atau Trio Dragon.', en: 'Agile stepping-stone set before Wither Skeleton or Dragon tiers.' }
  },
  wither_skeleton: {
    role: { id: 'Nether Stalker • Late-Game', en: 'Nether Stalker • Late-Game' },
    summary: {
      id: 'Zirah tulang hangus untuk eksplorasi Nether Fortress dengan kecepatan tinggi, kebal Wither, dan efek Wither Touch.',
      en: 'Charred obsidian-bone armor built for Nether Fortress raids with Wither immunity and Wither Touch.'
    },
    strengths: {
      id: ['+16% Move Speed (+4% per bagian) & 25 Armor / 10 Toughness', 'Kebal efek Wither (3/4) & kamuflase Wither/Skeleton (2/4)', 'Wither Touch (4/4): memberi Wither I (2.5s) kepada penyerang'],
      en: ['+16% Move Speed (+4% per piece) & 25 Armor / 10 Toughness', 'Wither immunity (3/4) & Wither/Skeleton camouflage (2/4)', 'Wither Touch (4/4): inflicts Wither I (2.5s) on attackers']
    },
    weaknesses: {
      id: ['Toughness lebih rendah (10 Total)', 'TIDAK kebal api atau lava'],
      en: ['Lower toughness (10 Total)', 'NO fire or lava immunity']
    },
    abilityLabel: { id: 'Ashen Shroud (Shift+F)', en: 'Ashen Shroud (Shift+F)' },
    abilityDesc: {
      id: 'Aura Wither I selama 5s (CD 30s). Versi 4/4★: Aura Wither II selama 6s.',
      en: 'Wither I shroud aura for 5s (30s CD). 4/4★ evolved: Wither II aura for 6s.'
    },
    counterNote: { id: 'Sangat ideal untuk farming Wither Skull di Nether Fortress.', en: 'Top choice for farming Wither Skulls in Nether Fortresses.' }
  },
  ignis_dragon: {
    role: { id: 'Pyro-Vanguard • Trio Dragon', en: 'Pyro-Vanguard • Dragon Trio' },
    summary: {
      id: 'Zirah sisik naga api hitam-emas tempaan Nether. Satu-satunya set dengan pengecualian bahan Netherite di resep.',
      en: 'Crimson-gold flame dragonscale forged in Netherfire. The sole set permitted to use Netherite in its recipe.'
    },
    strengths: {
      id: ['Permanent Fire Resistance & Lava Strider (+30% kecepatan berenang di lava)', 'Dragon’s Ember (4/4): 35% peluang membakar musuh selama 4s', 'Kebal api/lava saat item terjatuh (fire-resistant: true)'],
      en: ['Permanent Fire Resistance & Lava Strider (+30% lava swim speed)', 'Dragon’s Ember (4/4): 35% chance to ignite enemies for 4s', 'Fireproof & lava-safe as a dropped item']
    },
    weaknesses: {
      id: ['Hydrophobia: +25% damage masuk di air/hujan & -20% kecepatan berenang', 'Durasi Slowness dari es/Frost Dragon berlipat ganda (2×)'],
      en: ['Hydrophobia: +25% damage taken in water/rain & -20% swim speed', '2× Slowness duration from ice / Frost Dragon']
    },
    abilityLabel: { id: 'Crimson Flare (Shift+F)', en: 'Crimson Flare (Shift+F)' },
    abilityDesc: {
      id: 'Ledakan cincin api knockback (5 dmg, 4s, CD 32s). Versi 4/4★: 7 dmg selama 6s.',
      en: 'Flame knockback ring (5 dmg, 4s, 32s CD). 4/4★ evolved: 7 dmg for 6s.'
    },
    counterNote: { id: 'Mengalahkan Frost Dragon (+30% Pyrophobia), kalah melawan Guardian Armor.', en: 'Beats Frost Dragon (+30% Pyrophobia), countered by Guardian Armor.' }
  },
  void_dragon: {
    role: { id: 'Void Assassin • Trio Dragon', en: 'Void Assassin • Dragon Trio' },
    summary: {
      id: 'Zirah sisik naga Ender ungu-obsidian untuk kelincahan ekstrem, teleportasi darurat, dan bonus serangan mob End.',
      en: 'Obsidian-violet Ender dragonscale engineered for high agility, emergency blinks, and End mob slaying.'
    },
    strengths: {
      id: ['+15% Move Speed, +20% Jump Boost, & -50% Fall Damage', 'End Slayer (+20% damage ke mob End) & Ender Veil (tatapan Enderman aman)', 'Phase Blink (4/4): otomatis blink 4.5 blok saat HP <30% (CD 45s)'],
      en: ['+15% Move Speed, +20% Jump Boost, & -50% Fall Damage', 'End Slayer (+20% vs End mobs) & Ender Veil (Endermen ignore gaze)', 'Phase Blink (4/4): auto-blinks 4.5 blocks below 30% HP (45s CD)']
    },
    weaknesses: {
      id: ['Pertahanan paling tipis di Trio Dragon (20 Armor / 10% KB Res)', 'Memegang Shield di off-hand mematikan bonus +15% Move Speed'],
      en: ['Thinnest Dragon Trio defense (20 Armor / 10% KB Res)', 'Holding an off-hand Shield disables the +15% Move Speed bonus']
    },
    abilityLabel: { id: 'Void Step (Shift+F)', en: 'Void Step (Shift+F)' },
    abilityDesc: {
      id: 'Blink ke depan 5 blok (CD 28s). Versi 4/4★: blink 7 blok + Resistance I (2s).',
      en: 'Forward blink 5 blocks (28s CD). 4/4★ evolved: 7-block blink + Resistance I (2s).'
    },
    counterNote: { id: 'Mengungguli Metal & Guardian lewat mobilitas, rapuh melawan Frost Dragon.', en: 'Kites Metal & Guardian effortlessly; weak vs Frost Dragon.' }
  },
  frost_dragon: {
    role: { id: 'Cryo-Warden • Trio Dragon', en: 'Cryo-Warden • Dragon Trio' },
    summary: {
      id: 'Zirah sisik naga es putih-biru pengendali kerumunan (crowd control) dengan Frostbite Aura & repair penuh Heart of the Sea.',
      en: 'Glacial crystal dragonscale built for crowd control with Frostbite Aura and 100% Heart of the Sea repair.'
    },
    strengths: {
      id: ['23 Base Armor / 17 Toughness / 50% KB Res (terkuat di Trio Dragon)', 'Frostbite Aura (4/4): penyerang terkena Slowness II + Mining Fatigue I (3s)', 'Glacial Walker (+10% Speed di es/salju, kebal Powder Snow) & Heart of the Sea = 100% Repair'],
      en: ['23 Base Armor / 17 Toughness / 50% KB Res (tankiest Dragon Trio set)', 'Frostbite Aura (4/4): attackers suffer Slowness II + Mining Fatigue I (3s)', 'Glacial Walker (+10% Speed on ice/snow, Powder Snow immune) & Heart of the Sea = 100% Repair']
    },
    weaknesses: {
      id: ['Pyrophobia: +30% damage dari api, lava, Blaze & Ignis Dragon', 'Penalti -8% Move Speed di bioma panas/kering (Nether, Desert, Badlands)'],
      en: ['Pyrophobia: +30% damage taken from fire, lava, Blazes & Ignis Dragon', '-8% Move Speed in hot biomes (Nether, Desert, Badlands)']
    },
    abilityLabel: { id: 'Permafrost Pulse (Shift+F)', en: 'Permafrost Pulse (Shift+F)' },
    abilityDesc: {
      id: 'Pulse pembeku area (radius 5, Slow I, 4s, CD 30s). Versi 4/4★: radius 7, Slow II (5s).',
      en: 'Freezing ring pulse (radius 5, Slow I, 4s, 30s CD). 4/4★ evolved: radius 7, Slow II (5s).'
    },
    counterNote: { id: 'Mematikan Void Dragon & Berserk Armor, kalah telak dari Ignis Dragon.', en: 'Shuts down Void Dragon & Berserk; vulnerable to Ignis Dragon.' }
  },
  abyss_lantern_goggles: {
    role: { id: 'Standalone Relic • Helmet', en: 'Standalone Relic • Helmet' },
    summary: {
      id: 'Kacamata penjelajah laut & gua dalam. Memberikan Night Vision dan Water Breathing tanpa perlu satu set penuh.',
      en: 'Deep-sea & cavern explorer goggles granting Night Vision and Water Breathing without requiring a full set.'
    },
    strengths: {
      id: ['Night Vision & Water Breathing saat berada di air', 'Night Vision otomatis di gua dalam (Y < 55)', 'Repair murah dengan Copper Block (25%)'],
      en: ['Night Vision & Water Breathing while underwater', 'Automatic Night Vision in deep caves (Y < 55)', 'Affordable Copper Block repair (25%)']
    },
    weaknesses: {
      id: ['Relic tunggal (tidak memiliki set bonus & tidak menerima Advancement Shard)'],
      en: ['Standalone relic (no set bonus & cannot accept Advancement Shards)']
    },
    abilityLabel: { id: 'Pasif Eksplorasi', en: 'Exploration Passive' },
    abilityDesc: {
      id: 'Aktif otomatis tiap 2s saat di air atau berada di bawah Y = 55.',
      en: 'Triggers automatically every 2s underwater or below Y = 55.'
    },
    counterNote: { id: 'Pasangan terbaik untuk mining dan penjelajahan Ocean Monument.', en: 'Ideal companion for caving and Ocean Monument dives.' }
  },
  zephyr_strider_greaves: {
    role: { id: 'Standalone Relic • Boots', en: 'Standalone Relic • Boots' },
    summary: {
      id: 'Sepatu angin super ringan dengan +10% Move Speed, pengurangan fall damage, Dolphin’s Grace, dan boost saat kill.',
      en: 'Featherlight storm boots granting +10% Move Speed, fall reduction, Dolphin’s Grace, and kill-surge speed.'
    },
    strengths: {
      id: ['+10% Move Speed & -35% Fall Damage', 'Dolphin’s Grace otomatis saat di air/hujan', 'Kill Surge: mendapat Speed I selama 2s saat membunuh (CD 8s)'],
      en: ['+10% Move Speed & -35% Fall Damage', 'Automatic Dolphin’s Grace in water or rain', 'Kill Surge: grants Speed I for 2s on kill (8s CD)']
    },
    weaknesses: {
      id: ['-5% Knockback Resistance (ringan)', 'Relic tunggal (tidak memiliki set bonus & tidak menerima Advancement Shard)'],
      en: ['-5% Knockback Resistance (lightweight)', 'Standalone relic (no set bonus & cannot accept Advancement Shards)']
    },
    abilityLabel: { id: 'Kill Surge (Pasif)', en: 'Kill Surge (Passive)' },
    abilityDesc: {
      id: 'Otomatis memberi Speed I selama 2s setelah mengeliminasi musuh (CD 8s).',
      en: 'Automatically grants Speed I for 2s on eliminating a foe (8s CD).'
    },
    counterNote: { id: 'Cocok dipadukan dengan Metal atau Guardian untuk mengimbangi kecepatan.', en: 'Great mobility boot paired with Metal or Guardian chest/legs.' }
  }
}

const mapPiece = (id, p) => {
  const st = p.stats || {}
  const recipe = buildRecipeObject(id)
  return {
    id,
    slot: p.slot,
    baseMaterial: p['base-material'],
    displayName: stripMcHex(p['display-name']),
    rarity: p.rarity,
    mendable: p.mendable !== false,
    fireResistant: Boolean(p['fire-resistant']),
    allowShard: Boolean(p['allow-shard']),
    icon: customIconIds.has(id) ? `wiki/assets/armors/items/${id}.png` : null,
    torso3dModel: p['torso-3d-model'] || '',
    stats: {
      armor: Number(st.armor || 0),
      toughness: Number(st.toughness || 0),
      kbRes: Number(st['kb-res'] || 0),
      speedPct: Number(st['speed-pct'] || 0),
      jumpPct: Number(st['jump-pct'] || 0),
      waterMoveEff: Number(st['water-move-eff'] || 0),
      maxDurability: Number(st['max-durability'] || 0)
    },
    repairRules: (p['repair-rules'] || []).map((rr) => ({
      material: rr.material,
      label: titleCase(rr.material),
      custom: Boolean(rr.custom),
      restorePct: Math.round(Number(rr['restore-fraction'] || 0) * 100),
      icon: resolveMaterialIcon(rr.material, Boolean(rr.custom), `repair rule (${id})`)
    })),
    lore: p.lore || [],
    recipe
  }
}

const SET_ORDER = [
  'metal', 'berserk', 'guardian', 'divine', 'skeleton', 'wither_skeleton',
  'ignis_dragon', 'void_dragon', 'frost_dragon'
]
const STANDALONE_ORDER = ['abyss_lantern_goggles', 'zephyr_strider_greaves']

const entries = []

for (const setId of SET_ORDER) {
  const y = readYaml(`sets/${setId}.yml`)
  const meta = SET_META_BILINGUAL[setId]
  const pieces = Object.entries(y.pieces || {}).map(([pid, p]) => mapPiece(pid, p))
  const totals = pieces.reduce((acc, p) => {
    acc.armor += p.stats.armor
    acc.toughness += p.stats.toughness
    acc.kbRes += p.stats.kbRes
    acc.speedPct += p.stats.speedPct
    acc.jumpPct += p.stats.jumpPct
    acc.waterMoveEff += p.stats.waterMoveEff
    acc.minDurability = Math.min(acc.minDurability, p.stats.maxDurability)
    acc.maxDurability = Math.max(acc.maxDurability, p.stats.maxDurability)
    return acc
  }, { armor: 0, toughness: 0, kbRes: 0, speedPct: 0, jumpPct: 0, waterMoveEff: 0, minDurability: 99999, maxDurability: 0 })

  const bonusTiers = Object.entries(y['bonus-tiers'] || {}).map(([k, v]) => ({
    piecesRequired: Number(k),
    label: v.label,
    effects: (v.effects || []).map((ef) => ({ id: ef.id, type: ef['effect-type'], trigger: ef.trigger })),
    advancedEffects: (v['advanced-effects'] || []).map((ef) => ({ id: ef.id, type: ef['effect-type'], trigger: ef.trigger }))
  })).sort((a, b) => a.piecesRequired - b.piecesRequired)

  entries.push({
    id: y.id,
    kind: 'set',
    displayName: stripMcHex(y['display-name']),
    archetype: y.archetype,
    rarity: y.rarity,
    rarityColor: raritiesYml[y.rarity]?.['hex-color'] || '#D9A441',
    mendable: pieces.every((p) => p.mendable),
    fireResistant: pieces.some((p) => p.fireResistant),
    allowNetheriteRecipe: pieces.some((p) => p.recipe?.allowNetherite),
    totals,
    bonusTiers,
    activeAbility: y['active-ability'] ? {
      id: y['active-ability'].id,
      cooldownSec: Math.round((y['active-ability']['cooldown-ms'] || 0) / 1000),
      durationSec: Number(((y['active-ability']['duration-ticks'] || 0) / 20).toFixed(1)),
      magnitude: y['active-ability'].magnitude
    } : null,
    repairRules: pieces[0]?.repairRules || [],
    shard: y.shard ? {
      id: y.shard.id,
      displayName: stripMcHex(y.shard['display-name']),
      icon: customIconIds.has(y.shard.id) ? `wiki/assets/armors/items/${y.shard.id}.png` : null,
      statDelta: y.shard['stat-delta'] || {},
      recipe: buildRecipeObject(y.shard.id)
    } : null,
    textures: {
      humanoid: `wiki/assets/armors/humanoid/${setId}.png`,
      leggings: `wiki/assets/armors/humanoid_leggings/${setId}.png`,
      bb: `wiki/assets/armors/items/${setId}_bb.png`,
      helmIcon: `wiki/assets/armors/items/${setId}_helm.png`
    },
    models3d: {
      helm: readModel3d(`${setId}_helm`),
      torso: readModel3d(`${setId}_torso`)
    },
    isFullGeoReplace: MIT_FULL_GEO_SETS.has(setId),
    geo3d: {
      helm: readBedrockGeo(`${setId}_helm`, MIT_FULL_GEO_SETS.has(setId)),
      chest: readBedrockGeo(`${setId}_chestplate`, MIT_FULL_GEO_SETS.has(setId)),
      legs: readBedrockGeo(`${setId}_leggings`, MIT_FULL_GEO_SETS.has(setId)),
      boots: readBedrockGeo(`${setId}_boots`, MIT_FULL_GEO_SETS.has(setId))
    },
    pieces,
    ...meta
  })
}

for (const aid of STANDALONE_ORDER) {
  const y = readYaml(`armors/${aid}.yml`)
  const meta = SET_META_BILINGUAL[aid]
  const piece = mapPiece(y.id, y)
  const isHelm = piece.slot === 'HELMET'
  entries.push({
    id: y.id,
    kind: 'standalone',
    displayName: stripMcHex(y['display-name']),
    archetype: 'standalone_relic',
    rarity: y.rarity,
    rarityColor: raritiesYml[y.rarity]?.['hex-color'] || '#55C7D9',
    mendable: piece.mendable,
    fireResistant: piece.fireResistant,
    allowNetheriteRecipe: Boolean(piece.recipe?.allowNetherite),
    totals: {
      armor: piece.stats.armor,
      toughness: piece.stats.toughness,
      kbRes: piece.stats.kbRes,
      speedPct: piece.stats.speedPct,
      jumpPct: piece.stats.jumpPct,
      waterMoveEff: piece.stats.waterMoveEff,
      minDurability: piece.stats.maxDurability,
      maxDurability: piece.stats.maxDurability
    },
    bonusTiers: [],
    activeAbility: null,
    repairRules: piece.repairRules,
    shard: null,
    textures: {
      humanoid: `wiki/assets/armors/humanoid/${aid}.png`,
      leggings: `wiki/assets/armors/humanoid_leggings/${aid}.png`,
      bb: `wiki/assets/armors/items/${aid}_bb.png`,
      helmIcon: `wiki/assets/armors/items/${aid}.png`
    },
    models3d: {
      helm: isHelm ? readModel3d(aid) : null,
      torso: null
    },
    isFullGeoReplace: false,
    geo3d: {
      helm: piece.slot === 'HELMET' ? readBedrockGeo(aid, false) : null,
      chest: piece.slot === 'CHESTPLATE' ? readBedrockGeo(aid, false) : null,
      legs: piece.slot === 'LEGGINGS' ? readBedrockGeo(aid, false) : null,
      boots: piece.slot === 'BOOTS' ? readBedrockGeo(aid, false) : null
    },
    pieces: [piece],
    ...meta
  })
}

const materials = Object.entries(materialsYml).map(([id, m]) => ({
  id,
  displayName: stripMcHex(m['display-name']),
  baseMaterial: m['base-material'],
  icon: customIconIds.has(id) ? `wiki/assets/armors/items/${id}.png` : null,
  lore: (m.lore || []).map(stripMcHex),
  recipe: buildRecipeObject(id)
}))

const crystals = Object.entries(tiersYml).map(([id, t]) => ({
  id,
  displayName: stripMcHex(t['display-name']),
  hexColor: t['hex-color'],
  prerequisite: t['prerequisite-tier'] || '',
  icon: customIconIds.has(id) ? `wiki/assets/armors/items/${id}.png` : null,
  delta: t['default-delta'] || {},
  lore: (t.lore || []).map(stripMcHex),
  recipe: buildRecipeObject(id)
}))

const forgeLevels = Object.entries(configYml.forge.levels).map(([lv, d]) => ({
  level: Number(lv),
  armor: Number(d.armor || 0),
  toughness: Number(d.toughness || 0),
  kbRes: Number(d['kb-res'] || 0),
  successRatePct: Math.round(Number(d['success-rate'] || 0) * 100),
  pityAfter: Number(d['pity-after'] || 0),
  materials: (d.materials || []).map((m) => ({
    id: m.id,
    label: m.custom ? (customItemDisplayMap.get(m.id) || titleCase(m.id)) : titleCase(m.id),
    custom: Boolean(m.custom),
    amount: Number(m.amount || 1),
    icon: resolveMaterialIcon(m.id, Boolean(m.custom), `forge lv${lv}`)
  }))
}))

const db = {
  meta: {
    pluginVersion: '1.0.0',
    rpVersion: configYml['rp-version'] || '4.4.0',
    fullSets: SET_ORDER.length,
    standaloneRelics: STANDALONE_ORDER.length,
    totalPieces: entries.reduce((acc, e) => acc + e.pieces.length, 0),
    totalRecipes: Object.keys(recipesYml).length,
    maxCap: { armor: 30, toughness: 20 },
    vanillaNetherite: { armor: 20, toughness: 12, kbRes: 0.40 },
    generatedAt: new Date().toISOString().slice(0, 10)
  },
  rarities: raritiesYml,
  entries,
  materials,
  crystals,
  forge: {
    levels: forgeLevels,
    vaultCosts: configYml.forge['vault-costs']
  },
  counterTriangle: [
    {
      id: 'ignis-vs-frost',
      winner: 'Ignis Dragon',
      loser: 'Frost Dragon',
      color: '#F97316',
      summary: {
        id: 'Pyrophobia membuat Frost menerima +30% damage api/Ignis + 35% burn 4s, tapi Ignis kalah dari Guardian Armor di air/hujan.',
        en: 'Pyrophobia forces Frost to take +30% fire/Ignis damage plus 35% 4s ignite, while Ignis loses to Guardian Armor in water or rain.'
      }
    },
    {
      id: 'frost-vs-void',
      winner: 'Frost Dragon',
      loser: 'Void Dragon & Berserk',
      color: '#55C7D9',
      summary: {
        id: 'Frostbite Aura (Slowness II + Fatigue I) menghentikan mobilitas Void & DPS Berserk, namun Frost rentan di bioma panas.',
        en: 'Frostbite Aura (Slowness II + Fatigue I) halts Void kiting and Berserk DPS, though Frost takes penalties in hot biomes.'
      }
    },
    {
      id: 'void-vs-tanks',
      winner: 'Void Dragon',
      loser: 'Metal & Guardian',
      color: '#9274C8',
      summary: {
        id: '+15% Speed, +20% Jump, Void Step & Phase Blink unggul meng-kite tank lambat (Metal -22%, Guardian -12% darat).',
        en: '+15% Speed, +20% Jump, Void Step & Phase Blink kite heavy tanks (Metal -22%, Guardian -12% dry land).'
      }
    },
    {
      id: 'netherite-baseline',
      winner: 'Vanilla Netherite',
      loser: 'Zero-Weakness All-Rounder',
      color: '#D9A441',
      summary: {
        id: 'Tetap utuh: 20 Armor / 12 Toughness / 40% KB Res tanpa kelemahan elemen, tanpa penalti bioma/air, & Mending aktif.',
        en: '100% untouched: 20 Armor / 12 Toughness / 40% KB Res with zero elemental weakness, zero biome/water penalty, & Mending enabled.'
      }
    }
  ],
  previews: [
    {
      id: '3d',
      src: 'wiki/assets/armors/previews/3d_silhouettes_preview.png',
      title: { id: 'Preview Siluet 3D (9 Set + 2 Relic)', en: '3D Silhouette Preview (9 Sets + 2 Relics)' }
    },
    {
      id: 'icons',
      src: 'wiki/assets/armors/previews/icons_sheet.png',
      title: { id: 'Katalog Ikon Item (38 Armor + Material)', en: 'Item Icon Sheet (38 Armor + Materials)' }
    },
    {
      id: 'layers',
      src: 'wiki/assets/armors/previews/armor_layers_sheet.png',
      title: { id: 'UV Texture Layer Humanoid & Leggings', en: 'Humanoid & Leggings UV Texture Layers' }
    }
  ]
}

fs.writeFileSync(OUT_DB, JSON.stringify(db, null, 2), 'utf8')
fs.rmSync(tmpExtract, { recursive: true, force: true })
fs.rmSync(tmpBedrock, { recursive: true, force: true })

console.log(`Generated ${OUT_DB}: sets=${db.meta.fullSets}, standalone=${db.meta.standaloneRelics}, pieces=${db.meta.totalPieces}, recipes=${db.meta.totalRecipes}, customIcons=${customIconIds.size}`)

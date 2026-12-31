/**
 * Deterministic generator & verifier for data/wiki/items-db.json.
 *
 * Reads authoritative local sources:
 * - AmorfatiCore Java modules (CustomTrinketExpansionModule, BossExclusiveDropModule,
 *   TrinketSlotProgressionModule, SwordOfGodnessModule, SwordOfAbyssalModule,
 *   EnchantmentRegistryModule, StoneVariantRecipeModule, DungeonKeyVaultModule,
 *   CratePreviewIconFixModule)
 * - data/wiki/server-data.json & server-data.en.json
 * - data/wiki/armors-db.json
 * - public/wiki/assets/items/* (verifies 100% disk existence)
 *
 * Incendium entries cite https://wiki.catter.dev/ (Stardust Labs) + RP en_us.json.
 * Stellarity entries cite https://prismaticshards.wiki.gg/ (Kohara/Stellarity) + RP en_us.json.
 * MoreSwords entries obey the strict no-guessing ruling (verified base material & crate tier only;
 * exact numeric damage overrides & active skills defer to /swords in-game).
 */

import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const REPO_ROOT = resolve(process.cwd())
const CORE_DIR = resolve(REPO_ROOT, '..', 'AmorfatiCore', 'src', 'main', 'java', 'id', 'amorfati', 'core')
const OUT_PATH = resolve(REPO_ROOT, 'data', 'wiki', 'items-db.json')

const L = (id, en) => ({ id, en })

const MORESWORDS_CAVEAT = L(
  'Detail angka damage & skill aktif cek langsung di /swords in-game',
  'Check exact damage figures & active skills in-game via /swords'
)

function assetIfExists(relPath) {
  const full = join(REPO_ROOT, 'public', relPath.replace(/^\/+/, ''))
  return existsSync(full) && statSync(full).isFile() && statSync(full).size > 0 ? relPath : null
}

function vIcon(name) {
  return assetIfExists(`/wiki/assets/items/vanilla/${name}.png`)
}

function sIcon(name) {
  return assetIfExists(`/wiki/assets/items/stellarity/${name}.png`)
}

function iIcon(name) {
  return assetIfExists(`/wiki/assets/items/incendium/${name}.png`)
}

function prettyMaterial(mat) {
  return String(mat || '')
    .toLowerCase()
    .split('_')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ')
}

function slugId(label) {
  return String(label || 'item')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
}

function slot(label, amount = 1, icon = null, id = undefined, rawId = undefined) {
  const derivedSlug = slugId(label)
  return {
    id: id || `minecraft:${derivedSlug}`,
    rawId: rawId || derivedSlug.toUpperCase(),
    label,
    amount,
    icon: icon || null
  }
}

function makeAltarRecipe(ingredients, resultLabel, resultIcon, notes) {
  return {
    kind: 'altar',
    id: `altar:${slugId(resultLabel)}`,
    resultId: slugId(resultLabel),
    resultLabel,
    resultIcon: resultIcon || null,
    resultAmount: 1,
    ingredients,
    totalItemCount: ingredients.reduce((sum, x) => sum + (x.amount || 1), 0),
    notes
  }
}

function makeSmithingRecipe(id, resultId, template, base, material, resultLabel, resultIcon, notes) {
  return {
    kind: 'smithing',
    id,
    resultId,
    template,
    base,
    material,
    resultLabel,
    resultIcon: resultIcon || null,
    resultAmount: 1,
    notes
  }
}

function makeCrafting3x3(id, resultId, grid, resultLabel, resultIcon, resultAmount = 1, notes = null) {
  const totalsMap = new Map()
  for (const cell of grid) {
    if (!cell) continue
    const key = cell.id || cell.label
    const prev = totalsMap.get(key)
    if (prev) prev.amount += cell.amount || 1
    else totalsMap.set(key, { ...cell, amount: cell.amount || 1 })
  }
  const totals = [...totalsMap.values()]
  return {
    kind: 'crafting_3x3',
    id,
    resultId,
    resultLabel,
    resultIcon: resultIcon || null,
    resultAmount,
    grid,
    totals,
    totalItemCount: totals.reduce((sum, x) => sum + (x.amount || 1), 0),
    notes
  }
}

function makeStonecutterRecipe(id, resultId, input, resultLabel, resultIcon, resultAmount = 1, notes = null) {
  return {
    kind: 'stonecutter',
    id,
    resultId,
    input,
    resultLabel,
    resultIcon: resultIcon || null,
    resultAmount,
    notes
  }
}

// ---------- 1. Read local server data ----------
const serverId = JSON.parse(readFileSync(resolve(REPO_ROOT, 'data/wiki/server-data.json'), 'utf8'))
const serverEn = JSON.parse(readFileSync(resolve(REPO_ROOT, 'data/wiki/server-data.en.json'), 'utf8'))
const armorsDb = JSON.parse(readFileSync(resolve(REPO_ROOT, 'data/wiki/armors-db.json'), 'utf8'))

// ---------- 2. Build Trinket Slot Progression (from TrinketSlotProgressionModule.java) ----------
const slotSrc = readFileSync(resolve(CORE_DIR, 'TrinketSlotProgressionModule.java'), 'utf8')
const unlockReqs = []
for (const m of slotSrc.matchAll(
  /requirements\.put\((\d+),\s*new SlotRequirement\(\d+,\s*([\d_]+)\.0D,\s*([\d_]+)\.0D,\s*(\d+),\s*Material\.([A-Z_]+),\s*(\d+)\)\)/g
)) {
  const slotNum = Number(m[1])
  const vaultCost = Number(m[2].replace(/_/g, ''))
  const minRankPoints = Number(m[3].replace(/_/g, ''))
  const minPowerLevel = Number(m[4])
  const material = m[5]
  const amount = Number(m[6])
  const rankNameMap = { 4: 'Archmage I', 5: 'Master I', 6: 'Knight I', 7: 'Chief I' }
  unlockReqs.push({
    slot: slotNum,
    permission: `trinkets.slot.${slotNum}`,
    status: 'LOCKED_UNLOCKABLE',
    vaultCost,
    minRankPoints,
    minRankLabel: rankNameMap[slotNum] || `${minRankPoints.toLocaleString('en-US')} pts`,
    minPowerLevel,
    requiredMaterial: material,
    requiredMaterialLabel: prettyMaterial(material),
    requiredMaterialIcon: vIcon(material.toLowerCase()),
    requiredAmount: amount,
    command: `/trinketslots unlock ${slotNum}`
  })
}
if (unlockReqs.length !== 4) {
  throw new Error(`Expected 4 trinket slot unlock requirements (slots 4-7), got ${unlockReqs.length}`)
}

const trinketSlotProgression = {
  maxSlots: 7,
  defaultUnlocked: [1, 2, 3],
  unlockableSlots: [4, 5, 6, 7],
  command: '/trinketslots unlock <4-7>',
  menuCommand: '/trinkets',
  claimCommand: '/trinketclaim',
  summary: L(
    'Maksimal 7 slot trinket aktif di /trinkets. Slot 1–3 terbuka otomatis untuk semua pemain sejak awal; Slot 4–7 dibuka bertahap lewat /trinketslots unlock <4-7> dengan syarat Saldo Vault, Rank Points, ValhallaMMO Power, dan Material.',
    'Maximum 7 active trinket slots in /trinkets. Slots 1–3 are open by default for all players; Slots 4–7 unlock progressively via /trinketslots unlock <4-7> requiring Vault Balance, Rank Points, ValhallaMMO Power, and Materials.'
  ),
  slots: unlockReqs
}

// ---------- 3. Verified 1:1 ValhallaTrinkets Icon Map (from AMORFATI-Java-Full.zip enchanted_book.json) ----------
const VALHALLA_ICON_MAP = {
  trinket_amulet_of_vitality: 'trinket_necklace_vigor.png',
  trinket_erinle: 'trinket_necklace_erinle.png',
  trinket_amulet_of_the_avenger: 'trinket_necklace_avenger.png',
  trinket_kratos: 'trinket_necklace_kratos.png',
  trinket_fury: 'trinket_necklace_furyforged.png',
  trinket_ring_of_reach: 'trinket_ring_reach.png',
  trinket_gungnirs_might: 'trinket_ring_gungnir.png',
  trinket_cross_necklace: 'trinket_necklace_cross.png',
  trinket_divine_necklace: 'trinket_necklace_divine_blessing.png',
  trinket_armored_bracer: 'trinket_armband_armored_bracer.png',
  trinket_juggernaut: 'trinket_armband_juggernaut.png',
  trinket_ring_of_obsidian: 'trinket_ring_obsidian.png',
  trinket_narya: 'trinket_ring_narya.png',
  trinket_band_of_precision: 'trinket_armband_precision.png',
  trinket_ring_of_shattering: 'trinket_ring_shattering.png',
  trinket_paladins_bane: 'trinket_ring_paladins_bane.png',
  trinket_ring_of_magnus: 'trinket_ring_magnus.png',
  trinket_ring_of_deflection: 'trinket_ring_deflection.png',
  trinket_rebirth: 'trinket_armband_rebirth.png',
  trinket_amulet_of_adrenaline: 'trinket_necklace_adrenaline.png',
  trinket_magic_quiver: 'trinket_necklace_magic_quiver.png'
}

// ---------- 4. Build 37 Trinkets (16 AMORFATI Custom + 21 ValhallaTrinkets) ----------
const customTrinketSrc = readFileSync(resolve(CORE_DIR, 'CustomTrinketExpansionModule.java'), 'utf8')
const customDefs = new Map()
for (const m of customTrinketSrc.matchAll(
  /reg\("([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*(\d+),\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]+)"\)/g
)) {
  customDefs.set(m[1], {
    id: m[1],
    displayName: m[2],
    funcCategory: m[3],
    rarity: m[4].toUpperCase(),
    crate: m[5].toLowerCase(),
    cmd: Number(m[6]),
    effectId: m[7],
    triggerId: m[8],
    cooldownId: m[9]
  })
}
if (customDefs.size !== 16) throw new Error(`Expected 16 custom trinkets, parsed ${customDefs.size}`)

const enTrinketById = new Map((serverEn.dataTables.trinketCatalog || []).map((t) => [t.id, t]))
const idTrinketById = new Map((serverId.dataTables.trinketCatalog || []).map((t) => [t.id, t]))

const trinketItems = []
for (const tId of idTrinketById.keys()) {
  const tid = idTrinketById.get(tId)
  const ten = enTrinketById.get(tId)
  if (!tid || !ten) throw new Error(`Missing bilingual trinket ${tId}`)
  const isCustom = tid.source === 'custom'
  const cDef = isCustom ? customDefs.get(tId) : null
  const iconFile = isCustom ? `${tId}.png` : VALHALLA_ICON_MAP[tId]
  if (!iconFile) throw new Error(`Missing icon mapping for trinket ${tId}`)
  const iconPath = `/wiki/assets/items/trinkets/${iconFile}`

  // Normalize rarity cleanly
  let rarity = 'COMMON'
  const rawRar = String(isCustom ? cDef.rarity : tid.rarity || '').toUpperCase()
  if (rawRar.includes('LEGENDARY') || rawRar.includes('HIGH RISK')) rarity = 'LEGENDARY'
  else if (rawRar.includes('EPIC') || rawRar.includes('UPGRADED')) rarity = 'EPIC'
  else if (rawRar.includes('RARE')) rarity = 'RARE'
  else if (rawRar.includes('UNCOMMON')) rarity = 'UNCOMMON'
  else rarity = 'RARE'

  // Fix stale 100,000 HP note on Leviathan Crown to canonical 1,500,000 HP
  let noteId = tid.note
  let noteEn = ten.note
  if (tId === 'trinket_leviathan_crown') {
    noteId = 'Mahkota endgame terbaik untuk raid Ender Dragon 1.500.000 HP (5 stage), Wither (Apex), dan Warden (Apex).'
    noteEn = 'Best-in-slot endgame crown for the 1,500,000 HP (5-stage) Ender Dragon raid, Wither (Apex), and Warden (Apex).'
  }

  const crateNames = String(tid.crate || '')
    .split('/')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
  const obtainSources = ['crate']

  const crossLinks = crateNames.map((c) => ({
    label: L(`Kunci ${prettyMaterial(c)} Crate`, `${prettyMaterial(c)} Crate Key`),
    to: `/wiki/items#item-key_${c}`
  }))
  if (tId === 'trinket_leviathan_crown') {
    crossLinks.push({ label: L('Ender Dragon Raid', 'Ender Dragon Raid'), to: '/wiki/dungeons#dg-ender-dragon-raid' })
  }
  if (tId === 'trinket_vault_hunters_sigil') {
    crossLinks.push({ label: L('Panduan Dungeon & Vault', 'Dungeon & Vault Guide'), to: '/wiki/dungeons' })
  }

  trinketItems.push({
    id: tId,
    name: L(tid.name, ten.name),
    category: 'trinkets',
    subCategory: isCustom ? 'amorfati-custom' : 'valhalla-default',
    rarity,
    availabilityStatus: 'ACTIVE',
    availabilityNote: null,
    icon: iconPath,
    sourcePlugin: isCustom ? 'AmorfatiCore (CustomTrinketExpansionModule)' : 'ValhallaTrinkets',
    obtainSources,
    obtain: L(tid.obtain, ten.obtain),
    craftable: false,
    recipe: null,
    stats: {
      role: tid.category,
      crate: tid.crate,
      trigger: ten.trigger,
      cooldown: ten.cooldown,
      ...(isCustom ? { customModelData: cDef.cmd } : {})
    },
    effects: L(
      isCustom ? `${cDef.effectId} (Pemicu: ${cDef.triggerId})` : tid.stats,
      isCustom ? `${ten.stats} (Trigger: ${ten.trigger})` : ten.stats
    ),
    cooldown: L(isCustom ? cDef.cooldownId : tid.cooldown, ten.cooldown),
    usage: L(
      `Pasang di menu /trinkets (slot 1–3 gratis, slot 4–7 via /trinketslots unlock <4-7>). ${noteId}`,
      `Equip inside /trinkets (slots 1–3 free, slots 4–7 via /trinketslots unlock <4-7>). ${noteEn}`
    ),
    crossLinks
  })
}

// ---------- 5. Build 16 Boss Exclusive Drops (from BossExclusiveDropModule.java) ----------
const bossSrc = readFileSync(resolve(CORE_DIR, 'BossExclusiveDropModule.java'), 'utf8')
const BOSS_CROSS_LINKS = {
  boss_voidrend_greatsword: [{ label: L('Ender Dragon Raid (Terkunci)', 'Ender Dragon Raid (Locked)'), to: '/wiki/dungeons#dg-ender-dragon-raid' }],
  boss_witherbone_scythe: [{ label: L('Daftar Boss (/wiki/mobs)', 'Boss Roster (/wiki/mobs)'), to: '/wiki/mobs' }],
  boss_sculk_resonance_hammer: [{ label: L('Ancient City Overhaul', 'Ancient City Overhaul'), to: '/wiki/dungeons#dg-ancient-city-overhaul' }],
  boss_abyssal_prism_trident: [{ label: L('Ocean Monument Overhaul', 'Ocean Monument Overhaul'), to: '/wiki/dungeons#dg-ocean-monument-overhaul' }],
  boss_frostscale_glaive: [{ label: L('Daftar Boss (/wiki/mobs)', 'Boss Roster (/wiki/mobs)'), to: '/wiki/mobs' }],
  boss_leviathan_anchor_blade: [{ label: L('Daftar Boss (/wiki/mobs)', 'Boss Roster (/wiki/mobs)'), to: '/wiki/mobs' }],
  boss_stormcaller_staff: [{ label: L('Daftar Boss (/wiki/mobs)', 'Boss Roster (/wiki/mobs)'), to: '/wiki/mobs' }],
  boss_sovereign_hellcleaver: [{ label: L('Daftar Boss (/wiki/mobs)', 'Boss Roster (/wiki/mobs)'), to: '/wiki/mobs' }],
  boss_amberheart_bulwark: [{ label: L('Daftar Boss (/wiki/mobs)', 'Boss Roster (/wiki/mobs)'), to: '/wiki/mobs' }],
  boss_trenchfang_katana: [{ label: L('Daftar Boss (/wiki/mobs)', 'Boss Roster (/wiki/mobs)'), to: '/wiki/mobs' }],
  boss_mortician_soul_lantern: [{ label: L('Free Elite Shrines', 'Free Elite Shrines'), to: '/wiki/dungeons#dg-elite-shrines' }],
  boss_shrinekeeper_relic_blade: [{ label: L('Free Elite Shrines', 'Free Elite Shrines'), to: '/wiki/dungeons#dg-elite-shrines' }],
  boss_broodmother_fang_bow: [{ label: L('Modular Dungeons (BetterStructures)', 'Modular Dungeons (BetterStructures)'), to: '/wiki/dungeons#dg-modular-dungeons' }],
  boss_stormrake_wingblade: [{ label: L('Daftar Boss (/wiki/mobs)', 'Boss Roster (/wiki/mobs)'), to: '/wiki/mobs' }],
  boss_zelvadia_windtalon: [{ label: L('Daftar Boss (/wiki/mobs)', 'Boss Roster (/wiki/mobs)'), to: '/wiki/mobs' }],
  boss_gravecrown_executioner: [{ label: L('Modular Dungeons & Tommyknockers', 'Modular Dungeons & Tommyknockers'), to: '/wiki/dungeons#dg-modular-dungeons' }]
}

const BOSS_EN_SUMMARY = {
  boss_voidrend_greatsword: '5.5-block void cleave with strong knockback',
  boss_witherbone_scythe: '5-block Wither II wave',
  boss_sculk_resonance_hammer: '10-block armor-piercing sonic beam',
  boss_abyssal_prism_trident: '12-block focused guardian water laser',
  boss_frostscale_glaive: '7-block icy cone breath + Slowness III',
  boss_leviathan_anchor_blade: '6-block whirlpool pull dragging enemies in',
  boss_stormcaller_staff: 'Chain lightning across up to 4 targets (visual-safe)',
  boss_sovereign_hellcleaver: '5-block magma eruption (zero block grief)',
  boss_amberheart_bulwark: 'Absorption II + Resistance I (5s) + ground stun',
  boss_trenchfang_katana: 'Rapid dash through foes slashing along the path',
  boss_mortician_soul_lantern: '5.5-block soul drain (heals up to +10 HP)',
  boss_shrinekeeper_relic_blade: 'Holy slash with bonus damage vs undead & bosses',
  boss_broodmother_fang_bow: 'Fan of extra arrows + Poison II & Slowness I',
  boss_stormrake_wingblade: 'Pouncing leap + visual lightning strike',
  boss_zelvadia_windtalon: '6-block razor wind cone + knockback',
  boss_gravecrown_executioner: 'Spectral cleave (+50% DMG vs targets <40% HP)'
}

const bossItems = []
const bossBlockRe = /new ExclusiveItemDef\(\s*"([^"]+)",\s*"([^"]+)",\s*Material\.([A-Z_]+),\s*"([^"]+)",[\s\S]*?(\d+\.\d+)D,\s*(\d+\.\d+)D,\s*"([^"]+)",\s*"([^"]+)",\s*(\d+(?:_\d+)*)L,\s*ChatColor\.[A-Z_]+,\s*(true|false)\)/g
for (const m of bossSrc.matchAll(bossBlockRe)) {
  const id = m[1]
  const name = m[2]
  const baseMat = m[3]
  const bossLabel = m[4]
  const dmg = Number(m[5])
  const spd = Number(m[6])
  const abilityName = m[7]
  const abilityId = m[8]
  const cdSec = Math.round(Number(m[9].replace(/_/g, '')) / 1000)
  const broadcast = m[10] === 'true'
  const isEndLocked = id === 'boss_voidrend_greatsword'

  bossItems.push({
    id,
    name: L(name, name),
    category: 'boss-exclusives',
    subCategory: isEndLocked ? 'end-boss-drop' : 'boss-drop',
    rarity: isEndLocked || dmg >= 14.0 ? 'MYTHIC' : 'LEGENDARY',
    availabilityStatus: isEndLocked ? 'LOCKED_PREVIEW' : 'ACTIVE',
    availabilityNote: isEndLocked
      ? L(
          'Preview terkunci — dimensi The End masih ditutup oleh EndDimensionGuardModule sampai pengumuman resmi.',
          'Locked preview — The End remains closed by EndDimensionGuardModule until official release.'
        )
      : null,
    icon: `/wiki/assets/items/boss-exclusives/${id}.png`,
    sourcePlugin: 'AmorfatiCore (BossExclusiveDropModule)',
    obtainSources: ['boss-drop'],
    obtain: L(
      `Drop eksklusif 25% flat dari ${bossLabel}${broadcast ? ' (siaran server saat drop)' : ''}.`,
      `Flat 25% exclusive drop from ${bossLabel}${broadcast ? ' (server-wide drop broadcast)' : ''}.`
    ),
    craftable: false,
    recipe: null,
    boss: bossLabel,
    stats: {
      baseMaterial: prettyMaterial(baseMat),
      dropRate: '25%',
      ...(dmg > 0 ? { attackDamage: dmg, attackSpeed: spd } : {}),
      unbreakable: true,
      broadcastOnDrop: broadcast
    },
    effects: L(
      `${abilityName}: ${abilityId}`,
      `${abilityName}: ${BOSS_EN_SUMMARY[id]}`
    ),
    cooldown: L(`${cdSec} detik`, `${cdSec}s`),
    usage: L(
      baseMat === 'BOW'
        ? `Tembakkan panah untuk memicu ${abilityName}. Nonaktif di lobby & dibatasi di PvP Arena setara.`
        : `Klik kanan untuk memicu ${abilityName} (aman di semua platform, tanpa block griefing). Nonaktif di lobby.`,
      baseMat === 'BOW'
        ? `Fire an arrow to trigger ${abilityName}. Disabled in the lobby & restricted in equalized PvP Arena.`
        : `Right-click to trigger ${abilityName} (safe on Java & Bedrock, zero block griefing). Disabled in the lobby.`
    ),
    crossLinks: BOSS_CROSS_LINKS[id] || []
  })
}
if (bossItems.length !== 16) throw new Error(`Expected 16 boss exclusives, parsed ${bossItems.length}`)

// ---------- 6. Mythic Relics (Sword of Godness + Sword of Abyssal) & 10 Stone Variant Recipes ----------
const relicItems = [
  {
    id: 'sword_of_godness',
    name: L('Sword of Godness', 'Sword of Godness'),
    category: 'relics',
    subCategory: 'mythic-relic',
    rarity: 'DIVINE',
    availabilityStatus: 'ADMIN_ONLY',
    availabilityNote: L(
      'Relic eksklusif Admin/OP (permission amorfati.admin). Tidak dapat diperoleh pemain biasa maupun dipakai membunuh Ender Dragon (exempt-sword-of-godness: false).',
      'Admin/OP-exclusive relic (permission amorfati.admin). Unobtainable by players and excluded from killing the Ender Dragon (exempt-sword-of-godness: false).'
    ),
    icon: '/wiki/assets/items/relics/sword_of_godness.png',
    sourcePlugin: 'AmorfatiCore (SwordOfGodnessModule)',
    obtainSources: ['admin-only'],
    obtain: L('Khusus Admin/Operator (tidak ada di drop, crate, atau crafting).', 'Admin/Operator only (never in drops, crates, or crafting).'),
    craftable: false,
    recipe: null,
    stats: {
      baseMaterial: 'Netherite Sword',
      baseDamage: '100,000',
      attackSpeed: 2.2,
      judgmentSplashDamage: '25,000 (max 6 targets)',
      maxSafeHitCap: '300,000',
      qualityTier: 'Peerless (450 / neutral 170)',
      vanillaEnchants: '8 max-tier (Sharpness V, Smite V, Fire Aspect II, Sweeping Edge III, Looting III, Knockback II, Unbreaking III, Mending I)',
      customEnchants: '10 approved anti-crash safe (6 SuperEnchants + 4 ES/ValhallaES)'
    },
    effects: L(
      'Base Damage 100.000 (cap aman 300.000) + Divine Judgment (+50% Holy Damage + splash 25.000 hingga 6 mob, CD 3 detik). Dilengkapi aura halo emas-kuning & Normal Max Sword Enchants (Anti-Crash Safe).',
      '100,000 Base Damage (300,000 safe cap) + Divine Judgment (+50% Holy Damage + 25,000 splash across up to 6 mobs, 3s CD). Features golden halo aura & Normal Max Sword Enchants (Anti-Crash Safe).'
    ),
    cooldown: L('3 detik (Divine Judgment)', '3s (Divine Judgment)'),
    usage: L(
      'Dibatasi khusus staf/OP untuk moderasi & pengujian. Tidak berlaku pada pemain, NPC, dan Ender Dragon Raid.',
      'Restricted strictly to staff/OP for moderation and testing. Excluded against players, NPCs, and the Ender Dragon Raid.'
    ),
    crossLinks: [
      { label: L('Ender Dragon Raid', 'Ender Dragon Raid'), to: '/wiki/dungeons#dg-ender-dragon-raid' }
    ]
  },
  {
    id: 'sword_of_abyssal',
    name: L('Sword of Abyssal', 'Sword of Abyssal'),
    category: 'relics',
    subCategory: 'mythic-relic',
    rarity: 'MYTHIC',
    availabilityStatus: 'ACTIVE',
    availabilityNote: null,
    icon: '/wiki/assets/items/relics/sword_of_abyssal.png',
    sourcePlugin: 'AmorfatiCore (SwordOfAbyssalModule)',
    obtainSources: ['crate'],
    obtain: L('Destiny Crate (peluang tepat 0,1% — jackpot Mythic Exclusive).', 'Destiny Crate (exact 0.1% rate — Mythic Exclusive jackpot).'),
    craftable: false,
    recipe: null,
    stats: {
      baseMaterial: 'Netherite Sword',
      baseDamage: '1,000',
      attackSpeed: 1.9,
      crateChance: '0.1% (Destiny Crate)',
      qualityTier: 'Peerless (380 / neutral 170)',
      vanillaEnchants: 'Sharpness X, Unbreaking X, Looting X, Sweeping Edge X, Fire Aspect X, Smite X, Bane of Arthropods X, Mending I',
      customEnchants: '12 max-level SuperEnchants (Chain Lightning III, Doublestrike III, Executioner III, Healthsteal III, Dragon Hunter V, Hell Hunter IV, SkullCrusher IV, Withering III, Frostbite III, Bloodlust III, Momentum III, Abiding I)',
      enderDragonPeerlessImmunity: true
    },
    effects: L(
      'Base Damage 1.000 (kualitas Peerless), unbreakable, aura ungu abyssal, 8 vanilla enchant Lv.10 (kecuali Mending I) + 12 SuperEnchants level maks. Abyssal Rift: +25% cleave damage + Wither I (3s) & Slowness I (2s). CATATAN: Ender Dragon kebal terhadap senjata Peerless (peerless-immunity: true).',
      '1,000 Base Damage (Peerless quality), unbreakable, purple abyssal aura, 8 Lv.10 vanilla enchants (Mending I) + 12 max-level SuperEnchants. Abyssal Rift: +25% cleave damage + Wither I (3s) & Slowness I (2s). NOTE: The Ender Dragon is immune to Peerless weapons (peerless-immunity: true).'
    ),
    cooldown: L('5 detik (Abyssal Rift)', '5s (Abyssal Rift)'),
    usage: L(
      'Senjata Mythic puncak untuk mob & boss non-Dragon. Serangan ke Ender Dragon otomatis dibatalkan karena aturan peerless-immunity: true (kredit model dasar: Dreaded Blade by @capellastudio, CC BY 4.0).',
      'Apex Mythic weapon for non-Dragon mobs and bosses. Attacks against the Ender Dragon are cancelled under peerless-immunity: true (base model credit: Dreaded Blade by @capellastudio, CC BY 4.0).'
    ),
    crossLinks: [
      { label: L('Kunci Destiny Crate', 'Destiny Crate Key'), to: '/wiki/items#item-key_destiny' },
      { label: L('Ender Dragon Raid', 'Ender Dragon Raid'), to: '/wiki/dungeons#dg-ender-dragon-raid' }
    ]
  }
]

// 10 Stone Variant Recipes parsed directly from StoneVariantRecipeModule.java
const stoneSrc = readFileSync(resolve(CORE_DIR, 'StoneVariantRecipeModule.java'), 'utf8')
const stoneSpecs = []
for (const m of stoneSrc.matchAll(
  /new RecipeSpec\("([^"]+)",\s*Material\.([A-Z_]+),\s*(\d+),\s*"(SHAPELESS|STONECUTTING)",\s*new Material\{?\{([^}]+)\}\}/g
)) {
  const keyName = m[1]
  const output = m[2]
  const amount = Number(m[3])
  const kind = m[4]
  const ingredients = m[5]
    .split(',')
    .map((s) => s.trim().replace(/^Material\./, ''))
    .filter(Boolean)
  stoneSpecs.push({ keyName, output, amount, kind, ingredients })
}
// Fallback regex without optional brace quirk
if (stoneSpecs.length !== 10) {
  stoneSpecs.length = 0
  for (const m of stoneSrc.matchAll(
    /new RecipeSpec\("([^"]+)",\s*Material\.([A-Z_]+),\s*(\d+),\s*"(SHAPELESS|STONECUTTING)",\s*new Material\[\]\{([^}]+)\}\)/g
  )) {
    const keyName = m[1]
    const output = m[2]
    const amount = Number(m[3])
    const kind = m[4]
    const ingredients = m[5]
      .split(',')
      .map((s) => s.trim().replace(/^Material\./, ''))
      .filter(Boolean)
    stoneSpecs.push({ keyName, output, amount, kind, ingredients })
  }
}
if (stoneSpecs.length !== 10) throw new Error(`Expected 10 stone recipes, parsed ${stoneSpecs.length}`)

const stoneRecipesSummary = []
for (const sp of stoneSpecs) {
  const outLabel = prettyMaterial(sp.output)
  const outIcon = vIcon(sp.output.toLowerCase())
  const ingSlots = sp.ingredients.map((mat) => slot(prettyMaterial(mat), 1, vIcon(mat.toLowerCase()), `minecraft:${mat.toLowerCase()}`, mat))
  const isCut = sp.kind === 'STONECUTTING'
  const recipeNsId = `amorfati:${sp.keyName}`
  const resultMcId = `minecraft:${sp.output.toLowerCase()}`
  let recipe
  if (isCut) {
    recipe = makeStonecutterRecipe(
      recipeNsId,
      resultMcId,
      ingSlots[0],
      outLabel,
      outIcon,
      sp.amount,
      L(
        `Potong ${ingSlots[0].label} di Stonecutter untuk menghasilkan ${sp.amount}× ${outLabel} (Java & Bedrock).`,
        `Cut ${ingSlots[0].label} in a Stonecutter to produce ${sp.amount}× ${outLabel} (Java & Bedrock).`
      )
    )
  } else {
    const grid = Array(9).fill(null)
    for (let i = 0; i < ingSlots.length && i < 9; i++) grid[i] = ingSlots[i]
    recipe = makeCrafting3x3(
      recipeNsId,
      resultMcId,
      grid,
      outLabel,
      outIcon,
      sp.amount,
      L(
        `Resep shapeless (bebas posisi) di Crafting Table untuk menghasilkan ${sp.amount}× ${outLabel}.`,
        `Shapeless Crafting Table recipe (any slot arrangement) yielding ${sp.amount}× ${outLabel}.`
      )
    )
  }
  const ingNames = ingSlots.map((s) => s.label).join(' + ')
  const entryId = `recipe_${sp.keyName}`
  const displayId = `${outLabel} (${isCut ? 'Stonecutter' : 'Shapeless'} ${sp.amount}×)`
  const displayEn = `${outLabel} (${isCut ? 'Stonecutter' : 'Shapeless'} ${sp.amount}×)`

  relicItems.push({
    id: entryId,
    name: L(displayId, displayEn),
    category: 'relics',
    subCategory: 'stone-variant-recipe',
    rarity: 'COMMON',
    availabilityStatus: 'ACTIVE',
    availabilityNote: null,
    icon: outIcon,
    sourcePlugin: 'AmorfatiCore (StoneVariantRecipeModule)',
    obtainSources: [isCut ? 'stonecutter' : 'crafting'],
    obtain: L(
      `Otomatis terbuka di Recipe Book saat join (${isCut ? 'Stonecutter' : 'Crafting Table shapeless'}).`,
      `Auto-unlocked in Recipe Book on join (${isCut ? 'Stonecutter' : 'shapeless Crafting Table'}).`
    ),
    craftable: true,
    recipe,
    stats: {
      recipeKind: isCut ? 'STONECUTTING' : 'SHAPELESS',
      outputAmount: sp.amount,
      namespaceKey: `amorfati:${sp.keyName}`
    },
    effects: L(
      `${ingNames} → ${sp.amount}× ${outLabel}. Mempermudah builder tanpa hambatan Quartz.`,
      `${ingNames} → ${sp.amount}× ${outLabel}. Removes Quartz bottlenecks for builders.`
    ),
    usage: L(
      `Kompatibel penuh Java & Bedrock. Pakai di ${isCut ? 'Stonecutter' : 'Crafting Table'} kapan saja.`,
      `Fully compatible with Java & Bedrock. Use in a ${isCut ? 'Stonecutter' : 'Crafting Table'} anytime.`
    )
  })
  stoneRecipesSummary.push({
    id: entryId,
    namespaceKey: `amorfati:${sp.keyName}`,
    kind: isCut ? 'stonecutter' : 'crafting_3x3',
    output: outLabel,
    amount: sp.amount,
    ingredients: sp.ingredients.map((m) => prettyMaterial(m))
  })
}

// ---------- 7. Build 64 MoreSwords (verified base materials & crate membership ONLY; NO unverified dmg/skills!) ----------
const cpSrc = readFileSync(resolve(CORE_DIR, 'CratePreviewIconFixModule.java'), 'utf8')
const swordDefs = []
for (const m of cpSrc.matchAll(/Map\.entry\("([^"]+)",\s*PreviewVisual\.sword\(Material\.([A-Z_]+),\s*"([^"]+)"\)\)/g)) {
  swordDefs.push({ rawName: m[1], baseMaterial: m[2], id: m[3] })
}
if (swordDefs.length !== 64) throw new Error(`Expected 64 MoreSwords, parsed ${swordDefs.length}`)

const crateBySwordName = new Map()
for (const c of serverId.dataTables.crates || []) {
  for (const sLine of c.categories?.swords || []) {
    const sName = String(sLine).split(' (')[0].trim().toLowerCase()
    crateBySwordName.set(sName, { id: c.id, name: c.name, priceNormal: c.priceNormal, priceVip: c.priceVip })
  }
}

const CRATE_RARITY = {
  wave: 'UNCOMMON',
  amber: 'RARE',
  echo: 'RARE',
  lumina: 'EPIC',
  destiny: 'LEGENDARY'
}

const moreSwordsItems = swordDefs.map((sw) => {
  const crateInfo = crateBySwordName.get(sw.rawName.toLowerCase()) || null
  const prettyName = sw.rawName
    .split(' ')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ')
  const rarity = crateInfo ? CRATE_RARITY[crateInfo.id] || 'RARE' : 'RARE'
  const obtainId = crateInfo
    ? `${crateInfo.name} (${crateInfo.priceNormal} / VIP ${crateInfo.priceVip}) — daftar crate lokal.`
    : 'Tidak tercantum di tabel 5 Crate lokal; cek sumber perolehan langsung di /swords in-game.'
  const obtainEn = crateInfo
    ? `${crateInfo.name} (${crateInfo.priceNormal} / VIP ${crateInfo.priceVip}) — local crate listing.`
    : 'Not listed inside the 5 local crate tables; check availability directly via /swords in-game.'
  const crossLinks = crateInfo
    ? [{ label: L(`Kunci ${crateInfo.name}`, `${crateInfo.name} Key`), to: `/wiki/items#item-key_${crateInfo.id}` }]
    : []

  return {
    id: sw.id,
    name: L(prettyName, prettyName),
    category: 'moreswords',
    subCategory: crateInfo ? `crate-${crateInfo.id}` : 'swords-catalog',
    rarity,
    availabilityStatus: 'ACTIVE',
    availabilityNote: null,
    icon: `/wiki/assets/items/moreswords/${sw.id}.png`,
    sourcePlugin: 'MoreSwords (CratePreviewIconFixModule)',
    obtainSources: crateInfo ? ['crate'] : ['in-game-command'],
    obtain: L(obtainId, obtainEn),
    craftable: false,
    recipe: null,
    stats: {
      baseMaterial: prettyMaterial(sw.baseMaterial),
      crateTier: crateInfo ? crateInfo.name : 'Check /swords',
      damageAndSkills: 'Check /swords in-game'
    },
    effects: MORESWORDS_CAVEAT,
    cooldown: L('Cek di /swords', 'Check /swords'),
    usage: L(
      `Senjata MoreSwords bermodel ${prettyMaterial(sw.baseMaterial)} (model kustom moreswords:${sw.id}). ${MORESWORDS_CAVEAT.id}.`,
      `MoreSwords weapon using base material ${prettyMaterial(sw.baseMaterial)} (custom model moreswords:${sw.id}). ${MORESWORDS_CAVEAT.en}.`
    ),
    crossLinks
  }
})

// ---------- 8. Build Incendium Items (27 custom-sprite + 5 Legacy vanilla-textured = 32; excludes 2 identical dupes & Reignited-only items) ----------
const INC_BASE_URL = 'https://wiki.catter.dev/items/'
const incendiumSpecs = [
  ['blazing', 'Blazing Hatchet', 'EPIC', 'ACTIVE', 'Netherite Axe', 'structure-loot',
    L('Forbidden Castle (ruang Pyro / Pyromaniac).', 'Forbidden Castle (Pyro / Pyromaniac rooms).'),
    L('Attack Damage 9, Speed 0.7, Durability 2,031. Memicu ledakan api 3 damage + knockback (CD 2s) dan membakar log yang ditebang menjadi Charcoal. Kebal lava/ledakan.', '9 Attack Damage, 0.7 Speed, 2,031 Durability. Creates a fiery explosion dealing 3 damage + knockback (2s CD) and turns mined logs into Charcoal. Fire/explosion immune.'),
    L('2 detik', '2s'),
    L('Kapak bertarung & tebang kayu otomatis jadi Charcoal di Nether.', 'Combat axe and automatic charcoal-making logger in the Nether.'),
    'forbidden-castle'],
  ['cake_batter', 'Cake Batter', 'UNCOMMON', 'ACTIVE', 'Cake', 'mob-drop',
    L('Drop acak dari boss koki skeleton Torte di struktur Quartz Kitchen.', 'Randomly dropped by the skeleton chef Torte inside the Quartz Kitchen.'),
    L('Base Item: Cake (DMG 2, Speed 2.1). Memukul musuh memicu peluang memberi Saturation II atau Hunger VI (5s) kepada target dan pengguna. Kebal lava/ledakan.', 'Base Item: Cake (2 DMG, 2.1 Speed). Striking foes triggers a chance to apply either Saturation II or Hunger VI (5s) to both target and user. Lava/explosion immune.'),
    L('On-hit', 'On-hit'),
    L('Item trofi humoris dari Quartz Kitchen (memakai tekstur vanilla Cake).', 'Novelty trophy drop from Quartz Kitchen (uses vanilla Cake texture).'),
    'quartz-kitchen', null, vIcon('cake')],
  ['charm', 'Infernal Charm', 'RARE', 'ACTIVE', 'Nether Star', 'crafting',
    L('Crafting Table: 1 Nether Star dikelilingi 8 Blaze Powder (resep juga terbuka dari lectern Infernal Altar).', 'Crafting Table: 1 Nether Star surrounded by 8 Blaze Powder (unlocked via Infernal Altar lectern).'),
    L('Dalam radius 20 blok dari Infernal Altar: memanggil boss Hovering Inferno (item habis). Dalam 256 blok: mengeluarkan partikel penunjuk arah ke altar terdekat.', 'Within 20 blocks of an Infernal Altar: summons the Hovering Inferno (consumed). Within 256 blocks: spawns guiding particles toward the nearest altar.'),
    L('5 detik (use time)', '5s use time'),
    L('Gunakan untuk melacak Infernal Altar dan memulai pertarungan Hovering Inferno.', 'Use to locate Infernal Altars and summon the Hovering Inferno.'),
    'infernal-altar',
    makeCrafting3x3(
      'incendium:infernal_charm',
      'incendium:infernal_charm',
      [
        slot('Blaze Powder', 1, vIcon('blaze_powder'), 'minecraft:blaze_powder', 'BLAZE_POWDER'),
        slot('Blaze Powder', 1, vIcon('blaze_powder'), 'minecraft:blaze_powder', 'BLAZE_POWDER'),
        slot('Blaze Powder', 1, vIcon('blaze_powder'), 'minecraft:blaze_powder', 'BLAZE_POWDER'),
        slot('Blaze Powder', 1, vIcon('blaze_powder'), 'minecraft:blaze_powder', 'BLAZE_POWDER'),
        slot('Nether Star', 1, vIcon('nether_star'), 'minecraft:nether_star', 'NETHER_STAR'),
        slot('Blaze Powder', 1, vIcon('blaze_powder'), 'minecraft:blaze_powder', 'BLAZE_POWDER'),
        slot('Blaze Powder', 1, vIcon('blaze_powder'), 'minecraft:blaze_powder', 'BLAZE_POWDER'),
        slot('Blaze Powder', 1, vIcon('blaze_powder'), 'minecraft:blaze_powder', 'BLAZE_POWDER'),
        slot('Blaze Powder', 1, vIcon('blaze_powder'), 'minecraft:blaze_powder', 'BLAZE_POWDER')
      ],
      'Infernal Charm',
      iIcon('charm'),
      1,
      L('Dapat di-craft di Crafting Table biasa.', 'Craftable at a standard Crafting Table.')
    )],
  ['chilling', 'Chilling Blade', 'RARE', 'ACTIVE', 'Diamond Sword', 'structure-loot',
    L('Chest Coolant Room di struktur Forbidden Castle.', 'Coolant Room chests inside the Forbidden Castle.'),
    L('Memberi efek Slowness pada musuh saat dipukul dan langsung membekukan jiwa Restless Spirit menjadi es saat dikalahkan.', 'Applies Slowness to struck mobs and freezes Restless Spirit souls into ice when defeated.'),
    L('On-hit', 'On-hit'),
    L('Pedang kontrol crowd efektif untuk menahan mob Nether cepat & Restless Spirit.', 'Crowd-control blade ideal against fast Nether mobs and Restless Spirits.'),
    'forbidden-castle'],
  ['daybreaker', 'Daybreaker', 'LEGENDARY', 'ACTIVE', 'Netherite Sword', 'structure-loot',
    L('Ruang bawah tanah Sanctum (ujung labirin).', 'Sanctum basement at the end of the maze.'),
    L('Attack Damage 4, Speed 2.0, Durability 2,031. Combo 3 tebasan + 1 tusukan lunge. Mob yang mati berpeluang drop Gold Nugget/Ingot. Bersinergi dengan Prismatica.', '4 Attack Damage, 2.0 Speed, 2,031 Durability. 3-slash + lunge-jab combo. Slain mobs can drop Gold Nuggets/Ingots. Synergizes with Prismatica.'),
    L('Combo 4-hit', '4-hit combo'),
    L('Pedang kombo cepat untuk tekanan konstan & farming emas.', 'Fast combo blade for constant pressure and gold farming.'),
    'sanctum'],
  ['firestorm', 'Firestorm', 'LEGENDARY', 'ACTIVE', 'Crossbow', 'vault-loot',
    L('Struktur Infernal Altar / reward Hovering Inferno (pada Incendium Reignited melalui Infernal Altar Vault).', 'Infernal Altar / Hovering Inferno reward (in Incendium Reignited via the Infernal Altar Vault).'),
    L('Projectile Damage 12, Durability 465. Menyimpan hingga 5 Spectral Arrow untuk tembakan cepat beruntun yang meledak (radius 2.5 blok, 6 dmg + api 4.5s).', '12 Projectile Damage, 465 Durability. Stores up to 5 Spectral Arrows for rapid explosive fire streams (2.5-block radius, 6 dmg + 4.5s burn).'),
    L('2 detik charge', '2s charge'),
    L('Sneak sambil memegang Firestorm untuk mengisi hingga 5 tembakan Spectral Arrow.', 'Sneak while holding Firestorm to bank up to 5 Spectral Arrow charges.'),
    'infernal-altar'],
  ['greatsword', 'Greatsword of Sacrifice', 'EPIC', 'ACTIVE', 'Netherite Sword', 'structure-loot',
    L('Peluang 50% di puncak menara utama Forbidden Castle.', '50% chance at the top level of the Forbidden Castle main tower.'),
    L('Attack Damage 19–21, Speed 0.7, Durability 2,031. Melumpuhkan perisai 2s namun memberi true recoil damage 20% HP saat ini ke pengguna (terpengaruh Strength/Weakness).', '19–21 Attack Damage, 0.7 Speed, 2,031 Durability. Disables shields for 2s but inflicts 20% current-HP true recoil damage (scaled by Strength/Weakness).'),
    L('Pasif per hit', 'Passive per hit'),
    L('Pedang burst high-risk untuk menghabisi target keras saat HP aman.', 'High-risk burst greatsword for breaking tough targets when your HP allows.'),
    'forbidden-castle'],
  ['hazmat_helmet', 'Hazmat Helmet', 'UNCOMMON', 'ACTIVE', 'Leather Helmet', 'structure-loot',
    L('Oxidized Copper Chest di Nether Reactor atau drop dari Reactor Director.', 'Oxidized Copper Chests in the Nether Reactor or dropped by the Reactor Director.'),
    L('Base Item: Leather Helmet (Durability 225, +3 Armor, hex #5EE516). Dilengkapi enchant Poison Protection untuk menahan racun Toxic Heap/Reactor.', 'Base Item: Leather Helmet (225 Durability, +3 Armor, hex #5EE516). Includes Poison Protection against Toxic Heap/Reactor hazards.'),
    L('Pasif', 'Passive'),
    L('Bagian dari set Hazmat Suit (memakai ikon Leather Helmet vanilla terwarnai).', 'Part of the Hazmat Suit set (uses dyed vanilla Leather Helmet sprite).'),
    'nether-reactor', null, vIcon('leather_helmet')],
  ['hazmat_chestplate', 'Hazmat Chestplate', 'UNCOMMON', 'ACTIVE', 'Leather Chestplate', 'structure-loot',
    L('Oxidized Copper Chest di Nether Reactor atau drop dari Reactor Director.', 'Oxidized Copper Chests in the Nether Reactor or dropped by the Reactor Director.'),
    L('Base Item: Leather Chestplate (Durability 240, +7 Armor, hex #5EE516). Dilengkapi enchant Poison Protection.', 'Base Item: Leather Chestplate (240 Durability, +7 Armor, hex #5EE516). Includes Poison Protection.'),
    L('Pasif', 'Passive'),
    L('Bagian dari set Hazmat Suit (memakai ikon Leather Chestplate vanilla terwarnai).', 'Part of the Hazmat Suit set (uses dyed vanilla Leather Chestplate sprite).'),
    'nether-reactor', null, vIcon('leather_chestplate')],
  ['hazmat_leggings', 'Hazmat Leggings', 'UNCOMMON', 'ACTIVE', 'Leather Leggings', 'structure-loot',
    L('Oxidized Copper Chest di Nether Reactor atau drop dari Reactor Director.', 'Oxidized Copper Chests in the Nether Reactor or dropped by the Reactor Director.'),
    L('Base Item: Leather Leggings (Durability 165, +5 Armor, hex #5EE516). Dilengkapi enchant Poison Protection.', 'Base Item: Leather Leggings (165 Durability, +5 Armor, hex #5EE516). Includes Poison Protection.'),
    L('Pasif', 'Passive'),
    L('Bagian dari set Hazmat Suit (memakai ikon Leather Leggings vanilla terwarnai).', 'Part of the Hazmat Suit set (uses dyed vanilla Leather Leggings sprite).'),
    'nether-reactor', null, vIcon('leather_leggings')],
  ['hazmat_boots', 'Hazmat Boots', 'UNCOMMON', 'ACTIVE', 'Leather Boots', 'structure-loot',
    L('Oxidized Copper Chest di Nether Reactor atau drop dari Reactor Director.', 'Oxidized Copper Chests in the Nether Reactor or dropped by the Reactor Director.'),
    L('Base Item: Leather Boots (Durability 195, +3 Armor, hex #5EE516). Dilengkapi enchant Poison Protection.', 'Base Item: Leather Boots (195 Durability, +3 Armor, hex #5EE516). Includes Poison Protection.'),
    L('Pasif', 'Passive'),
    L('Bagian dari set Hazmat Suit (memakai ikon Leather Boots vanilla terwarnai).', 'Part of the Hazmat Suit set (uses dyed vanilla Leather Boots sprite).'),
    'nether-reactor', null, vIcon('leather_boots')],
  ['hefty', 'Hefty Pickaxe', 'EPIC', 'ACTIVE', 'Netherite Pickaxe', 'structure-loot',
    L('Armor stand di ruang Blacksmith 2×1 Forbidden Castle.', 'Armor stand in the 2×1 Blacksmith room of the Forbidden Castle.'),
    L('Durability 4,062. Kecepatan gali meningkat makin dalam di Nether (+0.6 di Y>=97 hingga +5.5 di Y<=16). Tidak kompatibel dengan Efficiency.', '4,062 Durability. Mining speed scales deeper in the Nether (+0.6 at Y>=97 up to +5.5 at Y<=16). Incompatible with Efficiency.'),
    L('Pasif', 'Passive'),
    L('Pickaxe penggali Nether terbaik untuk berburu Ancient Debris di Y<=16.', 'Premier Nether excavator for clearing Ancient Debris tunnels at Y<=16.'),
    'forbidden-castle'],
  ['holy_wrath', 'Holy Wrath', 'LEGENDARY', 'ACTIVE', 'Crossbow', 'mob-drop',
    L('Drop dari Sanctum Guardian di dalam vault Sanctum.', 'Dropped by Sanctum Guardians inside the Sanctum vault.'),
    L('Hanya memakai Spectral Arrow: membakar target dan memunculkan spiral 24 panah berapi ke segala arah. Bersinergi dengan Prismatica.', 'Loads Spectral Arrows only: ignites targets and unleashes a spiral of 24 flaming arrows spreading fire patches. Synergizes with Prismatica.'),
    L('Charge crossbow', 'Crossbow charge'),
    L('Crossbow AoE api kuat untuk membersihkan ruang dungeon padat.', 'Strong AoE fire crossbow for clearing dense dungeon rooms.'),
    'sanctum'],
  ['infernal_elytra', 'Infernal Wings', 'MYTHIC', 'TEMPORARILY_DISABLED', 'Elytra', 'smithing',
    L('Smithing Table (Incendium Legacy): gabungkan Elytra + Infernal Feather (tanpa template terpisah; Infernal Feather ~20% drop dari Hovering Inferno). Catatan: upgrade menghapus enchant Elytra lama. (Pada Incendium Reignited, Tattered Infernal Wings menggantikan Infernal Feather.)', 'Smithing Table (Incendium Legacy): combine Elytra + Infernal Feather (no separate template; Infernal Feather ~20% drop from Hovering Inferno). Note: upgrading removes prior Elytra enchantments. (Incendium Reignited replaces Infernal Feather with Tattered Infernal Wings.)'),
    L('Durability 432, +6 Armor, +1 Toughness, -5% Movement Speed, -33% waktu terbakar. Kebal lava/ledakan.', '432 Durability, +6 Armor, +1 Toughness, -5% Movement Speed, -33% burn duration. Lava/explosion immune.'),
    L('Pasif', 'Passive'),
    L('Dinonaktifkan sementara oleh ElytraControlModule AMORFATI (semua Elytra diblokir untuk pemain non-bypass).', 'Temporarily disabled by AMORFATI ElytraControlModule (all Elytras blocked for non-bypass players).'),
    'infernal-altar',
    makeSmithingRecipe(
      'incendium:infernal_wings',
      'incendium:infernal_elytra',
      null,
      slot('Elytra', 1, vIcon('elytra'), 'minecraft:elytra', 'ELYTRA'),
      slot('Infernal Feather', 1, iIcon('infernal_feather'), 'incendium:infernal_feather', 'INFERNAL_FEATHER'),
      'Infernal Wings',
      iIcon('infernal_elytra'),
      L('Incendium Legacy: Elytra + Infernal Feather di Smithing Table (tanpa template; menghapus enchant lama). Elytra saat ini nonaktif sementara di AMORFATI.', 'Incendium Legacy: Elytra + Infernal Feather at a Smithing Table (no template; strips prior enchants). Elytras are temporarily disabled on AMORFATI.')
    )],
  ['infernal_feather', 'Infernal Feather', 'EPIC', 'ACTIVE', 'Item', 'boss-drop',
    L('Drop (~20%) dari boss Hovering Inferno di Infernal Altar (Incendium Legacy).', '~20% drop from the Hovering Inferno boss at the Infernal Altar (Incendium Legacy).'),
    L('Material Smithing Table (tanpa template) untuk meng-upgrade Elytra → Infernal Wings di Incendium Legacy. Catatan: proses upgrade menghapus enchant Elytra sebelumnya.', 'Smithing Table addition material (no template needed) to upgrade Elytra → Infernal Wings in Incendium Legacy. Note: upgrading removes existing Elytra enchantments.'),
    L('Material', 'Material'),
    L('Simpan untuk meng-upgrade Elytra menjadi Infernal Wings ketika mode Elytra dibuka kembali. (Pada Incendium Reignited, item ini digantikan Tattered Infernal Wings.)', 'Save to upgrade an Elytra into Infernal Wings once Elytra mode is re-enabled. (In Incendium Reignited, replaced by Tattered Infernal Wings.)'),
    'infernal-altar'],
  ['lunacy', 'Torch of Lunacy', 'RARE', 'ACTIVE', 'Blaze Rod (Soul Torch)', 'mob-drop',
    L('Drop dari Pipeline Sentry di struktur Pipeline.', 'Dropped by Pipeline Sentries in the Pipeline.'),
    L('Selama berada di inventory, radius deteksi Dune Blaze di sekitar pemain menyusut drastis. Kebal lava/ledakan.', 'While carried in your inventory, greatly reduces nearby Dune Blaze detection range. Lava/explosion immune.'),
    L('Pasif di inventory', 'Passive in inventory'),
    L('Bawa selalu saat menjelajahi bioma Infernal Dunes.', 'Keep in your inventory when exploring the Infernal Dunes.'),
    'pipeline'],
  ['multiplex', 'Multiplex', 'EPIC', 'ACTIVE', 'Crossbow', 'structure-loot',
    L('Puncak menara memanah (archery tower) di Forbidden Castle.', 'Top of the archery-themed tower in the Forbidden Castle.'),
    L('Projectile Damage 11, Durability 465, charge 2s. Menembakkan semburan 4–11 panah api tambahan jarak dekat bersebaran lebar (tidak kompatibel Multishot).', '11 Projectile Damage, 465 Durability, 2s charge. Fires a short-range spread of 4–11 extra fiery arrows (incompatible with Multishot).'),
    L('2 detik charge', '2s charge'),
    L('Senjata shotgun jarak dekat di koridor sempit Nether.', 'Close-quarters shotgun crossbow for tight Nether corridors.'),
    'forbidden-castle'],
  ['necrotic_shield', 'Necrotic Shield', 'EPIC', 'ACTIVE', 'Shield', 'boss-drop',
    L('Peluang drop 20% dari boss Hovering Inferno (Infernal Altar).', '20% drop chance from the Hovering Inferno boss (Infernal Altar).'),
    L('Menahan serangan memicu ledakan kematian yang memberikan efek Wither pada penyerang.', 'Parrying/blocking attacks releases an explosion of death applying Wither to attackers.'),
    L('Cooldown shield', 'Shared shield CD'),
    L('Perisai balasan agresif terhadap mob & boss jarak dekat.', 'Aggressive counter-attack shield against melee mobs and bosses.'),
    'infernal-altar'],
  ['piglin_slayer', 'Piglin Slayer', 'UNCOMMON', 'ACTIVE', 'Stone Sword', 'structure-loot',
    L('Langka di Oxidized Copper Chest dalam struktur Ruined Lab.', 'Rarely found in Oxidized Copper Chests inside the Ruined Lab.'),
    L('Attack Damage 5, Speed 1.6, Durability 131. Membawa enchant Pork Cleaver III bawaan untuk membasmi Piglin.', '5 Attack Damage, 1.6 Speed, 131 Durability. Comes with built-in Pork Cleaver III to exterminate Piglins.'),
    L('Pasif', 'Passive'),
    L('Nama asli tampil teracak (Zalgo). Efektif untuk membersihkan bastion atau kastil Piglin.', 'Displayed with Zalgo text in-game. Effective for clearing Piglin castles or bastions.'),
    'ruined-lab'],
  ['powder', 'Unstable Powder', 'UNCOMMON', 'ACTIVE', 'Lingering Potion', 'structure-loot',
    L('Barrel & drop Piglin Alchemist di Forbidden Castle (pada Incendium Reignited juga lewat barter Warren Crest di Piglin Village).', 'Barrels & Piglin Alchemist drops in Forbidden Castle (in Incendium Reignited also via Warren Crest bartering in Piglin Villages).'),
    L('Stack hingga 16. Lempar untuk ledakan cahaya tanpa merusak blok dan memberi efek Glowing ke seluruh entity dalam radius 35 blok.', 'Stacks to 16. Throw for a harmless flash granting Glowing to all entities within a 35-block radius.'),
    L('Sekali pakai', 'Consumable'),
    L('Berguna melacak mob atau musuh tersembunyi di balik dinding dungeon.', 'Great for revealing hidden mobs and threats behind dungeon walls.'),
    'forbidden-castle'],
  ['prismatic_shield', 'Prismatica (Prismatic Shield)', 'LEGENDARY', 'ACTIVE', 'Shield', 'structure-loot',
    L('Struktur Incendium (dua varian kosmetik Prismatica).', 'Incendium structures (exists in two cosmetic variants).'),
    L('Durability 1,021. Menyimpan hingga 5 charge Prismatic Sword (7.5s/charge) yang mengejar & meledak 3.5 dmg + Glowing 10s saat menangkis. Sinergi dengan Daybreaker, Holy Wrath, & Withersbane.', '1,021 Durability. Stores up to 5 Prismatic Sword charges (7.5s each) homing for 3.5 explosion dmg + 10s Glowing on block. Synergizes with Daybreaker, Holy Wrath, & Withersbane.'),
    L('7.5 detik / charge', '7.5s / charge'),
    L('Repair dengan Diamond. Perisai endgame utama untuk gaya main parry & combo.', 'Repair with Diamonds. Premier endgame shield for parry & synergy combos.'),
    'sanctum'],
  ['radiation_shield', 'Radiation Shield', 'RARE', 'ACTIVE', 'Shield', 'structure-loot',
    L('Oxidized Copper Chest di dasar Nether Reactor (dijaga Ghast Sentry).', 'Oxidized Copper Chest at the bottom of the Nether Reactor (guarded by Ghast Sentry).'),
    L('Durability 672. Menangkis serangan memancarkan awan racun Poison I (10s) radius 4.5 blok. Shared CD 6 detik.', '672 Durability. Blocking attacks radiates Poison I (10s) in a 4.5-block radius. Shared 6s cooldown.'),
    L('6 detik (shared)', '6s (shared)'),
    L('Repair dengan Iron Ingot. Bagus untuk menahan kerumunan mob di ruangan sempit.', 'Repair with Iron Ingots. Strong crowd control in enclosed fights.'),
    'nether-reactor'],
  ['ragnarok', 'Ragnarok', 'LEGENDARY', 'ACTIVE', 'Bow', 'mob-drop',
    L('Drop dari Sanctum Illusionist di ruang bawah tanah Sanctum.', 'Dropped by a Sanctum Illusionist in the Sanctum basement.'),
    L('Durability 384, charge hingga 5s, jangkauan 32 blok. Tembakan petir menembus 2–9 damage (+1/level Power); menyambar petir saat charge penuh. Sinergi Sentry\'s Wrath & Voltaic Trident.', '384 Durability, up to 5s charge, 32-block reach. Piercing lightning beam (2–9 dmg, +1/Power level); strikes lightning at full charge. Synergizes with Sentry\'s Wrath & Voltaic Trident.'),
    L('5 detik max charge', '5s max charge'),
    L('Kombo dengan Voltaic Crystal atau bola Sentry\'s Wrath untuk ledakan berantai.', 'Shoot Voltaic Crystals or Sentry\'s Wrath bolts to supercharge chain detonations.'),
    'sanctum'],
  ['restless', 'Restless Nature', 'UNCOMMON', 'ACTIVE', 'Throwable Seed', 'mob-drop',
    L('Drop dari Restless Spirit di bioma Withered Forest (tidak drop jika diusir memakai Chainmail).', 'Dropped by Restless Spirits in the Withered Forest (does not drop if exorcised using Chainmail).'),
    L('Lempar ke Netherrack, Soul Soil, atau Basalt di Nether untuk langsung menumbuhkan pohon kustom Nether.', 'Throw onto Netherrack, Soul Soil, or Basalt in the Nether to instantly grow a custom Nether tree.'),
    L('Sekali pakai', 'Consumable'),
    L('Item dekorasi & penghijauan bioma Nether untuk builder.', 'Decorative terraforming seed for builders restoring Nether flora.'),
    'withered-forest'],
  ['scarlet', 'Scarlet Rapier', 'EPIC', 'ACTIVE', 'Netherite Sword', 'structure-loot',
    L('Peluang 50% di puncak menara utama Forbidden Castle.', '50% chance at the top level of the Forbidden Castle main tower.'),
    L('Attack Damage 6–7, Speed 1.7–1.9, Durability 2,031. 10% proc vampiric saat hit (Regen II 4s) & parry window 0.5 detik (CD 3s).', '6–7 Attack Damage, 1.7–1.9 Speed, 2,031 Durability. 10% vampiric proc on hit (Regen II 4s) & 0.5s parry window (3s CD).'),
    L('3 detik (parry)', '3s (parry)'),
    L('Senjata duel sustain lincah yang memulihkan HP saat membunuh maupun menangkis.', 'Agile sustain dueling blade healing on kills and timed parries.'),
    'forbidden-castle'],
  ['scouts', "Scout's Battle Helm", 'EPIC', 'ACTIVE', 'Netherite Helmet', 'mob-drop',
    L('Drop dari Piglin Scout di Forbidden Castle (10% chance spawn memakainya).', 'Dropped by Piglin Scouts in the Forbidden Castle (10% spawn wear chance).'),
    L('Durability 407. Pada HP penuh memperlambat -10% speed; makin sekarat makin cepat (hingga +90% speed di 2.5 hati).', '407 Durability. Slows by -10% at full HP; ramps up to +90% speed at 2.5 hearts.'),
    L('Pasif', 'Passive'),
    L('Helm berisiko tinggi bagi pemain agresif yang mengandalkan kecepatan kabur.', 'High-risk mobility helmet favoring aggressive low-HP escapes.'),
    'forbidden-castle'],
  ['scroll_of_returning', 'Scroll of Returning', 'RARE', 'ACTIVE', 'Paper', 'mob-drop',
    L('Drop dari Sanctum Illusionist di dalam Sanctum.', 'Dropped by Illusionists inside the Sanctum.'),
    L('Hanya berfungsi di Nether: membentuk cincin radius 3 blok selama 6s untuk teleport kembali ke titik masuk Overworld (60% peluang item tidak hancur).', 'Works in the Nether only: creates a 3-block ring for 6s warping players back to their Overworld entry point (60% chance to survive intact).'),
    L('6 detik channel', '6s channel'),
    L('Penyelamat ekspedisi Nether tanpa perlu mencari jalan pulang.', 'Expedition escape scroll returning safely from deep Nether runs.'),
    'sanctum'],
  ['sentrys_wrath', "Sentry's Wrath", 'LEGENDARY', 'ACTIVE', 'Crossbow', 'structure-loot',
    L('Ruang mekanisme tembaga dengan Pipeline Sentry di Forbidden Castle.', 'Copper-mechanism chamber with captured Pipeline Sentries in the Forbidden Castle.'),
    L('Projectile Damage 24, Durability 465, charge 2s. Menembakkan bola petir lambat (ledakan 12 dmg radius 4.5 blok). Menembak saat CD 4s meledakkan diri sendiri!', '24 Projectile Damage, 465 Durability, 2s charge. Launches a slow lightning orb (12 dmg, 4.5-block blast). Firing before its 4s CD explodes on the user!'),
    L('4 detik', '4s'),
    L('Tunggu partikel merah CD selesai sebelum menembak ulang. Bisa diarahkan ulang oleh Ragnarok.', 'Wait for the red CD particles to clear before firing again. Redirectable by Ragnarok.'),
    'forbidden-castle'],
  ['trailblazer', 'Trailblazer', 'LEGENDARY', 'ACTIVE', 'Bow', 'vault-loot',
    L('Struktur Infernal Altar / reward Hovering Inferno (pada Incendium Reignited melalui Infernal Altar Vault).', 'Infernal Altar / Hovering Inferno reward (in Incendium Reignited via the Infernal Altar Vault).'),
    L('Durability 384, CD 2.5s. Hanya Spectral Arrow + tarikan penuh: ledakan api yang skala damage-nya mengikuti jarak (3 hingga 22.5 dmg, +0.5/Power) + knockback besar.', '384 Durability, 2.5s CD. Full draw + Spectral Arrows only: distance-scaling blast (3 to 22.5 dmg, +0.5/Power) + heavy knockback.'),
    L('2.5 detik', '2.5s'),
    L('Juga dapat ditembak ke bawah kaki untuk melompat tinggi (rocket jump).', 'Can also be shot underfoot for weak-damage launch jumps.'),
    'infernal-altar'],
  ['voltaic', 'Voltaic Trident', 'LEGENDARY', 'ACTIVE', 'Trident', 'structure-loot',
    L('Puncak menara Voltaic Pylon di Nether.', 'Top level of the Voltaic Pylon tower in the Nether.'),
    L('Attack Damage 8–9, Speed 1.1, Durability 250. Perma-Loyalty; menumbuhkan Voltaic Crystal yang meledak petir 9 dmg (radius 4 blok) setelah ~6s. Tidak kompatibel Loyalty/Channeling/Riptide.', '8–9 Attack Damage, 1.1 Speed, 250 Durability. Perma-Loyalty; spawns Voltaic Crystals detonating for 9 lightning dmg (4-block radius) after ~6s. Incompatible with Loyalty/Channeling/Riptide.'),
    L('2.5 detik', '2.5s'),
    L('Kombo dengan Ragnarok atau Sentry\'s Wrath untuk meledakkan kristal secara instan.', 'Combine with Ragnarok or Sentry\'s Wrath to detonate crystals immediately.'),
    'voltaic-pylon'],
  ['warping_witherblade', 'Warping Witherblade', 'MYTHIC', 'ACTIVE', 'Netherite Sword', 'boss-drop',
    L('Drop dari boss Warped Wither.', 'Dropped by the Warped Wither boss.'),
    L('Attack Damage 12, Speed 0.7, Move Speed -15% s.d. -22.5%, Durability 2,031. 33% Wither II on-hit, block mengurangi 25% melee & melepas awan Wither I (CD 6s), serta 2× XP kill.', '12 Attack Damage, 0.7 Speed, -15% to -22.5% Move Speed, 2,031 Durability. 33% Wither II on-hit, blocking cuts melee by 25% & emits Wither I cloud (6s CD), and grants 2× kill XP.'),
    L('6 detik (block)', '6s (block)'),
    L('Pedang berat pemanen XP & sustain melawan kerumunan mob.', 'Heavy greatsword built for XP farming and crowd wither control.'),
    'withered-forest'],
  ['withersbane', 'Withersbane', 'EPIC', 'ACTIVE', 'Gold Sword', 'mob-drop',
    L('Drop dari Piglin Knight Captain di Forbidden Castle.', 'Dropped by Piglin Knight Captains in the Forbidden Castle.'),
    L('Attack Damage 6, Speed 0.9, Durability 1,562. +3 damage & Bane Curse ke Skeleton/Wither/Zombified Piglin/Zoglin; memancarkan Holy Aura Slowness II (radius 25 blok). Sinergi Prismatica.', '6 Attack Damage, 0.9 Speed, 1,562 Durability. +3 dmg & Bane Curse vs undead Nether foes; projects Slowness II Holy Aura (25 blocks). Synergizes with Prismatica.'),
    L('Pasif aura', 'Passive aura'),
    L('Senjata anti-Wither Skeleton terbaik untuk ekspedisi Fortress & Withered Forest.', 'Best anti-Wither Skeleton blade for Fortress & Withered Forest runs.'),
    'forbidden-castle']
]

const INC_WIKI_SLUG = {
  blazing: 'blazing-hatchet',
  cake_batter: 'cake-batter',
  charm: 'infernal-charm',
  daybreaker: 'daybreaker',
  firestorm: 'firestorm',
  greatsword: 'greatsword-of-sacrifice',
  hazmat_helmet: 'hazmat-armor',
  hazmat_chestplate: 'hazmat-armor',
  hazmat_leggings: 'hazmat-armor',
  hazmat_boots: 'hazmat-armor',
  hefty: 'hefty-pickaxe',
  holy_wrath: 'holy-wrath',
  infernal_elytra: 'infernal-wings',
  infernal_feather: 'infernal-wings',
  lunacy: 'lunacy-torch',
  multiplex: 'multiplex',
  piglin_slayer: 'piglin-slayer',
  powder: 'unstable-powder',
  prismatic_shield: 'prismatica',
  radiation_shield: 'radiation-shield',
  ragnarok: 'ragnarok',
  restless: 'restless-nature',
  scarlet: 'scarlet-rapier',
  scouts: 'scouts-battle-helm',
  scroll_of_returning: 'returning-scroll',
  sentrys_wrath: 'sentrys-wrath',
  trailblazer: 'trailblazer',
  voltaic: 'voltaic-trident',
  warping_witherblade: 'warping-witherblade',
  withersbane: 'withersbane'
}

const incendiumItems = incendiumSpecs.map((sp) => {
  const [tex, name, rarity, status, baseMat, srcType, obtain, effects, cd, usage, dgSlug, recipe = null, iconOverride = null] = sp
  const icon = iconOverride || iIcon(tex)
  if (!icon) throw new Error(`Missing Incendium icon on disk: ${tex}`)
  return {
    id: `inc_${tex}`,
    name: L(name, name),
    category: 'incendium',
    subCategory: srcType,
    rarity,
    availabilityStatus: status,
    availabilityNote: status === 'TEMPORARILY_DISABLED'
      ? L(
          'Dinonaktifkan sementara — semua item Elytra diblokir oleh ElytraControlModule AMORFATI.',
          'Temporarily disabled — all Elytra items are blocked by AMORFATI ElytraControlModule.'
        )
      : null,
    icon,
    sourcePlugin: 'Incendium (Stardust Labs)',
    obtainSources: [srcType],
    obtain,
    craftable: Boolean(recipe),
    recipe,
    stats: {
      baseMaterial: baseMat,
      officialWiki: INC_WIKI_SLUG[tex] ? `${INC_BASE_URL}${INC_WIKI_SLUG[tex]}/` : 'https://wiki.catter.dev/'
    },
    effects,
    cooldown: cd,
    usage,
    crossLinks: dgSlug ? [{ label: L(`Struktur: ${prettyMaterial(dgSlug.replace(/-/g, '_'))}`, `Structure: ${prettyMaterial(dgSlug.replace(/-/g, '_'))}`), to: `/wiki/dungeons#dg-${dgSlug}` }] : []
  }
})

// ---------- 9. Build 112 Stellarity Player-Obtainable Items (prismaticshards.wiki.gg + RP en_us.json) ----------
const END_NOTE = L(
  'Preview terkunci — dimensi The End masih ditutup oleh EndDimensionGuardModule sampai rilis resmi.',
  'Locked preview — The End remains closed by EndDimensionGuardModule until official release.'
)
const ELYTRA_NOTE = L(
  'Dinonaktifkan sementara — semua item Elytra diblokir oleh ElytraControlModule AMORFATI.',
  'Temporarily disabled — all Elytra items are blocked by AMORFATI ElytraControlModule.'
)

// Helper for concise Altar recipes
const enderTemplateSlot = () => slot('Enderite Smithing Template', 1, sIcon('enderite_upgrade_smithing_template'))
const enderShardSlot = (n) => slot('Enderite Shard', n, sIcon('enderite_shard'))

const stellaritySpecs = [
  // --- Overworld-obtainable (ACTIVE) ---
  ['clockwork_crossbow', 'Clockwork Crossbow', 'weapons', 'EPIC', 'ACTIVE', 'mob-drop',
    L('Drop 7% dari Pillager di Stronghold Overworld (+2%/Looting, maks 13%).', '7% drop from Pillagers in Overworld Strongholds (+2%/Looting, max 13%).'),
    L('Durability 365. Auto-reload tiap 7 tick (0.35s) selama ada Arrow; semua panah jadi normal tanpa crit, -30% speed saat menembak.', '365 Durability. Auto-loads every 7 ticks (0.35s) with Arrows in inventory; converts all ammo to non-crit arrows, -30% speed while shooting.'),
    L('Dapat dipakai untuk DPS jarak jauh konstan tanpa menunggu tarikan manual.', 'Reliable rapid-fire crossbow for sustained DPS without manual reloads.'),
    null, 'end-dungeon'],
  ['book_of_light', 'Book of Light', 'spellbooks', 'RARE', 'ACTIVE', 'mob-drop',
    L('Drop dari Evoker di Stronghold Overworld (15% dibagi 3 buku, +3%/Looting).', 'Dropped by Evokers in Overworld Strongholds (15% pool split across 3 books, +3%/Looting).'),
    L('Klik kanan membuat aura penyembuhan radius 5.5 blok selama 17s: Regeneration II, Resistance I, dan hapus Weakness/Slowness.', 'Right-click creates a 5.5-block healing aura for 17s: Regeneration II, Resistance I, and clears Weakness/Slowness.'),
    L('Buku support tim terbaik saat raid boss atau membersihkan dungeon (CD 48s).', 'Top party support spellbook for boss raids and dungeon clears (48s CD).'),
    null, 'end-dungeon'],
  ['book_of_obstruct', 'Book of Obstruct', 'spellbooks', 'RARE', 'ACTIVE', 'structure-loot',
    L('Chest perpustakaan Stronghold Overworld (atau Master End Librarian).', 'Overworld Stronghold library chests (or Master End Librarians).'),
    L('Klik kanan membentuk dinding penghalang di depan pengguna yang meledak setelah 10 detik.', 'Right-click raises a barrier wall in front of the user that explodes after 10 seconds.'),
    L('Gunakan untuk memutus kejaran mob atau memblokir koridor sempit.', 'Use to break mob chases or seal narrow corridors.'),
    null, 'end-dungeon'],
  ['book_of_updraft', 'Book of Updraft', 'spellbooks', 'RARE', 'ACTIVE', 'mob-drop',
    L('Drop dari Evoker di Stronghold Overworld (15% dibagi 3 buku, +3%/Looting).', 'Dropped by Evokers in Overworld Strongholds (15% pool split across 3 books, +3%/Looting).'),
    L('Klik kanan melontarkan pemain ±22.5 blok ke atas lalu meluncur 7s + Slow Falling (CD 16s setelah mendarat).', 'Right-click launches the user ~22.5 blocks upward with a 7s glide + Slow Falling (16s CD after landing).'),
    L('Alat mobilitas vertikal legal untuk memanjat tebing/struktur tanpa Elytra.', 'Legal vertical mobility spellbook for climbing cliffs and structures without Elytra.'),
    null, 'end-dungeon'],
  ['sharanga', 'Sharanga', 'weapons', 'EPIC', 'ACTIVE', 'mob-drop',
    L('Drop 9% dari Illusioner di Stronghold Overworld (+3%/Looting, maks 18%) + Spectral Arrows.', '9% drop from Illusioners in Overworld Strongholds (+3%/Looting, max 18%) + Spectral Arrows.'),
    L('Durability 424. Mengubah Spectral Arrow jadi Spectral Bolt (+12% dmg, +30% speed, lurus, tembus 3 mob, 25% hemat panah).', '424 Durability. Converts Spectral Arrows into straight Spectral Bolts (+12% dmg, +30% velocity, pierces 3 mobs, 25% ammo save).'),
    L('Bow sniper akurat untuk garis lurus panjang dan dungeon koridor.', 'High-velocity piercing sniper bow for long corridors.'),
    null, 'end-dungeon'],
  ['sand_rune', 'Sand Rune', 'materials', 'RARE', 'ACTIVE', 'archaeology',
    L('Sikat Suspicious Sand di Desert Ruins & Dune Shipwrecks Overworld (juga Ominous Vault End City).', 'Brush Suspicious Sand in Overworld Desert Ruins & Dune Shipwrecks (also End City Ominous Vaults).'),
    L('Bahan Altar of the Accursed untuk membuat Sandstorm Trident.', 'Altar of the Accursed ingredient used to craft the Sandstorm Trident.'),
    L('Simpan untuk crafting Sandstorm Trident setelah The End dibuka.', 'Save to craft the Sandstorm Trident once The End unlocks.'),
    null, 'altar-of-the-accursed'],
  ['enderman_flesh', 'Enderman Flesh', 'foods', 'COMMON', 'ACTIVE', 'mob-drop',
    L('Drop 0–2 setiap membunuh Enderman (Overworld/Nether/The End).', '0–2 dropped on killing Endermen (Overworld/Nether/The End).'),
    L('4 hunger, 0.8 saturation, teleport acak ≤8 blok, 80% peluang Hunger 40s. Bahan Grilled Enderman Flesh & Frozen Carpaccio.', '4 hunger, 0.8 saturation, random ≤8-block teleport, 80% Hunger (40s). Ingredient for Grilled Enderman Flesh & Frozen Carpaccio.'),
    L('Simpan sebagai bahan masakan Cauldron Crafting begitu The End terbuka.', 'Stockpile as a Cauldron Crafting ingredient for End-era food recipes.'),
    null, null],
  ['enderman_hand', "Enderman's Hand", 'trinkets', 'RARE', 'ACTIVE', 'mob-drop',
    L('Drop 10% dari Enderman.', '10% drop chance from Endermen.'),
    L('Memegang item ini menambah jangkauan menghancurkan, menaruh, atau berinteraksi dengan blok.', 'Holding this grants extended block breaking, placing, and interaction reach.'),
    L('Pegang di off-hand saat membangun struktur tinggi atau menambang langit-langit.', 'Hold in off-hand while building tall roofs or mining ceilings.'),
    null, null],

  // --- Custom Elytras (TEMPORARILY_DISABLED) ---
  ['dragon_wings', 'Dragon Wings', 'elytras', 'MYTHIC', 'TEMPORARILY_DISABLED', 'boss-drop',
    L('Drop 20% dari Ender Dragon (The End terkunci + semua Elytra nonaktif sementara).', '20% drop from the Ender Dragon (The End locked + all Elytras temporarily disabled).'),
    L('Durability 648. Elytra bertema naga dengan kecepatan terbang lebih rendah; diperbaiki dengan Phantom Membrane.', '648 Durability. Dragon-themed Elytra with slower flight speed; repaired using Phantom Membranes.'),
    L('Saat ini tidak dapat dipakai maupun di-glide karena ElytraControlModule.', 'Currently un-equippable and un-glidable under ElytraControlModule.'),
    null, 'ender-dragon-raid'],
  ['empress_wings', 'Empress Wings', 'elytras', 'MYTHIC', 'TEMPORARILY_DISABLED', 'boss-drop',
    L('Drop 10% malam / 50% siang dari Empress of Light.', '10% night / 50% daytime drop from the Empress of Light.'),
    L('Durability 432. Elytra cepat dengan gravitasi rendah & jejak pelangi; diperbaiki dengan Phantom Membrane.', '432 Durability. High-speed low-gravity Elytra with rainbow trails; repaired using Phantom Membranes.'),
    L('Saat ini tidak dapat dipakai maupun di-glide karena ElytraControlModule.', 'Currently un-equippable and un-glidable under ElytraControlModule.'),
    null, 'chapel-of-light'],
  ['phantom_wings', 'Phantom Wings', 'elytras', 'RARE', 'TEMPORARILY_DISABLED', 'mob-drop',
    L('Drop 3%–15% dari Phantom.', '3%–15% drop chance from Phantoms.'),
    L('Durability 70. Jarak terbang 50% lebih pendek, 0.8× gravitasi, +8 safe fall, -30% fall damage.', '70 Durability. 50% shorter glide range, 0.8× gravity, +8 safe fall distance, -30% fall damage.'),
    L('Saat ini tidak dapat dipakai maupun di-glide karena ElytraControlModule.', 'Currently un-equippable and un-glidable under ElytraControlModule.'),
    null, null],

  // --- Weapons (The-End-exclusive -> LOCKED_PREVIEW) ---
  ['dragonblade', 'Dragonblade', 'weapons', 'MYTHIC', 'LOCKED_PREVIEW', 'boss-drop',
    L('Tertancap di Altar of the Accursed setelah mengalahkan Ender Dragon pertama kali (1 per dunia).', 'Found embedded in the Altar of the Accursed after the first Ender Dragon kill (1 per world).'),
    L('DMG 9, Speed 1.1, Unbreakable. 3 stack Dragon lalu sneak memicu pukulan pelontar 8 blok.', '9 DMG, 1.1 Speed, Unbreakable. Build 3 Dragon Stacks then sneak to unleash an 8-block knockback warp punch.'),
    L('Senjata ikonik pasca-Dragon untuk membenturkan mob ke dinding.', 'Iconic post-Dragon blade built for slamming mobs into walls.'),
    null, 'altar-of-the-accursed'],
  ['tamaris', 'Tamaris', 'weapons', 'MYTHIC', 'LOCKED_PREVIEW', 'altar-craft',
    L('Altar of the Accursed: Netherite Sword + Wither Skeleton Skull + 8 Enderite Shard + 1 Enderite Smithing Template.', 'Altar of the Accursed: Netherite Sword + Wither Skeleton Skull + 8 Enderite Shards + 1 Enderite Smithing Template.'),
    L('DMG 7, Speed 1.6, Durability 1,561. Menandai mob <25% HP; sneak untuk teleport ≤10 blok & execute instan.', '7 DMG, 1.6 Speed, 1,561 Durability. Marks mobs <25% HP; sneak to warp ≤10 blocks and execute instantly.'),
    L('Finisher kuat untuk memotong sisa HP musuh tangguh.', 'Strong assassin finisher for cleaning up weakened tough mobs.'),
    makeAltarRecipe([slot('Netherite Sword', 1, vIcon('netherite_sword')), slot('Wither Skeleton Skull', 1), enderShardSlot(8), enderTemplateSlot()], 'Tamaris', sIcon('tamaris'), L('Lempar semua bahan ke atas Altar of the Accursed.', 'Drop all ingredients onto the Altar of the Accursed.')),
    'altar-of-the-accursed'],
  ['the_beginning', 'The Beginning', 'weapons', 'LEGENDARY', 'LOCKED_PREVIEW', 'vault-loot',
    L('End City Ominous Vault, End Dungeon chest, atau Ender Crate (Void Fishing).', 'End City Ominous Vaults, End Dungeon chests, or Ender Crates (Void Fishing).'),
    L('Speed 2.0, Durability 496. 50% peluang memanggil Spirit saat hit; pasangan dual-wield dengan The End untuk teleport ke Spirit.', '2.0 Speed, 496 Durability. 50% chance to spawn a Spirit on hit; pair with The End to teleport toward summoned Spirits.'),
    L('Gunakan bersama The End di off-hand untuk mobilitas & ledakan teleport.', 'Dual-wield with The End in off-hand for teleport-strike mobility.'),
    null, 'end-city'],
  ['the_end', 'The End', 'weapons', 'LEGENDARY', 'LOCKED_PREVIEW', 'vault-loot',
    L('End City Ominous Vault, End Dungeon chest, atau Ender Crate (Void Fishing).', 'End City Ominous Vaults, End Dungeon chests, or Ender Crates (Void Fishing).'),
    L('Speed 2.0, Durability 496. Pasangan dual-wield The Beginning untuk melihat & teleport ke Spirit dalam 0.5s.', '2.0 Speed, 496 Durability. Dual-wield partner of The Beginning to lock on and teleport to Spirits in 0.5s.'),
    L('Padukan dengan The Beginning agar efek warp Spirit aktif.', 'Pair with The Beginning to enable Spirit warp combos.'),
    null, 'end-city'],
  ['starless_scythe', 'Starless Scythe', 'weapons', 'LEGENDARY', 'LOCKED_PREVIEW', 'vault-loot',
    L('End City Ominous Vault.', 'End City Ominous Vaults.'),
    L('DMG 10, Speed 0.9, Durability 1,232. Serangan sweep 60% & mencuri HP 5% dmg. Enchant Hoe memberi efek ekstra (Fortune +2% lifesteal/lv, Silk Touch Regen kill).', '10 DMG, 0.9 Speed, 1,232 Durability. 60% sweep + 5% lifesteal. Hoe enchants grant bonuses (Fortune +2% heal/lv, Silk Touch kill Regen).'),
    L('Enchant menggunakan buku Hoe untuk memaksimalkan lifesteal & regen.', 'Enchant with Hoe enchantments to scale lifesteal and kill regeneration.'),
    null, 'end-city'],
  ['harvester_tier_0', 'Harvester (Frigid Harvester)', 'weapons', 'MYTHIC', 'LOCKED_PREVIEW', 'mob-drop',
    L('Drop 1% dari Stray bersenjata khusus di bioma es The End, atau 10% dari Frozen Crate (Void Fishing).', '1% drop from Stray variants in snowy End biomes, or 10% from Frozen Crates (Void Fishing).'),
    L('DMG 4–16, Speed 1–0.75, Durability 1,562 (Unbreakable di Tier 4). Menyerap jiwa mob untuk naik damage & membuka 3 dari 8 kemampuan (Anima Conduit, Arctic Wind, Cryonics, Echo, Embrittlement, Frost Barrier, Frostburn, Piercing Cold). Termasuk skin tekstur molten.', '4–16 DMG, 1–0.75 Speed, 1,562 Durability (Unbreakable at Tier 4). Absorbs souls to scale damage and unlock 3 of 8 abilities. Includes alternate molten texture states.'),
    L('Greatsword scaling permanen; jangan pakai Sharpness/Fire Aspect.', 'Scaling soul-eating greatsword; cannot take Sharpness or Fire Aspect.'),
    null, 'end-city'],
  ['prismember', 'Prismember', 'weapons', 'MYTHIC', 'LOCKED_PREVIEW', 'boss-drop',
    L('Drop 25% dari Empress of Light (The End atau malam hari Overworld).', '25% drop from Empress of Light (in The End or nighttime Overworld).'),
    L('Speed 1.6, Durability 2,031. Sneak 0.4s lalu serang untuk putaran api 8 dmg (30% armor pen) + Prismatic Inferno.', '1.6 Speed, 2,031 Durability. Sneak 0.4s then attack for a fiery spin dealing 8 dmg (30% armor pen) + Prismatic Inferno.'),
    L('Pedang burst api armor-pierce untuk pertarungan melawan musuh tebal.', 'Armor-piercing burst sword for high-defense foes.'),
    null, 'chapel-of-light'],
  ['kaleidoscope', 'Kaleidoscope', 'weapons', 'MYTHIC', 'LOCKED_PREVIEW', 'boss-drop',
    L('Guaranteed drop dari Empress of Light bila dikalahkan siang hari di Overworld.', 'Guaranteed drop from Empress of Light when killed during daytime in the Overworld.'),
    L('Speed 0.8, Unbreakable. Mengisi charge 0–100 dalam 7.5s di main hand; menerima hit memotong 50% charge.', '0.8 Speed, Unbreakable. Charges 0–100 over 7.5s while held; taking damage halves current charge.'),
    L('Tahan charge tanpa kena hit untuk pukulan burst maksimal.', 'Preserve charge by dodging hits for maximum burst strikes.'),
    null, 'chapel-of-light'],
  ['call_of_the_void', 'Call of the Void', 'weapons', 'LEGENDARY', 'LOCKED_PREVIEW', 'mob-drop',
    L('Drop sangat langka (0.04%) dari Voided Skeleton (resep Altar lama dilepas v4.0.0).', 'Very rare 0.04% drop from Voided Skeletons (legacy Altar recipe removed in v4.0.0).'),
    L('Durability 424. Panah jadi Void Arrow (+8% speed/dmg, Voided I) & pecah menjadi 9–11 pecahan 4 dmg.', '424 Durability. Turns Arrows into Void Arrows (+8% speed/dmg, Voided I) shattering into 9–11 shrapnel pieces (4 dmg each).'),
    L('Bow shrapnel AoE terbaik untuk grup mob & boss besar.', 'Shrapnel AoE bow excels against clustered mobs and huge bosses.'),
    null, 'end-dungeon'],
  ['spectral_fury', 'Spectral Fury', 'weapons', 'LEGENDARY', 'LOCKED_PREVIEW', 'legacy-removed',
    L('Tidak lagi dapat di-craft di v2.2.0+ (resep Altar of the Accursed lama: Sharanga + 3 Diamond + 8 Phantom Membrane + Enderite Smithing Template).', 'No longer craftable in v2.2.0+ (historical legacy Altar recipe: Sharanga + 3 Diamonds + 8 Phantom Membranes + Enderite Smithing Template).'),
    L('Durability 636. Tarikan ≥1.5s dengan Spectral Arrow menembakkan Wisp pelacak (radius 16 blok, tembus 3 musuh).', '636 Durability. 1.5s+ draw with Spectral Arrows launches a homing Wisp (16-block radius, pierces 3 foes).'),
    L('Item legacy Stellarity — resep Altar historis sudah nonaktif per wiki resmi (tidak ditandai craftable).', 'Legacy Stellarity item — historical Altar recipe is inactive per official wiki (not marked craftable).'),
    null,
    'altar-of-the-accursed'],
  ['prismatic_punch', 'Prismatic Punch', 'weapons', 'MYTHIC', 'LOCKED_PREVIEW', 'boss-drop',
    L('Drop 50% dari Empress of Light (The End atau malam hari).', '50% drop from Empress of Light (The End or nighttime).'),
    L('Durability 365. Mengubah proyektil crossbow menjadi Prismatic Blast tanpa gravitasi (16→120 b/s).', '365 Durability. Converts crossbow bolts into zero-gravity accelerating Prismatic Blasts (16→120 b/s).'),
    L('Crossbow laser kecepatan tinggi untuk duel jarak jauh.', 'High-speed energy crossbow for long-range combat.'),
    null, 'chapel-of-light'],
  ['slayer_crossbow', 'Slayer Crossbow', 'weapons', 'LEGENDARY', 'LOCKED_PREVIEW', 'unknown-end',
    L('Aset Stellarity (info teks resmi en_us.json; detail tabel drop cek langsung saat The End dibuka).', 'Stellarity asset (official en_us.json tooltip; verify exact drop source in-game once The End unlocks).'),
    L('Menembakkan baut energi berdamage tinggi dengan pierce tak terbatas namun jangkauan terbatas (en_us.json).', 'Shoots highly damaging energy bolts with infinite pierce, but limited range (en_us.json).'),
    L('Efektif melawan barisan mob lurus dalam jarak menengah-dekat.', 'Effective against lined-up mobs at close-to-mid range.'),
    null, 'end-city'],
  ['stellar_striker', 'Stellar Striker', 'weapons', 'MYTHIC', 'LOCKED_PREVIEW', 'villager-trade',
    L('Master Weaponsmith di End Village: 1 Gold Sword + 64 Enderite Shard.', 'Master Weaponsmith in End Villages: 1 Gold Sword + 64 Enderite Shards.'),
    L('Speed 0.9, Durability 2,031. Bar bintang terisi otomatis + hit/kill (bintang di 10/20/45/70/100%).', '0.9 Speed, 2,031 Durability. Star charge meter fills passively + on hits/kills (stars at 10/20/45/70/100%).'),
    L('Sneak saat bintang penuh untuk memicu efek pamungkas.', 'Sneak with charged stars to unleash its finisher.'),
    null, 'end-village'],
  ['fluffy_hammer', 'Fluffy Hammer of Justice', 'weapons', 'MYTHIC', 'LOCKED_PREVIEW', 'boss-drop',
    L('Drop 30% dari Empress of Light.', '30% drop from Empress of Light.'),
    L('Speed 0.2, Durability 1,562. Melee 15 hati; klik kanan melempar palu sejauh 40 blok lalu kembali tanpa cooldown.', '0.2 Speed, 1,562 Durability. 15-heart melee; right-click throws up to 40 blocks returning with zero cooldown.'),
    L('Palu lempar jarak jauh ber-DPS tinggi terhadap boss.', 'Long-range boomerang hammer dealing heavy burst damage.'),
    null, 'chapel-of-light'],
  ['sandstorm_trident', 'Sandstorm Trident', 'weapons', 'EPIC', 'LOCKED_PREVIEW', 'altar-craft',
    L('Altar of the Accursed: Sand Rune + Enderite Smithing Template + Trident + 2 Breeze Rod.', 'Altar of the Accursed: Sand Rune + Enderite Smithing Template + Trident + 2 Breeze Rods.'),
    L('Lempar untuk memanggil terowongan angin (wind tunnel) yang memindahkan entity.', 'Throwing summons a wind tunnel capable of pulling/moving entities.'),
    L('Alat kontrol posisi & utilitas pertempuran.', 'Positional crowd-control and combat utility trident.'),
    makeAltarRecipe([slot('Sand Rune', 1, sIcon('sand_rune')), enderTemplateSlot(), slot('Trident', 1, vIcon('trident')), slot('Breeze Rod', 2)], 'Sandstorm Trident', sIcon('sandstorm_trident')),
    'altar-of-the-accursed'],
  ['ancient_wooden_sword', 'Ancient Wooden Sword', 'weapons', 'UNCOMMON', 'LOCKED_PREVIEW', 'altar-craft',
    L('Altar of the Accursed (exhume Wooden Sword; mempertahankan enchant).', 'Altar of the Accursed (exhume a Wooden Sword; preserves enchantments).'),
    L('Attack Speed tak terbatas (spam-click), Unbreakable, base damage 4 hati.', 'Infinite Attack Speed (spam-click), Unbreakable, 4-heart base damage.'),
    L('Senjata koleksi & niche spam-hit dengan enchant proc.', 'Collector/niche spam-click weapon for on-hit enchants.'),
    makeAltarRecipe([slot('Wooden Sword', 1, vIcon('wooden_sword'))], 'Ancient Wooden Sword', sIcon('ancient_wooden_sword')),
    'altar-of-the-accursed'],
  ['chorus_dagger', 'Chorus Dagger', 'weapons', 'RARE', 'LOCKED_PREVIEW', 'vault-loot',
    L('Vault normal di End City.', 'Normal vaults in End Cities.'),
    L('Speed 2.0, Durability 764. Sneak teleport ke mob radius 8 blok, crit 150% dmg + Speed II 4s lalu Speed I 1s.', '2.0 Speed, 764 Durability. Sneak to blink to a mob within 8 blocks for 150% crit + Speed II (4s) then Speed I (1s).'),
    L('Dagger mobilitas cepat untuk melompat antar target.', 'Fast blink dagger for chaining engagements.'),
    null, 'end-city'],

  // --- Spellbooks & Trinkets (LOCKED_PREVIEW) ---
  ['book_of_conveyance', 'Book of Conveyance', 'spellbooks', 'EPIC', 'LOCKED_PREVIEW', 'altar-craft',
    L('Altar of the Accursed: 1 Book + 32 Enderite Shard + 16 Ender Pearl.', 'Altar of the Accursed: 1 Book + 32 Enderite Shards + 16 Ender Pearls.'),
    L('Menembakkan percikan terarah (3s, ikuti arah kamera) yang menteleport pemain ke blok pertama yang disentuh (CD 20s).', 'Casts a camera-guided spark (3s) teleporting the user to the first block hit (20s CD).'),
    L('Buku mobilitas presisi melewati jurang Void atau perangkap.', 'Precision teleport spellbook for crossing Void gaps safely.'),
    makeAltarRecipe([slot('Book', 1), enderShardSlot(32), slot('Ender Pearl', 16)], 'Book of Conveyance', sIcon('book_of_conveyance')),
    'altar-of-the-accursed'],
  ['book_of_jinx', 'Book of Jinx', 'spellbooks', 'EPIC', 'LOCKED_PREVIEW', 'altar-craft',
    L('Altar of the Accursed: 1 Book + 10 Enderite Shard + 8 Chorus Plating.', 'Altar of the Accursed: 1 Book + 10 Enderite Shards + 8 Chorus Plating.'),
    L('Melepas awan merah muda (2s) memberi Jinx 10s (-25% defense musuh, CD 10s).', 'Emits a growing pink cloud (2s) inflicting Jinx for 10s (-25% enemy defense, 10s CD).'),
    L('Debuff pembuka yang kuat sebelum combo burst.', 'Strong opening debuff before heavy burst combos.'),
    makeAltarRecipe([slot('Book', 1), enderShardSlot(10), slot('Chorus Plating', 8, sIcon('chorus_plating'))], 'Book of Jinx', sIcon('book_of_jinx')),
    'altar-of-the-accursed'],
  ['book_of_return', 'Tome of Return', 'spellbooks', 'RARE', 'LOCKED_PREVIEW', 'vault-loot',
    L('Chest harta End City & End Dungeon.', 'End City treasure chests and End Dungeons.'),
    L('Tahan klik kanan diam ±10 detik untuk teleport ke spawnpoint/kasur (CD wiki: 1–3 menit).', 'Hold right-click standing still ~10s to teleport to your spawnpoint/bed (wiki CD: 1–3 min).'),
    L('Bukan untuk kabur darurat karena charge 10 detik.', 'Not suited for emergency escapes due to its 10s channel.'),
    null, 'end-city'],
  ['natures_wrath', "Nature's Wrath", 'spellbooks', 'EPIC', 'LOCKED_PREVIEW', 'villager-trade',
    L('Rancangan End Village Librarian (12 Oak Saplings + Enchanted Book; wiki mencatat end trading bermasalah).', 'Intended End Village Librarian trade (12 Oak Saplings + Enchanted Book; wiki notes end trading quirk).'),
    L('Menembakkan Nature\'s Spirit pelacak (4–12 dmg, durasi 1.5s, tanpa amunisi; tidak menyasar pemain PvP/serigala).', 'Fires homing Nature\'s Spirits (4–12 dmg, 1.5s lifetime, zero ammo; ignores PvP players & wolves).'),
    L('Spellbook serangan pelacak untuk PvE.', 'Homing PvE spellbook.'),
    null, 'end-village'],
  ['void_pendant', 'Void Pendant', 'trinkets', 'LEGENDARY', 'LOCKED_PREVIEW', 'archaeology',
    L('Suspicious sand/gravel End Shipwreck & chest End Dungeon.', 'End Shipwreck suspicious sand/gravel & End Dungeon chests.'),
    L('Aktif di slot inventory mana pun (v6.0.0+). Dapat di-imbue 9 permata + Enderite Shard: Amethyst (Vision/Night Vision + Glow), Copper (Power/petir), Diamond (Furor/+6% ASPD), Emerald (Fortune/+1 Luck), Gold (Spelunking/+15% mining), Iron (Fortitude/+1 Toughness), Lapis (Wisdom/XP on hit), Netherite (Rage/+2 DMG & +35% sweep), Quartz (Agility/+4% SPD/JMP & +40% move eff).', 'Works from any slot (v6.0.0+). Imbue with 9 gems + Enderite Shard: Amethyst (Vision), Copper (Power), Diamond (Furor +6% ASPD), Emerald (Fortune +1 Luck), Gold (Spelunking +15% mining), Iron (Fortitude +1 Toughness), Lapis (Wisdom XP), Netherite (Rage +2 DMG/+35% sweep), Quartz (Agility +4% SPD/JMP).'),
    L('Tipe berbeda dapat dipakai bersamaan; duplikat sama tidak stack.', 'Different gem types coexist; identical pendants do not stack.'),
    null, 'end-dungeon'],
  ['dragons_eye', "Dragon's Eye", 'trinkets', 'MYTHIC', 'LOCKED_PREVIEW', 'boss-drop',
    L('Berpeluang drop dari Ender Dragon.', 'Chance to drop from the Ender Dragon.'),
    L('Saat dipegang: Enderman & Phantom menjadi pasif sepenuhnya; kebal terhadap Slowness, Weakness, Nausea, Darkness, Blindness, Mining Fatigue, dan Hunger.', 'While held: Endermen & Phantoms become fully passive; grants immunity to Slowness, Weakness, Nausea, Darkness, Blindness, Mining Fatigue, and Hunger.'),
    L('Relic utilitas & anti-debuff luar biasa untuk eksplorasi The End.', 'Top utility & anti-debuff relic for End exploration.'),
    null, 'ender-dragon-raid'],
  ['ender_insignia', 'Life Crystal', 'trinkets', 'LEGENDARY', 'LOCKED_PREVIEW', 'boss-drop',
    L('Drop 66% dari Ender Dragon.', '66% drop chance from the Ender Dragon.'),
    L('Berdiri diam sambil memegang meningkatkan Regeneration I → IV (+1 tier tiap 2s). Bergerak/terluka mereset efek.', 'Standing still while holding ramps Regeneration I → IV (+1 tier every 2s). Moving or taking damage resets it.'),
    L('Gunakan di sudut aman di antara fase serangan boss.', 'Hold during brief downtime safely between boss phases.'),
    null, 'ender-dragon-raid'],
  ['starstruck_carcanet', 'Starstruck Shield', 'trinkets', 'MYTHIC', 'LOCKED_PREVIEW', 'boss-drop',
    L('Drop 33% dari Empress of Light (The End atau malam hari).', '33% drop from Empress of Light (The End or nighttime).'),
    L('Saat menerima damage, menjatuhkan 3 bintang di sekitar pemain (4 hati dmg, 50% armor pen, abaikan i-frames).', 'Taking damage calls down 3 stars around you (4 hearts dmg, 50% armor pen, ignores i-frames).'),
    L('Ikon sprite memakai textures/item/starstruck_carcanet.png.', 'Sprite uses textures/item/starstruck_carcanet.png.'),
    null, 'chapel-of-light'],
  ['prismatic_pearl', 'Prismatic Pearl', 'trinkets', 'MYTHIC', 'LOCKED_PREVIEW', 'boss-drop',
    L('Drop 33% dari Empress of Light (The End atau malam hari).', '33% drop from Empress of Light (The End or nighttime).'),
    L('Ender Pearl reusable yang kembali dalam 5s, terbang 25% lebih cepat/jauh dengan jejak pelangi.', 'Reusable Ender Pearl returning after 5s, flying 25% faster/further with a rainbow trail.'),
    L('Pengganti Ender Pearl tanpa habis pakai di late-game.', 'Reusable upgrade over vanilla Ender Pearls for endgame travel.'),
    null, 'chapel-of-light'],
  ['soaring_insignia', 'Soaring Insignia', 'trinkets', 'MYTHIC', 'LOCKED_PREVIEW', 'boss-drop',
    L('Drop 20% malam/The End atau 100% siang hari Overworld dari Empress of Light.', '20% night/The End or 100% daytime Overworld drop from Empress of Light.'),
    L('Selama dipegang di tangan, memberi terbang terbatas ala creative (sneak + lihat atas/bawah untuk naik/turun).', 'While held, grants controlled creative-like flight (sneak + look up/down to ascend/descend).'),
    L('Perhatikan kebijakan server terhadap mobilitas terbang jika The End dibuka.', 'Check server mobility policy once The End opens.'),
    null, 'chapel-of-light'],
  ['decayed_clover', 'Decayed Clover', 'trinkets', 'RARE', 'LOCKED_PREVIEW', 'void-fishing',
    L('Aset Stellarity (info tooltip en_us.json: meningkatkan kualitas loot & luck Void Fishing).', 'Stellarity item (en_us.json tooltip: increases loot quality & Void Fishing luck).'),
    L('Meningkatkan kualitas loot serta keberuntungan saat Void Fishing.', 'Boosts loot quality and Void Fishing luck.'),
    L('Simpan di inventory saat sesi Void Fishing.', 'Keep handy during Void Fishing sessions.'),
    null, 'end-city'],
  ['duskberry', 'Duskberry', 'trinkets', 'EPIC', 'LOCKED_PREVIEW', 'structure-loot',
    L('End City Ship non-treasure chest di bioma The Hallow (57.14%).', 'Non-treasure chests in End City Ships inside The Hallow (57.14%).'),
    L('Dipegang: +12% DMG, +10% SPD, +4% ASPD & Night Vision permanen. Dimakan: mengutuk dengan Darkness/Slowness/Weakness/Nausea 36s.', 'Held: +12% DMG, +10% SPD, +4% ASPD & permanent Night Vision. Eaten: inflicts 36s Darkness/Slowness/Weakness/Nausea.'),
    L('JANGAN dimakan — pegang saja di off-hand untuk buff permanen!', 'Do NOT eat — keep in off-hand for the permanent buffs!'),
    null, 'end-city'],
  ['living_flesh', 'Living Flesh', 'trinkets', 'RARE', 'LOCKED_PREVIEW', 'mob-drop',
    L('Drop 2.5% dari Zombified Piglin di Flesh Tundra (+0.7%/Looting).', '2.5% drop from Zombified Piglins in Flesh Tundra (+0.7%/Looting).'),
    L('Dipegang: -10% DMG/-6% SPD/-6% ASPD namun saat terluka memberi Speed II & Regen II selama 4s.', 'Held: -10% DMG/-6% SPD/-6% ASPD, but grants Speed II & Regen II for 4s after taking damage.'),
    L('Juga bahan legacy Hematic Pickaxe.', 'Also used in the legacy Hematic Pickaxe Altar recipe.'),
    null, 'end-city'],
  ['satchel_of_voids', 'Satchel of Voids', 'utility', 'MYTHIC', 'LOCKED_PREVIEW', 'altar-craft',
    L('Altar of the Accursed: Bundle + 2 Nether Star + 4 Netherite Ingot + 64 Enderite Shard + 64 Starlight Soot.', 'Altar of the Accursed: Bundle + 2 Nether Stars + 4 Netherite Ingots + 64 Enderite Shards + 64 Starlight Soot.'),
    L('Memanggil Altar of the Accursed portabel (bertahan 32.55s, CD 30s) di mana pun.', 'Summons a portable Altar of the Accursed (lasts 32.55s, 30s CD) anywhere.'),
    L('Sangat praktis untuk crafting Altar tanpa kembali ke pulau utama The End.', 'Convenient portable Altar crafting away from the main End island.'),
    makeAltarRecipe([slot('Bundle', 1), slot('Nether Star', 2, vIcon('nether_star')), slot('Netherite Ingot', 4, vIcon('netherite_ingot')), enderShardSlot(64), slot('Starlight Soot', 64, sIcon('pixie_dust'))], 'Satchel of Voids', sIcon('satchel_of_voids')),
    'altar-of-the-accursed'],
  ['fisher_of_voids', 'Fisher of Voids', 'tools', 'RARE', 'LOCKED_PREVIEW', 'void-fishing',
    L('Chest Fishing Hut atau Void Fishing.', 'Fishing Hut loot chests or Void Fishing.'),
    L('Pancingan pasca-Dragon yang mempercepat Void Fishing dibanding pancingan vanilla.', 'Post-Dragon rod that speeds up Void Fishing compared to vanilla rods.'),
    L('Gunakan untuk memancing ikan & crate eksklusif The End.', 'Use to reel in exclusive End fish and crates.'),
    null, null],
  ['hematic_pickaxe', 'Hematic Pickaxe', 'tools', 'EPIC', 'LOCKED_PREVIEW', 'mob-drop',
    L('Drop 3% dari Zombified Piglin di Flesh Tundra (resep Altar lama sudah nonaktif di v4.0.0+: Netherite Pickaxe + Living Flesh + Enderite Smithing Template).', '3% held by Zombified Piglins in Flesh Tundra (historical Altar recipe removed in v4.0.0+: Netherite Pickaxe + Living Flesh + Enderite Smithing Template).'),
    L('Durability 1,561. Menambang batu berpeluang menjatuhkan loot tambahan (flint, gunpowder, tulang, coal, nuggets, redstone, lapis).', '1,561 Durability. Mining stone yields bonus loot (flint, gunpowder, bones, coal, nuggets, redstone, lapis).'),
    L('Pickaxe farming bonus resource saat menggali lorong (diperoleh dari mob drop, bukan Altar crafting).', 'Resource-farming pickaxe for tunnel digging (mob drop only, not currently craftable).'),
    null,
    'altar-of-the-accursed'],

  // --- Shulker Tools (6 pieces, Altar of the Accursed) ---
  ...['sword', 'axe', 'spear', 'pickaxe', 'shovel', 'hoe'].map((tool) => [
    `shulker_${tool}`,
    `Shulker ${prettyMaterial(tool)}`,
    'tools',
    'EPIC',
    'LOCKED_PREVIEW',
    'altar-craft',
    L(`Altar of the Accursed: Netherite ${prettyMaterial(tool)} + 4 Shulker Shell + 1 Enderite Smithing Template.`, `Altar of the Accursed: Netherite ${prettyMaterial(tool)} + 4 Shulker Shells + 1 Enderite Smithing Template.`),
    L('Durability 2,701, +0.5 damage, +10% attack speed, memberi Haste I saat dipegang (+20% mining speed).', '2,701 Durability, +0.5 damage, +10% attack speed, grants Haste I while held (+20% mining speed).'),
    L('Upgrade pasca-Dragon untuk menggantikan peralatan Netherite.', 'Post-Dragon direct upgrade over Netherite tools.'),
    makeAltarRecipe([slot(`Netherite ${prettyMaterial(tool)}`, 1, vIcon(`netherite_${tool}`)), slot('Shulker Shell', 4), enderTemplateSlot()], `Shulker ${prettyMaterial(tool)}`, sIcon(`shulker_${tool}`)),
    'altar-of-the-accursed'
  ]),

  // --- Armor Sets (4 sets × 4 pieces = 16 items, Altar of the Accursed) + Reinforced Horse Armor ---
  ...['helmet', 'chestplate', 'leggings', 'boots'].map((piece) => [
    `champion_${piece}`,
    `Champion ${prettyMaterial(piece)}`,
    'armor',
    'EPIC',
    'LOCKED_PREVIEW',
    'altar-craft',
    L(`Altar of the Accursed: Netherite ${prettyMaterial(piece)} + 4 Chorus Plating + 1 Enderite Smithing Template.`, `Altar of the Accursed: Netherite ${prettyMaterial(piece)} + 4 Chorus Plating + 1 Enderite Smithing Template.`),
    L('Set total: 20 Armor, 8 Toughness, 1,815 Durability, +15% ASPD, +10% DMG, +32% KB Res. Bonus 4/4: +6% dmg/hit beruntun (stack 5× hingga +40%!).', 'Set total: 20 Armor, 8 Toughness, 1,815 Durability, +15% ASPD, +10% DMG, +32% KB Res. 4/4 bonus: +6% dmg per combo hit (stacks 5× up to +40%!).'),
    L('Set armor ofensif combo untuk DPS jarak dekat.', 'Offensive combo-ramping armor set for melee DPS.'),
    makeAltarRecipe([slot(`Netherite ${prettyMaterial(piece)}`, 1), slot('Chorus Plating', 4, sIcon('chorus_plating')), enderTemplateSlot()], `Champion ${prettyMaterial(piece)}`, sIcon(`champion_${piece}`)),
    'altar-of-the-accursed'
  ]),
  ...['helmet', 'chestplate', 'leggings', 'boots'].map((piece) => [
    `floral_${piece}`,
    `Floral ${prettyMaterial(piece)}`,
    'armor',
    'EPIC',
    'LOCKED_PREVIEW',
    'altar-craft',
    L(`Altar of the Accursed: Netherite ${prettyMaterial(piece)} + 8 Cherry Leaves + 1 Enderite Smithing Template.`, `Altar of the Accursed: Netherite ${prettyMaterial(piece)} + 8 Cherry Leaves + 1 Enderite Smithing Template.`),
    L('Set total: 20 Armor, 12 Toughness, 2,035 Durability, +40% KB Res, +5% SPD, -20% melee DMG. Chestplate +25% arrow vel, Leggings +10% arrow dmg.', 'Set total: 20 Armor, 12 Toughness, 2,035 Durability, +40% KB Res, +5% SPD, -20% melee DMG. Chestplate +25% arrow vel, Leggings +10% arrow dmg.'),
    L('Set armor khusus archer/crossbow (sneak di tanaman tinggi untuk menyamar).', 'Ranged-specialist armor (sneak in tall plants to blend in).'),
    makeAltarRecipe([slot(`Netherite ${prettyMaterial(piece)}`, 1), slot('Cherry Leaves', 8), enderTemplateSlot()], `Floral ${prettyMaterial(piece)}`, sIcon(`floral_${piece}`)),
    'altar-of-the-accursed'
  ]),
  ...['helmet', 'chestplate', 'leggings', 'boots'].map((piece) => [
    `hallowed_${piece}`,
    `Hallowed ${prettyMaterial(piece)}`,
    'armor',
    'EPIC',
    'LOCKED_PREVIEW',
    'altar-craft',
    L(`Altar of the Accursed: Netherite ${prettyMaterial(piece)} + 4 Hallowed Ingot + 1 Enderite Smithing Template.`, `Altar of the Accursed: Netherite ${prettyMaterial(piece)} + 4 Hallowed Ingots + 1 Enderite Smithing Template.`),
    L('Set total: 20 Armor, 12 Toughness, 2,035 Durability, +10% SPD, +0.5 step height, +25% sneak SPD, +15% jump, +2 safe fall. Bonus 4/4: peluang dodge tanpa damage/KB.', 'Set total: 20 Armor, 12 Toughness, 2,035 Durability, +10% SPD, +0.5 step height, +25% sneak SPD, +15% jump, +2 safe fall. 4/4 bonus: chance to dodge attacks completely.'),
    L('Set armor mobilitas & evasion paling lincah.', 'High-mobility evasion armor set.'),
    makeAltarRecipe([slot(`Netherite ${prettyMaterial(piece)}`, 1), slot('Hallowed Ingot', 4, sIcon('hallowed_ingot')), enderTemplateSlot()], `Hallowed ${prettyMaterial(piece)}`, sIcon(`hallowed_${piece}`)),
    'altar-of-the-accursed'
  ]),
  ...['helmet', 'chestplate', 'leggings', 'boots'].map((piece) => [
    `shulker_${piece}`,
    `Shulker ${prettyMaterial(piece)}`,
    'armor',
    'EPIC',
    'LOCKED_PREVIEW',
    'altar-craft',
    L(`Altar of the Accursed: Netherite ${prettyMaterial(piece)} + 4 Shulker Shell + 1 Enderite Smithing Template (atau drop Shulking).`, `Altar of the Accursed: Netherite ${prettyMaterial(piece)} + 4 Shulker Shells + 1 Enderite Smithing Template (or Shulking boss drop).`),
    L('Set total: 20 Armor, 16 Toughness, 2,835 Durability, +80% KB Res, -8% SPD/ASPD. Kebal Levitation & Wither/Weakness; 50% balas Shulker Bullet saat dipukul.', 'Set total: 20 Armor, 16 Toughness, 2,835 Durability, +80% KB Res, -8% SPD/ASPD. Immune to Levitation & Wither/Weakness; 50% retaliatory Shulker Bullets.'),
    L('Set tank pertahanan berat untuk pertempuran End City & kerumunan mob.', 'Heavy defensive tank armor for End City & swarm fights.'),
    makeAltarRecipe([slot(`Netherite ${prettyMaterial(piece)}`, 1), slot('Shulker Shell', 4), enderTemplateSlot()], `Shulker ${prettyMaterial(piece)}`, sIcon(`shulker_${piece}`)),
    'altar-of-the-accursed'
  ]),
  ['reinforced_horse_armor', 'Reinforced Horse Armor', 'armor', 'RARE', 'LOCKED_PREVIEW', 'villager-trade',
    L('Dibeli dari Leatherworker di End Village.', 'Purchased from a Leatherworker in End Villages.'),
    L('Armor kuda: 16 Armor, 6 Toughness, +10% Speed, +0.5% Movement Efficiency.', 'Horse armor: 16 Armor, 6 Toughness, +10% Speed, +0.5% Movement Efficiency.'),
    L('Proteksi maksimal untuk tunggangan kuda.', 'Endgame protection for horse mounts.'),
    null, 'end-village'],

  // --- Materials, Keys, Books, Relics, Discs & Explorer Maps (LOCKED_PREVIEW) ---
  ['chorus_plating', 'Chorus Plating', 'materials', 'UNCOMMON', 'LOCKED_PREVIEW', 'vault-loot',
    L('Void Fishing crates, chest End Dungeon, & vault End City.', 'Void Fishing crates, End Dungeon chests, & End City vaults.'),
    L('Material Altar of the Accursed untuk Champion Armor (4/piece) & Book of Jinx (8).', 'Altar of the Accursed material for Champion Armor (4/piece) & Book of Jinx (8).'),
    L('Simpan semua Chorus Plating dari End City.', 'Save every Chorus Plating looted from End Cities.'),
    null, 'end-city'],
  ['enderite_shard', 'Enderite Shard', 'materials', 'RARE', 'LOCKED_PREVIEW', 'mining',
    L('2% drop saat menambang End Stone, atau dari chest/vault End.', '2% drop when mining End Stone, or from End chests/vaults.'),
    L('Material inti untuk duplikasi Enderite Template, Tamaris, Book of Jinx/Conveyance, Satchel of Voids, & trade End Village.', 'Core material for duplicating Enderite Templates, Tamaris, spellbooks, Satchel of Voids, & End Village trades.'),
    L('Material terpenting seluruh progresi Stellarity.', 'Most critical progression material in Stellarity.'),
    null, 'altar-of-the-accursed'],
  ['enderite_upgrade_smithing_template', 'Enderite Smithing Template', 'materials', 'EPIC', 'LOCKED_PREVIEW', 'vault-loot',
    L('Vault End City & chest End Dungeon. Duplikasi di Altar: 5 Enderite Shard + 9 Purpur Block.', 'End City vaults & End Dungeon chests. Duplicate at Altar: 5 Enderite Shards + 9 Purpur Blocks.'),
    L('Template khusus Altar of the Accursed untuk Champion, Hallowed, Floral, Shulker Armor/Tools, Tamaris, dll.', 'Altar-only upgrade template for Champion, Hallowed, Floral, Shulker Armor/Tools, Tamaris, etc.'),
    L('Duplikasi dulu sebelum menghabiskan template terakhir!', 'Duplicate before spending your last template!'),
    makeAltarRecipe([enderShardSlot(5), slot('Purpur Block', 9)], 'Enderite Smithing Template', sIcon('enderite_upgrade_smithing_template')),
    'altar-of-the-accursed'],
  ['hallowed_ingot', 'Hallowed Ingot', 'materials', 'RARE', 'LOCKED_PREVIEW', 'consecration',
    L('Consecrate Iron Ingot di air The Hallow (Shimmer), Void Fishing crate, atau vault End City.', 'Consecrate Iron Ingots in The Hallow water (Shimmer), Void Fishing crates, or End City vaults.'),
    L('Material Altar of the Accursed untuk Hallowed Armor (4/piece).', 'Altar of the Accursed material for Hallowed Armor (4/piece).'),
    L('Cara tercepat: lempar tumpukan Iron Ingot ke air The Hallow.', 'Fastest method: toss Iron Ingots into The Hallow water.'),
    null, 'chapel-of-light'],
  ['pixie_dust', 'Starlight Soot', 'materials', 'UNCOMMON', 'LOCKED_PREVIEW', 'mob-drop',
    L('Drop 0–4 dari Pixie di The Hallow, atau chest End Ship di The Hallow.', '0–4 dropped by Pixies in The Hallow, or Hallow End Ship chests.'),
    L('Pengganti Glowstone Dust & persembahan di Altar of the Sacred untuk memanggil Empress of Light (sprite: pixie_dust.png).', 'Substitutes for Glowstone Dust and offered at Altar of the Sacred to summon Empress of Light (sprite: pixie_dust.png).'),
    L('Dipakai juga untuk Royal Jelly, Lifeforce Potion, & Satchel of Voids.', 'Also used in Royal Jelly, Lifeforce Potion, & Satchel of Voids.'),
    null, 'chapel-of-light'],
  ['radiant_jewel', 'Radiant Jewel', 'materials', 'MYTHIC', 'LOCKED_PREVIEW', 'boss-drop',
    L('100% drop dari Radiant Empress of Light.', '100% drop from Radiant Empress of Light.'),
    L('Meningkatkan senjata Empress (Fluffy Hammer kecepatan 2 b/s, Kaleidoscope charge + cepat, Prismatic Punch upgrade).', 'Upgrades Empress weapons (faster Fluffy Hammer, quicker Kaleidoscope charge, Prismatic Punch boost).'),
    L('Hadiah trofi tersulit dari pertarungan Empress siang hari.', 'Trophy upgrade material from daytime Empress of Light.'),
    null, 'chapel-of-light'],
  ['endonomicon', 'Endonomicon', 'materials', 'UNCOMMON', 'LOCKED_PREVIEW', 'altar-craft',
    L('Lempar 1 Enchanted Book ke atas Altar of the Accursed.', 'Drop 1 Enchanted Book onto the Altar of the Accursed.'),
    L('Menampilkan panduan resep Altar of the Accursed lewat sistem Advancement in-game.', 'Unlocks Altar of the Accursed recipes inside in-game Advancements.'),
    L('Buat pertama kali segera setelah mengalahkan Ender Dragon.', 'Craft immediately after your first Ender Dragon clear.'),
    makeAltarRecipe([slot('Enchanted Book', 1)], 'Endonomicon', sIcon('endonomicon')),
    'altar-of-the-accursed'],
  ['flavors_of_the_void', 'Flavors of the Void', 'materials', 'UNCOMMON', 'LOCKED_PREVIEW', 'void-fishing',
    L('13% treasure catch saat Void Fishing di bioma mana pun.', '13% treasure catch from Void Fishing in any End biome.'),
    L('Buku panduan resep Cauldron Crafting & makanan Stellarity (klik kanan untuk baca).', 'In-game recipe book for Stellarity Cauldron Crafting & foods (right-click to read).'),
    L('Referensi cepat memasak brews & sushi End.', 'Quick reference for End brews and sushi crafting.'),
    null, null],
  ['purpur_key', 'Purpur Key', 'materials', 'RARE', 'LOCKED_PREVIEW', 'mob-drop',
    L('Trial Spawner End City atau consecrate Gilded Purpur Key.', 'End City Trial Spawners or consecrating a Gilded Purpur Key.'),
    L('Membuka End City Vault (sekali pakai per vault).', 'Unlocks an End City Vault (consumed on use).'),
    L('Kumpulkan dari ruang trial End City.', 'Farm from End City trial rooms.'),
    null, 'end-city'],
  ['gilded_purpur_key', 'Gilded Purpur Key', 'materials', 'EPIC', 'LOCKED_PREVIEW', 'mob-drop',
    L('Ominous Trial Spawner di End City.', 'Ominous Trial Spawners in End Cities.'),
    L('Membuka End City Ominous Vault (sumber Starless Scythe, The Beginning/End, dll).', 'Unlocks End City Ominous Vaults (Starless Scythe, The Beginning/End, etc.).'),
    L('Kunci utama berburu loot Mythic di End City.', 'Key to Mythic Ominous Vault loot in End Cities.'),
    null, 'end-city'],
  ['winged_key', 'Winged Key', 'materials', 'EPIC', 'LOCKED_PREVIEW', 'mob-drop',
    L('Trial Spawner di End Ships atau Void Fishing.', 'End Ship Trial Spawners or Void Fishing.'),
    L('Membuka Elytra Vault di End Ship.', 'Unlocks Elytra Vaults inside End Ships.'),
    L('Catatan: item Elytra masih diblokir sementara oleh ElytraControlModule.', 'Note: Elytra usage remains temporarily disabled by ElytraControlModule.'),
    null, 'end-ship'],
  ['phantom_item_frame', 'Phantom Item Frame', 'utility', 'RARE', 'LOCKED_PREVIEW', 'villager-trade',
    L('Expert Cartographer End Village: 5 Enderite Shard + 1 Item Frame.', 'Expert Cartographer in End Villages: 5 Enderite Shards + 1 Item Frame.'),
    L('Menjadi transparan otomatis begitu item dipasang di dalamnya.', 'Turns completely invisible once an item is placed inside.'),
    L('Dekorasi tampilan senjata & relic rapi tanpa bingkai.', 'Clean invisible display frame for showing off weapons & relics.'),
    null, 'end-village'],
  ['ender_egg', 'Ender Egg', 'foods', 'UNCOMMON', 'LOCKED_PREVIEW', 'vault-loot',
    L('Stellarity food ingredient (dipakai untuk Chorus Pie via Cauldron Crafting).', 'Stellarity food ingredient (used for Chorus Pie via Cauldron Crafting).'),
    L('Bahan makanan khusus untuk Cauldron Crafting: Chorus Pie.', 'Cooking ingredient required for Cauldron-crafted Chorus Pie.'),
    L('Simpan bersama Chorus Fruit & Sugar untuk memasak Chorus Pie.', 'Combine with Chorus Fruit & Sugar in a Dragon-Breath Cauldron.'),
    null, null],
  ['chapel_of_light_map', 'Chapel of Light Map', 'utility', 'RARE', 'LOCKED_PREVIEW', 'structure-loot',
    L('Explorer map Stellarity (en_us.json: filled_map.stellarity.chapel_of_light).', 'Stellarity explorer map (en_us.json: filled_map.stellarity.chapel_of_light).'),
    L('Menunjukkan arah menuju Chapel of Light tempat Altar of the Sacred berada.', 'Points toward the Chapel of Light housing the Altar of the Sacred.'),
    L('Gunakan setelah The End dibuka untuk menemukan Empress of Light.', 'Use after The End unlocks to locate Empress of Light.'),
    null, 'chapel-of-light'],
  ['end_city_map', 'End City Map', 'utility', 'UNCOMMON', 'LOCKED_PREVIEW', 'structure-loot',
    L('Explorer map Stellarity (en_us.json: filled_map.stellarity.end_city).', 'Stellarity explorer map (en_us.json: filled_map.stellarity.end_city).'),
    L('Menunjukkan arah menuju struktur End City terdekat.', 'Guides players to the nearest End City structure.'),
    L('Berguna mencari Purpur Key, Gilded Purpur Key, dan Vault.', 'Helpful for locating Purpur Keys, Gilded Purpur Keys, and Vaults.'),
    null, 'end-city'],
  ['end_village_map', 'End Village Map', 'utility', 'RARE', 'LOCKED_PREVIEW', 'structure-loot',
    L('Explorer map Stellarity (en_us.json: filled_map.stellarity.end_village).', 'Stellarity explorer map (en_us.json: filled_map.stellarity.end_village).'),
    L('Menunjukkan lokasi End Village untuk berdagang item Stellarity.', 'Locates End Villages for trading Stellarity items.'),
    L('Sumber Stellar Striker, Loaf of Plenty, & Phantom Item Frame.', 'Leads to Stellar Striker, Loaf of Plenty, & Phantom Item Frame.'),
    null, 'end-village'],
  ['floating_treasure_map', 'Floating Treasure Map', 'utility', 'RARE', 'LOCKED_PREVIEW', 'structure-loot',
    L('Explorer map Stellarity (en_us.json: filled_map.stellarity.floating_treasure).', 'Stellarity explorer map (en_us.json: filled_map.stellarity.floating_treasure).'),
    L('Menuju peti harta melayang di The End (sumber Ashen Froglight & loot).', 'Points toward floating treasure chests in The End (Ashen Froglight & loot).'),
    L('Siapkan bridge blok atau spellbook mobilitas sebelum menjarah.', 'Bring building blocks or mobility spellbooks when looting.'),
    null, 'end-city'],
  ['deviants_light_music_box', "ZUN - The Deviants' Unobstructed Light (Music Box)", 'utility', 'EPIC', 'LOCKED_PREVIEW', 'boss-drop',
    L('Music disc koleksi Stellarity (en_us.json).', 'Collectible Stellarity music disc (en_us.json).'),
    L('Diputar di Jukebox untuk memainkan aransemen music box.', 'Playable inside any Jukebox for the music-box track.'),
    L('Koleksi audio langka untuk base pemain.', 'Rare collector disc for player bases.'),
    null, 'chapel-of-light'],
  ['fires_of_hokkai', 'ZUN - Fires of Hokkai', 'utility', 'EPIC', 'LOCKED_PREVIEW', 'boss-drop',
    L('Music disc koleksi Stellarity (en_us.json).', 'Collectible Stellarity music disc (en_us.json).'),
    L('Diputar di Jukebox untuk memainkan lagu Fires of Hokkai.', 'Playable inside any Jukebox for Fires of Hokkai.'),
    L('Koleksi audio langka untuk base pemain.', 'Rare collector disc for player bases.'),
    null, 'chapel-of-light'],
  ['precipice_stereo', 'Aaron Cherof - Precipice (Stereo Ver.)', 'utility', 'RARE', 'LOCKED_PREVIEW', 'vault-loot',
    L('Music disc koleksi Stellarity (en_us.json).', 'Collectible Stellarity music disc (en_us.json).'),
    L('Diputar di Jukebox untuk memainkan versi stereo Precipice.', 'Playable inside any Jukebox for the stereo mix of Precipice.'),
    L('Koleksi audio untuk base pemain.', 'Collector music disc for player bases.'),
    null, 'end-city'],

  // --- Void Fishing Fish (10 fish) ---
  ['amethyst_budfish', 'Amethyst Budfish', 'foods', 'COMMON', 'LOCKED_PREVIEW', 'void-fishing',
    L('Void Fishing di Amethyst Forest (53.3%).', 'Void Fishing in Amethyst Forest (53.3%).'),
    L('Ikan koleksi bioma Amethyst Forest (tanpa efek makanan khusus per wiki v5.0.0).', 'Biome fish caught in Amethyst Forest (no special effect listed in wiki v5.0.0).'),
    L('Koleksi memancing End.', 'End fishing collection catch.'), null, null],
  ['bubblefish', 'Bubblefish', 'foods', 'COMMON', 'LOCKED_PREVIEW', 'void-fishing',
    L('Void Fishing di Prismarine Forest (42.9%).', 'Void Fishing in Prismarine Forest (42.9%).'),
    L('Water Breathing 15s saat dimakan; bahan Cauldron Crafting Poseidon\'s Nectar.', 'Water Breathing (15s) when eaten; Cauldron ingredient for Poseidon\'s Nectar.'),
    L('Simpan untuk meracik Poseidon\'s Nectar.', 'Save for brewing Poseidon\'s Nectar.'), null, null],
  ['crimson_tigerfish', 'Crimson Tigerfish', 'foods', 'UNCOMMON', 'LOCKED_PREVIEW', 'void-fishing',
    L('Void Fishing di Flesh Tundra (27%).', 'Void Fishing in Flesh Tundra (27%).'),
    L('1 hunger, Hunger 30s + Poison 20s jika dimakan mentah; bahan Cauldron Crafting Regeneraga.', '1 hunger, Hunger 30s + Poison 20s raw; Cauldron ingredient for Regeneraga.'),
    L('Jangan dimakan mentah — olah menjadi Regeneraga.', 'Avoid eating raw — brew into Regeneraga instead.'), null, null],
  ['crystal_heartfish', 'Crystal Heartfish', 'foods', 'RARE', 'LOCKED_PREVIEW', 'void-fishing',
    L('Void Fishing langka di semua bioma End, atau chest/vault End City.', 'Rare Void Fishing catch in any End biome, or End City chests/vaults.'),
    L('Menambah +0.5 hati permanen per konsumsi (maks +10 HP / 5 hati tambahan).', 'Permanently grants +0.5 max heart per consumption (cap +10 HP / 5 extra hearts).'),
    L('Prioritas utama konsumsi begitu The End dibuka.', 'Top priority consumable once The End unlocks.'), null, 'end-city'],
  ['ender_koi', 'Ender Koi', 'foods', 'COMMON', 'LOCKED_PREVIEW', 'void-fishing',
    L('Void Fishing di semua bioma End (24.08%, 2–4 ekor).', 'Void Fishing anywhere in The End (24.08%, 2–4 fish).'),
    L('1 hunger, 0.6 saturation; bahan Cauldron Crafting Sushi.', '1 hunger, 0.6 saturation; Cauldron ingredient for Sushi.'),
    L('Stok ikan dasar untuk membuat Sushi.', 'Staple fish ingredient for End Sushi.'), null, null],
  ['flarefin_koi', 'Flarefin Koi', 'foods', 'UNCOMMON', 'LOCKED_PREVIEW', 'void-fishing',
    L('Void Fishing di Fiery Hills (54.05%).', 'Void Fishing in Fiery Hills (54.05%).'),
    L('2 hunger, Fire Resistance 16s; bahan Cauldron Crafting Hellfire Treader Potion.', '2 hunger, Fire Resistance (16s); Cauldron ingredient for Hellfire Treader Potion.'),
    L('Olah menjadi Hellfire Treader Potion untuk eksplorasi Nether.', 'Brew into Hellfire Treader Potion for Nether exploration.'), null, null],
  ['fleshy_piranha', 'Fleshy Piranha', 'foods', 'UNCOMMON', 'LOCKED_PREVIEW', 'void-fishing',
    L('Void Fishing di Flesh Tundra (19%).', 'Void Fishing in Flesh Tundra (19%).'),
    L('1 hunger, Hunger 30s + Poison 20s mentah; bahan Cauldron Crafting Blind Rage Potion.', '1 hunger, Hunger 30s + Poison 20s raw; Cauldron ingredient for Blind Rage Potion.'),
    L('Jangan dimakan mentah — olah menjadi Blind Rage Potion.', 'Use for crafting Blind Rage Potion rather than eating raw.'), null, null],
  ['frost_minnow', 'Frost Minnow', 'foods', 'UNCOMMON', 'LOCKED_PREVIEW', 'void-fishing',
    L('Void Fishing di Frozen Spikes (58.3%).', 'Void Fishing in Frozen Spikes (58.3%).'),
    L('1 hunger, Slowness 20s mentah; bahan Cauldron Crafting Frost Cloud Potion.', '1 hunger, Slowness (20s) raw; Cauldron ingredient for Frost Cloud Potion.'),
    L('Olah menjadi Frost Cloud Potion untuk crowd control.', 'Brew into Frost Cloud Potion for crowd control.'), null, null],
  ['goosh', 'Goosh', 'foods', 'UNCOMMON', 'LOCKED_PREVIEW', 'void-fishing',
    L('Void Fishing di Warped Marsh (45.4%) atau chest Fishing Hut.', 'Void Fishing in Warped Marsh (45.4%) or Fishing Hut chests.'),
    L('Oozing 59s, Jump Boost 15s, Nausea 5s (diperlukan untuk advancement Unbalanced Diet).', 'Oozing 59s, Jump Boost 15s, Nausea 5s (needed for Unbalanced Diet advancement).'),
    L('Koleksi advancement Unbalanced Diet.', 'Collectible for the Unbalanced Diet advancement.'), null, null],
  ['overgrown_cod', 'Overgrown Cod', 'foods', 'COMMON', 'LOCKED_PREVIEW', 'void-fishing',
    L('Void Fishing di bioma End asli (47.1%).', 'Void Fishing in Original End biomes (47.1%).'),
    L('1 hunger, Slowness III 3s mentah; bahan Cauldron Crafting Entanglement Potion.', '1 hunger, Slowness III (3s) raw; Cauldron ingredient for Entanglement Potion.'),
    L('Olah menjadi Entanglement Potion untuk memperlambat musuh.', 'Brew into Entanglement Potion to snare enemies.'), null, null],
  ['potassifish', 'Potassifish', 'foods', 'UNCOMMON', 'LOCKED_PREVIEW', 'void-fishing',
    L('Void Fishing di Endless Dunes (19%) atau chest Fishing Hut.', 'Void Fishing in Endless Dunes (19%) or Fishing Hut chests.'),
    L('Memberi Regeneration II selama 4 detik (diperlukan untuk advancement Unbalanced Diet).', 'Grants Regeneration II for 4s (needed for Unbalanced Diet advancement).'),
    L('Camilan regenerasi cepat & advancement.', 'Quick regen bite and advancement fish.'), null, null],
  ['prismite', 'Prismite', 'foods', 'RARE', 'LOCKED_PREVIEW', 'void-fishing',
    L('Void Fishing di The Hallow (54%).', 'Void Fishing in The Hallow (54%).'),
    L('3 hunger, Regen 5s; bahan Cauldron Crafting Lifeforce Potion, Regeneraga, & Prismatic Sushi.', '3 hunger, Regen 5s; Cauldron ingredient for Lifeforce Potion, Regeneraga, & Prismatic Sushi.'),
    L('Ikan bahan paling berharga untuk buff tempur End.', 'Most valuable fishing ingredient for End combat buffs.'), null, 'chapel-of-light'],

  // --- Cauldron Foods & Brews (14 items with Cauldron recipes documented!) ---
  ['candied_chorus_fruit', 'Candied Chorus Fruit', 'foods', 'COMMON', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting (air + Dragon\'s Breath): 1 Chorus Fruit + 2 Sugar.', 'Cauldron Crafting (water + Dragon\'s Breath): 1 Chorus Fruit + 2 Sugar.'),
    L('4 hunger, 2.4 saturation, dapat dimakan saat kenyang, Speed I 14s, teleport ≤16 blok.', '4 hunger, 2.4 saturation, edible while full, Speed I 14s, teleport ≤16 blocks.'),
    L('Makanan lari cepat + blink darurat.', 'Quick speed snack with random blink.'),
    makeAltarRecipe([slot('Chorus Fruit', 1), slot('Sugar', 2)], 'Candied Chorus Fruit', sIcon('candied_chorus_fruit'), L('Cauldron air + 1 Dragon\'s Breath (maks 7 craft per breath).', 'Water Cauldron + 1 Dragon\'s Breath (7 crafts per breath).')), null],
  ['chorus_pie', 'Chorus Pie', 'foods', 'UNCOMMON', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: 1 Chorus Fruit + 1 Sugar + 1 Ender Egg.', 'Cauldron Crafting: 1 Chorus Fruit + 1 Sugar + 1 Ender Egg.'),
    L('Memulihkan 8 hunger & 4.8 saturation.', 'Restores 8 hunger & 4.8 saturation.'),
    L('Makanan solid pengisi lapar tanpa efek teleport.', 'Solid filling meal without random teleportation.'),
    makeAltarRecipe([slot('Chorus Fruit', 1), slot('Sugar', 1), slot('Ender Egg', 1, sIcon('ender_egg'))], 'Chorus Pie', sIcon('chorus_pie'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), null],
  ['chorus_stew', 'Chorus Stew', 'foods', 'UNCOMMON', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: 1 Chorus Fruit + 1 Bowl + 1 Chorus Flower.', 'Cauldron Crafting: 1 Chorus Fruit + 1 Bowl + 1 Chorus Flower.'),
    L('Memulihkan 6 hunger & 7.2 saturation.', 'Restores 6 hunger & 7.2 saturation.'),
    L('Stamina perjalanan End hemat bahan.', 'Simple End expedition stew.'),
    makeAltarRecipe([slot('Chorus Fruit', 1), slot('Bowl', 1), slot('Chorus Flower', 1)], 'Chorus Stew', sIcon('chorus_stew'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), null],
  ['endurance_brew', 'Endurance Potion', 'brews', 'RARE', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: Nether Wart + Glass Bottle + Iron Ingot + Popped Chorus Fruit (+Redstone/Glowstone untuk extend/II).', 'Cauldron Crafting: Nether Wart + Glass Bottle + Iron Ingot + Popped Chorus Fruit (+Redstone/Glowstone for ext/II).'),
    L('Resistance 2m (Extended 4m / Tier II Resistance II 1m).', 'Resistance for 2m (Extended 4m / Tier II Resistance II 1m).'),
    L('Potion defensif wajib untuk boss fight keras.', 'Essential defensive brew for tough boss fights.'),
    makeAltarRecipe([slot('Nether Wart', 1), slot('Glass Bottle', 1), slot('Iron Ingot', 1, vIcon('iron_ingot')), slot('Popped Chorus Fruit', 1)], 'Endurance Potion', sIcon('endurance_brew'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), null],
  ['fried_chorus_fruit', 'Fried Chorus Fruit', 'foods', 'COMMON', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: 1 Chorus Fruit + 1 Wheat + 1 Blaze Powder.', 'Cauldron Crafting: 1 Chorus Fruit + 1 Wheat + 1 Blaze Powder.'),
    L('7 hunger, 11.2 saturation, dapat dimakan penuh, teleport ≤16 blok.', '7 hunger, 11.2 saturation, edible while full, teleport ≤16 blocks.'),
    L('Makanan saturation tinggi untuk pemulihan HP.', 'High-saturation meal for HP regen.'),
    makeAltarRecipe([slot('Chorus Fruit', 1), slot('Wheat', 1), slot('Blaze Powder', 1, vIcon('blaze_powder'))], 'Fried Chorus Fruit', sIcon('fried_chorus_fruit'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), null],
  ['frozen_carpaccio', 'Frozen Carpaccio', 'foods', 'UNCOMMON', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: 1 Enderman Flesh + 1 Ice.', 'Cauldron Crafting: 1 Enderman Flesh + 1 Ice.'),
    L('7 hunger & 8.4 saturation tanpa risiko Hunger/teleport.', '7 hunger & 8.4 saturation with zero Hunger/teleport downside.'),
    L('Olahan aman dari Enderman Flesh.', 'Safe processed meal from Enderman Flesh.'),
    makeAltarRecipe([slot('Enderman Flesh', 1, sIcon('enderman_flesh')), slot('Ice', 1)], 'Frozen Carpaccio', sIcon('frozen_carpaccio'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), null],
  ['golden_chorus_fruit', 'Golden Chorus Fruit', 'foods', 'RARE', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: 1 Chorus Fruit + 1 Block of Gold (atau drop 1–3 dari Shulking).', 'Cauldron Crafting: 1 Chorus Fruit + 1 Block of Gold (or 1–3 dropped by Shulking).'),
    L('6 hunger, 14.4 saturation, teleport jauh ≤300 blok. Bahan Pho.', '6 hunger, 14.4 saturation, long-range teleport ≤300 blocks. Used to craft Pho.'),
    L('Simpan untuk memasak Pho.', 'Save primarily to craft Pho.'),
    makeAltarRecipe([slot('Chorus Fruit', 1), slot('Block of Gold', 1)], 'Golden Chorus Fruit', sIcon('golden_chorus_fruit'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), null],
  ['grilled_enderman_flesh', 'Grilled Enderman Flesh', 'foods', 'UNCOMMON', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: 1 Enderman Flesh + 1 Blaze Powder.', 'Cauldron Crafting: 1 Enderman Flesh + 1 Blaze Powder.'),
    L('6 hunger & 9.6 saturation; bahan Pho.', '6 hunger & 9.6 saturation; ingredient for Pho.'),
    L('Olah jadi Pho bersama Golden Chorus Fruit.', 'Combine with Golden Chorus Fruit into Pho.'),
    makeAltarRecipe([slot('Enderman Flesh', 1, sIcon('enderman_flesh')), slot('Blaze Powder', 1, vIcon('blaze_powder'))], 'Grilled Enderman Flesh', sIcon('grilled_enderman_flesh'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), null],
  ['pho', 'Pho', 'foods', 'EPIC', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: 1 Golden Chorus Fruit + 1 Bowl + 1 Grilled Enderman Flesh.', 'Cauldron Crafting: 1 Golden Chorus Fruit + 1 Bowl + 1 Grilled Enderman Flesh.'),
    L('13 hunger, 20 saturation, Absorption 2:30, Strength 2:30, & Regeneration 0:32.', '13 hunger, 20 saturation, Absorption 2:30, Strength 2:30, & Regeneration 0:32.'),
    L('Hidangan tempur terbaik untuk raid boss panjang.', 'Top-tier combat feast for long boss raids.'),
    makeAltarRecipe([slot('Golden Chorus Fruit', 1, sIcon('golden_chorus_fruit')), slot('Bowl', 1), slot('Grilled Enderman Flesh', 1, sIcon('grilled_enderman_flesh'))], 'Pho', sIcon('pho'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), null],
  ['prismatic_sushi', 'Prismatic Sushi', 'foods', 'RARE', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: 1 Prismite + 1 Dried Kelp.', 'Cauldron Crafting: 1 Prismite + 1 Dried Kelp.'),
    L('4 hunger, 2.4 saturation, dapat dimakan penuh, Health Boost 40s.', '4 hunger, 2.4 saturation, edible while full, Health Boost 40s.'),
    L('Buff darah cepat sebelum bertempur.', 'Quick max-HP snack right before combat.'),
    makeAltarRecipe([slot('Prismite', 1, sIcon('prismite')), slot('Dried Kelp', 1)], 'Prismatic Sushi', sIcon('prismatic_sushi'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), null],
  ['shepherd_pie', "Shepherd's Pie", 'foods', 'LEGENDARY', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: 1 Shulker Body + 1 Golden Carrot + 1 Baked Potato + 2 Chorus Fruit (atau trade End Village).', 'Cauldron Crafting: 1 Shulker Body + 1 Golden Carrot + 1 Baked Potato + 2 Chorus Fruit (or End Village trade).'),
    L('20 hunger, 20 saturation, Instant Health III & Regeneration II selama 1m 4s.', '20 hunger, 20 saturation, Instant Health III & Regeneration II for 1m 4s.'),
    L('Pemulih HP & lapar darurat terkuat di Stellarity.', 'Strongest instant recovery dish in Stellarity.'),
    makeAltarRecipe([slot('Shulker Body', 1, sIcon('shulker_body')), slot('Golden Carrot', 1), slot('Baked Potato', 1), slot('Chorus Fruit', 2)], "Shepherd's Pie", sIcon('shepherd_pie'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), null],
  ['shulker_body', 'Shulker Body', 'foods', 'RARE', 'LOCKED_PREVIEW', 'mob-drop',
    L('Drop 75% dari Shulker (+5%/Looting).', '75% drop from Shulkers (+5%/Looting).'),
    L('4 hunger, teleport ≤16 blok, 30% Hunger 40s. Dipakai memasak Shepherd\'s Pie & memanggil boss Shulking di Altar of the Sacred.', '4 hunger, ≤16-block teleport, 30% Hunger (40s). Crafts Shepherd\'s Pie & summons the Shulking boss at Altar of the Sacred.'),
    L('Jangan dimakan sembarangan — bahan boss Shulking!', 'Save for Shepherd\'s Pie or summoning the Shulking boss!'), null, 'chapel-of-light'],
  ['sushi', 'Sushi', 'foods', 'COMMON', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: 1 Ender Koi + 1 Dried Kelp.', 'Cauldron Crafting: 1 Ender Koi + 1 Dried Kelp.'),
    L('Memulihkan 4 hunger & 2.4 saturation.', 'Restores 4 hunger & 2.4 saturation.'),
    L('Makanan ringan murah selama eksplorasi End.', 'Cheap light food for End exploration.'),
    makeAltarRecipe([slot('Ender Koi', 1, sIcon('ender_koi')), slot('Dried Kelp', 1)], 'Sushi', sIcon('sushi'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), null],

  // --- Fix Round 1 additions: Overworld Shield + End Shield + Brews/Potions + Foods/Utility (extracted font/icon & vanilla sprites) ---
  ['copper_elektra_shield', 'Copper Elektra Shield', 'trinkets', 'EPIC', 'ACTIVE', 'mob-drop',
    L('Drop pasti dari Vindicator di Stronghold Overworld (peluang spawn membawanya 8%).', 'Guaranteed drop from Vindicators in Overworld Strongholds (8% spawn-equipped chance).'),
    L('Durability 336. Menyimpan hingga 3 dash petir (tiap 7s, charge ke-3 14s). Sneak untuk dash 7 blok (4 damage, memantulkan Shulker Bullet, 25% mengubah Creeper jadi Charged).', '336 Durability. Charges up to 3 dashes (7s each, 14s for 3rd). Sneak to dash 7 blocks (4 dmg, zaps Shulker Bullets, 25% charges Creepers).'),
    L('Alat mobilitas & pembuka ruang tempur yang aktif di Overworld (ikon memakai sprite shield resmi RP Stellarity).', 'Active Overworld mobility & engage shield (uses official Stellarity RP shield font icon).'),
    null, 'end-dungeon', sIcon('shield')],
  ['crest_of_the_end', 'Crest of the End', 'trinkets', 'EPIC', 'LOCKED_PREVIEW', 'altar-craft',
    L('Altar of the Accursed: 1 Shield + 1 Enderite Smithing Template + 1 Netherite Ingot.', 'Altar of the Accursed: 1 Shield + 1 Enderite Smithing Template + 1 Netherite Ingot.'),
    L('Menangkis serangan menambah +15% damage ke serangan melee berikutnya (stack 3× hingga +45%, reset setelah hit / 2.5s). Menangkis kapak melepaskan ledakan AoE 14 dmg (4 blok).', 'Blocking stores +15% bonus damage for your next melee hit (stacks 3× to +45%, resets on hit / 2.5s). Blocking an axe triggers a 14-dmg AoE blast (4 blocks).'),
    L('Perisai balasan melee kuat untuk boss & duel.', 'Strong melee-retaliation shield for bosses and duels.'),
    makeAltarRecipe([slot('Shield', 1, sIcon('shield')), enderTemplateSlot(), slot('Netherite Ingot', 1, vIcon('netherite_ingot'))], 'Crest of the End', sIcon('shield'), L('Lempar semua bahan ke atas Altar of the Accursed.', 'Drop all ingredients onto the Altar of the Accursed.')),
    'altar-of-the-accursed', sIcon('shield')],
  ['blind_rage_potion', 'Blind Rage Potion', 'brews', 'RARE', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: 1 Fleshy Piranha + 1 Glowstone Dust + 1 Glass Bottle + 1 Nether Wart (+Redstone untuk Extended).', 'Cauldron Crafting: 1 Fleshy Piranha + 1 Glowstone Dust + 1 Glass Bottle + 1 Nether Wart (+Redstone for Extended).'),
    L('Memberi Strength III & Darkness selama 15 detik (Extended: 22 detik).', 'Grants Strength III & Darkness for 15s (Extended: 22s).'),
    L('Burst damage berisiko tinggi dengan penalti Darkness.', 'High-risk burst brew trading vision for Strength III.'),
    makeAltarRecipe([slot('Fleshy Piranha', 1, sIcon('fleshy_piranha')), slot('Glowstone Dust', 1), slot('Glass Bottle', 1), slot('Nether Wart', 1)], 'Blind Rage Potion', sIcon('blind_rage_potion'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), null],
  ['entanglement_potion', 'Entanglement Potion', 'brews', 'RARE', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: Nether Wart + Glass Bottle + Overgrown Cod + Gunpowder (+Redstone/Glowstone untuk extend/II).', 'Cauldron Crafting: Nether Wart + Glass Bottle + Overgrown Cod + Gunpowder (+Redstone/Glowstone for ext/II).'),
    L('Splash potion: Slowness V 11s (Extended 14s / Tier II Slowness VI 8s).', 'Splash potion: Slowness V for 11s (Extended 14s / Tier II Slowness VI 8s).'),
    L('Lempar untuk mengunci mob cepat di tempat.', 'Throw to immobilize fast enemies.'),
    makeAltarRecipe([slot('Nether Wart', 1), slot('Glass Bottle', 1), slot('Overgrown Cod', 1, sIcon('overgrown_cod')), slot('Gunpowder', 1)], 'Entanglement Potion', sIcon('entanglement_potion'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), null],
  ['frost_cloud_potion', 'Frost Cloud Potion', 'brews', 'RARE', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: Nether Wart + Glass Bottle + Frost Minnow + 3 Packed Ice.', 'Cauldron Crafting: Nether Wart + Glass Bottle + Frost Minnow + 3 Packed Ice.'),
    L('Lingering potion: menciptakan awan es yang memberi Slowness 99 selama 6 tick.', 'Lingering potion: creates an icy cloud applying Slowness 99 for 6 ticks.'),
    L('Area denial singkat untuk memotong serangan musuh.', 'Brief area freeze for interrupting engagements.'),
    makeAltarRecipe([slot('Nether Wart', 1), slot('Glass Bottle', 1), slot('Frost Minnow', 1, sIcon('frost_minnow')), slot('Packed Ice', 3)], 'Frost Cloud Potion', sIcon('frost_cloud_potion'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), null],
  ['hellfire_treader_potion', 'Hellfire Treader Potion', 'brews', 'RARE', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: Flarefin Koi + Nether Wart + Sugar + Glass Bottle (+Redstone/Glowstone untuk extend/II).', 'Cauldron Crafting: Flarefin Koi + Nether Wart + Sugar + Glass Bottle (+Redstone/Glowstone for ext/II).'),
    L('Speed I & Fire Resistance 4m (Extended 8m / Tier II: Speed II & Fire Resistance II 2m).', 'Speed I & Fire Resistance 4m (Extended 8m / Tier II: Speed II & Fire Resistance II 2m).'),
    L('Brew mobilitas & anti-api terbaik untuk Nether.', 'Top mobility & fire-immunity brew for Nether runs.'),
    makeAltarRecipe([slot('Flarefin Koi', 1, sIcon('flarefin_koi')), slot('Nether Wart', 1), slot('Sugar', 1), slot('Glass Bottle', 1)], 'Hellfire Treader Potion', sIcon('hellfire_treader_potion'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), null],
  ['lifeforce_potion', 'Lifeforce Potion', 'brews', 'EPIC', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: Nether Wart + Glass Bottle + Prismite + Starlight Soot (+Redstone/Glowstone untuk extend/II).', 'Cauldron Crafting: Nether Wart + Glass Bottle + Prismite + Starlight Soot (+Redstone/Glowstone for ext/II).'),
    L('Health Boost 3m (Extended 6m / Tier II Health Boost II 1m 30s).', 'Health Boost 3m (Extended 6m / Tier II Health Boost II 1m 30s).'),
    L('Masukkan Starlight Soot terakhir agar Cauldron tidak masuk mode Consecration!', 'Toss Starlight Soot in last so the Cauldron does not switch to Consecration mode!'),
    makeAltarRecipe([slot('Nether Wart', 1), slot('Glass Bottle', 1), slot('Prismite', 1, sIcon('prismite')), slot('Starlight Soot', 1, sIcon('pixie_dust'))], 'Lifeforce Potion', sIcon('lifeforce_potion'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), null],
  ['luck_potion', 'Luck Potion (Potion of Luck)', 'brews', 'RARE', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: Nether Wart + Glass Bottle + 2 Short Grass + Diamond.', 'Cauldron Crafting: Nether Wart + Glass Bottle + 2 Short Grass + Diamond.'),
    L('Memberikan efek vanilla Luck untuk meningkatkan peluang loot tabel yang mendukung Luck.', 'Grants vanilla Luck effect, improving Luck-sensitive loot tables.'),
    L('Minum sebelum membuka peti loot atau memancing.', 'Drink prior to looting chests or fishing.'),
    makeAltarRecipe([slot('Nether Wart', 1), slot('Glass Bottle', 1), slot('Short Grass', 2), slot('Diamond', 1, vIcon('diamond'))], 'Luck Potion', sIcon('luck_potion'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), null],
  ['poseidons_nectar', "Poseidon's Nectar", 'brews', 'EPIC', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: Bubblefish + Nautilus Shell + Prismarine Shard + Honey Bottle + Kelp.', 'Cauldron Crafting: Bubblefish + Nautilus Shell + Prismarine Shard + Honey Bottle + Kelp.'),
    L('Conduit Power, Absorption, & Dolphin\'s Grace selama 6 menit 30 detik.', 'Conduit Power, Absorption, & Dolphin\'s Grace for 6m 30s.'),
    L('Brew penjelajahan Ocean Monument & bawah air paling kuat.', 'Premier underwater & Ocean Monument exploration brew.'),
    makeAltarRecipe([slot('Bubblefish', 1, sIcon('bubblefish')), slot('Nautilus Shell', 1), slot('Prismarine Shard', 1), slot('Honey Bottle', 1, vIcon('honey_bottle')), slot('Kelp', 1)], "Poseidon's Nectar", sIcon('poseidons_nectar'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), 'ocean-monument-overhaul'],
  ['red_potion', 'Red Potion', 'brews', 'MYTHIC', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: Wither Rose + Wither Skeleton Skull + Red Dye + Sweet Berries + Nether Wart Block + Glass Bottle.', 'Cauldron Crafting: Wither Rose + Wither Skeleton Skull + Red Dye + Sweet Berries + Nether Wart Block + Glass Bottle.'),
    L('Kutukan ekstrem: Bad Omen X (1m) serta Blindness, Darkness X, Weakness X, Mining Fatigue X, Nausea, Hunger X, Wither X, Poison X, Slowness X, Glowing, & Bad Luck X permanen!', 'Extreme curse brew: Bad Omen X (1m) plus permanent Blindness, Darkness X, Weakness X, Mining Fatigue X, Nausea, Hunger X, Wither X, Poison X, Slowness X, Glowing, & Bad Luck X!'),
    L('Item jebakan/koleksi (referensi Terraria) — JANGAN diminum sembarangan!', 'Trap/collector novelty brew (Terraria reference) — do NOT drink casually!'),
    makeAltarRecipe([slot('Wither Rose', 1), slot('Wither Skeleton Skull', 1), slot('Red Dye', 1), slot('Sweet Berries', 1), slot('Nether Wart Block', 1), slot('Glass Bottle', 1)], 'Red Potion', sIcon('red_potion'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), null],
  ['regeneraga', 'Regeneraga', 'brews', 'EPIC', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: Crimson Tigerfish + Prismite + Glistering Melon Slice + Ghast Tear + Nether Wart + Glass Bottle (+Starlight Soot untuk II).', 'Cauldron Crafting: Crimson Tigerfish + Prismite + Glistering Melon Slice + Ghast Tear + Nether Wart + Glass Bottle (+Starlight Soot for II).'),
    L('Instant Health II & Regeneration III 10s (Regeneraga II: Instant Health II & Regeneration V 3s).', 'Instant Health II & Regeneration III for 10s (Regeneraga II: Instant Health II & Regeneration V for 3s).'),
    L('Eliksir pemulihan HP darurat terkuat untuk pertempuran boss.', 'Strongest emergency HP recovery elixir for boss raids.'),
    makeAltarRecipe([slot('Crimson Tigerfish', 1, sIcon('crimson_tigerfish')), slot('Prismite', 1, sIcon('prismite')), slot('Glistering Melon Slice', 1), slot('Ghast Tear', 1), slot('Nether Wart', 1), slot('Glass Bottle', 1)], 'Regeneraga', sIcon('regeneraga'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), null],
  ['spelunker_potion', 'Spelunker Potion', 'brews', 'RARE', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: Red/Brown Mushroom + Nether Wart + Glass Bottle + Gold Ingot (+Redstone/Glowstone untuk extend/II).', 'Cauldron Crafting: Red/Brown Mushroom + Nether Wart + Glass Bottle + Gold Ingot (+Redstone/Glowstone for ext/II).'),
    L('Night Vision & Haste 3m (Extended 6m / Tier II: Night Vision & Haste II 1m 30s).', 'Night Vision & Haste 3m (Extended 6m / Tier II: Night Vision & Haste II 1m 30s).'),
    L('Brew wajib untuk sesi mining panjang di bawah tanah.', 'Go-to brew for long underground mining sessions.'),
    makeAltarRecipe([slot('Red/Brown Mushroom', 1), slot('Nether Wart', 1), slot('Glass Bottle', 1), slot('Gold Ingot', 1, vIcon('gold_ingot'))], 'Spelunker Potion', sIcon('spelunker_potion'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), null],
  ['royal_jelly', 'Royal Jelly', 'foods', 'EPIC', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: 1 Honey Bottle + 1 Starlight Soot + 2 Amethyst Shard (upgrade II: +1 Starlight Soot).', 'Cauldron Crafting: 1 Honey Bottle + 1 Starlight Soot + 2 Amethyst Shards (tier II: +1 Starlight Soot).'),
    L('6 hunger, 3.6 saturation, dapat dimakan penuh. Menghapus seluruh debuff + Absorption I 1m (II: Absorption II 30s).', '6 hunger, 3.6 saturation, edible while full. Cleanses all debuffs + Absorption I for 1m (II: Absorption II for 30s).'),
    L('Masukkan Starlight Soot terakhir agar Cauldron tidak masuk mode Consecration!', 'Add Starlight Soot last so the Cauldron does not trigger Consecration!'),
    makeAltarRecipe([slot('Honey Bottle', 1, vIcon('honey_bottle')), slot('Starlight Soot', 1, sIcon('pixie_dust')), slot('Amethyst Shard', 2, vIcon('amethyst_shard'))], 'Royal Jelly', vIcon('honey_bottle'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')),
    null, vIcon('honey_bottle')],
  ['chorus_juice', 'Chorus Juice', 'brews', 'UNCOMMON', 'LOCKED_PREVIEW', 'cauldron-craft',
    L('Cauldron Crafting: 2 Chorus Fruit + 1 Glass Bottle.', 'Cauldron Crafting: 2 Chorus Fruit + 1 Glass Bottle.'),
    L('Memberi efek Speed & Jump Boost selama 50 detik.', 'Grants Speed & Jump Boost for 50 seconds.'),
    L('Minuman mobilitas murah untuk eksplorasi pulau The End.', 'Cheap mobility drink for End island traversal.'),
    makeAltarRecipe([slot('Chorus Fruit', 2), slot('Glass Bottle', 1)], 'Chorus Juice', sIcon('chorus_juice'), L('Cauldron air + Dragon\'s Breath.', 'Dragon\'s Breath Cauldron.')), null],
  ['loaf_of_plenty', 'Loaf of Plenty', 'foods', 'EPIC', 'LOCKED_PREVIEW', 'villager-trade',
    L('Master Farmer di End Village: 10 Bread + 64 Enderite Shard.', 'Master Farmer in End Villages: 10 Bread + 64 Enderite Shards.'),
    L('5 hunger, 6 saturation, CD 10s, dapat dimakan penuh. Tidak pernah habis (infinite food item; tekstur vanilla Bread).', '5 hunger, 6 saturation, 10s CD, edible while full. Never consumed (infinite food; uses vanilla Bread texture).'),
    L('Sangat hemat slot untuk perjalanan jauh; bawa makanan kedua untuk boss fight.', 'Great travel staple; bring a secondary food for intense boss fights.'),
    null, 'end-village', vIcon('bread')],
  ['amarene', 'Amarene', 'brews', 'RARE', 'LOCKED_PREVIEW', 'unknown-end',
    L('Item minuman Stellarity (tercatat di RP en_us.json & font/icon/amarene.png; tidak memiliki halaman di prismaticshards.wiki.gg).', 'Stellarity drink item (present in RP en_us.json & font/icon/amarene.png; no page on prismaticshards.wiki.gg).'),
    L('Tooltip resmi RP: "Looks like wine, but it really isn\'t — \'forbidden juice\'". Detail resep & efek numerik belum terverifikasi di wiki resmi.', 'Official RP tooltip: "Looks like wine, but it really isn\'t — \'forbidden juice\'". Exact recipe & numeric effects are not documented on the official wiki.'),
    L('Cek status efek & cara perolehan langsung di dalam game saat The End dibuka.', 'Check exact effects & obtain method in-game once The End unlocks.'),
    null, null],
  ['pixie_in_a_jar', 'Pixie in a Jar', 'utility', 'EPIC', 'LOCKED_PREVIEW', 'boss-drop',
    L('Drop 20% (varian default) / 30% (siang hari) dari Empress of Light.', '20% (default) / 30% (daytime) drop from the Empress of Light.'),
    L('Blok sumber cahaya dekoratif berisi Pixie mini (4 varian: Light Blue, Magenta, Lime, Yellow). Selalu drop kembali saat dipukul.', 'Decorative light-emitting block holding a tiny Pixie (4 variants: Light Blue, Magenta, Lime, Yellow). Always drops when hit.'),
    L('Dekorasi langka untuk markas & taman pemain.', 'Rare decorative trophy block for player bases.'),
    null, 'chapel-of-light']
]

const stellarityItems = stellaritySpecs.map((sp) => {
  const [tex, name, subCat, rarity, status, srcType, obtain, effects, usage, recipe = null, dgSlug = null, iconOverride = null] = sp
  const icon = iconOverride || sIcon(tex)
  if (!icon) throw new Error(`Missing Stellarity icon on disk: ${tex}.png`)
  return {
    id: `st_${tex}`,
    name: L(name, name),
    category: 'stellarity',
    subCategory: subCat,
    rarity,
    availabilityStatus: status,
    availabilityNote: status === 'LOCKED_PREVIEW' ? END_NOTE : status === 'TEMPORARILY_DISABLED' ? ELYTRA_NOTE : null,
    icon,
    sourcePlugin: 'Stellarity (Kohara)',
    obtainSources: [srcType],
    obtain,
    craftable: Boolean(recipe),
    recipe,
    stats: {
      subType: subCat,
      officialWiki: 'https://prismaticshards.wiki.gg/wiki/Stellarity'
    },
    effects,
    usage,
    crossLinks: dgSlug ? [{ label: L(`Referensi: ${prettyMaterial(dgSlug.replace(/-/g, '_'))}`, `Reference: ${prettyMaterial(dgSlug.replace(/-/g, '_'))}`), to: `/wiki/dungeons#dg-${dgSlug}` }] : []
  }
})

// ---------- 10. Build 26 Keys (21 DnT Dungeon Keys + 5 Gacha Crate Keys) ----------
const dntSrc = readFileSync(resolve(CORE_DIR, 'DungeonKeyVaultModule.java'), 'utf8')
const dntKeySet = [...dntSrc.match(/KNOWN_DNT_KEYS\s*=\s*Set\.of\(([\s\S]*?)\);/)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]).sort()
if (dntKeySet.length !== 21) throw new Error(`Expected 21 DnT keys, parsed ${dntKeySet.length}`)

const DNT_KEY_META = {
  boss_sealing_key: { slug: 'sealing-halls', label: 'Sealing Halls', dim: 'The Nether', tier: 'Boss', ominous: true, end: false },
  ominous_sealing_key: { slug: 'sealing-halls', label: 'Sealing Halls', dim: 'The Nether', tier: 'Ominous', ominous: true, end: false },
  sealing_key: { slug: 'sealing-halls', label: 'Sealing Halls', dim: 'The Nether', tier: 'Normal', ominous: false, end: false },
  cave_chamber_key: { slug: 'cave-chamber', label: 'Cave Chamber', dim: 'Overworld', tier: 'Normal', ominous: false, end: false },
  citadel_boss_key: { slug: 'lone-citadel', label: 'Lone Citadel', dim: 'Overworld', tier: 'Boss', ominous: true, end: false },
  citadel_key: { slug: 'lone-citadel', label: 'Lone Citadel', dim: 'Overworld', tier: 'Normal', ominous: false, end: false },
  creeper_key: { slug: 'creeping-crypt', label: 'Creeping Crypt', dim: 'Overworld', tier: 'Normal', ominous: false, end: false },
  donjon_key: { slug: 'piglin-donjon', label: 'Piglin Donjon', dim: 'The Nether', tier: 'Normal', ominous: false, end: false },
  hamlet_key: { slug: 'piglin-hamlet', label: 'Piglin Hamlet', dim: 'The Nether', tier: 'Normal', ominous: false, end: false },
  outstation_key: { slug: 'piglin-outstation', label: 'Piglin Outstation', dim: 'The Nether', tier: 'Normal', ominous: false, end: false },
  end_castle_key: { slug: 'end-castle', label: 'End Castle', dim: 'The End', tier: 'Normal', ominous: false, end: true },
  end_ship_key: { slug: 'end-ship', label: 'End Ship Overhaul', dim: 'The End', tier: 'Normal', ominous: false, end: true },
  monument_boss_key: { slug: 'ocean-monument-overhaul', label: 'Ocean Monument Overhaul', dim: 'Overworld', tier: 'Boss', ominous: true, end: false },
  monument_key: { slug: 'ocean-monument-overhaul', label: 'Ocean Monument Overhaul', dim: 'Overworld', tier: 'Normal', ominous: false, end: false },
  nether_key: { slug: 'nether-keep', label: 'Nether Keep', dim: 'The Nether', tier: 'Normal', ominous: false, end: false },
  nether_port_key: { slug: 'nether-port', label: 'Nether Port', dim: 'The Nether', tier: 'Normal', ominous: false, end: false },
  ominous_shrine_key: { slug: 'shrine', label: 'Combat Shrine', dim: 'Overworld', tier: 'Ominous', ominous: true, end: false },
  shrine_key: { slug: 'shrine', label: 'Combat Shrine', dim: 'Overworld', tier: 'Normal', ominous: false, end: false },
  ominous_toxic_key: { slug: 'toxic-lair', label: 'Toxic Lair', dim: 'Overworld', tier: 'Ominous', ominous: true, end: false },
  toxic_boss_key: { slug: 'toxic-lair', label: 'Toxic Lair', dim: 'Overworld', tier: 'Boss', ominous: true, end: false },
  toxic_key: { slug: 'toxic-lair', label: 'Toxic Lair', dim: 'Overworld', tier: 'Normal', ominous: false, end: false }
}

const dntKeyItems = dntKeySet.map((kId) => {
  const km = DNT_KEY_META[kId]
  if (!km) throw new Error(`Missing DNT_KEY_META for ${kId}`)
  const name = prettyMaterial(kId)
  return {
    id: kId,
    name: L(`AMORFATI ${name}`, `AMORFATI ${name}`),
    category: 'keys',
    subCategory: 'dnt-key',
    rarity: km.tier === 'Boss' ? 'EPIC' : km.tier === 'Ominous' ? 'RARE' : 'UNCOMMON',
    availabilityStatus: km.end ? 'LOCKED_PREVIEW' : 'ACTIVE',
    availabilityNote: km.end ? END_NOTE : null,
    icon: `/wiki/assets/items/keys/${kId}.png`,
    sourcePlugin: 'Dungeons & Taverns (DungeonKeyVaultModule)',
    obtainSources: ['vault-key'],
    obtain: L(
      `Drop dari Trial Spawner / penjaga di ${km.label} (${km.dim}).`,
      `Dropped by Trial Spawners / guardians inside ${km.label} (${km.dim}).`
    ),
    craftable: false,
    recipe: null,
    stats: {
      baseMaterial: km.ominous ? 'Ominous Trial Key' : 'Trial Key',
      structure: km.label,
      dimension: km.dim,
      vaultTier: km.tier,
      itemModel: `dnt:keys/${kId}`,
      vanillaTrialChamberCompatible: false
    },
    effects: L(
      `Membuka Vault khusus ${km.label} (tier ${km.tier}). Ditolak oleh Trial Chamber Vault vanilla & dijaga PDC amorfaticore:dungeon_key_id anti-rename spoof.`,
      `Unlocks the dedicated ${km.label} Vault (${km.tier} tier). Rejected by vanilla Trial Chamber Vaults & protected by amorfaticore:dungeon_key_id PDC anti-spoof.`
    ),
    usage: L(
      `Klik kanan Vault bertanda ${km.label} di ${km.dim}. Jangan dicampur dengan Vanilla Trial Key.`,
      `Right-click the matching ${km.label} Vault inside ${km.dim}. Strictly separated from Vanilla Trial Keys.`
    ),
    crossLinks: [
      { label: L(`Dungeon: ${km.label}`, `Dungeon: ${km.label}`), to: `/wiki/dungeons#dg-${km.slug}` }
    ]
  }
})

const crateKeyItems = (serverId.dataTables.crates || []).map((c, idx) => {
  const cEn = (serverEn.dataTables.crates || [])[idx] || c
  const id = `key_${c.id}`
  const rarMap = { wave: 'UNCOMMON', amber: 'RARE', echo: 'RARE', lumina: 'EPIC', destiny: 'LEGENDARY' }
  const voteRate = { wave: '40%', amber: '30%', echo: '20%', lumina: '8%', destiny: '2%' }[c.id]
  return {
    id,
    name: L(`${c.name} Key`, `${cEn.name} Key`),
    category: 'keys',
    subCategory: 'crate-key',
    rarity: rarMap[c.id] || 'RARE',
    availabilityStatus: 'ACTIVE',
    availabilityNote: null,
    icon: `/wiki/assets/items/keys/${id}.png`,
    sourcePlugin: 'ExcellentCrates / AmorfatiCore',
    obtainSources: ['crate-shop', 'vote'],
    obtain: L(
      `Beli di /buykey (${c.priceNormal} | VIP ${c.priceVip}, key: ${c.id}_v2) atau reward /vote (${voteRate}).`,
      `Buy via /buykey (${cEn.priceNormal} | VIP ${cEn.priceVip}, key: ${c.id}_v2) or /vote rewards (${voteRate}).`
    ),
    craftable: false,
    recipe: null,
    stats: {
      crateKeyId: `${c.id}_v2`,
      priceNormal: c.priceNormal,
      priceVip: c.priceVip,
      voteDropRate: voteRate,
      partnerDiscount: '15%'
    },
    effects: L(c.note, cEn.note),
    usage: L(
      `Gunakan pada ${c.name} di Pelabuhan (Lobby) untuk membuka hadiah senjata MoreSwords, Trinkets, Armor Signature, Enchant, & EXP.`,
      `Use on the ${cEn.name} in the Harbor (Lobby) to roll MoreSwords, Trinkets, Signature Armor, Enchants, & EXP.`
    ),
    crossLinks: [
      { label: L('Daftar Trinkets', 'Trinkets Catalog'), to: '/wiki/items' }
    ]
  }
})

// ---------- 11. Assemble & Verify ----------
const allItems = [
  ...trinketItems,
  ...bossItems,
  ...relicItems,
  ...moreSwordsItems,
  ...incendiumItems,
  ...stellarityItems,
  ...dntKeyItems,
  ...crateKeyItems
]

// Verify unique IDs
const seenIds = new Set()
for (const it of allItems) {
  if (seenIds.has(it.id)) throw new Error(`Duplicate item id: ${it.id}`)
  seenIds.add(it.id)
}

// Verify counts
const countBy = (fn) => allItems.filter(fn).length
const stats = {
  totalItems: allItems.length,
  trinkets: countBy((x) => x.category === 'trinkets'),
  customTrinkets: countBy((x) => x.category === 'trinkets' && x.subCategory === 'amorfati-custom'),
  valhallaTrinkets: countBy((x) => x.category === 'trinkets' && x.subCategory === 'valhalla-default'),
  bossExclusives: countBy((x) => x.category === 'boss-exclusives'),
  relics: countBy((x) => x.category === 'relics'),
  mythicRelics: countBy((x) => x.category === 'relics' && x.subCategory === 'mythic-relic'),
  stoneRecipes: countBy((x) => x.subCategory === 'stone-variant-recipe'),
  moreSwords: countBy((x) => x.category === 'moreswords'),
  incendium: countBy((x) => x.category === 'incendium'),
  stellarity: countBy((x) => x.category === 'stellarity'),
  keys: countBy((x) => x.category === 'keys'),
  dntKeys: countBy((x) => x.category === 'keys' && x.subCategory === 'dnt-key'),
  crateKeys: countBy((x) => x.category === 'keys' && x.subCategory === 'crate-key')
}

const output = {
  meta: {
    version: '1.0.0',
    lastUpdated: '2026-12-31',
    counts: stats,
    sources: [
      { name: 'AmorfatiCore', note: L('Modul lokal authoritative: Trinkets, Boss Exclusives, Mythic Relics, Stone Recipes, Dungeon Keys, Elytra & End Guard.', 'Authoritative local modules: Trinkets, Boss Exclusives, Mythic Relics, Stone Recipes, Dungeon Keys, Elytra & End Guard.') },
      { name: 'Incendium (Stardust Labs)', url: 'https://wiki.catter.dev/', note: L('32 item Incendium Legacy (27 sprite kustom + 5 item vanilla-textured: Cake Batter & 4x Hazmat Suit); Infernal Wings berstatus TEMPORARILY_DISABLED.', '32 Incendium Legacy items (27 custom sprites + 5 vanilla-textured items: Cake Batter & 4x Hazmat Suit); Infernal Wings marked TEMPORARILY_DISABLED.') },
      { name: 'Stellarity (Kohara/Stellarity)', url: 'https://prismaticshards.wiki.gg/', note: L('129 item player-obtainable (112 sprite items/ + 17 tambahan dari font/icon/ & sprite vanilla); item eksklusif The End berstatus LOCKED_PREVIEW dan 3 sayap Elytra berstatus TEMPORARILY_DISABLED.', '129 player-obtainable items (112 items/ sprites + 17 additions from font/icon/ & vanilla sprites); End-exclusive items marked LOCKED_PREVIEW and 3 Elytra wings marked TEMPORARILY_DISABLED.') }
    ],
    moreSwordsCaveat: MORESWORDS_CAVEAT,
    trialKeyCallout: {
      title: L('Pemisahan Ketat Vanilla Trial Key vs AMORFATI Dungeon Key', 'Strict Vanilla Trial Key vs AMORFATI Dungeon Key Separation'),
      body: L(
        'Vanilla Trial Key / Ominous Trial Key HANYA membuka Trial Chamber Vault vanilla. 21 kunci Dungeons & Taverns memakai PDC internal amorfaticore:dungeon_key_id dan item_model dnt:keys/* — rename anvil tidak mempan memalsukan kunci.',
        'Plain Vanilla Trial Keys / Ominous Trial Keys ONLY open vanilla Trial Chamber Vaults. All 21 Dungeons & Taverns keys use internal PDC amorfaticore:dungeon_key_id and item_model dnt:keys/* — anvil renaming cannot spoof them.'
      ),
      vanillaIcon: '/wiki/assets/items/vanilla/trial_key.png',
      ominousVanillaIcon: '/wiki/assets/items/vanilla/ominous_trial_key.png',
      customSampleIcon: '/wiki/assets/items/keys/shrine_key.png'
    },
    excludedTextures: {
      incendium: [
        'piglin_sword.png (byte-identical dupe of piglin_slayer.png)',
        'sacrifice.png (byte-identical dupe of greatsword.png)',
        'dawnlight (Incendium Reignited wiki only — absent from AMORFATI Incendium Legacy en_us.json/RP)',
        'permafrost_pike (Incendium Reignited wiki only — absent from AMORFATI Incendium Legacy en_us.json/RP)',
        'infernal_key (Incendium Reignited wiki only — absent from AMORFATI Incendium Legacy en_us.json/RP)',
        'warren_crest (Incendium Reignited wiki only — absent from AMORFATI Incendium Legacy en_us.json/RP)'
      ],
      stellarity: [
        'akasha_3d.png (3D .bbmodel texture, non-item)',
        'ghosty_little_sword.png (unused texture, no item JSON/wiki/lang)',
        'hallowed_repeater.png (unused texture, no item JSON/wiki/lang)',
        'bell_flower (en_us.json & placeholder lavender doc only — absent from prismaticshards.wiki.gg, no item JSON or texture)',
        'chorus_petal (en_us.json flavor text only — absent from prismaticshards.wiki.gg, no item JSON or texture)',
        'prismatic_shield (en_us.json name only — absent from prismaticshards.wiki.gg, no item JSON or texture; active Empress shield is Starstruck Shield)',
        'endurance_potion.png (font/icon duplicate of endurance_brew.png; represented by st_endurance_brew)',
        'flesh_piglin_spawn_egg.png (admin/creative spawn egg)',
        'voided_silverfish_spawn_egg.png (admin/creative spawn egg)',
        'voided_skeleton_spawn_egg.png (admin/creative spawn egg)',
        'voided_slime_spawn_egg.png (admin/creative spawn egg)',
        'voided_zombie_spawn_egg.png (admin/creative spawn egg)',
        'harvester_tier_1..4.png (4 progressive visual frames of Harvester)',
        'harvester_molten_tier_0..4.png (5 molten skin frames of Harvester)',
        'void_pendant_{amethyst,copper,diamond,emerald,gold,iron,lapis,netherite,quartz}.png (9 imbuement frames documented on Void Pendant)',
        'cleansing_potato.png (removed in Stellarity v4.0.0 Consecration)',
        'energizing_fruit.png (removed in Stellarity v4.0.0 Consecration)',
        'fury_berries.png (removed in Stellarity v4.0.0 Consecration)',
        'lucky_carrot.png (removed in Stellarity v4.0.0 Consecration)',
        'miracle_fruit.png (removed in Stellarity v4.0.0 Consecration)',
        'rageroot.png (removed in Stellarity v4.0.0 Consecration)'
      ]
    }
  },
  categories: [
    { id: 'trinkets', label: L('Trinkets (37)', 'Trinkets (37)'), description: L('16 AMORFATI Custom + 21 ValhallaTrinkets aktif di /trinkets.', '16 AMORFATI Custom + 21 ValhallaTrinkets equipped via /trinkets.'), count: stats.trinkets },
    { id: 'boss-exclusives', label: L('Boss Exclusives (16)', 'Boss Exclusives (16)'), description: L('Senjata drop 25% flat dari 16 boss AMORFATI.', 'Flat 25% exclusive weapon drops from 16 AMORFATI bosses.'), count: stats.bossExclusives },
    { id: 'relics', label: L('Mythic Relics & Stone Recipes (12)', 'Mythic Relics & Stone Recipes (12)'), description: L('Sword of Godness, Sword of Abyssal, dan 10 resep batu kustom.', 'Sword of Godness, Sword of Abyssal, and 10 custom stone recipes.'), count: stats.relics },
    { id: 'moreswords', label: L('MoreSwords (64)', 'MoreSwords (64)'), description: L('64 pedang kustom — angka damage & skill cek langsung di /swords.', '64 custom swords — check exact damage & active skills in /swords.'), count: stats.moreSwords },
    { id: 'incendium', label: L(`Incendium (${stats.incendium})`, `Incendium (${stats.incendium})`), description: L('Item & artefak Nether dari Incendium (Stardust Labs).', 'Nether items & artifacts from Incendium (Stardust Labs).'), count: stats.incendium },
    { id: 'stellarity', label: L(`Stellarity (${stats.stellarity})`, `Stellarity (${stats.stellarity})`), description: L('Item, senjata, armor, spellbook, ikan & brew Stellarity.', 'Stellarity items, weapons, armor, spellbooks, fish & brews.'), count: stats.stellarity },
    { id: 'keys', label: L('Keys (26)', 'Keys (26)'), description: L('21 DnT Dungeon Keys + 5 Gacha Crate Keys.', '21 DnT Dungeon Keys + 5 Gacha Crate Keys.'), count: stats.keys }
  ],
  rarities: [
    { id: 'COMMON', label: L('Common', 'Common'), color: '#94a3b8' },
    { id: 'UNCOMMON', label: L('Uncommon', 'Uncommon'), color: '#34d399' },
    { id: 'RARE', label: L('Rare', 'Rare'), color: '#38bdf8' },
    { id: 'EPIC', label: L('Epic', 'Epic'), color: '#c084fc' },
    { id: 'LEGENDARY', label: L('Legendary', 'Legendary'), color: '#f59e0b' },
    { id: 'MYTHIC', label: L('Mythic', 'Mythic'), color: '#fb7185' },
    { id: 'DIVINE', label: L('Divine (Admin)', 'Divine (Admin)'), color: '#fde047' }
  ],
  trinketSlotProgression,
  stoneRecipes: stoneRecipesSummary,
  armorsBridge: {
    to: '/wiki/armors',
    title: L('Encyclopedia Custom Armor & 3D Armory', 'Custom Armor & 3D Armory Encyclopedia'),
    description: L(
      `Lihat seluruh ${armorsDb.meta.fullSets} full set armor + ${armorsDb.meta.standaloneRelics} standalone relic (${armorsDb.meta.totalPieces} potongan, ${armorsDb.meta.totalRecipes} resep 3×3 Day-1, Forge Lv 0→5, dan preview 3D interaktif) di halaman khusus Custom Armor.`,
      `Explore all ${armorsDb.meta.fullSets} full armor sets + ${armorsDb.meta.standaloneRelics} standalone relics (${armorsDb.meta.totalPieces} pieces, ${armorsDb.meta.totalRecipes} Day-1 3×3 recipes, Forge Lv 0→5, and interactive 3D viewer) on the dedicated Custom Armor page.`
    ),
    previewIcon: '/wiki/assets/armors/icons/ignis_dragon_helm.png',
    meta: {
      fullSets: armorsDb.meta.fullSets,
      standaloneRelics: armorsDb.meta.standaloneRelics,
      totalPieces: armorsDb.meta.totalPieces,
      totalRecipes: armorsDb.meta.totalRecipes,
      maxCap: armorsDb.meta.maxCap
    }
  },
  items: allItems
}

// Check previewIcon disk existence (always normalize leading slash)
if (!assetIfExists(output.armorsBridge.previewIcon)) {
  const rawIcon = String(armorsDb.entries?.[0]?.textures?.helmIcon || '').replace(/^\/+/, '')
  const candidate = rawIcon ? `/${rawIcon}` : '/wiki/assets/items/relics/sword_of_abyssal.png'
  output.armorsBridge.previewIcon = assetIfExists(candidate) ? candidate : '/wiki/assets/items/relics/sword_of_abyssal.png'
}

writeFileSync(OUT_PATH, JSON.stringify(output, null, 2) + '\n', 'utf8')
console.log('Generated data/wiki/items-db.json successfully:', JSON.stringify(stats, null, 2))

// Emit all unique #dg-* targets
const dgTargets = new Set()
for (const it of allItems) {
  for (const cl of it.crossLinks || []) {
    const m = String(cl.to || '').match(/\/wiki\/dungeons#(dg-[a-z0-9_-]+)/i)
    if (m) dgTargets.add(m[1])
  }
}
console.log(`Unique #dg-* targets (${dgTargets.size}):`, [...dgTargets].sort().join(', '))

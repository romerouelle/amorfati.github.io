import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  localizeText,
  filterItems,
  filterDungeons,
  paginateList,
  resolveDeepLinkPage
} from '../utils/encyclopediaFilters.ts'

function makeItem(overrides = {}) {
  return {
    id: 'item_alpha',
    name: 'Alpha Blade',
    category: 'boss-exclusives',
    rarity: 'MYTHIC',
    availabilityStatus: 'ACTIVE',
    icon: '/wiki/assets/items/boss-exclusives/alpha.png',
    sourcePlugin: 'AmorfatiCore',
    obtainSources: ['boss-drop'],
    obtain: { id: 'Dijatuhkan oleh Wither.', en: 'Dropped by Wither.' },
    craftable: false,
    recipe: null,
    stats: { attackDamage: 16 },
    effects: { id: 'Ledakan petir saat menyerang.', en: 'Lightning burst on hit.' },
    cooldown: '10s',
    usage: { id: 'Klik kanan.', en: 'Right-click.' },
    ...overrides
  }
}

function makeDungeon(overrides = {}) {
  return {
    slug: 'toxic-lair',
    name: 'Toxic Lair',
    sourcePack: 'dungeons-and-taverns',
    creditName: 'NovaWostra (Dungeons and Taverns)',
    creditUrl: 'https://modrinth.com/datapack/dungeons-and-taverns',
    dimension: 'overworld',
    difficulty: 'intermediate',
    availabilityStatus: 'ACTIVE',
    previewImages: [
      {
        src: '/wiki/assets/dungeons/dnt/toxic-lair.webp',
        caption: { id: 'Toxic Lair', en: 'Toxic Lair' }
      }
    ],
    location: {
      biomes: { id: 'Rawa Bakau', en: 'Mangrove Swamp' }
    },
    mobsAndBosses: [
      {
        name: 'Bogged Alchemist',
        tier: 'Elite',
        notes: { id: 'Menembakkan panah racun.', en: 'Fires poison arrows.' }
      }
    ],
    vaultAndKeys: {
      hasVault: true,
      keyType: 'AMORFATI_DUNGEON_KEY',
      keys: [{ id: 'toxic_key', name: 'Toxic Key' }],
      lootHighlights: { id: 'Buku sihir beracun', en: 'Venom spellbooks' }
    },
    ...overrides
  }
}

describe('encyclopediaFilters', () => {
  it('localizeText handles { id, en } objects, plain strings, and null/undefined', () => {
    assert.equal(localizeText({ id: 'Pedang Api', en: 'Flame Sword' }, false), 'Pedang Api')
    assert.equal(localizeText({ id: 'Pedang Api', en: 'Flame Sword' }, true), 'Flame Sword')
    assert.equal(localizeText('Plain Label', false), 'Plain Label')
    assert.equal(localizeText('Plain Label', true), 'Plain Label')
    assert.equal(localizeText(null, false), '')
    assert.equal(localizeText(undefined, true), '')
  })

  it('filterItems filters by search across name, id, effect, and boss in both ID and EN', () => {
    const items = [
      makeItem({
        id: 'boss_witherbone_scythe',
        name: { id: 'Sabit Witherbone', en: 'Witherbone Scythe' },
        effects: { id: 'Menimbulkan efek wither area.', en: 'Inflicts AoE wither decay.' },
        boss: 'Wither Boss'
      }),
      makeItem({
        id: 'incendium_blazing_cask',
        name: 'Blazing Cask',
        category: 'incendium',
        rarity: 'EPIC',
        obtainSources: ['crafting'],
        craftable: true,
        effects: { id: 'Ledakan api neraka.', en: 'Hellfire explosion.' },
        obtain: { id: 'Craft di meja.', en: 'Crafted on bench.' }
      }),
      makeItem({
        id: 'boss_voidrend_greatsword',
        name: 'Voidrend Greatsword',
        availabilityStatus: 'LOCKED_PREVIEW',
        boss: 'Ender Dragon',
        effects: { id: 'Tebasan void raksasa.', en: 'Massive void cleave.' }
      })
    ]

    // Search matching ID text while isEn=true, and EN text while isEn=false
    assert.deepEqual(
      filterItems(items, { search: 'petir' }, true).map((i) => i.id),
      []
    )
    assert.deepEqual(
      filterItems(items, { search: 'aoe wither' }, false).map((i) => i.id),
      ['boss_witherbone_scythe']
    )
    assert.deepEqual(
      filterItems(items, { search: 'ledakan api' }, true).map((i) => i.id),
      ['incendium_blazing_cask']
    )
    // Search by id and boss
    assert.deepEqual(
      filterItems(items, { search: 'ender dragon' }, false).map((i) => i.id),
      ['boss_voidrend_greatsword']
    )
    assert.deepEqual(
      filterItems(items, { search: 'incendium_blazing_cask' }, true).map((i) => i.id),
      ['incendium_blazing_cask']
    )
  })

  it('filterItems filters by category, rarity, obtainSource, craftableOnly, and availability', () => {
    const items = [
      makeItem({
        id: 'a',
        category: 'boss-exclusives',
        rarity: 'MYTHIC',
        obtainSources: ['boss-drop'],
        craftable: false,
        availabilityStatus: 'ACTIVE'
      }),
      makeItem({
        id: 'b',
        category: 'incendium',
        rarity: 'EPIC',
        obtainSources: ['crafting', 'dungeon-vault'],
        craftable: true,
        availabilityStatus: 'ACTIVE'
      }),
      makeItem({
        id: 'c',
        category: 'stellarity',
        rarity: 'LEGENDARY',
        obtainSources: ['altar'],
        craftable: true,
        availabilityStatus: 'LOCKED_PREVIEW'
      })
    ]

    assert.deepEqual(
      filterItems(items, { category: 'incendium', rarity: 'EPIC' }, true).map((i) => i.id),
      ['b']
    )
    assert.deepEqual(
      filterItems(items, { obtainSource: 'dungeon-vault' }, false).map((i) => i.id),
      ['b']
    )
    assert.deepEqual(
      filterItems(items, { craftableOnly: true }, true).map((i) => i.id),
      ['b', 'c']
    )
    assert.deepEqual(
      filterItems(items, { craftableOnly: true, availability: 'LOCKED_PREVIEW' }, true).map((i) => i.id),
      ['c']
    )
    assert.equal(
      filterItems(items, { category: 'ALL', rarity: 'all', obtainSource: '', availability: 'ALL' }, true).length,
      3
    )
  })

  it('filterDungeons filters by search, dimension, sourcePack, vaultKeyType, difficulty, and availability', () => {
    const dungeons = [
      makeDungeon(),
      makeDungeon({
        slug: 'forbidden-castle',
        name: 'Forbidden Castle',
        sourcePack: 'incendium',
        dimension: 'nether',
        difficulty: 'endgame',
        availabilityStatus: 'ACTIVE',
        location: { biomes: { id: 'Kastil Terlarang', en: 'Quartz Flats' } },
        mobsAndBosses: [{ name: 'Hovering Inferno', tier: 'Boss' }],
        vaultAndKeys: { hasVault: false, keyType: 'NONE', keys: [] }
      }),
      makeDungeon({
        slug: 'ender-dragon-raid',
        name: 'Ender Dragon 5-Stage Apex Raid',
        sourcePack: 'amorfati-apex-raids',
        dimension: 'end',
        difficulty: 'apex-raid',
        availabilityStatus: 'LOCKED_PREVIEW',
        location: { biomes: { id: 'Pulau Utama End', en: 'Main End Island' } },
        mobsAndBosses: [{ name: 'Ender Dragon', tier: 'Apex Raid' }],
        vaultAndKeys: { hasVault: false, keyType: 'NONE', keys: [] }
      }),
      makeDungeon({
        slug: 'vanilla-trial-chambers',
        name: 'Vanilla Trial Chambers',
        sourcePack: 'vanilla-overhaul',
        dimension: 'overworld',
        difficulty: 'hard',
        availabilityStatus: 'ACTIVE',
        location: { biomes: { id: 'Bawah Tanah', en: 'Deepslate Underground' } },
        mobsAndBosses: [{ name: 'Breeze', tier: 'Standard' }],
        vaultAndKeys: { hasVault: true, keyType: 'VANILLA_TRIAL_KEY', keys: [{ id: 'trial_key', name: 'Trial Key' }] }
      })
    ]

    assert.deepEqual(
      filterDungeons(dungeons, { search: 'mangrove' }, false).map((d) => d.slug),
      ['toxic-lair']
    )
    assert.deepEqual(
      filterDungeons(dungeons, { search: 'hovering inferno' }, true).map((d) => d.slug),
      ['forbidden-castle']
    )
    assert.deepEqual(
      filterDungeons(dungeons, { search: 'toxic_key' }, true).map((d) => d.slug),
      ['toxic-lair']
    )
    assert.deepEqual(
      filterDungeons(dungeons, { dimension: 'overworld', vaultKeyType: 'VANILLA_TRIAL_KEY' }, true).map((d) => d.slug),
      ['vanilla-trial-chambers']
    )
    assert.deepEqual(
      filterDungeons(dungeons, { sourcePack: 'incendium', difficulty: 'endgame' }, false).map((d) => d.slug),
      ['forbidden-castle']
    )
    assert.deepEqual(
      filterDungeons(dungeons, { availability: 'LOCKED_PREVIEW' }, true).map((d) => d.slug),
      ['ender-dragon-raid']
    )
  })

  it('paginateList slices items and clamps out-of-range pages (0 -> 1, 99 -> totalPages)', () => {
    const data = Array.from({ length: 50 }, (_, idx) => ({ id: `item_${idx}` }))

    const pageZero = paginateList(data, 0, 36)
    assert.equal(pageZero.page, 1)
    assert.equal(pageZero.totalPages, 2)
    assert.equal(pageZero.items.length, 36)
    assert.equal(pageZero.items[0].id, 'item_0')

    const pageHigh = paginateList(data, 99, 36)
    assert.equal(pageHigh.page, 2)
    assert.equal(pageHigh.totalPages, 2)
    assert.equal(pageHigh.items.length, 14)
    assert.equal(pageHigh.items[0].id, 'item_36')

    const empty = paginateList([], 5, 36)
    assert.equal(empty.page, 1)
    assert.equal(empty.totalPages, 1)
    assert.deepEqual(empty.items, [])
  })

  it('resolveDeepLinkPage resolves page 2 for index 38 with pageSize 36 and handles missing target', () => {
    const data = Array.from({ length: 80 }, (_, idx) => ({ id: `item_${idx}` }))

    const found = resolveDeepLinkPage(data, 'item_38', (it) => it.id, 36)
    assert.equal(found.found, true)
    assert.equal(found.page, 2)
    assert.equal(found.item?.id, 'item_38')

    const missing = resolveDeepLinkPage(data, 'item_missing', (it) => it.id, 36)
    assert.equal(missing.found, false)
    assert.equal(missing.page, 1)
    assert.equal(missing.item, null)
  })
})

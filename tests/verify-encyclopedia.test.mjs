import { describe, it, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { validateEncyclopedia } from '../scripts/verify-encyclopedia.mjs'

const tempDirs = []

function makeFixture(files) {
  const dir = mkdtempSync(join(tmpdir(), 'amorfati-verify-'))
  tempDirs.push(dir)
  for (const [relPath, content] of Object.entries(files)) {
    const full = join(dir, relPath)
    mkdirSync(dirname(full), { recursive: true })
    if (Buffer.isBuffer(content)) {
      writeFileSync(full, content)
    } else if (typeof content === 'string') {
      writeFileSync(full, content, 'utf8')
    } else {
      writeFileSync(full, JSON.stringify(content, null, 2), 'utf8')
    }
  }
  return dir
}

const TINY_PNG = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
  'hex'
)

function makeValidItem(overrides = {}) {
  return {
    id: 'test_item',
    name: 'Test Item',
    category: 'incendium',
    rarity: 'RARE',
    availabilityStatus: 'ACTIVE',
    icon: '/wiki/assets/items/incendium/test.png',
    sourcePlugin: 'Incendium',
    obtainSources: ['dungeon-vault'],
    obtain: { id: 'Ditemukan di peti.', en: 'Found in chests.' },
    craftable: false,
    recipe: null,
    stats: {},
    effects: { id: 'Efek uji.', en: 'Test effect.' },
    cooldown: 'None',
    usage: { id: 'Klik kanan.', en: 'Right-click.' },
    crossLinks: [],
    ...overrides
  }
}

function makeValidDungeon(overrides = {}) {
  return {
    slug: 'toxic-lair',
    name: 'Toxic Lair',
    sourcePack: 'dungeons-and-taverns',
    creditName: 'NovaWostra (Dungeons and Taverns)',
    creditUrl: 'https://modrinth.com/datapack/dungeons-and-taverns',
    dimension: 'overworld',
    difficulty: 'intermediate',
    availabilityStatus: 'ACTIVE',
    availabilityNote: null,
    previewImages: [
      {
        src: '/wiki/assets/dungeons/dnt/toxic-lair.webp',
        caption: { id: 'Tampilan Toxic Lair.', en: 'Toxic Lair view.' },
        sourceUrl: 'https://modrinth.com/datapack/dungeons-and-taverns'
      }
    ],
    location: {
      biomes: { id: 'Rawa.', en: 'Swamp.' },
      yRange: 'Y -10 to 40',
      chunkPolicy: { id: 'Chunk baru.', en: 'New chunks.' },
      howToFind: { id: 'Jelajahi rawa.', en: 'Explore swamps.' }
    },
    mobsAndBosses: [],
    vaultAndKeys: {
      hasVault: false,
      keyType: 'NONE',
      keys: [],
      lootHighlights: { id: 'Loot.', en: 'Loot.' }
    },
    raidGuide: {
      recommendedPower: '100',
      partyAdvice: { id: 'Solo aman.', en: 'Safe solo.' },
      steps: { id: ['Masuk.'], en: ['Enter.'] },
      hazards: { id: ['Racun.'], en: ['Poison.'] }
    },
    ...overrides
  }
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()
    rmSync(dir, { recursive: true, force: true })
  }
})

describe('validateEncyclopedia', () => {
  it('reports missing local image referenced by items-db.json', () => {
    const rootDir = makeFixture({
      'data/wiki/items-db.json': {
        items: [makeValidItem({ icon: '/wiki/assets/items/incendium/missing.png' })]
      }
    })
    const errors = validateEncyclopedia({ rootDir, scope: 'items' })
    assert.ok(
      errors.some((e) => e.includes('/wiki/assets/items/incendium/missing.png')),
      `Expected missing image error, got: ${JSON.stringify(errors)}`
    )
  })

  it('rejects external hotlink URL in dungeons-db.json previewImages', () => {
    const rootDir = makeFixture({
      'data/wiki/dungeons-db.json': {
        dungeons: [
          makeValidDungeon({
            previewImages: [
              {
                src: 'https://cdn.modrinth.com/data/abc/images/preview.webp',
                caption: { id: 'Gambar.', en: 'Image.' },
                sourceUrl: 'https://modrinth.com/datapack/dungeons-and-taverns'
              }
            ]
          })
        ]
      }
    })
    const errors = validateEncyclopedia({ rootDir, scope: 'dungeons' })
    assert.ok(
      errors.some((e) => /hotlink|external/i.test(e)),
      `Expected external/hotlink error, got: ${JSON.stringify(errors)}`
    )
  })

  it('rejects internal technical marker items in items-db.json', () => {
    const rootDir = makeFixture({
      'public/wiki/assets/items/incendium/test.png': TINY_PNG,
      'data/wiki/items-db.json': {
        items: [
          makeValidItem({ id: 'incendium:dummy_marker' }),
          makeValidItem({ id: 'tooltrims:creative_menu_enchant' })
        ]
      }
    })
    const errors = validateEncyclopedia({ rootDir, scope: 'items' })
    assert.ok(
      errors.some((e) => /technical marker/i.test(e) && e.includes('incendium:dummy_marker')),
      `Expected dummy_marker error, got: ${JSON.stringify(errors)}`
    )
    assert.ok(
      errors.some((e) => /technical marker/i.test(e) && e.includes('tooltrims:creative_menu_enchant')),
      `Expected creative_menu_enchant error, got: ${JSON.stringify(errors)}`
    )
  })

  it('rejects craftable: true item with recipe: null', () => {
    const rootDir = makeFixture({
      'public/wiki/assets/items/incendium/test.png': TINY_PNG,
      'data/wiki/items-db.json': {
        items: [makeValidItem({ craftable: true, recipe: null })]
      }
    })
    const errors = validateEncyclopedia({ rootDir, scope: 'items' })
    assert.ok(
      errors.some((e) => /recipe/i.test(e)),
      `Expected recipe error, got: ${JSON.stringify(errors)}`
    )
  })

  it('rejects locale key mismatch and {var} placeholder mismatch', () => {
    const rootDir = makeFixture({
      'locales/id.json': {
        tt: {
          title: 'Tool Trims',
          count: 'Menampilkan {n} item',
          onlyId: 'Hanya ID'
        }
      },
      'locales/en.json': {
        tt: {
          title: 'Tool Trims',
          count: 'Showing {count} items'
        }
      }
    })
    const errors = validateEncyclopedia({ rootDir, scope: 'locales' })
    assert.ok(
      errors.some((e) => /parity/i.test(e) && e.includes('tt.onlyId')),
      `Expected parity error for tt.onlyId, got: ${JSON.stringify(errors)}`
    )
    assert.ok(
      errors.some((e) => /placeholder/i.test(e) && e.includes('tt.count')),
      `Expected placeholder error for tt.count, got: ${JSON.stringify(errors)}`
    )
  })

  it('rejects empty localized { id, en } field in items-db.json', () => {
    const rootDir = makeFixture({
      'public/wiki/assets/items/incendium/test.png': TINY_PNG,
      'data/wiki/items-db.json': {
        items: [makeValidItem({ obtain: { id: 'Ditemukan di peti.', en: '' } })]
      }
    })
    const errors = validateEncyclopedia({ rootDir, scope: 'items' })
    assert.ok(
      errors.some((e) => /empty/i.test(e) && e.includes('obtain')),
      `Expected empty localized field error, got: ${JSON.stringify(errors)}`
    )
  })

  it('rejects stale Ender Dragon cap in server-data.json during scope: sync', () => {
    const rootDir = makeFixture({
      'data/wiki/server-data.json': {
        note: 'Ender Dragon (Final Boss): 1.500.000 HP (Max In 1.100 | Solo 550)'
      },
      'data/wiki/server-data.en.json': {
        note: 'Ender Dragon (Final Boss): 1,500,000 HP (Max In 1,275 | Solo 640)'
      }
    })
    const errors = validateEncyclopedia({ rootDir, scope: 'sync' })
    assert.ok(
      errors.some((e) => /1\.100|stale/i.test(e)),
      `Expected stale 1.100 error, got: ${JSON.stringify(errors)}`
    )
  })

  it('rejects raw src="/wiki/assets/..." bypassing assetUrl in vue templates', () => {
    const rootDir = makeFixture({
      'public/wiki/assets/items/incendium/test.png': TINY_PNG,
      'data/wiki/items-db.json': {
        items: [makeValidItem()]
      },
      'pages/wiki/items.vue': '<template><img src="/wiki/assets/items/incendium/test.png" alt="x" /></template>'
    })
    const errors = validateEncyclopedia({ rootDir, scope: 'items' })
    assert.ok(
      errors.some((e) => /assetUrl/i.test(e)),
      `Expected assetUrl error, got: ${JSON.stringify(errors)}`
    )
  })

  it('allows scoped checks to skip unrelated missing DBs and locale groups', () => {
    const rootDir = makeFixture({
      'data/wiki/server-data.json': {
        note: 'Ender Dragon (Final Boss): 1.500.000 HP (Max In 1.275 | Solo 640)'
      },
      'data/wiki/server-data.en.json': {
        note: 'Ender Dragon (Final Boss): 1,500,000 HP (Max In 1,275 | Solo 640)'
      }
    })
    assert.deepEqual(validateEncyclopedia({ rootDir, scope: 'sync' }), [])
    assert.deepEqual(validateEncyclopedia({ rootDir, scope: 'locales' }), [])

    const allErrors = validateEncyclopedia({ rootDir, scope: 'all' })
    assert.ok(allErrors.length >= 3, `Expected scope=all to require missing DBs/pages, got: ${JSON.stringify(allErrors)}`)
  })

  it('validates cross-link anchor integrity (#dg-<slug> and #item-<id>) when destination DB exists', () => {
    const rootDir = makeFixture({
      'public/wiki/assets/items/incendium/test.png': TINY_PNG,
      'public/wiki/assets/dungeons/dnt/toxic-lair.webp': TINY_PNG,
      'data/wiki/items-db.json': {
        items: [
          makeValidItem({
            crossLinks: [{ label: 'Missing Dungeon', to: '/wiki/dungeons#dg-nonexistent-vault' }]
          })
        ]
      },
      'data/wiki/dungeons-db.json': {
        dungeons: [
          makeValidDungeon({
            vaultAndKeys: {
              hasVault: true,
              keyType: 'AMORFATI_DUNGEON_KEY',
              keys: [
                {
                  id: 'missing_key',
                  name: 'Missing Key',
                  icon: '/wiki/assets/items/incendium/test.png',
                  howToObtain: { id: 'Drop.', en: 'Drop.' },
                  itemLink: '/wiki/items#item-missing_key'
                }
              ],
              lootHighlights: { id: 'Loot.', en: 'Loot.' }
            }
          })
        ]
      }
    })
    const errors = validateEncyclopedia({ rootDir, scope: 'items' })
    assert.ok(
      errors.some((e) => e.includes('#dg-nonexistent-vault')),
      `Expected dangling #dg- error, got: ${JSON.stringify(errors)}`
    )
    const dgErrors = validateEncyclopedia({ rootDir, scope: 'dungeons' })
    assert.ok(
      dgErrors.some((e) => e.includes('#item-missing_key')),
      `Expected dangling #item- error, got: ${JSON.stringify(dgErrors)}`
    )
  })

  it('validates only the matching locale group in scoped page checks', () => {
    const rootDir = makeFixture({
      'locales/id.json': {
        tt: {
          title: 'Tool Trims',
          count: 'Total {n}'
        },
        items: {
          onlyId: 'Hanya di items ID'
        },
        dungeons: {
          onlyId: 'Hanya di dungeons ID'
        }
      },
      'locales/en.json': {
        tt: {
          title: 'Tool Trims',
          count: 'Total {qty}'
        },
        items: {},
        dungeons: {}
      }
    })
    const ttErrors = validateEncyclopedia({ rootDir, scope: 'tool-trims' })
    assert.ok(
      ttErrors.some((e) => /placeholder/i.test(e) && e.includes('tt.count')),
      `Expected tt.count placeholder error, got: ${JSON.stringify(ttErrors)}`
    )
    assert.ok(
      !ttErrors.some((e) => e.includes('items.onlyId') || e.includes('dungeons.onlyId')),
      `Expected unrelated locale mismatches to be ignored in tool-trims scope, got: ${JSON.stringify(ttErrors)}`
    )

    const itemsErrors = validateEncyclopedia({ rootDir, scope: 'items' })
    assert.ok(
      itemsErrors.some((e) => /parity/i.test(e) && e.includes('items.onlyId')),
      `Expected items.onlyId parity error, got: ${JSON.stringify(itemsErrors)}`
    )
    assert.ok(
      !itemsErrors.some((e) => e.includes('tt.count') || e.includes('dungeons.onlyId')),
      `Expected unrelated locale mismatches to be ignored in items scope, got: ${JSON.stringify(itemsErrors)}`
    )

    const absentGroupDir = makeFixture({
      'locales/id.json': {
        items: { onlyId: 'Hanya di items ID' }
      },
      'locales/en.json': {
        items: {}
      }
    })
    const cleanTtErrors = validateEncyclopedia({ rootDir: absentGroupDir, scope: 'tool-trims' })
    assert.ok(
      !cleanTtErrors.some((e) => /Locale/i.test(e)),
      `Expected no locale errors when tt group is absent, got: ${JSON.stringify(cleanTtErrors)}`
    )
  })

  it('rejects duplicate IDs and slugs across items, dungeons, and tool-trims datasets', () => {
    const rootDir = makeFixture({
      'public/wiki/assets/items/incendium/test.png': TINY_PNG,
      'public/wiki/assets/dungeons/dnt/toxic-lair.webp': TINY_PNG,
      'data/wiki/items-db.json': {
        items: [makeValidItem({ id: 'dup_item' }), makeValidItem({ id: 'dup_item' })]
      },
      'data/wiki/dungeons-db.json': {
        dungeons: [makeValidDungeon({ slug: 'dup-dg' }), makeValidDungeon({ slug: 'dup-dg' })]
      },
      'data/wiki/tool-trims-db.json': {
        templates: [{ id: 'dup_tpl' }, { id: 'dup_tpl' }],
        materials: [{ id: 'dup_mat' }, { id: 'dup_mat' }],
        tools: [{ id: 'dup_tool' }, { id: 'dup_tool' }],
        duplicationRecipes: [{ id: 'dup_rec' }, { id: 'dup_rec' }],
        advancements: [{ id: 'dup_adv' }, { id: 'dup_adv' }]
      }
    })
    const itemErrors = validateEncyclopedia({ rootDir, scope: 'items' })
    assert.ok(
      itemErrors.some((e) => /Duplicate id "dup_item"/.test(e)),
      `Expected duplicate item id error, got: ${JSON.stringify(itemErrors)}`
    )
    const dgErrors = validateEncyclopedia({ rootDir, scope: 'dungeons' })
    assert.ok(
      dgErrors.some((e) => /Duplicate slug "dup-dg"/.test(e)),
      `Expected duplicate dungeon slug error, got: ${JSON.stringify(dgErrors)}`
    )
    const ttErrors = validateEncyclopedia({ rootDir, scope: 'tool-trims' })
    for (const dupId of ['dup_tpl', 'dup_mat', 'dup_tool', 'dup_rec', 'dup_adv']) {
      assert.ok(
        ttErrors.some((e) => e.includes(`Duplicate id "${dupId}"`)),
        `Expected duplicate tool-trims id error for ${dupId}, got: ${JSON.stringify(ttErrors)}`
      )
    }
  })

  it('rejects broken same-DB cross-link anchors even in single-DB scopes', () => {
    const itemDir = makeFixture({
      'public/wiki/assets/items/incendium/test.png': TINY_PNG,
      'data/wiki/items-db.json': {
        items: [
          makeValidItem({
            id: 'existing_item',
            crossLinks: [{ label: 'Missing Self Item', to: '/wiki/items#item-does_not_exist' }]
          })
        ]
      }
    })
    const itemErrors = validateEncyclopedia({ rootDir: itemDir, scope: 'items' })
    assert.ok(
      itemErrors.some((e) => e.includes('#item-does_not_exist')),
      `Expected dangling same-DB #item- error, got: ${JSON.stringify(itemErrors)}`
    )

    const dgDir = makeFixture({
      'public/wiki/assets/dungeons/dnt/toxic-lair.webp': TINY_PNG,
      'data/wiki/dungeons-db.json': {
        dungeons: [
          makeValidDungeon({
            slug: 'existing-dg',
            crossLinks: [{ label: 'Missing Self Dungeon', to: '/wiki/dungeons#dg-does-not-exist' }]
          })
        ]
      }
    })
    const dgErrors = validateEncyclopedia({ rootDir: dgDir, scope: 'dungeons' })
    assert.ok(
      dgErrors.some((e) => e.includes('#dg-does-not-exist')),
      `Expected dangling same-DB #dg- error, got: ${JSON.stringify(dgErrors)}`
    )
  })
})

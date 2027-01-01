import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { validateEncyclopedia } from '../scripts/verify-encyclopedia.mjs'

const ROOT = process.cwd()

test('adventure-guild-db.json passes full validator with 9 NPCs, 8 packs, 15 blueprints & 4 v2 buff tiers', () => {
  const errors = validateEncyclopedia({ rootDir: ROOT, scope: 'adventure-guild' })
  assert.deepEqual(errors, [], `Expected zero adventure-guild validation errors, got: ${JSON.stringify(errors)}`)

  const db = JSON.parse(readFileSync(resolve(ROOT, 'data/wiki/adventure-guild-db.json'), 'utf8'))
  const ddb = JSON.parse(readFileSync(resolve(ROOT, 'data/wiki/dungeons-db.json'), 'utf8'))
  const dgSlugs = new Set(ddb.dungeons.map((d) => d.slug))

  assert.equal(db.hubNpcs.length, 9)
  assert.equal(db.contentPacks.length, 8)
  assert.equal(db.extraBlueprints.length, 15)
  assert.equal(db.buffV2Table.length, 4)

  for (const pk of db.contentPacks) {
    assert.ok(dgSlugs.has(pk.slug), `Missing dungeon slug in dungeons-db.json: ${pk.slug}`)
    assert.equal(pk.to, `/wiki/dungeons#dg-${pk.slug}`)
  }
})

test('nuxt.config.ts and wikiChapters.ts wire /wiki/adventure-guild cleanly', () => {
  const nuxt = readFileSync(resolve(ROOT, 'nuxt.config.ts'), 'utf8')
  assert.ok(nuxt.includes("'/wiki/adventure-guild'"), 'Missing /wiki/adventure-guild prerender route')

  const chapters = readFileSync(resolve(ROOT, 'utils/wikiChapters.ts'), 'utf8')
  assert.ok(chapters.includes("id: 'adventure-guild'"), 'Missing adventure-guild sidebar link')
  assert.ok(chapters.includes("to: '/wiki/adventure-guild'"), 'Missing adventure-guild route in wikiChapters.ts')
  assert.ok(chapters.includes("labelKey: 'wiki.tabAdventureGuild'"), 'Missing tabAdventureGuild in CATALOG_TAB_GROUPS')
})

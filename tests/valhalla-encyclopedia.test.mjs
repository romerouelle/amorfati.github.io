import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { validateEncyclopedia } from '../scripts/verify-encyclopedia.mjs'

const ROOT = process.cwd()

test('valhalla-db.json passes full validator with 14 skills, 100 ascension nodes, 53 trinkets & 6 dioramas', () => {
  const errors = validateEncyclopedia({ rootDir: ROOT, scope: 'valhalla' })
  assert.deepEqual(errors, [], `Expected zero valhalla validation errors, got: ${JSON.stringify(errors)}`)

  const db = JSON.parse(readFileSync(resolve(ROOT, 'data/wiki/valhalla-db.json'), 'utf8'))
  assert.equal(db.skills.length, 14)
  assert.equal(db.skills.find((s) => s.id === 'power').ascensionNodes.length, 35)
  assert.equal(db.skills.filter((s) => s.id !== 'power').reduce((n, s) => n + s.ascensionNodes.length, 0), 65)
  assert.equal(db.trinkets.catalog.length, 53)
  assert.equal(db.craftingSystems.customWeapons.length, 6)
  assert.deepEqual(
    db.trinkets.slotProgression.map((s) => s.cost),
    ['$250,000', '$750,000', '$1,500,000', '$3,000,000']
  )

  const diskPngs = readdirSync(resolve(ROOT, 'public/wiki/assets/items/trinkets')).filter((f) => f.endsWith('.png'))
  const usedPngs = new Set(db.trinkets.catalog.map((t) => t.icon.split('/').pop()))
  for (const f of diskPngs) {
    assert.ok(usedPngs.has(f), `Trinket PNG missing from valhalla-db.json: ${f}`)
  }

  for (const g of db.gallery) {
    const p = join(ROOT, 'public', g.src.replace(/^\/+/, ''))
    assert.ok(existsSync(p) && statSync(p).size > 0, `Missing/empty gallery webp: ${g.src}`)
  }
})

test('nuxt.config.ts and wikiChapters.ts wire /wiki/valhalla cleanly', () => {
  const nuxt = readFileSync(resolve(ROOT, 'nuxt.config.ts'), 'utf8')
  assert.ok(nuxt.includes("'/wiki/valhalla'"), 'nuxt.config.ts missing /wiki/valhalla prerender route')
  const chapters = readFileSync(resolve(ROOT, 'utils/wikiChapters.ts'), 'utf8')
  assert.ok(chapters.includes("to: '/wiki/valhalla'"), 'wikiChapters.ts missing /wiki/valhalla sidebar link')
})

test('server-data ID & EN sections 14/15 synced without stale v3.2.0 or UNDER DEVELOPMENT', () => {
  for (const rel of ['data/wiki/server-data.json', 'data/wiki/server-data.en.json']) {
    const sd = JSON.parse(readFileSync(resolve(ROOT, rel), 'utf8'))
    const s14 = JSON.stringify(sd.sections.find((s) => s.id === '14-valhallammo'))
    const s15 = JSON.stringify(sd.sections.find((s) => s.id === '15-valhallatrinkets'))
    assert.ok(!s14.includes('v3.2.0'), `${rel} 14-valhallammo still has stale v3.2.0`)
    assert.ok(s14.includes('/wiki/valhalla'), `${rel} 14-valhallammo missing /wiki/valhalla CTA`)
    assert.ok(!s15.includes('UNDER DEVELOPMENT (SLOT PROGRESSION)'), `${rel} 15-valhallatrinkets still has stale badge`)
    assert.ok(s15.includes('/wiki/valhalla#trinkets'), `${rel} 15-valhallatrinkets missing /wiki/valhalla#trinkets CTA`)
  }
})

test('dungeons-db.json carries complete bilingual rewards & AG v2 anti-one-shot tables across all 56 dungeons', () => {
  const ddb = JSON.parse(readFileSync(resolve(ROOT, 'data/wiki/dungeons-db.json'), 'utf8'))
  assert.equal(ddb.dungeons.length, 56)
  assert.equal(ddb.rewardTiers.length, 5)
  assert.equal(ddb.agDungeonBuffV2.length, 4)
  for (const dg of ddb.dungeons) {
    assert.ok(dg.rewards, `Missing rewards on ${dg.slug}`)
    assert.ok(dg.rewards.balance && dg.rewards.vanillaExp && dg.rewards.valhallaExp && dg.rewards.mmr, `Incomplete rewards on ${dg.slug}`)
    assert.ok(dg.rewards.crateKey?.id && dg.rewards.crateKey?.en, `Missing bilingual crateKey on ${dg.slug}`)
    assert.ok(dg.rewards.trigger?.id && dg.rewards.trigger?.en, `Missing bilingual trigger on ${dg.slug}`)
  }
})

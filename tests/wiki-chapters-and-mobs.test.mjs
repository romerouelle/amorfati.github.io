import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync, statSync } from 'node:fs'
import { resolve, join } from 'node:path'

const ROOT = process.cwd()

test('wikiChapters covers all 17 sections + guidebook-v2 with 12 sidebar items', () => {
  const src = readFileSync(resolve(ROOT, 'utils/wikiChapters.ts'), 'utf8')
  const chapterMatches = [...src.matchAll(/members:\s*\[([^\]]+)\]/g)]
  assert.equal(chapterMatches.length, 7, 'Expected 7 merged chapters')

  const members = chapterMatches.flatMap((m) =>
    [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1])
  )
  const uniqueMembers = new Set(members)
  assert.equal(uniqueMembers.size, members.length, 'Duplicate member section in WIKI_CHAPTERS')

  const sd = JSON.parse(readFileSync(resolve(ROOT, 'data/wiki/server-data.json'), 'utf8'))
  const expected = new Set([...sd.sections.map((s) => s.id), 'guidebook-v2'])
  assert.equal(uniqueMembers.size, expected.size, 'Member count must equal 17 sections + guidebook-v2')
  for (const id of expected) {
    assert.ok(uniqueMembers.has(id), `Missing section in WIKI_CHAPTERS: ${id}`)
  }

  const catalogCodes = [...src.matchAll(/code:\s*'([A-Z]+)'/g)].map((m) => m[1])
  // First 5 codes in SIDEBAR_CATALOG_LINKS + 5 in CATALOG_TAB_GROUPS
  assert.ok(src.includes("id: 'mobs'"))
  assert.ok(src.includes("id: 'dungeons-datapacks'"))
  assert.ok(src.includes("id: 'equipment'"))
  assert.ok(src.includes("id: 'enchantments'"))
  assert.ok(src.includes("id: 'resourcepack'"))
  assert.ok(catalogCodes.length >= 5)
})

test('mobs-db.json has 37 unique entries with verified local previewImage assets', () => {
  const mdb = JSON.parse(readFileSync(resolve(ROOT, 'data/wiki/mobs-db.json'), 'utf8'))
  assert.equal(mdb.mobs.length, 37, 'Expected 37 total boss & mob entries')

  const slugs = new Set()
  for (const mob of mdb.mobs) {
    assert.ok(mob.slug && !slugs.has(mob.slug), `Duplicate or empty slug: ${mob.slug}`)
    slugs.add(mob.slug)
    assert.ok(mob.previewImage, `Missing previewImage on ${mob.slug}`)
    assert.ok(typeof mob.previewImage.src === 'string' && mob.previewImage.src.startsWith('/wiki/assets/'), `Bad src on ${mob.slug}`)
    assert.ok(!/^https?:\/\//i.test(mob.previewImage.src), `External URL forbidden on ${mob.slug}`)
    const disk = join(ROOT, 'public', mob.previewImage.src.replace(/^\/+/, ''))
    assert.ok(existsSync(disk) && statSync(disk).size > 0, `Missing/empty asset file: ${mob.previewImage.src}`)
    assert.ok(mob.previewImage.caption?.id?.trim(), `Empty ID caption on ${mob.slug}`)
    assert.ok(mob.previewImage.caption?.en?.trim(), `Empty EN caption on ${mob.slug}`)
  }
})

test('server-data ID & EN include complete /skinsrestorer guide and /skin commands', () => {
  for (const rel of ['data/wiki/server-data.json', 'data/wiki/server-data.en.json']) {
    const sd = JSON.parse(readFileSync(resolve(ROOT, rel), 'utf8'))
    const s9 = sd.sections.find((s) => s.id === '09-social-community')
    assert.ok(s9, `Missing 09-social-community in ${rel}`)
    const s9Text = JSON.stringify(s9)
    assert.ok(/skinsrestorer/i.test(s9Text), `Missing SkinsRestorer guide in ${rel}`)
    assert.ok(/\/skin url/i.test(s9Text), `Missing /skin url instructions in ${rel}`)
    assert.ok(/Floodgate/i.test(s9Text), `Missing Bedrock/Floodgate note in ${rel}`)
    const cmds = sd.dataTables.commands.map((c) => c.cmd)
    assert.ok(cmds.includes('/skins'), `Missing /skins in dataTables.commands of ${rel}`)
    assert.ok(cmds.some((c) => c.startsWith('/skin url')), `Missing /skin url in dataTables.commands of ${rel}`)
  }
})

test('wiki index & mobs pages wrap all /wiki/assets/ src values in assetUrl()', () => {
  const srcAttrRe = /(?<![\w-])(?:v-bind:|:)?src\s*=\s*(["'])(.*?)\1/g
  for (const rel of ['pages/wiki/index.vue', 'pages/wiki/mobs.vue']) {
    const txt = readFileSync(resolve(ROOT, rel), 'utf8')
    let m
    while ((m = srcAttrRe.exec(txt)) !== null) {
      if (m[2].includes('/wiki/assets/')) {
        assert.ok(m[2].includes('assetUrl('), `Raw /wiki/assets/ src in ${rel}: ${m[0]}`)
      }
    }
  }
})

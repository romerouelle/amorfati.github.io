import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  maskCoordinate,
  formatMaskedClue,
  formatMaskedAxes,
  parseMaskedZone,
  computeBearingAndDistance,
  findNearestDungeonSpots
} from '../utils/dungeonFinder.ts'

describe('dungeonFinder', () => {
  it('masks coordinates preserving sign and only the first digit', () => {
    assert.equal(maskCoordinate(6480), '6***')
    assert.equal(maskCoordinate(-608), '-6**')
    assert.equal(maskCoordinate(-84), '-8*')
    assert.equal(maskCoordinate(-13872), '-1****')
    assert.equal(maskCoordinate(48), '4*')
    assert.equal(maskCoordinate(0), '0')
    assert.equal(maskCoordinate(-7), '-7')
    assert.equal(formatMaskedClue(7420, 9150), '(7*** * 9***)')
    assert.equal(formatMaskedClue(-608, -84), '(-6** * -8*)')
    assert.equal(formatMaskedAxes(6480, 7120), 'X=6*** Y=* Z=7***')
  })

  it('parses masked zone bounds and center strictly from masked string', () => {
    assert.deepEqual(parseMaskedZone('6***'), { min: 6000, max: 6999, center: 6500, radius: 500 })
    assert.deepEqual(parseMaskedZone('-6**'), { min: -699, max: -600, center: -650, radius: 50 })
    assert.deepEqual(parseMaskedZone('-8*'), { min: -89, max: -80, center: -85, radius: 5 })
    assert.deepEqual(parseMaskedZone('1****'), { min: 10000, max: 19999, center: 15000, radius: 5000 })
    assert.deepEqual(parseMaskedZone('0'), { min: 0, max: 0, center: 0, radius: 0 })
  })

  it('computes distance, uncertainty radius, and 8-point compass bearing', () => {
    const north = computeBearingAndDistance(0, 0, '0', '-6***')
    assert.equal(north.compassCode, 'N')
    assert.ok(north.approxDistance >= 6000 && north.approxDistance <= 7000)
    assert.ok(north.uncertaintyRadius >= 500)

    const se = computeBearingAndDistance(0, 0, '6***', '6***')
    assert.equal(se.compassCode, 'SE')
    assert.ok(se.minDistance <= se.approxDistance && se.approxDistance <= se.maxDistance)

    const here = computeBearingAndDistance(6500, 6500, '6***', '6***')
    assert.equal(here.compassCode, 'HERE')
  })

  it('filters active spots by dimension, dungeonSlug, search, and sorts nearest first', () => {
    const spots = [
      {
        id: 'far-ov',
        dungeonSlug: 'lone-citadel',
        dimension: 'overworld',
        maskedX: '1****',
        maskedZ: '1****',
        clue: '(1**** * 1****)',
        axes: 'X=1**** Y=* Z=1****',
        label: { id: 'Lone Citadel Timur', en: 'Lone Citadel East' },
        regionTag: 'SE'
      },
      {
        id: 'near-ov',
        dungeonSlug: 'trial-chambers',
        dimension: 'overworld',
        maskedX: '3**',
        maskedZ: '2**',
        clue: '(3** * 2**)',
        axes: 'X=3** Y=* Z=2**',
        label: { id: 'Trial Chambers Dekat', en: 'Trial Chambers Near' },
        regionTag: 'SE'
      },
      {
        id: 'nether-1',
        dungeonSlug: 'forbidden-castle',
        dimension: 'nether',
        maskedX: '1**',
        maskedZ: '6**',
        clue: '(1** * 6**)',
        axes: 'X=1** Y=* Z=6**',
        label: { id: 'Forbidden Castle', en: 'Forbidden Castle' },
        regionTag: 'SE'
      }
    ]

    const ov = findNearestDungeonSpots(spots, { x: 0, z: 0, dimension: 'overworld' })
    assert.equal(ov.length, 2)
    assert.equal(ov[0].spot.id, 'near-ov')
    assert.equal(ov[1].spot.id, 'far-ov')

    const onlyOne = findNearestDungeonSpots(spots, { x: 0, z: 0, dimension: 'overworld', dungeonSlug: 'lone-citadel' })
    assert.equal(onlyOne.length, 1)
    assert.equal(onlyOne[0].spot.id, 'far-ov')

    const nether = findNearestDungeonSpots(spots, { x: 0, z: 0, dimension: 'nether' })
    assert.equal(nether.length, 1)
    assert.equal(nether[0].spot.dungeonSlug, 'forbidden-castle')
  })

  it('dungeon-finder-db.json enforces zero seed leak, zero raw coords, in-border zones, and locked End', () => {
    const dbPath = resolve(process.cwd(), 'data/wiki/dungeon-finder-db.json')
    assert.ok(existsSync(dbPath), 'Missing data/wiki/dungeon-finder-db.json')
    const raw = readFileSync(dbPath, 'utf8')
    assert.ok(!raw.includes('-7301684268585128031'), 'Server seed must NEVER leak into dungeon-finder-db.json')

    const db = JSON.parse(raw)
    assert.equal(db.meta.overworldBorder, 47000)
    assert.equal(db.meta.netherBorder, 20000)
    assert.equal(db.meta.endLocked, true)
    assert.ok(Array.isArray(db.spots) && db.spots.length >= 40)

    const maskedPattern = /^-?([0-9]\*+|0|-?[1-9])$/
    for (const s of db.spots) {
      assert.equal('x' in s, false, `Raw x forbidden on ${s.id}`)
      assert.equal('z' in s, false, `Raw z forbidden on ${s.id}`)
      assert.equal('rawX' in s, false, `rawX forbidden on ${s.id}`)
      assert.equal('rawZ' in s, false, `rawZ forbidden on ${s.id}`)
      assert.notEqual(s.dimension, 'end', `Locked End must have zero coordinates (${s.id})`)
      assert.ok(maskedPattern.test(s.maskedX), `Invalid maskedX on ${s.id}: ${s.maskedX}`)
      assert.ok(maskedPattern.test(s.maskedZ), `Invalid maskedZ on ${s.id}: ${s.maskedZ}`)
      assert.equal(s.clue, `(${s.maskedX} * ${s.maskedZ})`)
      assert.equal(s.axes, `X=${s.maskedX} Y=* Z=${s.maskedZ}`)

      const zx = parseMaskedZone(s.maskedX)
      const zz = parseMaskedZone(s.maskedZ)
      const half = s.dimension === 'nether' ? 10000 : 23500
      assert.ok(zx.min <= half && zx.max >= -half, `Out-of-border maskedX on ${s.id}: ${s.maskedX}`)
      assert.ok(zz.min <= half && zz.max >= -half, `Out-of-border maskedZ on ${s.id}: ${s.maskedZ}`)
    }
  })
})

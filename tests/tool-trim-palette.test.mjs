import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  buildPaletteMap,
  remapTrimPixels,
  formatTrimComboSummary
} from '../utils/toolTrimPalette.ts'

function rgbaFromPixels(pixels) {
  const arr = new Uint8ClampedArray(pixels.length * 4)
  for (let i = 0; i < pixels.length; i++) {
    const [r, g, b, a = 255] = pixels[i]
    const offset = i * 4
    arr[offset] = r
    arr[offset + 1] = g
    arr[offset + 2] = b
    arr[offset + 3] = a
  }
  return arr
}

describe('toolTrimPalette', () => {
  it('buildPaletteMap maps 8 RGB triplets index-for-index from key to target palette', () => {
    const keyPixels = [
      [10, 10, 10],
      [20, 20, 20],
      [30, 30, 30],
      [40, 40, 40],
      [50, 50, 50],
      [60, 60, 60],
      [70, 70, 70],
      [80, 80, 80]
    ]
    const targetPixels = [
      [110, 50, 140],
      [120, 60, 150],
      [130, 70, 160],
      [140, 80, 170],
      [150, 90, 180],
      [160, 100, 190],
      [170, 110, 200],
      [180, 120, 210]
    ]

    const map = buildPaletteMap(rgbaFromPixels(keyPixels), rgbaFromPixels(targetPixels))
    assert.equal(map.size, 8)
    assert.deepEqual(map.get('10,10,10'), [110, 50, 140])
    assert.deepEqual(map.get('40,40,40'), [140, 80, 170])
    assert.deepEqual(map.get('80,80,80'), [180, 120, 210])
  })

  it('remapTrimPixels replaces key pixels, leaves non-key RGB untouched, and preserves transparent & non-zero alpha', () => {
    const keyRgba = rgbaFromPixels([
      [10, 20, 30],
      [40, 50, 60]
    ])
    const targetRgba = rgbaFromPixels([
      [200, 100, 250],
      [220, 130, 255]
    ])
    const paletteMap = buildPaletteMap(keyRgba, targetRgba)

    const overlayRgba = rgbaFromPixels([
      [10, 20, 30, 0],     // transparent key RGB -> must stay untouched (alpha === 0)
      [10, 20, 30, 180],   // semi-transparent key pixel -> remaps RGB, keeps alpha 180
      [40, 50, 60, 255],   // opaque key pixel -> remaps RGB, keeps alpha 255
      [99, 88, 77, 255]    // non-key RGB pixel -> must stay untouched
    ])

    const remapped = remapTrimPixels(overlayRgba, paletteMap)

    assert.notEqual(remapped, overlayRgba, 'must return a new Uint8ClampedArray')
    assert.deepEqual(
      Array.from(remapped),
      [
        10, 20, 30, 0,
        200, 100, 250, 180,
        220, 130, 255, 255,
        99, 88, 77, 255
      ]
    )
    // Input array must remain unmutated
    assert.equal(overlayRgba[4], 10)
  })

  it('remapTrimPixels returns a clean copy when paletteMap is empty', () => {
    const overlayRgba = rgbaFromPixels([
      [12, 34, 56, 255],
      [0, 0, 0, 0]
    ])
    const remapped = remapTrimPixels(overlayRgba, new Map())

    assert.notEqual(remapped, overlayRgba)
    assert.deepEqual(Array.from(remapped), Array.from(overlayRgba))
  })

  it('formatTrimComboSummary formats tool, template, and material summary cleanly', () => {
    assert.equal(
      formatTrimComboSummary('Diamond Sword', 'Charge', 'Amethyst'),
      'Diamond Sword • Charge Trim • Amethyst'
    )
    assert.equal(
      formatTrimComboSummary('Netherite Pickaxe', 'Linear Trim', 'Resin'),
      'Netherite Pickaxe • Linear Trim • Resin'
    )
  })
})

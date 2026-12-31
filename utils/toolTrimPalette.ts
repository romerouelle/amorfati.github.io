/**
 * Pure pixel-palette helpers for the interactive Tool Trim Simulator.
 * Compatible with direct Node.js execution (erasable TypeScript, zero DOM/Vue deps).
 */

export type RgbTriplet = [number, number, number]

/**
 * Builds an RGB lookup map pairing each non-transparent pixel in `keyRgba`
 * index-for-index with the corresponding RGB triplet in `targetRgba`.
 */
export function buildPaletteMap(
  keyRgba: Uint8ClampedArray,
  targetRgba: Uint8ClampedArray
): Map<string, RgbTriplet> {
  const paletteMap = new Map<string, RgbTriplet>()
  const len = Math.min(keyRgba.length, targetRgba.length)

  for (let i = 0; i + 3 < len; i += 4) {
    if (keyRgba[i + 3] === 0 || targetRgba[i + 3] === 0) continue
    const key = `${keyRgba[i]},${keyRgba[i + 1]},${keyRgba[i + 2]}`
    paletteMap.set(key, [targetRgba[i], targetRgba[i + 1], targetRgba[i + 2]])
  }

  return paletteMap
}

/**
 * Returns a copy of `overlayRgba` with keyed RGB pixels replaced according to `paletteMap`.
 * Transparent pixels (`alpha === 0`), non-key RGB pixels, and original non-zero alpha values
 * remain untouched.
 */
export function remapTrimPixels(
  overlayRgba: Uint8ClampedArray,
  paletteMap: Map<string, RgbTriplet>
): Uint8ClampedArray {
  const output = new Uint8ClampedArray(overlayRgba)
  if (paletteMap.size === 0) return output

  for (let i = 0; i + 3 < output.length; i += 4) {
    if (output[i + 3] === 0) continue
    const key = `${output[i]},${output[i + 1]},${output[i + 2]}`
    const mapped = paletteMap.get(key)
    if (mapped) {
      output[i] = mapped[0]
      output[i + 1] = mapped[1]
      output[i + 2] = mapped[2]
    }
  }

  return output
}

/**
 * Formats a concise human-readable summary for the selected Tool Trim combination.
 */
export function formatTrimComboSummary(
  toolLabel: string,
  templateLabel: string,
  materialLabel: string
): string {
  const cleanTemplate = templateLabel.trim().replace(/\s+trim$/i, '')
  return `${toolLabel.trim()} • ${cleanTemplate} Trim • ${materialLabel.trim()}`
}

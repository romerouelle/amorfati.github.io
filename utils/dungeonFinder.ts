/**
 * Pure spoiler-safe Dungeon Finder helpers.
 * Compatible with direct Node.js execution (erasable TypeScript, zero DOM/Vue deps).
 */

export type CompassCode = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW' | 'HERE'

export interface MaskedZone {
  min: number
  max: number
  center: number
  radius: number
}

export interface DungeonFinderSpot {
  id: string
  dungeonSlug: string
  dimension: 'overworld' | 'nether'
  maskedX: string
  maskedZ: string
  clue: string
  axes: string
  label: { id: string; en: string }
  regionTag: string
  sourceType?: 'verified_locate' | 'placed_structure'
}

export interface DungeonFinderQuery {
  x: number
  z: number
  dimension: 'overworld' | 'nether' | 'end'
  dungeonSlug?: string
  search?: string
  limit?: number
}

export interface DungeonFinderMatch {
  spot: DungeonFinderSpot
  approxDistance: number
  minDistance: number
  maxDistance: number
  uncertaintyRadius: number
  compassCode: CompassCode
}

/**
 * Masks a coordinate so only the sign and leading digit remain visible,
 * replacing every trailing digit with '*'.
 * Examples: 6480 -> "6***", -608 -> "-6**", -84 -> "-8*", 0 -> "0".
 */
export function maskCoordinate(value: number): string {
  const n = Math.trunc(Number.isFinite(value) ? value : 0)
  if (n === 0) return '0'
  const sign = n < 0 ? '-' : ''
  const digits = String(Math.abs(n))
  if (digits.length === 1) return sign + digits
  return sign + digits[0] + '*'.repeat(digits.length - 1)
}

export function formatMaskedClue(x: number, z: number): string {
  return `(${maskCoordinate(x)} * ${maskCoordinate(z)})`
}

export function formatMaskedAxes(x: number, z: number): string {
  return `X=${maskCoordinate(x)} Y=* Z=${maskCoordinate(z)}`
}

/**
 * Derives numeric zone range, midpoint, and half-width strictly from a masked coordinate string.
 * Never accesses raw coordinates.
 */
export function parseMaskedZone(masked: string): MaskedZone {
  const raw = String(masked ?? '').trim()
  if (!raw || raw === '0' || raw === '-0') {
    return { min: 0, max: 0, center: 0, radius: 0 }
  }
  const neg = raw.startsWith('-')
  const body = neg ? raw.slice(1) : raw
  if (!/^[0-9]\**$/.test(body)) {
    return { min: 0, max: 0, center: 0, radius: 0 }
  }
  const lead = Number(body[0])
  const stars = body.length - 1
  if (stars === 0) {
    const val = neg ? -lead : lead
    return { min: val, max: val, center: val, radius: 0 }
  }
  const span = 10 ** stars
  const absMin = lead * span
  const absMax = absMin + span - 1
  const min = neg ? -absMax : absMin
  const max = neg ? -absMin : absMax
  const radius = Math.round(span / 2)
  const center = neg ? -(absMin + radius) : absMin + radius
  return { min, max, center, radius }
}

function resolveCompassCode(dx: number, dz: number, dist: number, threshold: number): CompassCode {
  if (dist <= threshold) return 'HERE'
  // Minecraft: +X = East, -X = West, +Z = South, -Z = North
  const angle = Math.atan2(dx, -dz) * (180 / Math.PI)
  const norm = (angle + 360) % 360
  if (norm < 22.5 || norm >= 337.5) return 'N'
  if (norm < 67.5) return 'NE'
  if (norm < 112.5) return 'E'
  if (norm < 157.5) return 'SE'
  if (norm < 202.5) return 'S'
  if (norm < 247.5) return 'SW'
  if (norm < 292.5) return 'W'
  return 'NW'
}

export function computeBearingAndDistance(
  fromX: number,
  fromZ: number,
  targetMaskedX: string,
  targetMaskedZ: string
): Omit<DungeonFinderMatch, 'spot'> {
  const fx = Number.isFinite(fromX) ? fromX : 0
  const fz = Number.isFinite(fromZ) ? fromZ : 0
  const zx = parseMaskedZone(targetMaskedX)
  const zz = parseMaskedZone(targetMaskedZ)

  const dx = zx.center - fx
  const dz = zz.center - fz
  const approxDistance = Math.round(Math.hypot(dx, dz))
  const uncertaintyRadius = Math.round(Math.hypot(zx.radius, zz.radius))

  // Closest possible point inside target rectangle
  const clampedX = Math.max(zx.min, Math.min(fx, zx.max))
  const clampedZ = Math.max(zz.min, Math.min(fz, zz.max))
  const minDistance = Math.round(Math.hypot(clampedX - fx, clampedZ - fz))

  // Farthest corner of target rectangle
  const farX = Math.abs(zx.min - fx) >= Math.abs(zx.max - fx) ? zx.min : zx.max
  const farZ = Math.abs(zz.min - fz) >= Math.abs(zz.max - fz) ? zz.min : zz.max
  const maxDistance = Math.round(Math.hypot(farX - fx, farZ - fz))

  const hereThreshold = Math.max(120, Math.round(uncertaintyRadius * 0.55))
  const compassCode = resolveCompassCode(dx, dz, approxDistance, hereThreshold)

  return {
    approxDistance,
    minDistance,
    maxDistance,
    uncertaintyRadius,
    compassCode
  }
}

export function findNearestDungeonSpots(
  spots: DungeonFinderSpot[],
  query: DungeonFinderQuery
): DungeonFinderMatch[] {
  if (query.dimension === 'end') {
    return []
  }
  const slugFilter = (query.dungeonSlug ?? '').trim().toLowerCase()
  const search = (query.search ?? '').trim().toLowerCase()
  const limit = Number.isFinite(query.limit) && (query.limit as number) > 0 ? Math.floor(query.limit as number) : 24

  const matches: DungeonFinderMatch[] = []
  for (const spot of spots) {
    if (spot.dimension !== query.dimension) continue
    if (slugFilter && slugFilter !== 'all' && spot.dungeonSlug.toLowerCase() !== slugFilter) continue
    if (search) {
      const hay = `${spot.dungeonSlug} ${spot.label.id} ${spot.label.en} ${spot.clue} ${spot.regionTag}`.toLowerCase()
      if (!hay.includes(search)) continue
    }
    const metric = computeBearingAndDistance(query.x, query.z, spot.maskedX, spot.maskedZ)
    matches.push({ spot, ...metric })
  }

  matches.sort((a, b) => a.approxDistance - b.approxDistance || a.spot.id.localeCompare(b.spot.id))
  return matches.slice(0, limit)
}

/**
 * Pure filtering, localization, pagination, and deep-link resolution helpers
 * shared by the /wiki/items, /wiki/dungeons, and /wiki/index.vue pages.
 * Compatible with direct Node.js execution (erasable TypeScript, zero DOM/Vue deps).
 */

export type LocalizedText = {
  id: string
  en: string
}

export type AvailabilityStatus =
  | 'ACTIVE'
  | 'LOCKED_PREVIEW'
  | 'TEMPORARILY_DISABLED'
  | 'ADMIN_ONLY'

export type RecipeKind = 'crafting_3x3' | 'smithing' | 'stonecutter' | 'altar'

export interface RecipeSlot {
  rawId?: string
  id?: string
  label?: string
  icon?: string | null
  amount?: number
  isCustom?: boolean
}

export interface RecipeData {
  kind: RecipeKind
  id?: string
  resultId?: string
  resultIcon?: string | null
  resultLabel?: string
  resultAmount?: number
  allowNetherite?: boolean
  grid?: Array<RecipeSlot | null>
  totals?: Array<RecipeSlot>
  totalItemCount?: number
  template?: RecipeSlot | null
  base?: RecipeSlot | null
  material?: RecipeSlot | null
  input?: RecipeSlot | null
  ingredients?: Array<RecipeSlot>
  notes?: LocalizedText | string | null
}

export interface CrossLink {
  label: string | LocalizedText
  to: string
}

export interface ItemEntry {
  id: string
  name: string | LocalizedText
  category: string
  subCategory?: string
  rarity: string
  availabilityStatus: AvailabilityStatus
  availabilityNote?: LocalizedText | string | null
  icon: string
  sourcePlugin?: string
  obtainSources?: string[]
  obtain: LocalizedText | string
  craftable: boolean
  recipe: RecipeData | null
  stats?: Record<string, string | number | boolean | null | undefined>
  effects: LocalizedText | string
  cooldown?: string | LocalizedText
  usage: LocalizedText | string
  boss?: string
  bosses?: string[]
  crossLinks?: CrossLink[]
}

export interface ItemFilterState {
  search?: string
  category?: string
  rarity?: string
  obtainSource?: string
  craftableOnly?: boolean
  availability?: string
}

export interface DungeonPreviewImage {
  src: string
  caption?: LocalizedText | string
  sourceUrl?: string
}

export interface DungeonMobEntry {
  name: string
  tier?: string
  notes?: LocalizedText | string
  mobsLink?: string
}

export interface DungeonKeyEntry {
  id: string
  name: string
  icon?: string
  howToObtain?: LocalizedText | string
  itemLink?: string
}

export interface DungeonEntry {
  slug: string
  name: string | LocalizedText
  sourcePack: string
  creditName: string
  creditUrl: string
  dimension: string
  difficulty: string
  availabilityStatus: AvailabilityStatus
  availabilityNote?: LocalizedText | string | null
  previewImages: DungeonPreviewImage[]
  location?: {
    biomes?: LocalizedText | string
    yRange?: string
    chunkPolicy?: LocalizedText | string
    howToFind?: LocalizedText | string
  }
  mobsAndBosses?: DungeonMobEntry[]
  vaultAndKeys?: {
    hasVault?: boolean
    keyType?: string
    keys?: DungeonKeyEntry[]
    lootHighlights?: LocalizedText | string
  }
  raidGuide?: {
    recommendedPower?: string
    partyAdvice?: LocalizedText | string
    steps?: { id: string[]; en: string[] } | string[]
    hazards?: { id: string[]; en: string[] } | string[]
  }
  crossLinks?: CrossLink[]
}

export interface DungeonFilterState {
  search?: string
  dimension?: string
  sourcePack?: string
  vaultKeyType?: string
  difficulty?: string
  availability?: string
}

/**
 * Resolves a bilingual `{ id, en }` object or plain string into the active language.
 */
export function localizeText(
  val: LocalizedText | string | null | undefined,
  isEn: boolean
): string {
  if (val == null) return ''
  if (typeof val === 'string') return val
  if (typeof val === 'object') {
    return isEn ? val.en || val.id || '' : val.id || val.en || ''
  }
  return ''
}

function isActiveFilter(value: string | undefined): boolean {
  if (!value) return false
  const normalized = value.trim().toLowerCase()
  return normalized !== '' && normalized !== 'all'
}

function matchesFilterValue(
  actual: string | undefined | null,
  expected: string | undefined
): boolean {
  if (!isActiveFilter(expected)) return true
  return (actual ?? '').trim().toLowerCase() === expected!.trim().toLowerCase()
}

function pushTextVariants(
  bucket: string[],
  val: LocalizedText | string | null | undefined
): void {
  if (val == null) return
  if (typeof val === 'string') {
    if (val) bucket.push(val)
    return
  }
  if (typeof val === 'object') {
    if (val.id) bucket.push(val.id)
    if (val.en) bucket.push(val.en)
  }
}

function matchesQuery(fragments: string[], query: string): boolean {
  if (!query) return true
  const haystack = fragments.join(' ').toLowerCase()
  return haystack.includes(query)
}

/**
 * Filters custom encyclopedia items across bilingual search fields (name, id, effects, boss)
 * and facet filters (category, rarity, obtainSource, craftableOnly, availability).
 */
export function filterItems(
  items: ItemEntry[],
  state: ItemFilterState,
  isEn: boolean
): ItemEntry[] {
  void isEn
  const query = (state.search ?? '').trim().toLowerCase()

  return items.filter((item) => {
    if (!matchesFilterValue(item.category, state.category)) return false
    if (!matchesFilterValue(item.rarity, state.rarity)) return false
    if (!matchesFilterValue(item.availabilityStatus, state.availability)) return false
    if (state.craftableOnly === true && item.craftable !== true) return false

    if (isActiveFilter(state.obtainSource)) {
      const targetSource = state.obtainSource!.trim().toLowerCase()
      const sources = Array.isArray(item.obtainSources) ? item.obtainSources : []
      if (!sources.some((s) => s.trim().toLowerCase() === targetSource)) return false
    }

    if (query) {
      const fragments: string[] = [item.id]
      pushTextVariants(fragments, item.name)
      pushTextVariants(fragments, item.effects)
      pushTextVariants(fragments, item.obtain)
      if (item.sourcePlugin) fragments.push(item.sourcePlugin)
      if (item.boss) fragments.push(item.boss)
      if (Array.isArray(item.bosses)) fragments.push(...item.bosses)
      if (typeof item.stats?.boss === 'string') fragments.push(item.stats.boss)
      if (Array.isArray(item.crossLinks)) {
        for (const link of item.crossLinks) {
          pushTextVariants(fragments, link.label)
        }
      }
      if (!matchesQuery(fragments, query)) return false
    }

    return true
  })
}

/**
 * Filters dungeons across bilingual search fields (name, biomes, mobs/bosses, keys, loot)
 * and facet filters (dimension, sourcePack, vaultKeyType, difficulty, availability).
 */
export function filterDungeons(
  dungeons: DungeonEntry[],
  state: DungeonFilterState,
  isEn: boolean
): DungeonEntry[] {
  void isEn
  const query = (state.search ?? '').trim().toLowerCase()

  return dungeons.filter((dungeon) => {
    if (!matchesFilterValue(dungeon.dimension, state.dimension)) return false
    if (!matchesFilterValue(dungeon.sourcePack, state.sourcePack)) return false
    if (!matchesFilterValue(dungeon.difficulty, state.difficulty)) return false
    if (!matchesFilterValue(dungeon.availabilityStatus, state.availability)) return false

    if (isActiveFilter(state.vaultKeyType)) {
      const actualKeyType = dungeon.vaultAndKeys?.keyType ?? 'NONE'
      if (!matchesFilterValue(actualKeyType, state.vaultKeyType)) return false
    }

    if (query) {
      const fragments: string[] = [dungeon.slug, dungeon.sourcePack, dungeon.creditName]
      pushTextVariants(fragments, dungeon.name)
      pushTextVariants(fragments, dungeon.location?.biomes)
      pushTextVariants(fragments, dungeon.vaultAndKeys?.lootHighlights)
      if (Array.isArray(dungeon.mobsAndBosses)) {
        for (const mob of dungeon.mobsAndBosses) {
          fragments.push(mob.name)
          if (mob.tier) fragments.push(mob.tier)
          pushTextVariants(fragments, mob.notes)
        }
      }
      if (Array.isArray(dungeon.vaultAndKeys?.keys)) {
        for (const key of dungeon.vaultAndKeys!.keys!) {
          fragments.push(key.id, key.name)
        }
      }
      if (!matchesQuery(fragments, query)) return false
    }

    return true
  })
}

/**
 * Slices a list for a 1-indexed page, clamping out-of-range page numbers safely.
 */
export function paginateList<T>(
  list: T[],
  page: number,
  pageSize: number
): { page: number; totalPages: number; items: T[] } {
  const safeSize = Number.isFinite(pageSize) && pageSize >= 1 ? Math.floor(pageSize) : 1
  const totalPages = Math.max(1, Math.ceil(list.length / safeSize))
  const requested = Number.isFinite(page) ? Math.floor(page) : 1
  const clampedPage = Math.min(totalPages, Math.max(1, requested))
  const start = (clampedPage - 1) * safeSize

  return {
    page: clampedPage,
    totalPages,
    items: list.slice(start, start + safeSize)
  }
}

/**
 * Resolves the 1-indexed pagination page containing `targetId` so deep-links
 * (`#item-<id>`, `#dg-<slug>`) jump directly to items beyond page 1.
 */
export function resolveDeepLinkPage<T>(
  list: T[],
  targetId: string,
  getId: (item: T) => string,
  pageSize: number
): { found: boolean; page: number; item: T | null } {
  if (!targetId) {
    return { found: false, page: 1, item: null }
  }
  const index = list.findIndex((entry) => getId(entry) === targetId)
  if (index === -1) {
    return { found: false, page: 1, item: null }
  }
  const safeSize = Number.isFinite(pageSize) && pageSize >= 1 ? Math.floor(pageSize) : 1
  return {
    found: true,
    page: Math.floor(index / safeSize) + 1,
    item: list[index]
  }
}

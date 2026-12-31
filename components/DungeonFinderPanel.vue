<template>
  <section id="dungeon-finder" class="scroll-anchor grid grid-cols-1 gap-4 min-w-0">
    <div class="flex flex-wrap items-end justify-between gap-3 min-w-0">
      <div class="grid grid-cols-1 gap-1.5 min-w-0">
        <div class="flex flex-wrap items-center gap-2">
          <span class="df-tag">{{ t('dungeons.finderEyebrow') }}</span>
          <span class="df-tag is-sea">{{ t('dungeons.finderMaskBadge') }}</span>
        </div>
        <h2 class="df-heading">{{ t('dungeons.finderHeading') }}</h2>
        <p class="df-lead">{{ t('dungeons.finderLead') }}</p>
      </div>
      <div class="df-border-meta font-mono tabular-nums">
        <span>OW 47.000 (±23.500)</span>
        <span aria-hidden="true">·</span>
        <span>Nether 20.000 (±10.000)</span>
      </div>
    </div>

    <ChronicleFrame ornate padding-class="p-4 sm:p-5 grid grid-cols-1 gap-4 min-w-0">
      <!-- Dimension Switcher -->
      <div class="flex flex-wrap items-center gap-2" role="tablist" :aria-label="t('dungeons.finderDimAria')">
        <button
          v-for="dim in dimensionTabs"
          :key="dim.value"
          type="button"
          role="tab"
          :aria-selected="selectedDim === dim.value"
          class="df-dim-tab"
          :class="{ 'is-active': selectedDim === dim.value, 'is-locked': dim.value === 'end' }"
          @click="selectDimension(dim.value)"
        >
          <span>{{ dim.label }}</span>
          <span class="df-dim-sub font-mono tabular-nums">{{ dim.sub }}</span>
        </button>
      </div>

      <!-- Locked End State -->
      <div v-if="selectedDim === 'end'" class="df-end-locked">
        <div class="grid gap-1">
          <strong class="text-[0.92rem] text-[#e9d5ff]">{{ t('dungeons.finderEndTitle') }}</strong>
          <p class="text-[0.82rem] text-mist leading-relaxed m-0">{{ t('dungeons.finderEndBody') }}</p>
        </div>
        <button type="button" class="btn-slate !min-h-[36px] !px-3 text-[0.78rem] font-semibold shrink-0" @click="emit('jump-dungeon', 'ender-dragon-raid')">
          <span>{{ t('dungeons.cardViewFullRaid') }}</span>
          <NavIcon name="arrow-right" :size="12" />
        </button>
      </div>

      <template v-else>
        <!-- Controls Row -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[120px_120px_minmax(0,1fr)_minmax(0,1fr)] gap-3 items-end min-w-0">
          <label class="df-field">
            <span>{{ t('dungeons.finderInputX') }}</span>
            <input
              v-model.number="playerX"
              type="number"
              class="df-input font-mono tabular-nums"
              step="100"
              :min="-activeHalfBorder"
              :max="activeHalfBorder"
            />
          </label>
          <label class="df-field">
            <span>{{ t('dungeons.finderInputZ') }}</span>
            <input
              v-model.number="playerZ"
              type="number"
              class="df-input font-mono tabular-nums"
              step="100"
              :min="-activeHalfBorder"
              :max="activeHalfBorder"
            />
          </label>
          <label class="df-field">
            <span>{{ t('dungeons.finderDungeonLabel') }}</span>
            <select v-model="selectedSlug" class="df-input">
              <option value="all">{{ t('dungeons.finderAllDungeons') }}</option>
              <option v-for="opt in dungeonOptions" :key="opt.slug" :value="opt.slug">
                {{ opt.label }}
              </option>
            </select>
          </label>
          <label class="df-field">
            <span>{{ t('dungeons.finderSearchLabel') }}</span>
            <input
              v-model="spotSearch"
              type="search"
              class="df-input"
              :placeholder="t('dungeons.finderSearchPlaceholder')"
              autocomplete="off"
            />
          </label>
        </div>

        <!-- Quadrant Quick Presets + Privacy Notice -->
        <div class="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[rgba(236,232,223,0.08)]">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-[0.72rem] text-muted mr-1">{{ t('dungeons.finderPresetsLabel') }}</span>
            <button
              v-for="preset in presets"
              :key="preset.label"
              type="button"
              class="df-preset-btn font-mono tabular-nums"
              @click="applyPreset(preset.x, preset.z)"
            >
              {{ preset.label }}
            </button>
          </div>
          <span class="text-[0.74rem] text-muted">
            {{ t('dungeons.finderPrivacyNote') }}
          </span>
        </div>

        <!-- Results Grid -->
        <div v-if="matches.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 items-stretch min-w-0">
          <article
            v-for="m in matches"
            :key="m.spot.id"
            class="df-spot-card"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="grid gap-0.5 min-w-0">
                <span class="text-[0.68rem] font-mono text-muted">{{ m.spot.sourceType === 'placed_structure' ? t('dungeons.finderPlacedTag') : t('dungeons.finderLocateTag') }}</span>
                <h3 class="text-[0.9rem] font-semibold text-ivory leading-snug m-0 truncate">{{ loc(m.spot.label) }}</h3>
              </div>
              <span class="df-compass font-mono tabular-nums" :title="compassLabel(m.compassCode)">
                {{ compassArrow(m.compassCode) }} {{ m.compassCode }}
              </span>
            </div>

            <div class="df-clue-box">
              <div class="font-mono text-[1.08rem] font-semibold text-amber-light tracking-wide tabular-nums">
                {{ m.spot.clue }}
              </div>
              <div class="font-mono text-[0.72rem] text-tide-mist tabular-nums">
                {{ m.spot.axes }}
              </div>
            </div>

            <div class="flex items-center justify-between gap-2 text-[0.75rem] text-mist font-mono tabular-nums">
              <span>{{ formatDist(m) }}</span>
              <span class="text-muted">{{ compassLabel(m.compassCode) }}</span>
            </div>

            <div class="flex flex-wrap items-center gap-1.5 mt-auto pt-2 border-t border-[rgba(236,232,223,0.08)]">
              <button
                type="button"
                class="df-action-btn"
                @click="copyClue(m.spot.clue)"
              >
                <span>{{ copiedClue === m.spot.clue ? t('dungeons.finderCopied') : t('dungeons.finderCopyBtn') }}</span>
              </button>
              <button
                type="button"
                class="df-action-btn is-primary"
                @click="emit('jump-dungeon', m.spot.dungeonSlug)"
              >
                <span>{{ t('dungeons.finderOpenGuide') }}</span>
                <NavIcon name="arrow-right" :size="11" />
              </button>
            </div>
          </article>
        </div>

        <div v-else class="df-empty">
          <p class="text-[0.84rem] text-mist m-0">{{ t('dungeons.finderEmpty') }}</p>
        </div>

        <!-- Procedural / Biome-Based Structures inside Border -->
        <div v-if="activeProcedural.length" class="pt-3 border-t border-[rgba(236,232,223,0.08)] grid gap-2.5">
          <h3 class="text-[0.78rem] font-semibold text-amber-light m-0">{{ t('dungeons.finderProceduralTitle') }}</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <button
              v-for="pg in activeProcedural"
              :key="pg.slug"
              type="button"
              class="df-proc-card"
              @click="emit('jump-dungeon', pg.slug)"
            >
              <span class="text-[0.8rem] font-semibold text-ivory text-left">{{ lookupDungeonName(pg.slug) }}</span>
              <span class="text-[0.73rem] text-mist text-left leading-snug">{{ loc(pg.tip) }}</span>
            </button>
          </div>
        </div>
      </template>
    </ChronicleFrame>
  </section>
</template>

<script setup lang="ts">
import finderDb from '~/data/wiki/dungeon-finder-db.json'
import {
  findNearestDungeonSpots,
  type CompassCode,
  type DungeonFinderSpot
} from '~/utils/dungeonFinder'
import { localizeText, type DungeonEntry, type LocalizedText } from '~/utils/encyclopediaFilters'

const props = defineProps<{
  dungeons: DungeonEntry[]
}>()

const emit = defineEmits<{
  (e: 'jump-dungeon', slug: string): void
}>()

const { t, isEn } = useI18n()

const selectedDim = ref<'overworld' | 'nether' | 'end'>('overworld')
const playerX = ref(0)
const playerZ = ref(0)
const selectedSlug = ref('all')
const spotSearch = ref('')
const copiedClue = ref<string | null>(null)
let copyTimer: ReturnType<typeof setTimeout> | null = null

const spots = finderDb.spots as unknown as DungeonFinderSpot[]

const dimensionTabs = computed(() => [
  { value: 'overworld' as const, label: t('dungeons.dimOverworld'), sub: '47.000' },
  { value: 'nether' as const, label: t('dungeons.dimNether'), sub: '20.000' },
  { value: 'end' as const, label: t('dungeons.dimEnd'), sub: t('dungeons.finderLockedShort') }
])

const activeHalfBorder = computed(() =>
  selectedDim.value === 'nether' ? finderDb.meta.netherHalf : finderDb.meta.overworldHalf
)

const presets = computed(() => {
  if (selectedDim.value === 'nether') {
    return [
      { label: 'Hub 0, 0', x: 0, z: 0 },
      { label: 'N 0, -5k', x: 0, z: -5000 },
      { label: 'S 0, 5k', x: 0, z: 5000 },
      { label: 'E 5k, 0', x: 5000, z: 0 },
      { label: 'W -5k, 0', x: -5000, z: 0 }
    ]
  }
  return [
    { label: 'Spawn 0, 0', x: 0, z: 0 },
    { label: 'N 0, -12k', x: 0, z: -12000 },
    { label: 'S 0, 12k', x: 0, z: 12000 },
    { label: 'E 12k, 0', x: 12000, z: 0 },
    { label: 'W -12k, 0', x: -12000, z: 0 }
  ]
})

function loc(val: LocalizedText | string | null | undefined) {
  return localizeText(val, isEn.value)
}

function lookupDungeonName(slug: string): string {
  const found = props.dungeons.find((d) => d.slug === slug)
  return found ? loc(found.name) : slug
}

const dungeonOptions = computed(() => {
  const slugs = new Set<string>()
  for (const s of spots) {
    if (s.dimension === selectedDim.value) slugs.add(s.dungeonSlug)
  }
  return [...slugs]
    .map((slug) => ({ slug, label: lookupDungeonName(slug) }))
    .sort((a, b) => a.label.localeCompare(b.label))
})

const matches = computed(() =>
  findNearestDungeonSpots(spots, {
    x: Number.isFinite(playerX.value) ? playerX.value : 0,
    z: Number.isFinite(playerZ.value) ? playerZ.value : 0,
    dimension: selectedDim.value,
    dungeonSlug: selectedSlug.value,
    search: spotSearch.value,
    limit: 12
  })
)

const activeProcedural = computed(() =>
  (finderDb.proceduralGuides || []).filter((g) => g.dimension === selectedDim.value)
)

function selectDimension(dim: 'overworld' | 'nether' | 'end') {
  selectedDim.value = dim
  selectedSlug.value = 'all'
  spotSearch.value = ''
  playerX.value = 0
  playerZ.value = 0
}

function applyPreset(x: number, z: number) {
  playerX.value = x
  playerZ.value = z
}

function compassArrow(code: CompassCode): string {
  const map: Record<CompassCode, string> = {
    N: '↑',
    NE: '↗',
    E: '→',
    SE: '↘',
    S: '↓',
    SW: '↙',
    W: '←',
    NW: '↖',
    HERE: '◎'
  }
  return map[code]
}

function compassLabel(code: CompassCode): string {
  if (isEn.value) {
    const enMap: Record<CompassCode, string> = {
      N: 'North', NE: 'Northeast', E: 'East', SE: 'Southeast',
      S: 'South', SW: 'Southwest', W: 'West', NW: 'Northwest', HERE: 'Near Zone'
    }
    return enMap[code]
  }
  const idMap: Record<CompassCode, string> = {
    N: 'Utara', NE: 'Timur Laut', E: 'Timur', SE: 'Tenggara',
    S: 'Selatan', SW: 'Barat Daya', W: 'Barat', NW: 'Barat Laut', HERE: 'Sekitar Zona'
  }
  return idMap[code]
}

function formatDist(m: { approxDistance: number; uncertaintyRadius: number }) {
  const fmt = (n: number) => new Intl.NumberFormat(isEn.value ? 'en-US' : 'id-ID').format(n)
  return isEn.value
    ? `~${fmt(m.approxDistance)}b (±${fmt(m.uncertaintyRadius)})`
    : `~${fmt(m.approxDistance)} blok (±${fmt(m.uncertaintyRadius)})`
}

async function copyClue(clue: string) {
  if (!import.meta.client) return
  try {
    await navigator.clipboard.writeText(clue)
  } catch {
    // clipboard unavailable
  }
  copiedClue.value = clue
  if (copyTimer) clearTimeout(copyTimer)
  copyTimer = setTimeout(() => { copiedClue.value = null }, 1500)
}

onBeforeUnmount(() => {
  if (copyTimer) clearTimeout(copyTimer)
})
</script>

<style scoped>
.scroll-anchor {
  scroll-margin-top: 96px;
}
.df-tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 0.69rem;
  font-weight: 500;
  color: #d8b460;
  background: rgba(201, 162, 75, 0.12);
  border: 1px solid rgba(201, 162, 75, 0.34);
}
.df-tag.is-sea {
  color: #72b8cc;
  background: rgba(114, 184, 204, 0.12);
  border-color: rgba(114, 184, 204, 0.34);
}
.df-heading {
  font-family: var(--font-display);
  font-size: clamp(1.25rem, 1rem + 0.8vw, 1.5rem);
  font-weight: 500;
  color: #ece8df;
  margin: 0;
  padding-left: 12px;
  border-left: 3px solid #c9a24b;
}
.df-lead {
  font-size: 0.86rem;
  color: #a3acba;
  line-height: 1.55;
  margin: 0;
}
.df-border-meta {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 0.74rem;
  color: #a3acba;
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.1);
}
.df-dim-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 36px;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 0.82rem;
  font-weight: 500;
  color: #a3acba;
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.12);
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
}
.df-dim-tab:hover {
  border-color: rgba(201, 162, 75, 0.45);
  color: #ece8df;
}
.df-dim-tab.is-active {
  background: rgba(201, 162, 75, 0.16);
  border-color: #c9a24b;
  color: #d8b460;
}
.df-dim-tab.is-locked.is-active {
  background: rgba(126, 34, 206, 0.16);
  border-color: rgba(192, 132, 252, 0.65);
  color: #e9d5ff;
}
.df-dim-sub {
  font-size: 0.7rem;
  color: #768092;
}
.df-dim-tab.is-active .df-dim-sub {
  color: inherit;
  opacity: 0.85;
}
.df-end-locked {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px;
  border-radius: 4px;
  background: rgba(59, 18, 82, 0.22);
  border: 1px solid rgba(192, 132, 252, 0.36);
}
.df-field {
  display: grid;
  gap: 6px;
  font-size: 0.74rem;
  color: #a3acba;
  min-width: 0;
}
.df-input {
  width: 100%;
  min-height: 40px;
  padding: 6px 10px;
  border-radius: 4px;
  border: 1px solid rgba(201, 162, 75, 0.26);
  background: #090c11;
  color: #ece8df;
  font-size: 0.82rem;
}
.df-preset-btn {
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 0.71rem;
  color: #a3acba;
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.12);
  cursor: pointer;
  transition: border-color 140ms ease, color 140ms ease;
}
.df-preset-btn:hover {
  border-color: rgba(201, 162, 75, 0.5);
  color: #d8b460;
}
.df-spot-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  height: 100%;
  padding: 14px;
  border-radius: 6px;
  background: #0d1118;
  border: 1px solid rgba(236, 232, 223, 0.1);
  min-width: 0;
  transition: border-color 140ms ease, background-color 140ms ease;
}
.df-spot-card:hover {
  border-color: rgba(201, 162, 75, 0.45);
  background: #121824;
}
.df-compass {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.69rem;
  color: #72b8cc;
  background: rgba(114, 184, 204, 0.1);
  border: 1px solid rgba(114, 184, 204, 0.28);
  white-space: nowrap;
  flex-shrink: 0;
}
.df-clue-box {
  padding: 10px 12px;
  border-radius: 4px;
  background: #090c11;
  border: 1px solid rgba(201, 162, 75, 0.28);
  display: grid;
  gap: 2px;
}
.df-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 30px;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 0.72rem;
  font-weight: 500;
  color: #a3acba;
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.14);
  cursor: pointer;
  transition: border-color 140ms ease, color 140ms ease, background-color 140ms ease;
}
.df-action-btn:hover {
  color: #ece8df;
  border-color: rgba(201, 162, 75, 0.45);
}
.df-action-btn.is-primary {
  color: #d8b460;
  border-color: rgba(201, 162, 75, 0.36);
}
.df-action-btn.is-primary:hover {
  background: rgba(201, 162, 75, 0.14);
  border-color: #d8b460;
}
.df-empty {
  padding: 20px;
  text-align: center;
  border-radius: 4px;
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.08);
}
.df-proc-card {
  display: grid;
  gap: 4px;
  padding: 10px 12px;
  border-radius: 4px;
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.1);
  cursor: pointer;
  transition: border-color 140ms ease, background-color 140ms ease;
}
.df-proc-card:hover {
  border-color: rgba(201, 162, 75, 0.45);
  background: #121824;
}
@media (prefers-reduced-motion: reduce) {
  .df-dim-tab, .df-preset-btn, .df-spot-card, .df-action-btn, .df-proc-card {
    transition: none;
  }
}
</style>

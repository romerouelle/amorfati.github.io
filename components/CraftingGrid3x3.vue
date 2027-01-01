<template>
  <div class="craft-card" :class="{ 'is-compact': compact }">
    <div class="craft-head">
      <span class="craft-label">{{ title || (isEn ? '3×3 Crafting Recipe' : 'Resep Crafting 3×3') }}</span>
      <span
        class="craft-pill"
        :class="resolvedBadgeClass"
      >
        {{ resolvedBadgeLabel }}
      </span>
    </div>

    <div class="craft-stage">
      <!-- 3x3 Grid -->
      <div class="craft-grid" role="grid" :aria-label="title || 'Crafting Grid'">
        <div
          v-for="(slot, idx) in normalizedGrid"
          :key="idx"
          class="craft-slot"
          :class="{ 'is-empty': !slot, 'is-custom': slot?.isCustom, 'is-double': (slot?.amount || 0) > 1 }"
          :title="slot ? `${slot.amount}× ${slot.label}${slot.isCustom ? ' (Custom)' : ''}` : (isEn ? 'Empty' : 'Kosong')"
        >
          <template v-if="slot">
            <img decoding="async"
              v-if="slot.icon"
              :src="assetUrl(slot.icon)"
              :alt="slot.label"
              width="34"
              height="34"
              class="craft-img pixelated"
            />
            <span v-else class="craft-token">{{ shortToken(slot.rawId) }}</span>
            <span v-if="slot.amount > 1" class="craft-qty">×{{ slot.amount }}</span>
            <span class="craft-tip">{{ slot.label }}</span>
          </template>
        </div>
      </div>

      <!-- Arrow -->
      <div class="craft-arrow" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="4" y1="12" x2="20" y2="12" />
          <polyline points="14 6 20 12 14 18" />
        </svg>
      </div>

      <!-- Result -->
      <div class="craft-result" :title="resultLabel || recipe.resultId">
        <img decoding="async"
          v-if="resultIcon"
          :src="assetUrl(resultIcon)"
          :alt="resultLabel || recipe.resultId"
          width="44"
          height="44"
          class="pixelated"
        />
        <span v-else class="craft-token text-[0.72rem]">{{ shortToken(recipe.resultId) }}</span>
        <span v-if="resolvedResultAmount > 1" class="craft-result-qty">×{{ resolvedResultAmount }}</span>
      </div>
    </div>

    <!-- Aggregated ingredient list -->
    <div class="craft-summary">
      <div class="craft-sum-title">
        {{ isEn ? `Total Ingredients (${recipe.totalItemCount} items)` : `Total Bahan (${recipe.totalItemCount} item)` }}
      </div>
      <div class="craft-chips">
        <span
          v-for="ing in recipe.totals"
          :key="ing.id"
          class="craft-chip"
          :class="{ 'is-custom': ing.isCustom }"
        >
          <img decoding="async"
            v-if="ing.icon"
            :src="assetUrl(ing.icon)"
            :alt="ing.label"
            width="16"
            height="16"
            class="pixelated shrink-0"
          />
          <strong class="font-mono text-amber-light">{{ ing.amount }}×</strong>
          <span>{{ ing.label }}</span>
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { isEn } = useI18n()
const { assetUrl } = useAssetUrl()

const props = defineProps<{
  recipe: {
    id: string
    resultId: string
    allowNetherite?: boolean
    grid: Array<any>
    totals: Array<any>
    totalItemCount: number
  }
  resultIcon?: string | null
  resultLabel?: string
  title?: string
  compact?: boolean
  badgeLabel?: string
  badgeTone?: 'overworld' | 'netherite' | 'neutral'
  resultAmount?: number
}>()

const resolvedBadgeClass = computed(() => {
  const tone = props.badgeTone ?? (props.recipe.allowNetherite ? 'netherite' : 'overworld')
  if (tone === 'netherite') return 'is-netherite'
  if (tone === 'neutral') return 'is-neutral'
  return 'is-overworld'
})

const resolvedBadgeLabel = computed(() => {
  if (props.badgeLabel) return props.badgeLabel
  if (props.badgeTone === 'neutral') {
    return isEn.value ? 'Custom Recipe' : 'Resep Kustom'
  }
  return props.recipe.allowNetherite
    ? (isEn.value ? 'Netherite Exception' : 'Pengecualian Netherite')
    : (isEn.value ? 'Zero Netherite' : 'Tanpa Netherite')
})

const resolvedResultAmount = computed(() => {
  const n = props.resultAmount
  return typeof n === 'number' && Number.isFinite(n) && n > 1 ? Math.floor(n) : 1
})

const normalizedGrid = computed(() => {
  const arr = Array.isArray(props.recipe?.grid) ? props.recipe.grid.slice(0, 9) : []
  while (arr.length < 9) arr.push(null)
  return arr
})

function shortToken(raw: string): string {
  const parts = String(raw || '')
    .replace(/^custom:/, '')
    .replace(/^NETHERITE_/, 'N.')
    .replace(/^DIAMOND_/, 'D.')
    .replace(/^PRISMARINE_/, 'PR.')
    .replace(/^POLISHED_/, 'P.')
    .replace(/^CRYING_/, 'CRY.')
    .replace(/^GILDED_/, 'GLD.')
    .replace(/^SKELETON_/, 'SK.')
    .replace(/^WITHER_/, 'W.')
    .replace(/^POPPED_/, 'POP.')
    .replace(/^PHANTOM_/, 'PH.')
    .replace(/^POWDER_/, 'PWD.')
    .replace(/^GLISTERING_/, 'GLS.')
    .replace(/_CHESTPLATE$/, ' CH')
    .replace(/_LEGGINGS$/, ' LG')
    .replace(/_HELMET$/, ' HM')
    .replace(/_BOOTS$/, ' BT')
    .replace(/_BLOCK$/, ' BLK')
    .replace(/_CRYSTALS$/, ' CRY')
    .replace(/_SHARD$/, ' SHD')
    .replace(/_INGOT$/, ' ING')
    .replace(/_MEMBRANE$/, ' MEM')
    .replace(/_BUCKET$/, ' BKT')
    .replace(/_BLACKSTONE$/, ' BS')
    .replace(/_DEEPSLATE$/, ' DS')
    .replace(/_FRUIT$/, ' FRT')
    .replace(/_SHELL$/, ' SHL')
    .replace(/_POWDER$/, ' PWD')
    .replace(/_SKULL$/, ' SKL')
    .replace(/_BRICKS$/, ' BRK')
    .replace(/_LANTERN$/, ' LNT')
    .replace(/_SCUTE$/, ' SCT')
    .replace(/_BREATH$/, ' BRT')
    .replace(/_MELON_SLICE$/, ' MEL')
    .replace(/_/g, ' ')
    .trim()
  return parts.length > 10 ? parts.slice(0, 10) : parts
}
</script>

<style scoped>
.craft-card {
  background: rgba(7, 13, 23, 0.85);
  border: 1px solid rgba(212, 175, 55, 0.22);
  border-radius: 4px;
  padding: 14px;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}
.craft-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}
.craft-label {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-primary);
}
.craft-pill {
  font-family: var(--font-mono);
  font-size: 0.67rem;
  padding: 2px 7px;
  border-radius: 3px;
  border: 1px solid;
  max-width: 100%;
  overflow-wrap: anywhere;
}
.craft-pill.is-overworld {
  color: #72b8cc;
  border-color: rgba(114, 184, 204, 0.4);
  background: rgba(114, 184, 204, 0.1);
}
.craft-pill.is-netherite {
  color: #fca5a5;
  border-color: rgba(248, 113, 113, 0.45);
  background: rgba(248, 113, 113, 0.12);
}
.craft-pill.is-neutral {
  color: #d8b460;
  border-color: rgba(201, 162, 75, 0.44);
  background: rgba(201, 162, 75, 0.1);
}
.craft-stage {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: center;
  gap: 14px;
  min-width: 0;
  max-width: 100%;
}
.craft-card.is-compact .craft-stage {
  gap: 8px;
}
.craft-card.is-compact .craft-grid {
  grid-template-columns: repeat(3, 44px);
  grid-template-rows: repeat(3, 44px);
  gap: 3px;
  padding: 5px;
}
.craft-card.is-compact .craft-img {
  width: 30px;
  height: 30px;
}
.craft-card.is-compact .craft-result {
  width: 54px;
  height: 54px;
}
.craft-card.is-compact .craft-result img {
  width: 36px;
  height: 36px;
}
.craft-card.is-compact .craft-arrow svg {
  width: 18px;
  height: 18px;
}
@media (max-width: 480px) {
  .craft-stage {
    flex-wrap: wrap;
    gap: 10px;
  }
  .craft-grid {
    grid-template-columns: repeat(3, minmax(0, 50px));
    grid-template-rows: repeat(3, 50px);
  }
  .craft-summary,
  .craft-chips {
    min-width: 0;
    max-width: 100%;
  }
}
.craft-grid {
  display: grid;
  grid-template-columns: repeat(3, 56px);
  grid-template-rows: repeat(3, 56px);
  gap: 4px;
  padding: 6px;
  border-radius: 4px;
  background: #0d1624;
  border: 1px solid rgba(212, 175, 55, 0.25);
  box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.65);
}
.craft-slot {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 3px;
  background: #142032;
  border: 1px solid rgba(236, 232, 223, 0.12);
  box-shadow: inset 0 2px 0 rgba(0, 0, 0, 0.45), inset 0 -1px 0 rgba(255, 255, 255, 0.06);
  text-align: center;
  padding: 3px;
  overflow: visible;
}
.craft-slot.is-empty {
  background: rgba(9, 14, 24, 0.72);
  border-color: rgba(236, 232, 223, 0.06);
}
.craft-slot.is-custom {
  border-color: rgba(212, 175, 55, 0.55);
  background: radial-gradient(circle, rgba(212, 175, 55, 0.14), #132033);
}
.craft-slot.is-double {
  border-color: rgba(114, 184, 204, 0.68);
}
.craft-img {
  width: 34px;
  height: 34px;
  object-fit: contain;
}
.craft-token {
  font-family: var(--font-mono);
  font-size: 0.6rem;
  line-height: 1.15;
  font-weight: 500;
  color: var(--text-primary);
  word-break: break-word;
}
.craft-qty {
  position: absolute;
  right: 2px;
  bottom: 1px;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 700;
  color: #fde68a;
  text-shadow: 0 1px 2px #000, 1px 0 0 #000;
}
.craft-tip {
  display: none;
  position: absolute;
  bottom: calc(100% + 5px);
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
  z-index: 20;
  padding: 3px 7px;
  border-radius: 3px;
  background: #070d17;
  border: 1px solid rgba(212, 175, 55, 0.5);
  color: var(--text-primary);
  font-size: 0.68rem;
  pointer-events: none;
}
.craft-slot:hover .craft-tip {
  display: block;
}
.craft-arrow {
  color: var(--gold-primary);
}
.craft-result {
  position: relative;
  width: 64px;
  height: 64px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle, rgba(212, 175, 55, 0.18), #0d1624);
  border: 2px solid rgba(212, 175, 55, 0.65);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
}
.craft-result-qty {
  position: absolute;
  right: 3px;
  bottom: 2px;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 700;
  color: #fde68a;
  text-shadow: 0 1px 2px #000, 1px 0 0 #000;
}
.craft-summary {
  border-top: 1px solid rgba(212, 175, 55, 0.14);
  padding-top: 10px;
}
.craft-sum-title {
  font-size: 0.72rem;
  color: var(--text-muted);
  margin-bottom: 6px;
}
.craft-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.craft-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border-radius: 3px;
  font-size: 0.73rem;
  color: var(--text-secondary);
  background: rgba(17, 26, 40, 0.85);
  border: 1px solid rgba(236, 232, 223, 0.1);
}
.craft-chip.is-custom {
  border-color: rgba(212, 175, 55, 0.4);
  color: var(--text-primary);
}
.pixelated {
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}
</style>

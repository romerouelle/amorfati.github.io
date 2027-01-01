<template>
  <div class="smith-card" :class="{ 'is-compact': compact }" role="group" :aria-label="resolvedTitle">
    <div class="smith-head">
      <span class="smith-title">{{ resolvedTitle }}</span>
      <span class="smith-badge">{{ badgeLabel || (isEn ? 'Smithing Table' : 'Meja Smithing') }}</span>
    </div>

    <div class="smith-stage">
      <div class="smith-inputs">
        <template v-if="hasTemplate">
          <div class="smith-slot" :title="templateLabel || ''">
            <img decoding="async"
              v-if="templateIcon"
              :src="assetUrl(templateIcon)"
              :alt="templateLabel || ''"
              width="36"
              height="36"
              class="smith-img pixelated"
            />
            <span v-else-if="templateLabel" class="smith-slot-token">{{ templateLabel.slice(0, 6) }}</span>
            <span v-if="templateLabel" class="smith-tip">{{ templateLabel }}</span>
          </div>

          <span class="smith-op" aria-hidden="true">+</span>
        </template>

        <div class="smith-slot" :title="baseLabel">
          <img decoding="async"
            v-if="baseIcon"
            :src="assetUrl(baseIcon)"
            :alt="baseLabel"
            width="36"
            height="36"
            class="smith-img pixelated"
          />
          <span v-else class="smith-slot-token">{{ baseLabel.slice(0, 6) }}</span>
          <span class="smith-tip">{{ baseLabel }}</span>
        </div>

        <span class="smith-op" aria-hidden="true">+</span>

        <div class="smith-slot is-material" :title="materialLabel">
          <img decoding="async"
            v-if="materialIcon"
            :src="assetUrl(materialIcon)"
            :alt="materialLabel"
            width="36"
            height="36"
            class="smith-img pixelated"
          />
          <span v-else class="smith-slot-token">{{ materialLabel.slice(0, 6) }}</span>
          <span class="smith-tip">{{ materialLabel }}</span>
        </div>
      </div>

      <div class="smith-arrow" aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="4" y1="12" x2="20" y2="12" />
          <polyline points="14 6 20 12 14 18" />
        </svg>
      </div>

      <div class="smith-result" :title="resultLabel || baseLabel">
        <slot name="result">
          <img decoding="async"
            v-if="resultIcon"
            :src="assetUrl(resultIcon)"
            :alt="resultLabel || baseLabel"
            width="44"
            height="44"
            class="smith-result-img pixelated"
          />
          <span v-else class="smith-fallback">{{ resultLabel || baseLabel }}</span>
        </slot>
      </div>
    </div>

    <div class="smith-legend" :class="{ 'is-two-col': !hasTemplate }">
      <div v-if="hasTemplate" class="smith-leg-item">
        <span class="smith-leg-role">{{ isEn ? 'Template' : 'Template' }}</span>
        <span class="smith-leg-name">{{ templateLabel }}</span>
      </div>
      <div class="smith-leg-item">
        <span class="smith-leg-role">{{ isEn ? 'Equipment' : 'Peralatan' }}</span>
        <span class="smith-leg-name">{{ baseLabel }}</span>
      </div>
      <div class="smith-leg-item">
        <span class="smith-leg-role">{{ isEn ? 'Material' : 'Material' }}</span>
        <span class="smith-leg-name">{{ materialLabel }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { isEn } = useI18n()
const { assetUrl } = useAssetUrl()

const props = defineProps<{
  templateIcon?: string | null
  templateLabel?: string | null
  baseIcon?: string | null
  baseLabel: string
  materialIcon?: string | null
  materialLabel: string
  resultIcon?: string | null
  resultLabel?: string
  title?: string
  badgeLabel?: string
  compact?: boolean
}>()

const hasTemplate = computed(() =>
  Boolean(props.templateIcon || props.templateLabel)
)

const resolvedTitle = computed(() =>
  props.title || (isEn.value ? 'Smithing Recipe' : 'Resep Smithing Table')
)
</script>

<style scoped>
.smith-card {
  background: #0d1118;
  border: 1px solid rgba(236, 232, 223, 0.1);
  border-left: 3px solid #c9a24b;
  border-radius: 4px;
  padding: 14px;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}

.smith-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.smith-title {
  font-size: 0.82rem;
  font-weight: 600;
  color: #ece8df;
}

.smith-badge {
  font-family: var(--font-mono);
  font-size: 0.67rem;
  padding: 2px 7px;
  border-radius: 3px;
  color: #d8b460;
  border: 1px solid rgba(201, 162, 75, 0.42);
  background: rgba(201, 162, 75, 0.1);
}

.smith-stage {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex-wrap: nowrap;
  min-width: 0;
  max-width: 100%;
}

.smith-inputs {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px;
  min-width: 0;
  max-width: 100%;
  border-radius: 4px;
  background: #090c11;
  border: 1px solid rgba(201, 162, 75, 0.24);
  box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.55);
}

.smith-slot {
  position: relative;
  width: 50px;
  height: 50px;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #181f2c;
  border: 1px solid rgba(236, 232, 223, 0.12);
  box-shadow: inset 0 2px 0 rgba(0, 0, 0, 0.45), inset 0 -1px 0 rgba(255, 255, 255, 0.05);
}

.smith-slot.is-material {
  border-color: rgba(114, 184, 204, 0.42);
}

.smith-card.is-compact .smith-slot {
  width: 44px;
  height: 44px;
}

.smith-img {
  width: 32px;
  height: 32px;
  object-fit: contain;
}

.smith-op {
  font-family: var(--font-mono);
  font-size: 0.9rem;
  font-weight: 600;
  color: #a3acba;
  user-select: none;
}

.smith-arrow {
  color: #c9a24b;
  flex-shrink: 0;
}

.smith-result {
  position: relative;
  width: 64px;
  height: 64px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #111620;
  border: 2px solid rgba(201, 162, 75, 0.68);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
  flex-shrink: 0;
}

.smith-card.is-compact .smith-result {
  width: 56px;
  height: 56px;
}

.smith-result-img {
  width: 44px;
  height: 44px;
  object-fit: contain;
}

.smith-fallback {
  font-family: var(--font-mono);
  font-size: 0.62rem;
  color: #ece8df;
  text-align: center;
  padding: 4px;
}

.smith-tip {
  display: none;
  position: absolute;
  bottom: calc(100% + 5px);
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
  z-index: 20;
  padding: 3px 7px;
  border-radius: 3px;
  background: #090c11;
  border: 1px solid rgba(201, 162, 75, 0.5);
  color: #ece8df;
  font-size: 0.68rem;
  pointer-events: none;
}

.smith-slot:hover .smith-tip,
.smith-slot:focus-within .smith-tip {
  display: block;
}

.smith-legend {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  border-top: 1px solid rgba(236, 232, 223, 0.09);
  padding-top: 10px;
}

.smith-legend.is-two-col {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.smith-slot-token {
  font-family: var(--font-mono);
  font-size: 0.58rem;
  color: #ece8df;
  text-align: center;
  line-height: 1.1;
  padding: 2px;
  word-break: break-word;
}

.smith-leg-item {
  min-width: 0;
  display: grid;
  gap: 2px;
}

.smith-leg-role {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: #a3acba;
}

.smith-leg-name {
  font-size: 0.76rem;
  color: #ece8df;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pixelated {
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

@media (max-width: 520px) {
  .smith-stage {
    flex-wrap: wrap;
    gap: 8px;
  }
  .smith-inputs {
    gap: 4px;
    padding: 6px;
  }
  .smith-slot {
    width: 44px;
    height: 44px;
  }
  .smith-legend {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>

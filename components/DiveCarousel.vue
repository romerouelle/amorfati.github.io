<template>
  <div class="dive-carousel">
    <div
      class="carousel-viewport"
      role="tablist"
      :aria-label="ariaLabel"
      @touchstart.passive="onTouchStart"
      @touchend.passive="onTouchEnd"
    >
      <article
        v-for="(item, idx) in items"
        :key="item.num + item.title"
        role="tab"
        :aria-selected="idx === activeIndex ? 'true' : 'false'"
        :tabindex="idx === activeIndex ? 0 : -1"
        class="pillar-card chronicle-panel"
        :class="{ 'is-active chronicle-panel-ornate': idx === activeIndex }"
        @click="activeIndex = idx"
        @keydown.left.prevent="prev"
        @keydown.right.prevent="next"
        @keydown.enter.prevent="activeIndex = idx"
      >
        <div class="flex items-center justify-between gap-3">
          <MedallionCard :size="22">
            <span class="font-mono text-[0.72rem] font-semibold tracking-wider text-amber-light">
              {{ item.num }}
            </span>
          </MedallionCard>
          <span class="font-mono text-[0.72rem] tracking-[0.14em] text-amber-light/80 uppercase">
            {{ item.code || item.num }}
          </span>
        </div>

        <h3 class="mt-4 font-display text-[1.08rem] font-semibold tracking-[0.04em] uppercase text-amber-light">
          {{ item.title }}
        </h3>
        <div class="mt-1 font-mono text-[0.74rem] text-muted">
          {{ item.tag }}
        </div>

        <p class="mt-3 text-[0.9rem] leading-relaxed text-mist" v-html="item.descHtml" />

        <div class="mt-auto pt-4">
          <NuxtLink :to="item.to" class="pillar-link" @click.stop>
            <span>{{ item.cta }}</span>
            <span aria-hidden="true">&rsaquo;</span>
          </NuxtLink>
        </div>
      </article>
    </div>

    <div class="flex items-center justify-center gap-4 mt-6">
      <button type="button" class="nav-step-btn" @click="prev">
        {{ t('common.prev') }}
      </button>
      <div class="flex items-center gap-2" role="tablist" :aria-label="t('common.dotsAria')">
        <button
          v-for="(_, idx) in items"
          :key="idx"
          type="button"
          class="dot-btn"
          :class="{ active: idx === activeIndex }"
          :aria-label="`Slide ${idx + 1}`"
          :aria-selected="idx === activeIndex ? 'true' : 'false'"
          @click="activeIndex = idx"
        />
      </div>
      <button type="button" class="nav-step-btn" @click="next">
        {{ t('common.next') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
export interface CarouselItem {
  num: string
  code?: string
  title: string
  tag: string
  descHtml: string
  to: string
  cta: string
}

const props = withDefaults(
  defineProps<{
    items: CarouselItem[]
    initialIndex?: number
    ariaLabel?: string
  }>(),
  {
    initialIndex: 1,
    ariaLabel: 'Feature Pillars'
  }
)

const { t } = useI18n()
const activeIndex = ref(Math.min(props.initialIndex, Math.max(0, props.items.length - 1)))
let touchStartX = 0

function prev() {
  activeIndex.value = (activeIndex.value - 1 + props.items.length) % props.items.length
}
function next() {
  activeIndex.value = (activeIndex.value + 1) % props.items.length
}
function onTouchStart(ev: TouchEvent) {
  touchStartX = ev.changedTouches[0]?.clientX || 0
}
function onTouchEnd(ev: TouchEvent) {
  const dx = (ev.changedTouches[0]?.clientX || 0) - touchStartX
  if (Math.abs(dx) > 48) {
    dx > 0 ? prev() : next()
  }
}
</script>

<style scoped>
.carousel-viewport {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 18px;
}

.pillar-card {
  display: flex;
  flex-direction: column;
  padding: 24px 22px;
  cursor: pointer;
  opacity: 0.84;
  transition: transform 240ms var(--ease-tide), border-color 220ms var(--ease-tide), opacity 220ms var(--ease-tide);
}
.pillar-card:hover {
  opacity: 1;
  border-color: rgba(212, 175, 55, 0.44);
}
.pillar-card.is-active {
  opacity: 1;
  border-color: rgba(212, 175, 55, 0.56);
  background: rgba(14, 27, 43, 0.92);
  transform: translateY(-4px);
}

.pillar-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 12px;
  border-radius: 3px;
  border: 1px solid rgba(59, 110, 140, 0.48);
  background: rgba(29, 58, 79, 0.36);
  color: var(--tide-mist);
  font-size: 0.82rem;
  font-weight: 500;
}
.pillar-link:hover {
  border-color: var(--gold-primary);
  color: var(--ivory);
  background: rgba(59, 110, 140, 0.38);
}

.nav-step-btn {
  min-height: 40px;
  padding: 0 14px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.28);
  background: rgba(10, 18, 30, 0.82);
  color: var(--text-primary);
  font-size: 0.82rem;
  font-weight: 500;
  cursor: pointer;
}
.nav-step-btn:hover {
  border-color: var(--gold-light);
  color: var(--gold-light);
}

.dot-btn {
  width: 24px;
  height: 4px;
  border-radius: 2px;
  border: 0;
  background: rgba(169, 183, 198, 0.28);
  cursor: pointer;
  transition: background-color 180ms var(--ease-tide), width 180ms var(--ease-tide);
}
.dot-btn.active {
  width: 36px;
  background: linear-gradient(90deg, var(--tide-slate), var(--gold-primary));
}

@media (max-width: 720px) {
  .nav-step-btn {
    min-height: 44px;
  }
}
</style>

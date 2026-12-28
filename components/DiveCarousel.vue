<template>
  <section
    class="spotlight-carousel"
    aria-roledescription="carousel"
    :aria-label="ariaLabel"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
    @focusin="isFocused = true"
    @focusout="onFocusOut"
    @keydown.left.prevent="prev"
    @keydown.right.prevent="next"
  >
    <!-- Track with Outer Left/Right Navigation Buttons -->
    <div class="pillars-shell">
      <button
        type="button"
        class="spotlight-ctrl-btn pillars-nav-btn pillars-nav-prev"
        :aria-label="t('common.prevAria')"
        @click="prev"
      >
        <NavIcon name="chevron-left" :size="18" class="ctrl-icon-prev" />
      </button>

      <div
        class="pillars-viewport"
        @touchstart.passive="onTouchStart"
        @touchend.passive="onTouchEnd"
      >
        <div
          class="pillars-track"
          :style="trackStyle"
        >
          <article
            v-for="(item, idx) in items"
            :key="item.num + '-' + item.title"
            role="group"
            aria-roledescription="slide"
            :aria-label="`${idx + 1} / ${items.length}: ${item.title}`"
            class="spotlight-card"
            :class="{ 'is-active': idx === activeIndex }"
            @click="onCardClick(idx)"
          >
            <!-- Inner hairline frame for double-hairline effect -->
            <div class="spotlight-inner-frame" aria-hidden="true" />

            <div class="spotlight-top">
              <div class="spotlight-medallion" aria-hidden="true">
                <!-- Thematic Icons -->
                <svg v-if="item.icon === 'compass'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="9.5" />
                  <polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8" />
                </svg>
                <svg v-else-if="item.icon === 'sword'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M14.5 17.5 3 6V3h3l11.5 11.5" />
                  <path d="M13 19l6-6" />
                  <path d="M16 16l4 4" />
                  <path d="M19 21l2-2" />
                </svg>
                <svg v-else-if="item.icon === 'sparkles'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z" />
                </svg>
                <svg v-else-if="item.icon === 'voice'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" y1="19" x2="12" y2="22" />
                </svg>
                <svg v-else-if="item.icon === 'skull'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="9" cy="11.5" r="1.2" />
                  <circle cx="15" cy="11.5" r="1.2" />
                  <path d="M8.5 19v2h7v-2" />
                  <path d="M16.2 19a2 2 0 0 0 1.4-3.1A8 8 0 1 0 6.4 15.9 2 2 0 0 0 7.8 19" />
                </svg>
                <span v-else class="font-mono text-[0.74rem] font-semibold tracking-wider">
                  {{ item.num }}
                </span>
              </div>

              <span class="spotlight-num">{{ item.num }}</span>
            </div>

            <h3 class="spotlight-title">{{ item.title }}</h3>
            <div class="spotlight-tag">{{ item.tag }}</div>

            <p class="spotlight-desc" v-html="item.descHtml" />

            <div class="spotlight-foot">
              <NuxtLink :to="item.to" class="spotlight-link group" @click.stop>
                <span>{{ item.cta }}</span>
                <NavIcon name="chevron-right" :size="14" class="spotlight-link-icon" />
              </NuxtLink>
            </div>
          </article>
        </div>
      </div>

      <button
        type="button"
        class="spotlight-ctrl-btn pillars-nav-btn pillars-nav-next"
        :aria-label="t('common.nextAria')"
        @click="next"
      >
        <NavIcon name="chevron-right" :size="18" class="ctrl-icon-next" />
      </button>
    </div>

    <!-- Mobile Prev/Next + 5 Indicators Rail -->
    <div class="spotlight-controls">
      <button
        type="button"
        class="spotlight-ctrl-btn pillars-mobile-btn spotlight-ctrl-prev"
        :aria-label="t('common.prevAria')"
        @click="prev"
      >
        <NavIcon name="chevron-left" :size="15" class="ctrl-icon-prev" />
        <span>{{ cleanLabel(t('common.prev')) }}</span>
      </button>

      <div class="spotlight-dots" role="tablist" :aria-label="t('common.dotsAria')">
        <button
          v-for="(item, idx) in items"
          :key="'dot-' + item.num"
          type="button"
          class="spotlight-dot"
          :class="{ active: idx === activeIndex }"
          :aria-label="`${idx + 1} / ${items.length}: ${item.title}`"
          :aria-current="idx === activeIndex ? 'true' : undefined"
          @click="goTo(idx)"
        />
      </div>

      <button
        type="button"
        class="spotlight-ctrl-btn pillars-mobile-btn spotlight-ctrl-next"
        :aria-label="t('common.nextAria')"
        @click="next"
      >
        <span>{{ cleanLabel(t('common.next')) }}</span>
        <NavIcon name="chevron-right" :size="15" class="ctrl-icon-next" />
      </button>
    </div>

    <!-- Polite Live Status -->
    <p class="sr-only" role="status" aria-live="polite">{{ statusText }}</p>
  </section>
</template>

<script setup lang="ts">
export type PillarIcon = 'compass' | 'sword' | 'sparkles' | 'voice' | 'skull'

export interface CarouselItem {
  num: string
  code?: string
  icon?: PillarIcon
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
    autoPlay?: boolean
    intervalMs?: number
  }>(),
  {
    initialIndex: 1,
    ariaLabel: 'Feature Pillars',
    autoPlay: true,
    intervalMs: 3500
  }
)

const { t } = useI18n()
const activeIndex = ref(Math.min(props.initialIndex, Math.max(0, props.items.length - 1)))
const visibleCount = ref(3)
const isHovered = ref(false)
const isFocused = ref(false)
const isTouching = ref(false)
const prefersReduced = ref(false)
const statusText = ref('')

let timer: ReturnType<typeof setInterval> | null = null
let touchStartX = 0

function cleanLabel(raw: string): string {
  return String(raw || '').replace(/[‹›«»←→]/g, '').trim()
}

function updateVisibleCount() {
  if (!import.meta.client) return
  const w = window.innerWidth
  if (w < 680) visibleCount.value = 1
  else if (w < 1040) visibleCount.value = 2
  else visibleCount.value = 3
}

const maxStartIndex = computed(() => Math.max(0, props.items.length - visibleCount.value))

const windowStart = computed(() => {
  const maxStart = maxStartIndex.value
  if (visibleCount.value >= 3) {
    return Math.min(Math.max(activeIndex.value - 1, 0), maxStart)
  }
  return Math.min(activeIndex.value, maxStart)
})

const trackStyle = computed<Record<string, string>>(() => ({
  '--visible-count': String(visibleCount.value),
  transform: `translate3d(calc(-1 * ${windowStart.value} * (100% + 20px) / var(--visible-count)), 0, 0)`
}))

function announce() {
  const cur = props.items[activeIndex.value]
  if (!cur) return
  statusText.value = `${activeIndex.value + 1} / ${props.items.length}: ${cur.title}`
}

function goTo(idx: number) {
  const len = props.items.length
  if (!len) return
  activeIndex.value = (idx + len) % len
  announce()
  restartTimer()
}

function prev() {
  goTo(activeIndex.value - 1)
}

function next() {
  goTo(activeIndex.value + 1)
}

function onCardClick(idx: number) {
  if (idx !== activeIndex.value) {
    goTo(idx)
  }
}

function onFocusOut(ev: FocusEvent) {
  const container = ev.currentTarget as HTMLElement | null
  if (container && !container.contains(ev.relatedTarget as Node | null)) {
    isFocused.value = false
  }
}

function onTouchStart(ev: TouchEvent) {
  isTouching.value = true
  touchStartX = ev.changedTouches[0]?.clientX || 0
}

function onTouchEnd(ev: TouchEvent) {
  const dx = (ev.changedTouches[0]?.clientX || 0) - touchStartX
  if (Math.abs(dx) > 44) {
    dx > 0 ? prev() : next()
  }
  setTimeout(() => {
    isTouching.value = false
  }, 600)
}

const isPaused = computed(
  () => !props.autoPlay || prefersReduced.value || isHovered.value || isFocused.value || isTouching.value
)

function stopTimer() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

function restartTimer() {
  stopTimer()
  if (!import.meta.client || isPaused.value || props.items.length < 2) return
  timer = setInterval(() => {
    if (!isPaused.value) {
      activeIndex.value = (activeIndex.value + 1) % props.items.length
    }
  }, props.intervalMs)
}

watch(isPaused, (paused) => {
  if (paused) stopTimer()
  else restartTimer()
})

onMounted(() => {
  if (!import.meta.client) return
  prefersReduced.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  updateVisibleCount()
  window.addEventListener('resize', updateVisibleCount, { passive: true })
  restartTimer()
})

onBeforeUnmount(() => {
  stopTimer()
  if (import.meta.client) {
    window.removeEventListener('resize', updateVisibleCount)
  }
})
</script>

<style scoped>
.spotlight-carousel {
  width: 100%;
  padding: 8px 0 8px;
}

.pillars-shell {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 14px;
}

.pillars-nav-btn {
  width: 44px;
  min-width: 44px;
  min-height: 44px;
  padding: 0;
  border-radius: 3px;
}

.pillars-viewport {
  overflow: hidden;
  min-width: 0;
  touch-action: pan-y;
  padding: 4px 0;
}

.pillars-track {
  --visible-count: 3;
  --track-gap: 20px;
  display: flex;
  align-items: stretch;
  gap: var(--track-gap);
  transition: transform 540ms var(--ease-tide);
  will-change: transform;
}

.spotlight-card {
  position: relative;
  flex: 0 0 calc((100% - (var(--track-gap) * (var(--visible-count) - 1))) / var(--visible-count));
  min-width: 0;
  min-height: 360px;
  padding: 26px 24px 22px;
  border-radius: 8px;
  border: 1px solid rgba(212, 175, 55, 0.24);
  background: linear-gradient(180deg, rgba(13, 24, 41, 0.94) 0%, rgba(7, 13, 23, 0.96) 100%);
  display: flex;
  flex-direction: column;
  gap: 8px;
  cursor: pointer;
  user-select: none;
  box-shadow: 0 12px 32px rgba(2, 6, 14, 0.55);
  transition:
    border-color 280ms var(--ease-tide),
    box-shadow 320ms var(--ease-tide),
    transform 240ms var(--ease-tide);
}

.spotlight-inner-frame {
  position: absolute;
  inset: 5px;
  border-radius: 5px;
  border: 1px solid rgba(212, 175, 55, 0.12);
  pointer-events: none;
  transition: border-color 280ms var(--ease-tide);
}

.spotlight-card:hover {
  border-color: rgba(230, 194, 122, 0.52);
  box-shadow:
    0 0 0 1px rgba(212, 175, 55, 0.16),
    0 18px 40px rgba(2, 6, 14, 0.64);
  transform: translateY(-2px);
}
.spotlight-card:hover .spotlight-inner-frame {
  border-color: rgba(230, 194, 122, 0.26);
}

.spotlight-card.is-active {
  border-color: rgba(230, 194, 122, 0.62);
  box-shadow:
    0 0 0 1px rgba(212, 175, 55, 0.2),
    0 0 28px rgba(212, 175, 55, 0.12),
    0 20px 44px rgba(2, 6, 14, 0.68);
}
.spotlight-card.is-active .spotlight-inner-frame {
  border-color: rgba(230, 194, 122, 0.28);
}

.spotlight-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.spotlight-medallion {
  width: 48px;
  height: 48px;
  border-radius: 9999px;
  border: 1px solid rgba(212, 175, 55, 0.42);
  box-shadow: inset 0 0 0 2px rgba(7, 13, 23, 0.88);
  background: radial-gradient(circle at 35% 30%, rgba(230, 194, 122, 0.16), rgba(7, 13, 23, 0.94));
  display: grid;
  place-items: center;
  color: var(--gold-light);
  transition: transform 280ms var(--ease-tide), border-color 280ms var(--ease-tide), box-shadow 280ms var(--ease-tide);
}
.spotlight-medallion svg {
  width: 22px;
  height: 22px;
}
.spotlight-card.is-active .spotlight-medallion {
  border-color: var(--gold-bright);
  box-shadow:
    inset 0 0 0 2px rgba(7, 13, 23, 0.88),
    0 0 18px rgba(212, 175, 55, 0.22);
}

.spotlight-num {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  color: var(--gold-light);
}

.spotlight-title {
  margin: 8px 0 0;
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--gold-light);
}

.spotlight-tag {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--text-muted);
}

.spotlight-desc {
  margin: 6px 0 0;
  font-size: 0.89rem;
  line-height: 1.58;
  color: var(--text-secondary);
  flex: 1;
}

.spotlight-foot {
  margin-top: auto;
  padding-top: 10px;
}
.spotlight-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 13px;
  border-radius: 3px;
  border: 1px solid rgba(59, 110, 140, 0.48);
  background: rgba(29, 58, 79, 0.36);
  color: var(--tide-mist);
  font-size: 0.84rem;
  font-weight: 700;
  transition: border-color 180ms var(--ease-tide), background-color 180ms var(--ease-tide), color 180ms var(--ease-tide);
}
.spotlight-link:hover {
  border-color: var(--gold-light);
  background: rgba(212, 175, 55, 0.14);
  color: var(--ivory);
}
.spotlight-link:hover .spotlight-link-icon {
  transform: translateX(3px);
}

/* Controls Rail */
.spotlight-controls {
  margin-top: 20px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px 16px;
}

.pillars-mobile-btn {
  display: none;
}

.spotlight-ctrl-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 18px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.34);
  background: rgba(10, 18, 30, 0.88);
  color: var(--text-primary);
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  touch-action: manipulation;
  transition: border-color 180ms var(--ease-tide), color 180ms var(--ease-tide), background-color 180ms var(--ease-tide);
}
.spotlight-ctrl-btn:hover {
  border-color: var(--gold-light);
  color: var(--gold-light);
  background: rgba(212, 175, 55, 0.12);
}
.spotlight-ctrl-prev:hover .ctrl-icon-prev,
.pillars-nav-prev:hover .ctrl-icon-prev {
  transform: translateX(-3px);
}
.spotlight-ctrl-next:hover .ctrl-icon-next,
.pillars-nav-next:hover .ctrl-icon-next {
  transform: translateX(3px);
}

.spotlight-dots {
  display: flex;
  align-items: center;
  gap: 8px;
}
.spotlight-dot {
  position: relative;
  width: 24px;
  height: 4px;
  padding: 10px 0;
  background: transparent;
  border: 0;
  cursor: pointer;
}
.spotlight-dot::before {
  content: '';
  display: block;
  width: 100%;
  height: 4px;
  border-radius: 2px;
  background: rgba(169, 183, 198, 0.28);
  transition: background-color 220ms var(--ease-tide), transform 220ms var(--ease-tide);
}
.spotlight-dot.active {
  width: 38px;
}
.spotlight-dot.active::before {
  background: linear-gradient(90deg, var(--tide-slate), var(--gold-primary), var(--gold-bright));
}

@media (max-width: 679px) {
  .pillars-shell {
    grid-template-columns: 1fr;
    gap: 0;
  }
  .pillars-nav-btn {
    display: none;
  }
  .pillars-mobile-btn {
    display: inline-flex;
  }
  .spotlight-card {
    min-height: 320px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pillars-track,
  .spotlight-card,
  .spotlight-medallion,
  .spotlight-dot::before {
    transition: none !important;
  }
}
</style>

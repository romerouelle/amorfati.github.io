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
    <!-- Full-Bleed Photo Track with Outer Overlapping Bevel Arrow Buttons -->
    <div class="pillars-shell">
      <button
        type="button"
        class="btn-bevel-gold-icon pillars-nav-btn pillars-nav-prev"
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
            <img
              v-if="item.image"
              :src="item.image"
              alt=""
              aria-hidden="true"
              :width="item.imageWidth || 1080"
              :height="item.imageHeight || 608"
              loading="lazy"
              decoding="async"
              class="pillar-bg"
              :style="{ objectPosition: item.imagePosition || 'center' }"
            />
            <div class="pillar-scrim" aria-hidden="true" />
            <div class="spotlight-inner-frame" aria-hidden="true" />

            <span class="pillar-num">{{ item.num }}</span>

            <div class="pillar-body">
              <div class="spotlight-tag">{{ item.tag }}</div>
              <h3 class="spotlight-title">{{ item.title }}</h3>
              <p class="spotlight-desc" v-html="item.descHtml" />
              <div class="spotlight-foot">
                <NuxtLink :to="item.to" class="spotlight-link" @click.stop>
                  <span>{{ item.cta }}</span>
                  <NavIcon name="arrow-right" :size="14" class="spotlight-link-icon" />
                </NuxtLink>
              </div>
            </div>
          </article>
        </div>
      </div>

      <button
        type="button"
        class="btn-bevel-gold-icon pillars-nav-btn pillars-nav-next"
        :aria-label="t('common.nextAria')"
        @click="next"
      >
        <NavIcon name="chevron-right" :size="18" class="ctrl-icon-next" />
      </button>
    </div>

    <!-- Centered Indicators Only (no duplicate Prev/Next buttons below) -->
    <div class="spotlight-controls">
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
  image?: string
  imagePosition?: string
  imageWidth?: number
  imageHeight?: number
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
  position: relative;
  padding-inline: 18px;
}

.pillars-nav-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 6;
  width: 44px;
  height: 44px;
  padding: 0;
}
.pillars-nav-btn:active {
  transform: translateY(calc(-50% + 2px));
}
.pillars-nav-prev {
  left: 0;
}
.pillars-nav-next {
  right: 0;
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
  min-height: 410px;
  padding: 22px 22px 24px;
  border-radius: 8px;
  border: 1px solid rgba(212, 175, 55, 0.24);
  background: var(--bg-abyss);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  overflow: hidden;
  cursor: pointer;
  user-select: none;
  box-shadow: 0 12px 32px rgba(2, 6, 14, 0.55);
  transition:
    border-color 280ms var(--ease-tide),
    box-shadow 320ms var(--ease-tide);
}

.pillar-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 520ms var(--ease-tide);
}
.spotlight-card:hover .pillar-bg {
  transform: scale(1.05);
}

.pillar-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(7, 13, 23, 0.16) 0%,
    rgba(7, 13, 23, 0.4) 38%,
    rgba(7, 13, 23, 0.9) 74%,
    rgba(7, 13, 23, 0.97) 100%
  );
  pointer-events: none;
}

.spotlight-inner-frame {
  position: absolute;
  inset: 5px;
  border-radius: 5px;
  border: 1px solid rgba(212, 175, 55, 0.14);
  pointer-events: none;
  z-index: 2;
  transition: border-color 280ms var(--ease-tide);
}

.spotlight-card:hover {
  border-color: rgba(230, 194, 122, 0.56);
  box-shadow:
    0 0 0 1px rgba(212, 175, 55, 0.16),
    0 18px 40px rgba(2, 6, 14, 0.64);
}
.spotlight-card:hover .spotlight-inner-frame {
  border-color: rgba(230, 194, 122, 0.28);
}

.spotlight-card.is-active {
  border-color: rgba(230, 194, 122, 0.66);
  box-shadow:
    0 0 0 1px rgba(212, 175, 55, 0.22),
    0 0 28px rgba(212, 175, 55, 0.12),
    0 20px 44px rgba(2, 6, 14, 0.68);
}
.spotlight-card.is-active .spotlight-inner-frame {
  border-color: rgba(230, 194, 122, 0.3);
}

.pillar-num {
  position: absolute;
  top: 16px;
  right: 18px;
  z-index: 3;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: var(--gold-bright);
  text-shadow: 0 2px 8px rgba(2, 6, 14, 0.85);
}

.pillar-body {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.spotlight-tag {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--gold-light);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.spotlight-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.18rem;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-primary);
}

.spotlight-desc {
  margin: 2px 0 0;
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--text-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.spotlight-foot {
  margin-top: 8px;
}
.spotlight-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--gold-light);
  font-size: 0.86rem;
  font-weight: 700;
  line-height: 1.2;
  transition: color 180ms var(--ease-tide);
}
.spotlight-link:hover {
  color: var(--gold-bright);
}
.spotlight-link:hover .spotlight-link-icon {
  transform: translateX(4px);
}

/* Centered Dot/Pill Indicators Only */
.spotlight-controls {
  margin-top: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pillars-nav-prev:hover .ctrl-icon-prev {
  transform: translateX(-2px);
}
.pillars-nav-next:hover .ctrl-icon-next {
  transform: translateX(2px);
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
  background: rgba(169, 183, 198, 0.3);
  transition: background-color 220ms var(--ease-tide), transform 220ms var(--ease-tide);
}
.spotlight-dot.active {
  width: 38px;
}
.spotlight-dot.active::before {
  background: linear-gradient(90deg, var(--tide-slate), var(--gold-primary), var(--gold-bright));
}

@media (max-width: 1039px) {
  .spotlight-card {
    min-height: 380px;
  }
}

@media (max-width: 679px) {
  .pillars-shell {
    padding-inline: 8px;
  }
  .pillars-nav-prev {
    left: 2px;
  }
  .pillars-nav-next {
    right: 2px;
  }
  .spotlight-card {
    min-height: 360px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pillars-track,
  .pillar-bg,
  .spotlight-card,
  .spotlight-dot::before {
    transition: none !important;
  }
  .pillars-nav-btn:active {
    transform: translateY(-50%);
  }
}
</style>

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
    <!-- Viewport Track -->
    <div
      class="spotlight-stage"
      @touchstart.passive="onTouchStart"
      @touchend.passive="onTouchEnd"
    >
      <article
        v-for="(item, idx) in items"
        :key="item.num + '-' + item.title"
        role="group"
        aria-roledescription="slide"
        :aria-label="`${idx + 1} / ${items.length}: ${item.title}`"
        class="spotlight-card"
        :class="cardClass(idx)"
        :style="cardStyle(idx)"
        @click="onCardClick(idx)"
      >
        <!-- Inner hairline frame for double-hairline effect -->
        <div class="spotlight-inner-frame" aria-hidden="true" />

        <div class="spotlight-top">
          <div class="spotlight-medallion" :class="{ 'is-active': idx === activeIndex }" aria-hidden="true">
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

        <div class="spotlight-desc-wrap" :class="{ 'is-open': idx === activeIndex }">
          <div class="spotlight-desc-inner">
            <p class="spotlight-desc" v-html="item.descHtml" />
          </div>
        </div>

        <div class="spotlight-foot">
          <NuxtLink :to="item.to" class="spotlight-link" @click.stop>
            <span>{{ item.cta }}</span>
            <span aria-hidden="true">&rsaquo;</span>
          </NuxtLink>
        </div>
      </article>
    </div>

    <!-- Controls Rail -->
    <div class="spotlight-controls">
      <button
        type="button"
        class="spotlight-ctrl-btn"
        :aria-label="t('common.prevAria')"
        @click="prev"
      >
        {{ t('common.prev') }}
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
        class="spotlight-ctrl-btn"
        :aria-label="t('common.nextAria')"
        @click="next"
      >
        {{ t('common.next') }}
      </button>

      <button
        v-if="autoPlay && !prefersReduced"
        type="button"
        class="spotlight-pause-btn"
        :aria-label="userPaused ? (isEn ? 'Play autoplay' : 'Putar otomatis') : (isEn ? 'Pause autoplay' : 'Jeda otomatis')"
        @click="userPaused = !userPaused"
      >
        <svg v-if="userPaused" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <polygon points="6 4 20 12 6 20 6 4" />
        </svg>
        <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <rect x="6" y="4" width="4" height="16" />
          <rect x="14" y="4" width="4" height="16" />
        </svg>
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
    intervalMs: 4800
  }
)

const { t, isEn } = useI18n()
const activeIndex = ref(Math.min(props.initialIndex, Math.max(0, props.items.length - 1)))
const isHovered = ref(false)
const isFocused = ref(false)
const isTouching = ref(false)
const userPaused = ref(false)
const prefersReduced = ref(false)
const statusText = ref('')

let timer: ReturnType<typeof setInterval> | null = null
let touchStartX = 0

function circularOffset(idx: number): number {
  const len = props.items.length
  if (len === 0) return 0
  let diff = idx - activeIndex.value
  while (diff > len / 2) diff -= len
  while (diff < -len / 2) diff += len
  return diff
}

function cardClass(idx: number): string {
  const off = circularOffset(idx)
  if (off === 0) return 'is-active'
  if (off === -1) return 'is-prev'
  if (off === 1) return 'is-next'
  if (off === -2) return 'is-far-prev'
  if (off === 2) return 'is-far-next'
  return 'is-hidden'
}

function cardStyle(idx: number): Record<string, string> {
  const off = circularOffset(idx)
  return {
    '--offset': String(off)
  }
}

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
  () => !props.autoPlay || prefersReduced.value || userPaused.value || isHovered.value || isFocused.value || isTouching.value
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
  restartTimer()
})

onBeforeUnmount(() => {
  stopTimer()
})
</script>

<style scoped>
.spotlight-carousel {
  width: 100%;
  overflow: hidden;
  padding: 16px 0 8px;
}

.spotlight-stage {
  position: relative;
  min-height: 360px;
  display: flex;
  align-items: center;
  justify-content: center;
  touch-action: pan-y;
}

.spotlight-card {
  position: absolute;
  left: 50%;
  top: 50%;
  width: min(360px, calc(100vw - 44px));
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
    transform 620ms var(--ease-tide),
    opacity 460ms var(--ease-tide),
    border-color 360ms var(--ease-tide),
    box-shadow 460ms var(--ease-tide);
  will-change: transform, opacity;
}

.spotlight-inner-frame {
  position: absolute;
  inset: 5px;
  border-radius: 5px;
  border: 1px solid rgba(212, 175, 55, 0.1);
  pointer-events: none;
  transition: border-color 360ms var(--ease-tide);
}

/* Positioning states for seamless 3-visible + 2-peeking spotlight */
.spotlight-card.is-active {
  z-index: 5;
  opacity: 1;
  transform: translate(-50%, -50%) scale(1.04);
  border-color: rgba(230, 194, 122, 0.72);
  background: linear-gradient(180deg, rgba(16, 30, 49, 0.96) 0%, rgba(8, 15, 26, 0.98) 100%);
  box-shadow:
    0 0 0 1px rgba(212, 175, 55, 0.22),
    0 0 36px rgba(212, 175, 55, 0.14),
    0 22px 48px rgba(2, 6, 14, 0.7);
}
.spotlight-card.is-active .spotlight-inner-frame {
  border-color: rgba(230, 194, 122, 0.3);
}

.spotlight-card.is-prev {
  z-index: 3;
  opacity: 0.72;
  transform: translate(calc(-50% - 350px), -50%) scale(0.9);
}
.spotlight-card.is-next {
  z-index: 3;
  opacity: 0.72;
  transform: translate(calc(-50% + 350px), -50%) scale(0.9);
}
.spotlight-card.is-prev:hover,
.spotlight-card.is-next:hover {
  opacity: 0.94;
  border-color: rgba(212, 175, 55, 0.45);
}

.spotlight-card.is-far-prev {
  z-index: 1;
  opacity: 0.28;
  transform: translate(calc(-50% - 660px), -50%) scale(0.8);
}
.spotlight-card.is-far-next {
  z-index: 1;
  opacity: 0.28;
  transform: translate(calc(-50% + 660px), -50%) scale(0.8);
}
.spotlight-card.is-hidden {
  z-index: 0;
  opacity: 0;
  pointer-events: none;
  transform: translate(-50%, -50%) scale(0.75);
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
  transition: transform 420ms var(--ease-tide), border-color 320ms var(--ease-tide), box-shadow 320ms var(--ease-tide);
}
.spotlight-medallion svg {
  width: 22px;
  height: 22px;
}
.spotlight-medallion.is-active {
  border-color: var(--gold-bright);
  box-shadow:
    inset 0 0 0 2px rgba(7, 13, 23, 0.88),
    0 0 18px rgba(212, 175, 55, 0.25);
  transform: translateY(-2px);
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

.spotlight-desc-wrap {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition: grid-template-rows 520ms var(--ease-tide), opacity 360ms var(--ease-tide);
}
.spotlight-desc-wrap.is-open {
  grid-template-rows: 1fr;
  opacity: 1;
}
.spotlight-desc-inner {
  overflow: hidden;
}
.spotlight-desc {
  margin: 6px 0 0;
  font-size: 0.89rem;
  line-height: 1.58;
  color: var(--text-secondary);
}

.spotlight-foot {
  margin-top: 8px;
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
  font-size: 0.83rem;
  font-weight: 500;
  transition: border-color 180ms var(--ease-tide), background-color 180ms var(--ease-tide), color 180ms var(--ease-tide);
}
.spotlight-link:hover {
  border-color: var(--gold-light);
  background: rgba(212, 175, 55, 0.14);
  color: var(--ivory);
}

/* Controls Rail */
.spotlight-controls {
  margin-top: 18px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px 16px;
}

.spotlight-ctrl-btn {
  min-height: 44px;
  padding: 0 18px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.3);
  background: rgba(10, 18, 30, 0.86);
  color: var(--text-primary);
  font-size: 0.84rem;
  font-weight: 500;
  cursor: pointer;
  touch-action: manipulation;
  transition: border-color 180ms var(--ease-tide), color 180ms var(--ease-tide), background-color 180ms var(--ease-tide);
}
.spotlight-ctrl-btn:hover {
  border-color: var(--gold-light);
  color: var(--gold-light);
  background: rgba(212, 175, 55, 0.1);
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

.spotlight-pause-btn {
  display: inline-grid;
  place-items: center;
  min-width: 44px;
  min-height: 44px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.24);
  background: rgba(10, 18, 30, 0.82);
  color: var(--mist);
  cursor: pointer;
  transition: border-color 180ms var(--ease-tide), color 180ms var(--ease-tide);
}
.spotlight-pause-btn:hover {
  border-color: var(--gold-light);
  color: var(--gold-light);
}

@media (max-width: 1120px) {
  .spotlight-card.is-far-prev,
  .spotlight-card.is-far-next {
    opacity: 0;
    pointer-events: none;
  }
  .spotlight-card.is-prev {
    transform: translate(calc(-50% - 310px), -50%) scale(0.86);
    opacity: 0.45;
  }
  .spotlight-card.is-next {
    transform: translate(calc(-50% + 310px), -50%) scale(0.86);
    opacity: 0.45;
  }
}

@media (max-width: 760px) {
  .spotlight-stage {
    min-height: 390px;
  }
  .spotlight-card.is-prev,
  .spotlight-card.is-next,
  .spotlight-card.is-far-prev,
  .spotlight-card.is-far-next {
    opacity: 0;
    pointer-events: none;
    transform: translate(-50%, -50%) scale(0.92);
  }
  .spotlight-card.is-active {
    transform: translate(-50%, -50%) scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .spotlight-card,
  .spotlight-medallion,
  .spotlight-desc-wrap,
  .spotlight-dot::before {
    transition: none !important;
  }
}
</style>

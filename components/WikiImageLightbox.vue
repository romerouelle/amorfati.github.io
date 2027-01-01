<template>
  <Teleport to="body">
    <div
      v-if="isOpen && activeImage"
      ref="dialogRef"
      class="wlb-backdrop"
      role="dialog"
      aria-modal="true"
      :aria-label="resolvedCaption || (isEn ? 'Image Preview' : 'Pratinjau Gambar')"
      @click.self="close"
    >
      <div class="wlb-shell">
        <header class="wlb-head">
          <div class="wlb-meta">
            <span v-if="images.length > 1" class="wlb-counter">
              {{ currentIndex + 1 }} / {{ images.length }}
            </span>
            <span v-if="activeImage.title" class="wlb-title">{{ activeImage.title }}</span>
          </div>

          <button
            ref="closeBtnRef"
            type="button"
            class="wlb-icon-btn"
            :aria-label="isEn ? 'Close preview' : 'Tutup pratinjau'"
            @click="close"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </header>

        <div class="wlb-stage">
          <button
            v-if="images.length > 1"
            type="button"
            class="wlb-nav wlb-prev"
            :aria-label="isEn ? 'Previous image' : 'Gambar sebelumnya'"
            @click="step(-1)"
          >
            <NavIcon name="chevron-left" :size="20" />
          </button>

          <img decoding="async"
            :src="assetUrl(activeImage.src)"
            :alt="resolvedCaption || activeImage.title || 'Preview'"
            class="wlb-img"
          />

          <button
            v-if="images.length > 1"
            type="button"
            class="wlb-nav wlb-next"
            :aria-label="isEn ? 'Next image' : 'Gambar berikutnya'"
            @click="step(1)"
          >
            <NavIcon name="chevron-right" :size="20" />
          </button>
        </div>

        <footer class="wlb-foot">
          <p v-if="resolvedCaption" class="wlb-caption">{{ resolvedCaption }}</p>

          <div class="wlb-credits">
            <a
              v-if="activeImage.creditName && activeImage.creditUrl"
              :href="activeImage.creditUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="wlb-link"
            >
              <span>{{ isEn ? 'Credit:' : 'Kredit:' }} {{ activeImage.creditName }}</span>
              <NavIcon name="external" :size="13" />
            </a>
            <span v-else-if="activeImage.creditName" class="wlb-credit-text">
              {{ isEn ? 'Credit:' : 'Kredit:' }} {{ activeImage.creditName }}
            </span>

            <a
              v-if="activeImage.sourceUrl"
              :href="activeImage.sourceUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="wlb-link"
            >
              <span>{{ isEn ? 'Original Image' : 'Gambar Asli' }}</span>
              <NavIcon name="external" :size="13" />
            </a>
          </div>
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
export interface LightboxImageItem {
  src: string
  caption?: string | { id: string; en: string }
  title?: string
  creditName?: string
  creditUrl?: string
  sourceUrl?: string
}

const props = defineProps<{
  images: LightboxImageItem[]
  modelValue: number | null
}>()

const emit = defineEmits<{
  'update:modelValue': [value: number | null]
}>()

const { isEn } = useI18n()
const { assetUrl } = useAssetUrl()
const dialogRef = ref<HTMLElement | null>(null)
const closeBtnRef = ref<HTMLButtonElement | null>(null)
let lastTriggerEl: HTMLElement | null = null
let prevBodyOverflow: string | null = null

const isOpen = computed(() =>
  props.modelValue !== null &&
  Number.isInteger(props.modelValue) &&
  props.modelValue >= 0 &&
  props.modelValue < props.images.length
)

const currentIndex = computed(() => (isOpen.value ? (props.modelValue as number) : 0))

const activeImage = computed(() =>
  isOpen.value ? props.images[currentIndex.value] : null
)

const resolvedCaption = computed(() => {
  const cap = activeImage.value?.caption
  if (!cap) return ''
  if (typeof cap === 'string') return cap
  return isEn.value ? cap.en || cap.id : cap.id || cap.en
})

function close() {
  emit('update:modelValue', null)
}

function step(delta: number) {
  if (!props.images.length) return
  const next = (currentIndex.value + delta + props.images.length) % props.images.length
  emit('update:modelValue', next)
}

function getFocusable(container: HTMLElement | null): HTMLElement[] {
  if (!container) return []
  const selector = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(', ')
  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true' && el.getClientRects().length > 0
  )
}

function onKeyDown(e: KeyboardEvent) {
  if (!isOpen.value) return
  if (e.key === 'Escape') {
    e.preventDefault()
    close()
  } else if (e.key === 'ArrowLeft' && props.images.length > 1) {
    e.preventDefault()
    step(-1)
  } else if (e.key === 'ArrowRight' && props.images.length > 1) {
    e.preventDefault()
    step(1)
  } else if (e.key === 'Tab') {
    const focusables = getFocusable(dialogRef.value)
    if (!focusables.length) {
      e.preventDefault()
      return
    }
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    const active = document.activeElement as HTMLElement | null
    if (e.shiftKey) {
      if (!active || active === first || !dialogRef.value?.contains(active)) {
        e.preventDefault()
        last.focus()
      }
    } else if (!active || active === last || !dialogRef.value?.contains(active)) {
      e.preventDefault()
      first.focus()
    }
  }
}

function lockScroll() {
  if (!import.meta.client || prevBodyOverflow !== null) return
  prevBodyOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'
}

function unlockScroll() {
  if (!import.meta.client || prevBodyOverflow === null) return
  document.body.style.overflow = prevBodyOverflow
  prevBodyOverflow = null
}

watch(isOpen, async (open) => {
  if (!import.meta.client) return
  if (open) {
    const active = document.activeElement
    if (active instanceof HTMLElement && active !== document.body && !dialogRef.value?.contains(active)) {
      lastTriggerEl = active
    }
    lockScroll()
    window.addEventListener('keydown', onKeyDown)
    await nextTick()
    closeBtnRef.value?.focus()
  } else {
    unlockScroll()
    window.removeEventListener('keydown', onKeyDown)
    const prevEl = lastTriggerEl
    lastTriggerEl = null
    if (prevEl) {
      await nextTick()
      if (prevEl.isConnected) {
        prevEl.focus()
      }
    }
  }
}, { immediate: true })

onBeforeUnmount(() => {
  if (!import.meta.client) return
  unlockScroll()
  window.removeEventListener('keydown', onKeyDown)
})
</script>

<style scoped>
.wlb-backdrop {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(9, 12, 17, 0.9);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.wlb-shell {
  width: min(1380px, 100%);
  max-height: calc(100dvh - 40px);
  background: #0d1118;
  border: 1px solid rgba(201, 162, 75, 0.42);
  border-radius: 6px;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  overflow: hidden;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.72);
}

.wlb-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  background: #111620;
  border-bottom: 1px solid rgba(236, 232, 223, 0.09);
}

.wlb-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.wlb-counter {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: #d8b460;
  padding: 2px 7px;
  border-radius: 3px;
  background: #090c11;
  border: 1px solid rgba(201, 162, 75, 0.36);
}

.wlb-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: #ece8df;
}

.wlb-icon-btn {
  width: 36px;
  height: 36px;
  border-radius: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #181f2c;
  border: 1px solid rgba(236, 232, 223, 0.14);
  color: #ece8df;
  cursor: pointer;
  flex-shrink: 0;
}

.wlb-icon-btn:hover {
  border-color: #c9a24b;
  color: #d8b460;
}

.wlb-stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px 52px;
  background: #090c11;
  min-height: 220px;
  overflow: hidden;
}

.wlb-img {
  max-width: 100%;
  max-height: calc(100dvh - 180px);
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 3px;
}

.wlb-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 40px;
  height: 48px;
  border-radius: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(17, 22, 32, 0.88);
  border: 1px solid rgba(201, 162, 75, 0.38);
  color: #ece8df;
  cursor: pointer;
}

.wlb-nav:hover {
  background: #181f2c;
  border-color: #d8b460;
  color: #d8b460;
}

.wlb-prev {
  left: 10px;
}

.wlb-next {
  right: 10px;
}

.wlb-foot {
  padding: 12px 16px;
  background: #111620;
  border-top: 1px solid rgba(236, 232, 223, 0.09);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.wlb-caption {
  margin: 0;
  font-size: 0.84rem;
  color: #ece8df;
  max-width: 68ch;
}

.wlb-credits {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  font-size: 0.78rem;
}

.wlb-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #72b8cc;
}

.wlb-link:hover {
  color: #d8b460;
}

.wlb-credit-text {
  color: #a3acba;
}

@media (max-width: 640px) {
  .wlb-backdrop {
    padding: 10px;
  }
  .wlb-stage {
    padding: 12px 44px;
  }
  .wlb-nav {
    width: 34px;
    height: 40px;
  }
}
</style>

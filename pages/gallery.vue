<template>
  <div ref="galleryRootRef">
    <PageHeader
      :crumb="t('gallery.crumb')"
      :title="t('gallery.title')"
      :lead="t('gallery.lead')"
      eyebrow="Community Chronicle"
      :bg-image="assetUrl('assets/img/old/bg-masthead.webp')"
    />

    <div class="w-[min(1180px,calc(100%-40px))] mx-auto py-10 grid gap-7">
      <!-- Top Action Bar -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="font-mono text-[0.84rem] text-mist tabular-nums">
          <span v-if="!loading || total > 0">
            {{ t('gallery.countLabel').replace('{count}', String(total)) }}
          </span>
          <span v-else class="text-muted">{{ t('gallery.refreshing') }}</span>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            class="btn-slate gal-action-btn"
            :disabled="loading"
            @click="loadPage(page)"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              :class="{ 'animate-spin': loading }"
              aria-hidden="true"
            >
              <path d="M21 12a9 9 0 1 1-2.64-6.36" />
              <polyline points="21 3 21 9 15 9" />
            </svg>
            <span>{{ loading ? t('gallery.refreshing') : t('gallery.refresh') }}</span>
          </button>

          <button
            type="button"
            class="btn-amber gal-action-btn"
            :aria-expanded="uploadOpen ? 'true' : 'false'"
            aria-controls="gallery-upload-panel"
            @click="toggleUploadPanel"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.1"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <template v-if="!uploadOpen">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </template>
              <template v-else>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </template>
            </svg>
            <span>{{ uploadOpen ? t('gallery.closeUpload') : t('gallery.openUpload') }}</span>
          </button>
        </div>
      </div>

      <!-- Collapsible Upload Panel (2 cols desktop, 1 col mobile) -->
      <section
        v-if="uploadOpen"
        id="gallery-upload-panel"
        class="chronicle-panel chronicle-panel-ornate p-5 sm:p-7 grid gap-5"
        aria-labelledby="gallery-upload-heading"
      >
        <div>
          <h2 id="gallery-upload-heading" class="font-display text-[clamp(1.15rem,1rem+0.7vw,1.45rem)] font-medium text-ivory">
            {{ t('gallery.uploadTitle') }}
          </h2>
          <p class="text-[0.88rem] text-mist mt-1 leading-relaxed">
            {{ t('gallery.uploadHint') }}
          </p>
        </div>

        <form class="grid gap-5" novalidate @submit.prevent="handleSubmit">
          <!-- Honeypot field (offscreen, not display:none) -->
          <div class="gal-honeypot" aria-hidden="true">
            <label for="gal-website">Website</label>
            <input
              id="gal-website"
              v-model="honeypot"
              type="text"
              name="website"
              tabindex="-1"
              autocomplete="off"
            />
          </div>

          <input
            ref="fileInputRef"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            class="sr-only"
            :aria-label="t('gallery.dropLabel')"
            @change="onFileChange"
          />

          <div class="grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] gap-5 items-start">
            <!-- Left: Dropzone & Preview -->
            <div class="grid gap-2.5 min-w-0">
              <div
                class="gal-dropzone"
                :class="{ 'is-dragover': isDragOver, 'has-file': !!converted }"
                role="button"
                tabindex="0"
                @click="triggerFilePicker"
                @keydown.enter.prevent="triggerFilePicker"
                @keydown.space.prevent="triggerFilePicker"
                @dragover.prevent="isDragOver = true"
                @dragleave.prevent="isDragOver = false"
                @drop.prevent="onFileDrop"
              >
                <div v-if="converting" class="grid justify-items-center gap-2 text-center py-8 px-4">
                  <svg class="animate-spin text-amber-light" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  </svg>
                  <p class="text-[0.88rem] text-ivory font-medium">{{ t('gallery.converting') }}</p>
                </div>

                <div v-else-if="converted" class="w-full grid gap-2.5">
                  <div class="aspect-video w-full overflow-hidden rounded-[4px] border border-[rgba(212,175,55,0.28)] bg-abyss">
                    <img
                      :src="converted.previewUrl"
                      :alt="t('gallery.photoAlt')"
                      class="w-full h-full object-cover"
                    />
                  </div>
                  <p class="text-[0.76rem] font-mono text-mist tabular-nums text-center m-0 break-words">
                    {{ convertedMetaText }}
                  </p>
                </div>

                <div v-else class="grid justify-items-center gap-2 text-center py-10 px-4">
                  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="text-amber-light" aria-hidden="true">
                    <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                    <circle cx="9" cy="9" r="2" />
                    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                  </svg>
                  <p class="text-[0.94rem] text-ivory font-semibold">{{ t('gallery.dropLabel') }}</p>
                  <p class="text-[0.8rem] text-muted">{{ t('gallery.dropSub') }}</p>
                </div>
              </div>

              <button
                v-if="converted"
                type="button"
                class="btn-slate gal-action-btn w-fit"
                :disabled="submitting || converting"
                @click="triggerFilePicker"
              >
                {{ t('gallery.changeFile') }}
              </button>
            </div>

            <!-- Right: Gamertag + Caption (no Platform toggle) -->
            <div class="grid gap-4 min-w-0">
              <div class="grid gap-1.5 min-w-0">
                <div class="flex items-center justify-between gap-2">
                  <label for="gal-gamertag" class="text-[0.84rem] font-semibold text-ivory">
                    {{ t('gallery.gamertagLabel') }}
                  </label>
                  <span class="font-mono text-[0.74rem] text-muted tabular-nums">
                    {{ gamertag.length }}/32
                  </span>
                </div>
                <input
                  id="gal-gamertag"
                  v-model="gamertag"
                  type="text"
                  minlength="2"
                  maxlength="32"
                  required
                  autocomplete="username"
                  class="gal-input"
                  :placeholder="t('gallery.gamertagPlaceholder')"
                />
              </div>

              <div class="grid gap-1.5 min-w-0">
                <div class="flex items-center justify-between gap-2">
                  <label for="gal-caption" class="text-[0.84rem] font-semibold text-ivory">
                    {{ t('gallery.captionLabel') }}
                  </label>
                  <span class="font-mono text-[0.74rem] text-muted tabular-nums">
                    {{ caption.length }}/200
                  </span>
                </div>
                <textarea
                  id="gal-caption"
                  v-model="caption"
                  rows="3"
                  minlength="3"
                  maxlength="200"
                  required
                  class="gal-input gal-textarea"
                  :placeholder="t('gallery.captionPlaceholder')"
                />
              </div>

              <p v-if="formError" class="gal-feedback is-error" role="alert">
                {{ formError }}
              </p>
              <p v-else-if="formSuccess" class="gal-feedback is-success" role="status">
                {{ formSuccess }}
              </p>

              <div class="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                <button
                  type="submit"
                  class="btn-amber gal-action-btn"
                  :disabled="!converted || submitting || converting"
                >
                  {{ submitting ? t('gallery.submitting') : t('gallery.submit') }}
                </button>
              </div>
            </div>
          </div>
        </form>
      </section>

      <!-- Loading Skeleton (matches 16:9 image + 2 text lines) -->
      <div v-if="loading && !items.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" aria-busy="true">
        <div v-for="n in 6" :key="n" class="chronicle-panel overflow-hidden flex flex-col">
          <div class="aspect-video animate-pulse bg-surface/80" />
          <div class="p-4 grid gap-2 bg-[#0D1A2B]/80">
            <div class="h-3.5 w-1/3 rounded-[3px] animate-pulse bg-surface" />
            <div class="h-3 w-full rounded-[3px] animate-pulse bg-surface/70" />
            <div class="h-3 w-2/3 rounded-[3px] animate-pulse bg-surface/70" />
          </div>
        </div>
      </div>

      <!-- Error State -->
      <div
        v-else-if="error && !items.length"
        class="chronicle-panel chronicle-panel-ornate p-8 text-center grid justify-items-center gap-4"
      >
        <p class="text-ivory font-semibold">{{ t('gallery.errorTitle') }}</p>
        <p class="text-mist text-[0.9rem] max-w-[460px]">{{ t('gallery.errorBody') }}</p>
        <button type="button" class="btn-amber" @click="loadPage(page)">
          {{ t('gallery.retry') }}
        </button>
      </div>

      <!-- Honest Empty State -->
      <div
        v-else-if="!loading && !items.length"
        class="chronicle-panel chronicle-panel-ornate p-10 text-center grid justify-items-center gap-3.5"
      >
        <p class="font-display text-[1.18rem] text-ivory font-medium">{{ t('gallery.emptyTitle') }}</p>
        <p class="text-mist text-[0.92rem] max-w-[460px] leading-relaxed">{{ t('gallery.emptyBody') }}</p>
        <button type="button" class="btn-amber mt-1" @click="uploadOpen = true">
          {{ t('gallery.openUpload') }}
        </button>
      </div>

      <!-- Photo Grid (3 cols desktop, 2 tablet, 1 mobile) -->
      <section v-else ref="gridTopRef" class="grid gap-6">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <button
            v-for="(item, idx) in items"
            :key="item.id"
            type="button"
            class="gal-card chronicle-panel text-left group"
            @click="openLightbox(idx)"
          >
            <div class="relative aspect-video w-full overflow-hidden bg-abyss">
              <img
                :src="resolveMediaUrl(item.thumb_url)"
                :alt="photoAltText(item)"
                :width="item.width"
                :height="item.height"
                loading="lazy"
                decoding="async"
                referrerpolicy="no-referrer"
                class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <span class="gal-zoom-hint" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="15 3 21 3 21 9" />
                  <polyline points="9 21 3 21 3 15" />
                  <line x1="21" y1="3" x2="14" y2="10" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </svg>
              </span>
            </div>

            <div class="gal-card-meta">
              <div class="gal-card-author truncate">
                {{ item.author }}
              </div>
              <p class="gal-card-caption line-clamp-2 break-words m-0">
                {{ item.title }}
              </p>
            </div>
          </button>
        </div>

        <!-- Pagination Bar -->
        <nav class="gal-pagination chronicle-panel" :aria-label="t('gallery.paginationAria')">
          <p class="font-mono text-[0.82rem] text-mist tabular-nums m-0" aria-live="polite">
            {{ paginationSummary }}
          </p>
          <div class="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              class="btn-slate gal-page-btn"
              :disabled="page <= 1 || loading"
              :aria-label="t('gallery.prevPage')"
              @click="loadPage(page - 1, true)"
            >
              <NavIcon name="chevron-left" :size="16" />
            </button>
            <span class="font-mono text-[0.84rem] font-semibold text-ivory min-w-[56px] text-center tabular-nums" aria-live="polite">
              {{ page }} / {{ totalPages }}
            </span>
            <button
              type="button"
              class="btn-slate gal-page-btn"
              :disabled="page >= totalPages || loading"
              :aria-label="t('gallery.nextPage')"
              @click="loadPage(page + 1, true)"
            >
              <NavIcon name="chevron-right" :size="16" />
            </button>
          </div>
        </nav>
      </section>
    </div>

    <!-- Lightbox Modal (full image + full gamertag & caption, no platform badge) -->
    <Transition name="lb-fade">
      <div
        v-if="activePhoto"
        class="gal-lightbox"
        role="dialog"
        aria-modal="true"
        :aria-label="t('gallery.lightboxAria')"
        @click.self="closeLightbox"
      >
        <div class="gal-lightbox-panel chronicle-panel chronicle-panel-ornate">
          <div class="flex items-center justify-between gap-3 px-4 py-3 border-b border-[rgba(212,175,55,0.18)]">
            <span class="font-mono text-[0.82rem] text-mist tabular-nums">
              {{ (activeIndex ?? 0) + 1 }} / {{ items.length }}
            </span>
            <button
              ref="lightboxCloseRef"
              type="button"
              class="btn-slate gal-page-btn shrink-0"
              :aria-label="t('gallery.closeLightbox')"
              @click="closeLightbox"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div class="gal-lightbox-stage bg-abyss">
            <img
              :src="resolveMediaUrl(activePhoto.full_url)"
              :alt="photoAltText(activePhoto)"
              :width="activePhoto.width"
              :height="activePhoto.height"
              decoding="async"
              referrerpolicy="no-referrer"
              class="gal-lightbox-img"
            />
          </div>

          <div class="px-4 py-3.5 border-t border-[rgba(212,175,55,0.18)] bg-navy/60 grid gap-1 min-w-0">
            <div class="text-[0.88rem] font-semibold text-amber-light break-words">
              {{ activePhoto.author }}
            </div>
            <p class="text-[0.92rem] text-ivory leading-relaxed break-words whitespace-pre-line m-0">
              {{ activePhoto.title }}
            </p>
          </div>

          <div v-if="items.length > 1" class="flex items-center justify-between gap-3 px-4 py-3 border-t border-[rgba(212,175,55,0.18)]">
            <button
              type="button"
              class="btn-slate gal-page-btn"
              :aria-label="t('gallery.prevPhoto')"
              @click="stepLightbox(-1)"
            >
              <NavIcon name="chevron-left" :size="16" />
            </button>
            <button
              type="button"
              class="btn-slate gal-page-btn"
              :aria-label="t('gallery.nextPhoto')"
              @click="stepLightbox(1)"
            >
              <NavIcon name="chevron-right" :size="16" />
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import {
  GALLERY_PAGE_LIMIT,
  convertImageToWebP,
  formatGallerySize,
  type ConvertedGalleryImages,
  type GalleryPhoto
} from '~/composables/useGallery'

const { t } = useI18n()
const { assetUrl } = useAssetUrl()
const { showToast } = useToast()
const {
  items,
  page,
  total,
  totalPages,
  loading,
  error,
  resolveMediaUrl,
  fetchPhotos,
  uploadPhoto
} = useGallery()

useHead({
  title: 'Gallery: AMORFATI',
  meta: [
    {
      name: 'description',
      content: 'Community screenshot gallery for AMORFATI players.'
    }
  ]
})

const galleryRootRef = ref<HTMLElement | null>(null)
const gridTopRef = ref<HTMLElement | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)
const lightboxCloseRef = ref<HTMLButtonElement | null>(null)
useChronicleMotion(galleryRootRef)

const uploadOpen = ref(false)
const isDragOver = ref(false)
const converting = ref(false)
const submitting = ref(false)
const converted = ref<ConvertedGalleryImages | null>(null)
const gamertag = ref('')
const caption = ref('')
const honeypot = ref('')
const formError = ref('')
const formSuccess = ref('')

const activeIndex = ref<number | null>(null)
let lastFocusedEl: HTMLElement | null = null

const activePhoto = computed(() =>
  activeIndex.value !== null ? (items.value[activeIndex.value] || null) : null
)

const convertedMetaText = computed(() => {
  if (!converted.value) return ''
  return t('gallery.convertedMeta')
    .replace('{orig}', formatGallerySize(converted.value.originalBytes))
    .replace('{full}', formatGallerySize(converted.value.bytesFull))
    .replace('{w}', String(converted.value.width))
    .replace('{h}', String(converted.value.height))
    .replace('{thumb}', formatGallerySize(converted.value.bytesThumb))
})

const paginationSummary = computed(() => {
  const start = total.value === 0 ? 0 : (page.value - 1) * GALLERY_PAGE_LIMIT + 1
  const end = Math.min(page.value * GALLERY_PAGE_LIMIT, total.value)
  return t('gallery.showingRange')
    .replace('{start}', String(start))
    .replace('{end}', String(end))
    .replace('{total}', String(total.value))
})

function photoAltText(item: GalleryPhoto): string {
  const cap = (item.title || '').trim()
  const auth = (item.author || '').trim()
  if (cap && auth) return `${cap} (${auth})`
  return cap || auth || t('gallery.photoAlt')
}

function revokeConvertedPreview() {
  if (converted.value?.previewUrl) {
    URL.revokeObjectURL(converted.value.previewUrl)
  }
  converted.value = null
}

function toggleUploadPanel() {
  uploadOpen.value = !uploadOpen.value
  formError.value = ''
  formSuccess.value = ''
}

function triggerFilePicker() {
  fileInputRef.value?.click()
}

async function processSelectedFile(file?: File) {
  if (!file) return
  formError.value = ''
  formSuccess.value = ''
  revokeConvertedPreview()
  converting.value = true
  try {
    converted.value = await convertImageToWebP(file)
  } catch (err: any) {
    if (err?.message === 'gif_not_allowed') formError.value = t('gallery.errGifNotAllowed')
    else if (err?.message === 'file_too_large') formError.value = t('gallery.errFileTooLarge')
    else if (err?.message === 'webp_unsupported') formError.value = t('gallery.errWebpUnsupported')
    else if (err?.message === 'size_limit_exceeded') formError.value = t('gallery.errSizeLimit')
    else formError.value = t('gallery.errInvalidImage')
  } finally {
    converting.value = false
  }
}

function onFileChange(ev: Event) {
  const input = ev.target as HTMLInputElement
  const file = input.files?.[0]
  processSelectedFile(file)
  input.value = ''
}

function onFileDrop(ev: DragEvent) {
  isDragOver.value = false
  const file = ev.dataTransfer?.files?.[0]
  processSelectedFile(file)
}

function mapUploadError(err: any): string {
  const status = err?.status
  const serverMsg = typeof err?.message === 'string' && !err.message.startsWith('HTTP ')
    ? err.message
    : ''
  if (status === 400) return serverMsg || t('gallery.errHttp400')
  if (status === 413) return serverMsg || t('gallery.errHttp413')
  if (status === 415) return serverMsg || t('gallery.errHttp415')
  if (status === 429) return serverMsg || t('gallery.errHttp429')
  if (status === 500) return serverMsg || t('gallery.errHttp500')
  return t('gallery.errNetwork')
}

async function handleSubmit() {
  formError.value = ''
  formSuccess.value = ''

  if (!converted.value) {
    formError.value = t('gallery.errNoFile')
    return
  }
  const authorTrimmed = gamertag.value.trim()
  if (authorTrimmed.length < 2 || authorTrimmed.length > 32) {
    formError.value = t('gallery.errGamertag')
    return
  }
  const titleTrimmed = caption.value.trim()
  if (titleTrimmed.length < 3 || titleTrimmed.length > 200) {
    formError.value = t('gallery.errCaption')
    return
  }

  submitting.value = true
  try {
    const res = await uploadPhoto({
      thumbBlob: converted.value.thumbBlob,
      fullBlob: converted.value.fullBlob,
      author: authorTrimmed,
      title: titleTrimmed,
      width: converted.value.width,
      height: converted.value.height,
      website: honeypot.value
    })
    revokeConvertedPreview()
    gamertag.value = ''
    caption.value = ''
    honeypot.value = ''
    uploadOpen.value = false
    const msg = res.status === 'pending'
      ? t('gallery.uploadSuccessPending')
      : t('gallery.uploadSuccessApproved')
    formSuccess.value = msg
    showToast(msg)
    await fetchPhotos(1)
  } catch (err: any) {
    formError.value = mapUploadError(err)
  } finally {
    submitting.value = false
  }
}

async function loadPage(target: number, scrollIfNeeded = false) {
  await fetchPhotos(target)
  if (!scrollIfNeeded || !import.meta.client) return
  nextTick(() => {
    const el = gridTopRef.value
    if (!el) return
    const rect = el.getBoundingClientRect()
    const navOffset = 88
    if (rect.top < navOffset) {
      const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      window.scrollTo({
        top: Math.max(0, window.scrollY + rect.top - navOffset),
        behavior: prefersReduced ? 'auto' : 'smooth'
      })
    }
  })
}

function openLightbox(idx: number) {
  if (import.meta.client) {
    lastFocusedEl = document.activeElement as HTMLElement | null
  }
  activeIndex.value = idx
}

function closeLightbox() {
  activeIndex.value = null
  if (lastFocusedEl) {
    nextTick(() => lastFocusedEl?.focus())
  }
}

function stepLightbox(delta: number) {
  if (activeIndex.value === null || !items.value.length) return
  activeIndex.value = (activeIndex.value + delta + items.value.length) % items.value.length
}

function onKeydown(ev: KeyboardEvent) {
  if (activeIndex.value === null) return
  if (ev.key === 'Escape') closeLightbox()
  else if (ev.key === 'ArrowRight') stepLightbox(1)
  else if (ev.key === 'ArrowLeft') stepLightbox(-1)
}

watch(activeIndex, (idx) => {
  if (!import.meta.client) return
  document.body.style.overflow = idx !== null ? 'hidden' : ''
  if (idx !== null) {
    nextTick(() => lightboxCloseRef.value?.focus())
  }
})

onMounted(() => {
  fetchPhotos(1)
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  revokeConvertedPreview()
  if (import.meta.client) {
    window.removeEventListener('keydown', onKeydown)
    document.body.style.overflow = ''
  }
})
</script>

<style scoped>
.gal-action-btn {
  min-height: 44px;
  padding: 0 16px;
  font-size: 0.86rem;
}

.gal-action-btn:disabled {
  cursor: not-allowed;
  opacity: 0.65;
  filter: none;
  transform: none;
}

.gal-honeypot {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
}

.gal-dropzone {
  border: 1.5px dashed rgba(212, 175, 55, 0.34);
  border-radius: 6px;
  padding: 14px;
  background: rgba(7, 13, 23, 0.56);
  cursor: pointer;
  transition: border-color 160ms var(--ease-tide), background-color 160ms var(--ease-tide);
}
.gal-dropzone:hover,
.gal-dropzone.is-dragover {
  border-color: var(--gold-light);
  background: rgba(14, 27, 43, 0.72);
}
.gal-dropzone:focus-visible {
  outline: 2px solid var(--gold-bright);
  outline-offset: 2px;
}

.gal-input {
  width: 100%;
  min-height: 44px;
  padding: 10px 14px;
  border-radius: 5px;
  border: 1px solid rgba(212, 175, 55, 0.28);
  background: rgba(7, 13, 23, 0.8);
  color: var(--text-primary);
  font-size: 0.92rem;
  transition: border-color 150ms var(--ease-tide), box-shadow 150ms var(--ease-tide);
}
.gal-input::placeholder {
  color: var(--text-muted);
}
.gal-input:focus {
  outline: none;
  border-color: var(--gold-light);
  box-shadow: 0 0 0 2px rgba(212, 175, 55, 0.18);
}

.gal-textarea {
  min-height: 96px;
  resize: vertical;
  line-height: 1.5;
}

.gal-feedback {
  margin: 0;
  font-size: 0.86rem;
  line-height: 1.45;
  padding: 10px 12px;
  border-radius: 4px;
}
.gal-feedback.is-error {
  color: var(--text-primary);
  border: 1px solid rgba(248, 113, 113, 0.45);
  background: rgba(127, 29, 29, 0.25);
}
.gal-feedback.is-success {
  color: var(--gold-bright);
  border: 1px solid rgba(212, 175, 55, 0.45);
  background: rgba(212, 175, 55, 0.12);
}

.gal-card {
  appearance: none;
  padding: 0;
  overflow: hidden;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  transition: transform 200ms var(--ease-tide), border-color 200ms var(--ease-tide), box-shadow 200ms var(--ease-tide);
}
.gal-card:hover {
  transform: translateY(-2px);
  border-color: rgba(230, 194, 122, 0.6);
}
.gal-card:focus-visible {
  outline: 2px solid var(--gold-bright);
  outline-offset: 2px;
}

.gal-card-meta {
  display: grid;
  gap: 4px;
  padding: 12px 14px;
  min-width: 0;
  flex: 1;
  background: rgba(14, 27, 43, 0.65);
  border-top: 1px solid rgba(212, 175, 55, 0.16);
}

.gal-card-author {
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--gold-light);
  line-height: 1.3;
}

.gal-card-caption {
  font-size: 0.86rem;
  line-height: 1.45;
  color: var(--text-primary);
}

.gal-zoom-hint {
  position: absolute;
  right: 10px;
  bottom: 10px;
  width: 32px;
  height: 32px;
  border-radius: 5px;
  display: grid;
  place-items: center;
  color: var(--gold-bright);
  background: rgba(7, 13, 23, 0.72);
  border: 1px solid rgba(212, 175, 55, 0.45);
  opacity: 0;
  transition: opacity 180ms var(--ease-tide);
  pointer-events: none;
}
.gal-card:hover .gal-zoom-hint,
.gal-card:focus-visible .gal-zoom-hint {
  opacity: 1;
}

.gal-pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 16px;
  padding: 12px 16px;
}

.gal-page-btn {
  min-width: 44px;
  min-height: 44px;
  padding: 0 10px;
}
.gal-page-btn:disabled {
  cursor: not-allowed;
  color: var(--text-mist);
  border-color: rgba(148, 174, 200, 0.18);
  filter: none;
  transform: none;
}

.gal-lightbox {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(4, 8, 15, 0.88);
  backdrop-filter: blur(8px);
}
.gal-lightbox-panel {
  width: min(1040px, 100%);
  max-height: calc(100dvh - 32px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.gal-lightbox-stage {
  display: grid;
  place-items: center;
  overflow: hidden;
  min-height: 200px;
  max-height: calc(100dvh - 260px);
}
.gal-lightbox-img {
  max-width: 100%;
  max-height: calc(100dvh - 260px);
  width: auto;
  height: auto;
  object-fit: contain;
}

.lb-fade-enter-active,
.lb-fade-leave-active {
  transition: opacity 180ms var(--ease-tide);
}
.lb-fade-enter-from,
.lb-fade-leave-to {
  opacity: 0;
}

@media (max-width: 639px) {
  .gal-pagination {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
}
</style>

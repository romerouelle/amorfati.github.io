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

      <!-- Collapsible Upload Panel -->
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

          <div class="grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] gap-5 items-start">
            <!-- File Drop / Preview Zone -->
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
                <input
                  ref="fileInputRef"
                  type="file"
                  accept="image/*"
                  class="sr-only"
                  :aria-label="t('gallery.dropLabel')"
                  @change="onFileChange"
                />

                <div v-if="converting" class="grid justify-items-center gap-2 text-center py-6 px-4">
                  <svg class="animate-spin text-amber-light" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  </svg>
                  <p class="text-[0.88rem] text-ivory font-medium">{{ t('gallery.converting') }}</p>
                </div>

                <div v-else-if="converted" class="w-full grid gap-2.5">
                  <div class="aspect-[16/10] w-full overflow-hidden rounded-[4px] border border-[rgba(212,175,55,0.28)] bg-abyss">
                    <img
                      :src="converted.previewUrl"
                      alt=""
                      class="w-full h-full object-cover"
                    />
                  </div>
                  <div class="flex flex-wrap items-center justify-between gap-2 text-[0.78rem] font-mono text-mist">
                    <span class="tabular-nums">{{ convertedMetaText }}</span>
                    <span class="text-amber-light font-semibold">{{ t('gallery.changeFile') }}</span>
                  </div>
                </div>

                <div v-else class="grid justify-items-center gap-2 text-center py-8 px-4">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="text-amber-light" aria-hidden="true">
                    <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                    <circle cx="9" cy="9" r="2" />
                    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                  </svg>
                  <p class="text-[0.92rem] text-ivory font-semibold">{{ t('gallery.dropLabel') }}</p>
                  <p class="text-[0.78rem] text-muted">{{ t('gallery.dropSub') }}</p>
                </div>
              </div>
            </div>

            <!-- Metadata Fields -->
            <div class="grid gap-4 min-w-0">
              <div class="grid gap-1.5">
                <div class="flex items-center justify-between gap-2">
                  <label for="gal-title" class="text-[0.84rem] font-semibold text-ivory">
                    {{ t('gallery.fieldTitle') }}
                  </label>
                  <span class="font-mono text-[0.74rem] text-muted tabular-nums">
                    {{ titleInput.length }}/80
                  </span>
                </div>
                <input
                  id="gal-title"
                  v-model="titleInput"
                  type="text"
                  minlength="3"
                  maxlength="80"
                  required
                  class="gal-input"
                  :placeholder="t('gallery.titlePlaceholder')"
                />
              </div>

              <div class="grid gap-1.5">
                <div class="flex items-center justify-between gap-2">
                  <label for="gal-author" class="text-[0.84rem] font-semibold text-ivory">
                    {{ t('gallery.fieldAuthor') }}
                  </label>
                  <span class="font-mono text-[0.74rem] text-muted tabular-nums">
                    {{ authorInput.length }}/32
                  </span>
                </div>
                <input
                  id="gal-author"
                  v-model="authorInput"
                  type="text"
                  maxlength="32"
                  class="gal-input"
                  :placeholder="t('gallery.authorPlaceholder')"
                />
              </div>

              <div class="grid gap-1.5">
                <span class="text-[0.84rem] font-semibold text-ivory">
                  {{ t('gallery.fieldPlatform') }}
                </span>
                <div class="inline-flex rounded-[6px] border border-[rgba(212,175,55,0.28)] bg-abyss p-1 gap-1 w-fit" role="group" :aria-label="t('gallery.fieldPlatform')">
                  <button
                    type="button"
                    class="gal-pf-btn"
                    :class="{ active: platformInput === 'java' }"
                    :aria-pressed="platformInput === 'java'"
                    @click="platformInput = 'java'"
                  >
                    Java
                  </button>
                  <button
                    type="button"
                    class="gal-pf-btn"
                    :class="{ active: platformInput === 'bedrock' }"
                    :aria-pressed="platformInput === 'bedrock'"
                    @click="platformInput = 'bedrock'"
                  >
                    Bedrock
                  </button>
                </div>
              </div>

              <p v-if="formError" class="gal-feedback is-error" role="alert">
                {{ formError }}
              </p>
              <p v-else-if="formSuccess" class="gal-feedback is-success" role="status">
                {{ formSuccess }}
              </p>

              <div class="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  class="btn-amber"
                  :disabled="submitting || converting"
                >
                  {{ submitting ? t('gallery.submitting') : t('gallery.submit') }}
                </button>
              </div>
            </div>
          </div>
        </form>
      </section>

      <!-- Loading Skeleton -->
      <div v-if="loading && !items.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" aria-busy="true">
        <div v-for="n in 6" :key="n" class="chronicle-panel overflow-hidden">
          <div class="aspect-[16/10] animate-pulse bg-surface/80" />
          <div class="p-4 grid gap-2">
            <div class="h-4 w-3/4 rounded-[3px] animate-pulse bg-surface" />
            <div class="h-3 w-1/2 rounded-[3px] animate-pulse bg-surface/70" />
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

      <!-- Photo Grid -->
      <section v-else ref="gridTopRef" class="grid gap-6">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <button
            v-for="(item, idx) in items"
            :key="item.id"
            type="button"
            class="gal-card chronicle-panel chronicle-panel-ornate text-left group"
            @click="openLightbox(idx)"
          >
            <div class="aspect-[16/10] w-full overflow-hidden bg-abyss">
              <img
                :src="resolveMediaUrl(item.thumb_url)"
                :alt="item.title"
                :width="item.width"
                :height="item.height"
                loading="lazy"
                decoding="async"
                referrerpolicy="no-referrer"
                class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>

            <div class="p-4 grid gap-2 min-w-0">
              <h2 class="text-[0.98rem] font-semibold text-ivory leading-snug truncate">
                {{ item.title }}
              </h2>
              <div class="flex flex-wrap items-center justify-between gap-2 text-[0.78rem] text-mist">
                <span class="truncate min-w-0">
                  {{ t('gallery.byAuthor') }} <strong class="text-ivory font-semibold">{{ item.author || t('gallery.authorPlaceholder') }}</strong>
                </span>
                <div class="flex items-center gap-2 shrink-0">
                  <span class="gal-pf-badge" :class="item.platform === 'bedrock' ? 'is-bedrock' : 'is-java'">
                    {{ item.platform === 'bedrock' ? 'BE' : 'Java' }}
                  </span>
                  <span v-if="item.created_at" class="font-mono text-[0.72rem] text-muted tabular-nums">
                    {{ formatGalleryDate(item.created_at, isEn) }}
                  </span>
                </div>
              </div>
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

    <!-- Accessible Lightbox Modal -->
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
            <div class="min-w-0">
              <div class="font-semibold text-ivory text-[0.98rem] truncate">{{ activePhoto.title }}</div>
              <div class="text-[0.78rem] text-mist font-mono flex flex-wrap items-center gap-2 mt-0.5 tabular-nums">
                <span>{{ t('gallery.byAuthor') }} {{ activePhoto.author || t('gallery.authorPlaceholder') }}</span>
                <span class="gal-pf-badge" :class="activePhoto.platform === 'bedrock' ? 'is-bedrock' : 'is-java'">
                  {{ activePhoto.platform === 'bedrock' ? 'BE' : 'Java' }}
                </span>
                <span>{{ activePhoto.width }}×{{ activePhoto.height }}</span>
                <span>{{ formatKiB(activePhoto.bytes_full) }}</span>
              </div>
            </div>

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
              :alt="activePhoto.title"
              :width="activePhoto.width"
              :height="activePhoto.height"
              decoding="async"
              referrerpolicy="no-referrer"
              class="gal-lightbox-img"
            />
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
            <span class="font-mono text-[0.8rem] text-mist tabular-nums">
              {{ (activeIndex ?? 0) + 1 }} / {{ items.length }}
            </span>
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
  formatGalleryDate,
  formatKiB,
  type ConvertedGalleryImages
} from '~/composables/useGallery'

const { t, isEn } = useI18n()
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
      content: 'Community screenshot gallery for AMORFATI Java and Bedrock players.'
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
const titleInput = ref('')
const authorInput = ref('')
const platformInput = ref<'java' | 'bedrock'>('java')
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
    .replace('{w}', String(converted.value.width))
    .replace('{h}', String(converted.value.height))
    .replace('{thumb}', formatKiB(converted.value.bytesThumb))
    .replace('{full}', formatKiB(converted.value.bytesFull))
})

const paginationSummary = computed(() => {
  const start = total.value === 0 ? 0 : (page.value - 1) * GALLERY_PAGE_LIMIT + 1
  const end = Math.min(page.value * GALLERY_PAGE_LIMIT, total.value)
  return t('gallery.showingRange')
    .replace('{start}', String(start))
    .replace('{end}', String(end))
    .replace('{total}', String(total.value))
})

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
    if (err?.message === 'webp_unsupported') formError.value = t('gallery.errWebpUnsupported')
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
  if (status === 400) return t('gallery.errHttp400')
  if (status === 413) return t('gallery.errHttp413')
  if (status === 415) return t('gallery.errHttp415')
  if (status === 429) return t('gallery.errHttp429')
  if (status === 500) return t('gallery.errHttp500')
  return t('gallery.errNetwork')
}

async function handleSubmit() {
  formError.value = ''
  formSuccess.value = ''

  if (!converted.value) {
    formError.value = t('gallery.errNoFile')
    return
  }
  const titleTrimmed = titleInput.value.trim()
  if (titleTrimmed.length < 3 || titleTrimmed.length > 80) {
    formError.value = t('gallery.errTitleLength')
    return
  }
  const authorTrimmed = authorInput.value.trim()
  if (authorTrimmed.length > 32) {
    formError.value = t('gallery.errAuthorLength')
    return
  }

  submitting.value = true
  try {
    const res = await uploadPhoto({
      thumbBlob: converted.value.thumbBlob,
      fullBlob: converted.value.fullBlob,
      title: titleTrimmed,
      author: authorTrimmed,
      platform: platformInput.value,
      width: converted.value.width,
      height: converted.value.height,
      website: honeypot.value
    })
    revokeConvertedPreview()
    titleInput.value = ''
    authorInput.value = ''
    honeypot.value = ''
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

.gal-pf-btn {
  appearance: none;
  border: 0;
  border-radius: 4px;
  padding: 6px 14px;
  min-height: 36px;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-muted);
  background: transparent;
  cursor: pointer;
  transition: color 140ms var(--ease-tide), background-color 140ms var(--ease-tide);
}
.gal-pf-btn:hover {
  color: var(--text-primary);
}
.gal-pf-btn.active {
  color: var(--gold-bright);
  background: rgba(212, 175, 55, 0.18);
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

.gal-pf-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 6px;
  border-radius: 3px;
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 600;
  letter-spacing: 0.06em;
}
.gal-pf-badge.is-bedrock {
  color: var(--tide-mist);
  border: 1px solid rgba(126, 182, 204, 0.4);
  background: rgba(29, 58, 79, 0.45);
}
.gal-pf-badge.is-java {
  color: var(--gold-light);
  border: 1px solid rgba(212, 175, 55, 0.3);
  background: rgba(212, 175, 55, 0.1);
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
  min-height: 220px;
  max-height: calc(100dvh - 180px);
}
.gal-lightbox-img {
  max-width: 100%;
  max-height: calc(100dvh - 180px);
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

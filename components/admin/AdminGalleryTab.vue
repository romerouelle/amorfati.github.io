<template>
  <div class="gal-wrap">
    <!-- Search Toolbar -->
    <section class="gal-toolbar" aria-label="Pencarian galeri">
      <div class="gal-search-box">
        <svg
          class="gal-search-icon"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          v-model="searchInput"
          type="search"
          class="gal-search-input"
          placeholder="Cari gamertag atau keterangan..."
          aria-label="Cari foto galeri"
          autocomplete="off"
          enterkeyhint="search"
        />
        <button
          v-if="searchInput"
          type="button"
          class="gal-search-clear"
          aria-label="Hapus pencarian"
          @click="clearSearch"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <p class="gal-result-meta" aria-live="polite">
        {{ total }} foto ditemukan
      </p>
    </section>

    <!-- Skeleton Loading -->
    <section v-if="loading && !items.length" class="gal-grid" aria-busy="true">
      <div v-for="n in 6" :key="n" class="gal-skeleton" />
    </section>

    <!-- Error State -->
    <section v-else-if="fetchError" class="gal-state">
      <p class="gal-state-title">Gagal memuat galeri screenshot</p>
      <p class="gal-state-desc">{{ fetchError }}</p>
      <button type="button" class="gal-btn gal-btn-gold" @click="fetchPhotos">
        Coba Lagi
      </button>
    </section>

    <!-- Empty State -->
    <section v-else-if="!loading && !items.length" class="gal-state">
      <p class="gal-state-title">Tidak ada foto yang cocok</p>
      <p class="gal-state-desc">
        Coba bersihkan kata kunci pencarian atau tunggu kiriman baru dari pemain.
      </p>
    </section>

    <!-- 3-Column Gallery Grid -->
    <section v-else class="gal-grid" aria-label="Daftar foto galeri">
      <article v-for="item in items" :key="item.id" class="gal-card">
        <button
          type="button"
          class="gal-thumb-btn"
          :aria-label="`Perbesar foto dari ${item.author}`"
          @click="openLightbox(item)"
        >
          <img
            v-if="isSafeGalleryImageUrl(item.thumb_url)"
            :src="item.thumb_url"
            :alt="`Screenshot oleh ${item.author}`"
            width="640"
            height="360"
            loading="lazy"
            decoding="async"
            class="gal-thumb-img"
          />
          <span v-else class="gal-thumb-fallback">URL gambar tidak valid</span>
        </button>

        <div class="gal-card-body">
          <div class="gal-meta-top">
            <h2 class="gal-author">{{ item.author }}</h2>
            <p class="gal-submeta">
              <span>{{ formatDate(item.created_at) }}</span>
              <span>#{{ shortId(item.id) }}</span>
            </p>
          </div>

          <p class="gal-caption">{{ item.title }}</p>
          <p class="gal-dims">
            {{ item.width }}x{{ item.height }} px • {{ formatKb(item.bytes_full) }}
          </p>
        </div>

        <div class="gal-card-foot">
          <button
            type="button"
            class="gal-btn gal-btn-slate gal-btn-sm"
            @click="openEdit(item)"
          >
            Edit
          </button>
          <button
            type="button"
            class="gal-btn gal-btn-danger gal-btn-sm"
            @click="openDelete(item)"
          >
            Hapus
          </button>
        </div>
      </article>
    </section>

    <!-- Pagination -->
    <nav
      v-if="total > 0 && !fetchError"
      class="gal-pagination"
      aria-label="Navigasi halaman galeri"
    >
      <p class="gal-page-summary">
        Menampilkan {{ rangeStart }}-{{ rangeEnd }} dari {{ total }} foto
      </p>
      <div class="gal-page-controls">
        <button
          type="button"
          class="gal-btn gal-btn-slate gal-btn-icon"
          :disabled="page <= 1 || loading"
          aria-label="Halaman sebelumnya"
          @click="goToPage(page - 1)"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <span class="gal-page-indicator">{{ page }} / {{ totalPages }}</span>
        <button
          type="button"
          class="gal-btn gal-btn-slate gal-btn-icon"
          :disabled="page >= totalPages || loading"
          aria-label="Halaman berikutnya"
          @click="goToPage(page + 1)"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </nav>

    <!-- Edit Photo Modal -->
    <AdminDialog
      :open="Boolean(editingItem)"
      title="Edit Foto Galeri"
      :busy="savingEdit"
      @close="closeEdit"
    >
      <form id="gal-edit-form" class="gal-modal-form" novalidate @submit.prevent="submitEdit">
        <div v-if="editingItem && isSafeGalleryImageUrl(editingItem.thumb_url)" class="gal-modal-preview">
          <img
            :src="editingItem.thumb_url"
            :alt="`Pratinjau foto ${editingItem.author}`"
            class="gal-modal-img"
          />
        </div>

        <div class="gal-field">
          <div class="gal-field-head">
            <label for="gal-edit-author" class="gal-label">Gamertag</label>
            <span class="gal-counter">{{ editAuthor.length }}/32</span>
          </div>
          <input
            id="gal-edit-author"
            v-model="editAuthor"
            type="text"
            maxlength="32"
            class="gal-input"
            placeholder="Contoh: Smartsky atau .NamaPemain"
            required
          />
        </div>

        <div class="gal-field">
          <div class="gal-field-head">
            <label for="gal-edit-title" class="gal-label">Keterangan</label>
            <span class="gal-counter">{{ editTitle.length }}/200</span>
          </div>
          <textarea
            id="gal-edit-title"
            v-model="editTitle"
            rows="4"
            maxlength="200"
            class="gal-textarea"
            placeholder="Tulis keterangan screenshot (3-200 karakter)"
            required
          />
        </div>

        <p v-if="editError" class="gal-form-error" role="alert">{{ editError }}</p>
      </form>

      <template #footer>
        <button
          type="button"
          class="gal-btn gal-btn-slate"
          :disabled="savingEdit"
          @click="closeEdit"
        >
          Batal
        </button>
        <button
          type="submit"
          form="gal-edit-form"
          class="gal-btn gal-btn-gold"
          :disabled="savingEdit"
        >
          {{ savingEdit ? 'Menyimpan...' : 'Simpan Perubahan' }}
        </button>
      </template>
    </AdminDialog>

    <!-- Delete Photo Confirmation Modal -->
    <AdminDialog
      :open="Boolean(deletingItem)"
      title="Hapus Foto Permanen"
      :busy="deleting"
      @close="closeDelete"
    >
      <div v-if="deletingItem" class="gal-delete-content">
        <div v-if="isSafeGalleryImageUrl(deletingItem.thumb_url)" class="gal-modal-preview">
          <img
            :src="deletingItem.thumb_url"
            :alt="`Foto yang akan dihapus: ${deletingItem.author}`"
            class="gal-modal-img"
          />
        </div>

        <p class="gal-delete-meta">
          <strong>{{ deletingItem.author }}</strong> • #{{ shortId(deletingItem.id) }}
        </p>
        <p class="gal-delete-caption">{{ deletingItem.title }}</p>
        <p class="gal-delete-warn">
          Foto dan file WebP-nya akan dihapus permanen dari database D1. URL lama yang sempat terbuka mungkin masih tersimpan sementara di cache CDN.
        </p>
        <p v-if="deleteError" class="gal-form-error" role="alert">{{ deleteError }}</p>
      </div>

      <template #footer>
        <button
          type="button"
          class="gal-btn gal-btn-slate"
          :disabled="deleting"
          @click="closeDelete"
        >
          Batal
        </button>
        <button
          type="button"
          class="gal-btn gal-btn-danger-solid"
          :disabled="deleting"
          @click="confirmDelete"
        >
          {{ deleting ? 'Menghapus...' : 'Hapus Permanen' }}
        </button>
      </template>
    </AdminDialog>

    <!-- Lightbox Full Preview Modal -->
    <AdminDialog
      :open="Boolean(lightboxItem)"
      :title="lightboxItem ? lightboxItem.author : 'Pratinjau Foto'"
      wide
      @close="lightboxItem = null"
    >
      <div v-if="lightboxItem" class="gal-lightbox">
        <img
          v-if="isSafeGalleryImageUrl(lightboxItem.full_url)"
          :src="lightboxItem.full_url"
          :alt="`Screenshot penuh oleh ${lightboxItem.author}`"
          class="gal-lightbox-img"
        />
        <p v-else class="gal-form-error">URL gambar tidak valid.</p>

        <div class="gal-lightbox-meta">
          <p class="gal-lightbox-author">{{ lightboxItem.author }}</p>
          <p class="gal-lightbox-caption">{{ lightboxItem.title }}</p>
          <p class="gal-dims">
            {{ formatDate(lightboxItem.created_at) }} • #{{ shortId(lightboxItem.id) }} • {{ lightboxItem.width }}x{{ lightboxItem.height }} px • {{ formatKb(lightboxItem.bytes_full) }}
          </p>
        </div>
      </div>
    </AdminDialog>
  </div>
</template>

<script setup lang="ts">
import { formatRequestDate } from '~/composables/useModRequests'
import type { GalleryPhoto } from '~/composables/useGallery'

const props = defineProps<{
  apiBase: string
  readToken: () => string
}>()

const emit = defineEmits<{
  (e: 'unauthorized', message: string): void
  (e: 'toast', payload: { message: string; kind: 'success' | 'error' }): void
  (e: 'total-change', total: number): void
}>()

const GALLERY_TRUSTED_ORIGIN = 'https://amorfati-gallery-api.romerouelle.workers.dev'
const PAGE_LIMIT = 12

const items = ref<GalleryPhoto[]>([])
const page = ref(1)
const total = ref(0)
const totalPages = ref(1)
const loading = ref(false)
const fetchError = ref('')

const searchInput = ref('')
const activeQuery = ref('')
let searchDebounce: ReturnType<typeof setTimeout> | null = null

const editingItem = ref<GalleryPhoto | null>(null)
const editAuthor = ref('')
const editTitle = ref('')
const editError = ref('')
const savingEdit = ref(false)

const deletingItem = ref<GalleryPhoto | null>(null)
const deleteError = ref('')
const deleting = ref(false)

const lightboxItem = ref<GalleryPhoto | null>(null)

const rangeStart = computed(() => (total.value === 0 ? 0 : (page.value - 1) * PAGE_LIMIT + 1))
const rangeEnd = computed(() =>
  total.value === 0 ? 0 : Math.min(rangeStart.value + items.value.length - 1, total.value)
)

function isSafeGalleryImageUrl(raw?: string | null): boolean {
  if (!raw || typeof raw !== 'string') return false
  let parsed: URL
  try {
    parsed = new URL(raw)
  } catch {
    return false
  }
  if (parsed.protocol === 'https:' && parsed.origin === GALLERY_TRUSTED_ORIGIN) {
    return true
  }
  if (
    import.meta.dev &&
    (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
    (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
  ) {
    return true
  }
  return false
}

function formatDate(iso: string): string {
  return formatRequestDate(iso, false) || '-'
}

function shortId(id: string): string {
  return String(id || '').slice(0, 8)
}

function formatKb(bytes?: number): string {
  if (!bytes || bytes <= 0) return '-'
  return `${Math.round(bytes / 1024)} KB`
}

function authHeaders(token: string): Record<string, string> {
  return {
    Accept: 'application/json',
    Authorization: `Bearer ${token}`
  }
}

async function fetchPhotos() {
  const token = props.readToken()
  if (!token) {
    emit('unauthorized', 'Sesi admin tidak ditemukan. Silakan masuk kembali.')
    return
  }

  loading.value = true
  fetchError.value = ''

  const params = new URLSearchParams({
    page: String(page.value),
    limit: String(PAGE_LIMIT)
  })
  if (activeQuery.value) {
    params.set('q', activeQuery.value)
  }

  try {
    const res = await fetch(`${props.apiBase}/admin/photos?${params.toString()}`, {
      method: 'GET',
      headers: authHeaders(token),
      cache: 'no-store'
    })

    if (res.status === 401) {
      emit('unauthorized', 'Sesi admin telah berakhir. Silakan masuk kembali.')
      return
    }

    const data = await res.json()
    if (!res.ok || !data?.ok) {
      throw new Error(data?.error || `HTTP ${res.status}`)
    }

    items.value = Array.isArray(data.items) ? data.items : []
    page.value = Number(data.page) || 1
    total.value = Number(data.total) || 0
    totalPages.value = Math.max(1, Number(data.total_pages) || 1)
    emit('total-change', total.value)
  } catch (err: any) {
    fetchError.value = err?.message || 'Tidak dapat menghubungi server galeri.'
  } finally {
    loading.value = false
  }
}

function openLightbox(item: GalleryPhoto) {
  lightboxItem.value = item
}

function openEdit(item: GalleryPhoto) {
  editingItem.value = item
  editAuthor.value = item.author || ''
  editTitle.value = item.title || ''
  editError.value = ''
}

function closeEdit() {
  if (savingEdit.value) return
  editingItem.value = null
  editError.value = ''
}

async function submitEdit() {
  const item = editingItem.value
  if (!item || savingEdit.value) return

  const author = editAuthor.value.trim()
  const title = editTitle.value.trim()

  if (author.length < 2 || author.length > 32) {
    editError.value = 'Gamertag wajib diisi antara 2 hingga 32 karakter.'
    return
  }
  if (title.length < 3 || title.length > 200) {
    editError.value = 'Keterangan wajib diisi antara 3 hingga 200 karakter.'
    return
  }

  const token = props.readToken()
  if (!token) {
    emit('unauthorized', 'Sesi admin telah berakhir. Silakan masuk kembali.')
    return
  }

  savingEdit.value = true
  editError.value = ''

  try {
    const res = await fetch(`${props.apiBase}/admin/photos/edit`, {
      method: 'POST',
      headers: {
        ...authHeaders(token),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ id: item.id, author, title })
    })

    if (res.status === 401) {
      editingItem.value = null
      emit('unauthorized', 'Sesi admin telah berakhir. Silakan masuk kembali.')
      return
    }

    const data = await res.json()
    if (!res.ok || !data?.ok) {
      editError.value = data?.error || `Gagal menyimpan perubahan (HTTP ${res.status}).`
      return
    }

    const updated: GalleryPhoto | undefined = data.item
    const idx = items.value.findIndex((p) => p.id === item.id)
    if (idx !== -1) {
      items.value[idx] = updated ? { ...items.value[idx], ...updated } : { ...items.value[idx], author, title }
    }

    editingItem.value = null
    emit('toast', { message: `Foto ${author} berhasil diperbarui.`, kind: 'success' })
  } catch {
    editError.value = 'Tidak dapat terhubung ke server galeri.'
  } finally {
    savingEdit.value = false
  }
}

function openDelete(item: GalleryPhoto) {
  deletingItem.value = item
  deleteError.value = ''
}

function closeDelete() {
  if (deleting.value) return
  deletingItem.value = null
  deleteError.value = ''
}

async function confirmDelete() {
  const item = deletingItem.value
  if (!item || deleting.value) return

  const token = props.readToken()
  if (!token) {
    emit('unauthorized', 'Sesi admin telah berakhir. Silakan masuk kembali.')
    return
  }

  deleting.value = true
  deleteError.value = ''

  try {
    const res = await fetch(`${props.apiBase}/admin/photos/delete`, {
      method: 'POST',
      headers: {
        ...authHeaders(token),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ id: item.id })
    })

    if (res.status === 401) {
      deletingItem.value = null
      emit('unauthorized', 'Sesi admin telah berakhir. Silakan masuk kembali.')
      return
    }

    const data = await res.json()
    if (!res.ok || !data?.ok) {
      deleteError.value = data?.error || `Gagal menghapus foto (HTTP ${res.status}).`
      return
    }

    deletingItem.value = null
    emit('toast', { message: `Foto ${item.author} telah dihapus permanen.`, kind: 'success' })

    if (items.value.length <= 1 && page.value > 1) {
      page.value -= 1
    }
    await fetchPhotos()
  } catch {
    deleteError.value = 'Tidak dapat terhubung ke server galeri.'
  } finally {
    deleting.value = false
  }
}

watch(searchInput, (val) => {
  if (searchDebounce) clearTimeout(searchDebounce)
  searchDebounce = setTimeout(() => {
    activeQuery.value = val.trim()
    page.value = 1
    fetchPhotos()
  }, 250)
})

function clearSearch() {
  if (searchDebounce) clearTimeout(searchDebounce)
  searchInput.value = ''
  activeQuery.value = ''
  page.value = 1
  fetchPhotos()
}

function goToPage(target: number) {
  const next = Math.min(Math.max(1, target), totalPages.value)
  if (next === page.value) return
  page.value = next
  fetchPhotos()
  if (import.meta.client) {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })
  }
}

defineExpose({
  refresh: fetchPhotos
})

onMounted(() => {
  fetchPhotos()
})

onBeforeUnmount(() => {
  if (searchDebounce) clearTimeout(searchDebounce)
})
</script>

<style scoped>
.gal-wrap {
  display: grid;
  gap: 18px;
}

.gal-toolbar {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

@media (min-width: 640px) {
  .gal-toolbar {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.gal-search-box {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1 1 auto;
  max-width: 460px;
  background: #081322;
  border: 1px solid rgba(226, 190, 109, 0.24);
  border-radius: 6px;
}

.gal-search-box:focus-within {
  border-color: #e2be6d;
}

.gal-search-icon {
  position: absolute;
  left: 13px;
  color: #98a8bd;
  pointer-events: none;
}

.gal-search-input {
  width: 100%;
  min-height: 44px;
  padding: 8px 46px 8px 40px;
  border: 0;
  outline: 0;
  background: transparent;
  font-size: 0.9rem;
  color: #eef2f7;
}

.gal-search-input::placeholder {
  color: rgba(152, 168, 189, 0.72);
}

.gal-search-input::-webkit-search-cancel-button {
  display: none;
}

.gal-search-clear {
  position: absolute;
  right: 0;
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border: 0;
  background: transparent;
  color: #98a8bd;
  cursor: pointer;
}

.gal-result-meta {
  margin: 0;
  font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 0.8rem;
  font-variant-numeric: tabular-nums;
  color: #98a8bd;
}

.gal-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px;
}

@media (min-width: 640px) {
  .gal-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1024px) {
  .gal-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
  }
}

.gal-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  border: 1px solid rgba(226, 190, 109, 0.22);
  border-radius: 10px;
  background: linear-gradient(180deg, rgba(16, 34, 58, 0.92), rgba(11, 24, 41, 0.96));
  overflow: hidden;
}

.gal-thumb-btn {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  padding: 0;
  border: 0;
  background: #081322;
  cursor: pointer;
  overflow: hidden;
}

.gal-thumb-btn:focus-visible {
  outline: 2px solid #e2be6d;
  outline-offset: -2px;
}

.gal-thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 180ms ease;
}

.gal-thumb-btn:hover .gal-thumb-img {
  transform: scale(1.03);
}

.gal-thumb-fallback {
  height: 100%;
  display: grid;
  place-items: center;
  font-size: 0.8rem;
  color: #98a8bd;
}

.gal-card-body {
  flex: 1 1 auto;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.gal-meta-top {
  display: grid;
  gap: 2px;
  min-width: 0;
}

.gal-author {
  margin: 0;
  font-size: 0.96rem;
  font-weight: 700;
  color: #e2be6d;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.gal-submeta {
  margin: 0;
  font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 0.72rem;
  color: #98a8bd;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 10px;
}

.gal-caption {
  margin: 0;
  font-size: 0.86rem;
  line-height: 1.55;
  color: #dbe4ef;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.gal-dims {
  margin: 0;
  margin-top: auto;
  font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 0.72rem;
  color: #98a8bd;
}

.gal-card-foot {
  display: flex;
  gap: 8px;
  padding: 12px 14px;
  border-top: 1px solid rgba(152, 168, 189, 0.16);
}

.gal-card-foot .gal-btn {
  flex: 1 1 0;
}

/* Shared button tokens */
.gal-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 6px;
  font-weight: 600;
  font-size: 0.86rem;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
}

.gal-btn:disabled {
  cursor: not-allowed;
  opacity: 0.52;
}

.gal-btn:focus-visible,
.gal-search-clear:focus-visible,
.gal-input:focus-visible,
.gal-textarea:focus-visible {
  outline: 2px solid #e2be6d;
  outline-offset: 2px;
}

.gal-btn-gold {
  color: #0b1420;
  border: 1px solid rgba(255, 232, 174, 0.58);
  background: linear-gradient(180deg, #e2be6d 0%, #c99d43 100%);
}

.gal-btn-slate {
  color: #eef2f7;
  border: 1px solid rgba(226, 190, 109, 0.24);
  background: linear-gradient(180deg, rgba(22, 42, 68, 0.92), rgba(13, 27, 45, 0.96));
}

.gal-btn-danger {
  color: #fca5a5;
  border: 1px solid rgba(248, 113, 113, 0.36);
  background: rgba(239, 68, 68, 0.1);
}

.gal-btn-danger:hover:not(:disabled) {
  background: rgba(239, 68, 68, 0.2);
  border-color: rgba(248, 113, 113, 0.58);
}

.gal-btn-danger-solid {
  color: #fff5f5;
  border: 1px solid rgba(252, 165, 165, 0.55);
  background: linear-gradient(180deg, #dc2626 0%, #b91c1c 100%);
}

.gal-btn-icon {
  min-width: 44px;
  padding: 0;
}

/* Skeleton & States */
.gal-skeleton {
  height: 310px;
  border-radius: 10px;
  border: 1px solid rgba(152, 168, 189, 0.14);
  background: linear-gradient(
    90deg,
    rgba(16, 34, 58, 0.72) 25%,
    rgba(25, 50, 82, 0.84) 50%,
    rgba(16, 34, 58, 0.72) 75%
  );
  background-size: 200% 100%;
  animation: gal-shimmer 1.4s ease-in-out infinite;
}

@keyframes gal-shimmer {
  from { background-position: 200% 0; }
  to { background-position: -200% 0; }
}

.gal-state {
  padding: 40px 24px;
  text-align: center;
  display: grid;
  justify-items: center;
  gap: 12px;
  border: 1px solid rgba(226, 190, 109, 0.24);
  border-radius: 12px;
  background: linear-gradient(180deg, rgba(16, 34, 58, 0.94), rgba(11, 24, 41, 0.96));
}

.gal-state-title {
  margin: 0;
  font-size: 1.02rem;
  font-weight: 600;
  color: #eef2f7;
}

.gal-state-desc {
  margin: 0;
  max-width: 440px;
  font-size: 0.9rem;
  color: #98a8bd;
}

/* Pagination */
.gal-pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 14px;
  border-top: 1px solid rgba(226, 190, 109, 0.16);
}

.gal-page-summary {
  margin: 0;
  font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 0.82rem;
  font-variant-numeric: tabular-nums;
  color: #98a8bd;
}

.gal-page-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.gal-page-indicator {
  min-width: 68px;
  text-align: center;
  font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 0.84rem;
  font-weight: 600;
  color: #eef2f7;
}

/* Modal internals */
.gal-modal-form,
.gal-delete-content,
.gal-lightbox {
  display: grid;
  gap: 14px;
}

.gal-modal-preview {
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(226, 190, 109, 0.22);
  background: #081322;
  aspect-ratio: 16 / 9;
}

.gal-modal-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.gal-field {
  display: grid;
  gap: 6px;
}

.gal-field-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.gal-label {
  font-size: 0.84rem;
  font-weight: 600;
  color: #eef2f7;
}

.gal-counter {
  font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 0.74rem;
  color: #98a8bd;
}

.gal-input,
.gal-textarea {
  width: 100%;
  padding: 10px 12px;
  border-radius: 6px;
  border: 1px solid rgba(226, 190, 109, 0.24);
  background: #081322;
  color: #eef2f7;
  font-size: 0.9rem;
  font-family: inherit;
}

.gal-input {
  min-height: 44px;
}

.gal-textarea {
  resize: vertical;
  line-height: 1.5;
}

.gal-form-error {
  margin: 0;
  padding: 10px 12px;
  border-radius: 6px;
  font-size: 0.84rem;
  color: #fca5a5;
  background: rgba(239, 68, 68, 0.14);
  border: 1px solid rgba(248, 113, 113, 0.42);
}

.gal-delete-meta {
  margin: 0;
  font-size: 0.92rem;
  color: #eef2f7;
}

.gal-delete-caption {
  margin: 0;
  font-size: 0.88rem;
  color: #dbe4ef;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.gal-delete-warn {
  margin: 0;
  padding: 10px 12px;
  border-radius: 6px;
  font-size: 0.82rem;
  color: #f3cf7a;
  background: rgba(226, 190, 109, 0.1);
  border: 1px solid rgba(226, 190, 109, 0.34);
  line-height: 1.5;
}

.gal-lightbox-img {
  width: 100%;
  max-height: 68dvh;
  object-fit: contain;
  border-radius: 8px;
  background: #050e1a;
  border: 1px solid rgba(226, 190, 109, 0.2);
}

.gal-lightbox-meta {
  display: grid;
  gap: 6px;
}

.gal-lightbox-author {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: #e2be6d;
}

.gal-lightbox-caption {
  margin: 0;
  font-size: 0.92rem;
  line-height: 1.6;
  color: #eef2f7;
  overflow-wrap: anywhere;
  word-break: break-word;
}

@media (max-width: 599px) {
  .gal-pagination {
    flex-direction: column;
    align-items: stretch;
  }

  .gal-page-summary {
    text-align: center;
  }

  .gal-page-controls {
    justify-content: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .gal-thumb-img,
  .gal-skeleton {
    animation: none;
    transition: none;
  }
}
</style>

<template>
  <div class="adm-root">
    <!-- Screen-reader live region fallback for toast announcements -->
    <p class="sr-only">Notifikasi status moderasi</p>
    <div id="adm-toast-live" class="sr-only" aria-live="polite" aria-atomic="true">
      {{ liveAnnouncement }}
    </div>

    <!-- Initial Session Check -->
    <main v-if="view === 'boot'" class="adm-boot" aria-busy="true">
      <div>
        <div class="adm-spinner" aria-hidden="true" />
        <p class="adm-boot-text">Memeriksa sesi admin...</p>
      </div>
    </main>

    <!-- Password-Only Login View -->
    <main v-else-if="view === 'login'" class="adm-login-shell">
      <section class="adm-panel adm-login-card" aria-labelledby="adm-login-heading">
        <p class="adm-eyebrow">AMORFATI • ADMIN CONSOLE</p>
        <h1 id="adm-login-heading" class="adm-login-title">Moderasi Request</h1>
        <p class="adm-login-desc">
          Masuk menggunakan password admin untuk mengelola request komunitas dan galeri screenshot.
        </p>

        <form novalidate @submit.prevent="handleLogin">
          <label for="admin-password" class="adm-label">Password Admin</label>
          <div class="adm-pw-wrap">
            <input
              id="admin-password"
              ref="passwordInputRef"
              v-model="passwordInput"
              name="password"
              :type="showPassword ? 'text' : 'password'"
              class="adm-pw-input"
              autocomplete="current-password"
              enterkeyhint="done"
              placeholder="Masukkan password admin"
              required
            />
            <button
              type="button"
              class="adm-pw-toggle"
              :aria-label="showPassword ? 'Sembunyikan password' : 'Tampilkan password'"
              :aria-pressed="showPassword"
              aria-controls="admin-password"
              @click="togglePasswordVisibility"
            >
              <svg
                v-if="showPassword"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                <line x1="2" y1="2" x2="22" y2="22" />
              </svg>
              <svg
                v-else
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </button>
          </div>

          <p v-if="loginError" class="adm-login-error" role="alert">
            {{ loginError }}
          </p>

          <button
            type="submit"
            class="adm-btn adm-btn-gold adm-login-submit"
            :disabled="loggingIn"
          >
            {{ loggingIn ? 'Memeriksa...' : 'Masuk' }}
          </button>
        </form>
      </section>
    </main>

    <!-- Admin Dashboard View -->
    <main v-else class="adm-dash-shell">
      <header class="adm-topbar">
        <div class="min-w-0">
          <p class="adm-eyebrow">AMORFATI • ADMIN CONSOLE</p>
          <h1 class="adm-topbar-title">PANEL MODERASI AMORFATI</h1>
        </div>

        <div class="adm-topbar-actions">
          <button
            type="button"
            class="adm-btn adm-btn-slate"
            :disabled="activeTab === 'requests' && loading"
            @click="refreshActiveTab"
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
              :class="{ 'adm-spin': activeTab === 'requests' && loading }"
              aria-hidden="true"
            >
              <path d="M21 12a9 9 0 1 1-2.64-6.36" />
              <polyline points="21 3 21 9 15 9" />
            </svg>
            <span>Muat Ulang</span>
          </button>

          <button
            type="button"
            class="adm-btn adm-btn-slate"
            :disabled="loggingOut"
            @click="handleLogout"
          >
            <span>{{ loggingOut ? 'Keluar...' : 'Keluar' }}</span>
          </button>
        </div>
      </header>

      <!-- 2 Primary Section Tabs -->
      <nav class="adm-main-tabs" role="tablist" aria-label="Bagian panel moderasi">
        <button
          id="adm-main-tab-requests"
          type="button"
          role="tab"
          class="adm-main-tab"
          :class="{ 'is-active': activeTab === 'requests' }"
          :aria-selected="activeTab === 'requests'"
          aria-controls="adm-section-requests"
          @click="switchMainTab('requests')"
        >
          <span>Request Komunitas</span>
          <span class="adm-tab-count">{{ counts.all }}</span>
        </button>

        <button
          id="adm-main-tab-gallery"
          type="button"
          role="tab"
          class="adm-main-tab"
          :class="{ 'is-active': activeTab === 'gallery' }"
          :aria-selected="activeTab === 'gallery'"
          aria-controls="adm-section-gallery"
          @click="switchMainTab('gallery')"
        >
          <span>Galeri Screenshot</span>
          <span v-if="galleryTotal !== null" class="adm-tab-count">{{ galleryTotal }}</span>
        </button>
      </nav>

      <!-- TAB 1: Request Komunitas -->
      <div
        v-show="activeTab === 'requests'"
        id="adm-section-requests"
        role="tabpanel"
        aria-labelledby="adm-main-tab-requests"
        class="adm-section-stack"
      >
        <!-- 5 Status Stat / Filter Tabs -->
        <section
          class="adm-stats-grid"
          role="tablist"
          aria-label="Filter status request"
          @keydown="onStatusTabKeydown"
        >
          <button
            v-for="tab in statusTabs"
            :id="`adm-tab-${tab.id}`"
            :key="tab.id"
            type="button"
            role="tab"
            class="adm-stat-tab"
            :class="{ 'is-active': statusFilter === tab.id }"
            :aria-selected="statusFilter === tab.id"
            :tabindex="statusFilter === tab.id ? 0 : -1"
            @click="selectStatus(tab.id)"
          >
            <span class="adm-stat-label">{{ tab.label }}</span>
            <span class="adm-stat-value">{{ counts[tab.id] ?? 0 }}</span>
          </button>
        </section>

        <!-- Search Toolbar -->
        <section class="adm-toolbar" aria-label="Pencarian request">
          <div class="adm-search-box">
            <svg
              class="adm-search-icon"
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
              class="adm-search-input"
              placeholder="Cari gamertag, deskripsi, atau domain..."
              aria-label="Cari request"
              autocomplete="off"
              enterkeyhint="search"
            />
            <button
              v-if="searchInput"
              type="button"
              class="adm-search-clear"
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
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <p class="adm-result-meta" aria-live="polite">
            {{ total }} request ditemukan
          </p>
        </section>

        <!-- Skeleton Loading -->
        <section v-if="loading && !items.length" class="adm-cards-grid" aria-busy="true">
          <div v-for="n in 4" :key="n" class="adm-skeleton-card" />
        </section>

        <!-- Error State -->
        <section v-else-if="fetchError" class="adm-panel adm-state-panel">
          <p class="adm-state-title">Gagal memuat daftar request</p>
          <p class="adm-state-desc">{{ fetchError }}</p>
          <button type="button" class="adm-btn adm-btn-gold" @click="fetchRequests">
            Muat Ulang
          </button>
        </section>

        <!-- Empty State -->
        <section v-else-if="!loading && !items.length" class="adm-panel adm-state-panel">
          <p class="adm-state-title">Tidak ada request yang cocok</p>
          <p class="adm-state-desc">
            Coba pilih filter status lain atau bersihkan kata kunci pencarian.
          </p>
        </section>

        <!-- 2-Column Request Cards Grid -->
        <section v-else class="adm-cards-grid" aria-label="Daftar request komunitas">
          <article
            v-for="item in items"
            :key="item.id"
            class="adm-req-card"
            :class="{ 'is-dirty': isDirty(item) }"
          >
            <div class="adm-req-head">
              <div class="adm-req-identity">
                <h2 class="adm-req-gamertag">{{ item.gamertag }}</h2>
                <p class="adm-req-meta">
                  <span>{{ formatDate(item.created_at) }}</span>
                  <span>#{{ shortId(item.id) }}</span>
                </p>
              </div>
              <span class="adm-badge" :class="`st-${normalizeStatus(item.status)}`">
                {{ STATUS_LABELS[normalizeStatus(item.status)] }}
              </span>
            </div>

            <div class="adm-req-body">
              <p class="adm-req-desc">{{ item.description }}</p>

              <a
                v-if="isAllowedRequestUrl(item.link_url)"
                :href="item.link_url"
                target="_blank"
                rel="noopener noreferrer nofollow ugc"
                class="adm-domain-chip"
              >
                <span>{{ item.link_domain }}</span>
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M7 17 17 7" />
                  <path d="M7 7h10v10" />
                </svg>
              </a>
              <span v-else class="adm-domain-chip is-disabled">
                {{ item.link_domain || 'Link tidak valid' }}
              </span>
            </div>

            <div class="adm-req-foot">
              <p v-if="isDirty(item)" class="adm-dirty-note">Belum disimpan</p>
              <div class="adm-req-controls">
                <select
                  v-model="draftStatuses[item.id]"
                  class="adm-select"
                  :disabled="Boolean(savingIds[item.id])"
                  :aria-label="`Ubah status untuk ${item.gamertag}`"
                >
                  <option v-for="st in STATUS_LIST" :key="st" :value="st">
                    {{ STATUS_LABELS[st] }}
                  </option>
                </select>

                <button
                  type="button"
                  class="adm-btn adm-btn-gold adm-save-btn"
                  :disabled="!isDirty(item) || Boolean(savingIds[item.id])"
                  @click="saveStatus(item)"
                >
                  {{ savingIds[item.id] ? 'Menyimpan' : 'Simpan' }}
                </button>
              </div>

              <div class="adm-req-secondary">
                <button
                  type="button"
                  class="adm-btn adm-btn-slate adm-btn-sm"
                  :disabled="Boolean(savingIds[item.id])"
                  @click="openEditRequest(item)"
                >
                  Edit
                </button>
                <button
                  type="button"
                  class="adm-btn adm-btn-danger adm-btn-sm"
                  :disabled="Boolean(savingIds[item.id])"
                  @click="openDeleteRequest(item)"
                >
                  Hapus
                </button>
              </div>
            </div>
          </article>
        </section>

        <!-- Pagination -->
        <nav
          v-if="total > 0 && !fetchError"
          class="adm-pagination"
          aria-label="Navigasi halaman request"
        >
          <p class="adm-page-summary">
            Menampilkan {{ rangeStart }}-{{ rangeEnd }} dari {{ total }} request
          </p>
          <div class="adm-page-controls">
            <button
              type="button"
              class="adm-btn adm-btn-slate adm-btn-icon"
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
            <span class="adm-page-indicator">{{ page }} / {{ totalPages }}</span>
            <button
              type="button"
              class="adm-btn adm-btn-slate adm-btn-icon"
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
      </div>

      <!-- TAB 2: Galeri Screenshot (lazy-mounted on first visit) -->
      <div
        v-if="galleryMounted"
        v-show="activeTab === 'gallery'"
        id="adm-section-gallery"
        role="tabpanel"
        aria-labelledby="adm-main-tab-gallery"
      >
        <AdminGalleryTab
          ref="galleryTabRef"
          :api-base="galleryApiUrl"
          :read-token="readSessionToken"
          @unauthorized="redirectToLogin"
          @toast="onChildToast"
          @total-change="onGalleryTotalChange"
        />
      </div>
    </main>

    <!-- Edit Request Modal -->
    <AdminDialog
      :open="Boolean(editingRequest)"
      title="Edit Request Komunitas"
      :busy="savingEditRequest"
      @close="closeEditRequest"
    >
      <form id="adm-edit-req-form" class="adm-modal-form" novalidate @submit.prevent="submitEditRequest">
        <div class="adm-field">
          <div class="adm-field-head">
            <label for="adm-req-gamertag" class="adm-label-inline">Gamertag</label>
            <span class="adm-counter">{{ editReqGamertag.length }}/32</span>
          </div>
          <input
            id="adm-req-gamertag"
            v-model="editReqGamertag"
            type="text"
            maxlength="32"
            class="adm-input"
            placeholder="Contoh: Smartsky atau .NamaPemain"
            required
          />
        </div>

        <div class="adm-field">
          <div class="adm-field-head">
            <label for="adm-req-desc" class="adm-label-inline">Deskripsi Request</label>
            <span class="adm-counter">{{ editReqDesc.length }}/500</span>
          </div>
          <textarea
            id="adm-req-desc"
            v-model="editReqDesc"
            rows="4"
            maxlength="500"
            class="adm-textarea"
            placeholder="Jelaskan mod, add-on, atau plugin yang diminta (10-500 karakter)"
            required
          />
        </div>

        <div class="adm-field">
          <div class="adm-field-head">
            <label for="adm-req-link" class="adm-label-inline">Link Mod / Add-on / Plugin</label>
            <span class="adm-counter">{{ editReqLink.length }}/300</span>
          </div>
          <input
            id="adm-req-link"
            v-model="editReqLink"
            type="url"
            maxlength="300"
            class="adm-input"
            placeholder="https://modrinth.com/..."
            required
          />
          <p class="adm-field-hint">
            Wajib HTTPS dari domain resmi: {{ domainListHint }}.
          </p>
        </div>

        <p v-if="editReqError" class="adm-form-error" role="alert">{{ editReqError }}</p>
      </form>

      <template #footer>
        <button
          type="button"
          class="adm-btn adm-btn-slate"
          :disabled="savingEditRequest"
          @click="closeEditRequest"
        >
          Batal
        </button>
        <button
          type="submit"
          form="adm-edit-req-form"
          class="adm-btn adm-btn-gold"
          :disabled="savingEditRequest"
        >
          {{ savingEditRequest ? 'Menyimpan...' : 'Simpan Perubahan' }}
        </button>
      </template>
    </AdminDialog>

    <!-- Delete Request Confirmation Modal -->
    <AdminDialog
      :open="Boolean(deletingRequest)"
      title="Hapus Request Permanen"
      :busy="deletingReqBusy"
      @close="closeDeleteRequest"
    >
      <div v-if="deletingRequest" class="adm-delete-content">
        <p class="adm-delete-meta">
          <strong>{{ deletingRequest.gamertag }}</strong> • #{{ shortId(deletingRequest.id) }}
        </p>
        <p class="adm-delete-desc">{{ deletingRequest.description }}</p>
        <p class="adm-delete-warn">
          Request ini akan dihapus permanen dari database dan tidak dapat dikembalikan.
        </p>
        <p v-if="deleteReqError" class="adm-form-error" role="alert">{{ deleteReqError }}</p>
      </div>

      <template #footer>
        <button
          type="button"
          class="adm-btn adm-btn-slate"
          :disabled="deletingReqBusy"
          @click="closeDeleteRequest"
        >
          Batal
        </button>
        <button
          type="button"
          class="adm-btn adm-btn-danger-solid"
          :disabled="deletingReqBusy"
          @click="confirmDeleteRequest"
        >
          {{ deletingReqBusy ? 'Menghapus...' : 'Hapus Permanen' }}
        </button>
      </template>
    </AdminDialog>

    <!-- Floating Toast Region -->
    <div class="adm-toast-region" role="region" aria-label="Notifikasi">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="adm-toast"
        :class="toast.kind === 'error' ? 'is-error' : 'is-success'"
        :role="toast.kind === 'error' ? 'alert' : 'status'"
        @mouseenter="pauseToast(toast.id)"
        @mouseleave="resumeToast(toast.id)"
        @focusin="pauseToast(toast.id)"
        @focusout="resumeToast(toast.id)"
      >
        <span>{{ toast.message }}</span>
        <button
          type="button"
          class="adm-toast-close"
          aria-label="Tutup notifikasi"
          @click="dismissToast(toast.id)"
        >
          <svg
            width="14"
            height="14"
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
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ALLOWED_REQUEST_DOMAINS,
  REQUESTS_API_BASE_URL,
  formatRequestDate,
  isAllowedRequestUrl,
  type ModRequestItem,
  type ModRequestStatus
} from '~/composables/useModRequests'

definePageMeta({
  layout: false
})

useHead({
  title: 'PANEL MODERASI AMORFATI',
  meta: [
    { name: 'robots', content: 'noindex, nofollow' }
  ]
})

const config = useRuntimeConfig()
const galleryApiUrl =
  (config.public?.galleryApiUrl as string) || 'https://amorfati-gallery-api.romerouelle.workers.dev'

const SESSION_STORAGE_KEY = 'amorfati_req_admin_session'
const PAGE_LIMIT = 20
const domainListHint = ALLOWED_REQUEST_DOMAINS.join(', ')

const STATUS_LIST: ModRequestStatus[] = ['review', 'accepted', 'rejected', 'added']
const STATUS_LABELS: Record<ModRequestStatus, string> = {
  review: 'Menunggu Review',
  accepted: 'Diterima',
  rejected: 'Ditolak',
  added: 'Sudah Ditambahkan'
}

type FilterStatus = 'all' | ModRequestStatus
type StatusCounts = Record<FilterStatus, number>
type AdminTab = 'requests' | 'gallery'

interface ToastItem {
  id: number
  message: string
  kind: 'success' | 'error'
  paused: boolean
  timer: ReturnType<typeof setTimeout> | null
}

const statusTabs: { id: FilterStatus; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'review', label: 'Menunggu Review' },
  { id: 'accepted', label: 'Diterima' },
  { id: 'rejected', label: 'Ditolak' },
  { id: 'added', label: 'Sudah Ditambahkan' }
]

const view = ref<'boot' | 'login' | 'dashboard'>('boot')
const activeTab = ref<AdminTab>('requests')
const galleryMounted = ref(false)
const galleryTotal = ref<number | null>(null)
const galleryTabRef = ref<{ refresh: () => Promise<void> } | null>(null)

const passwordInputRef = ref<HTMLInputElement | null>(null)
const passwordInput = ref('')
const showPassword = ref(false)
const loggingIn = ref(false)
const loggingOut = ref(false)
const loginError = ref('')

const statusFilter = ref<FilterStatus>('all')
const searchInput = ref('')
const activeQuery = ref('')
const page = ref(1)
const total = ref(0)
const totalPages = ref(1)
const items = ref<ModRequestItem[]>([])
const counts = reactive<StatusCounts>({
  all: 0,
  review: 0,
  accepted: 0,
  rejected: 0,
  added: 0
})

const loading = ref(false)
const fetchError = ref('')
const draftStatuses = reactive<Record<string, ModRequestStatus>>({})
const savingIds = reactive<Record<string, boolean>>({})

const editingRequest = ref<ModRequestItem | null>(null)
const editReqGamertag = ref('')
const editReqDesc = ref('')
const editReqLink = ref('')
const editReqError = ref('')
const savingEditRequest = ref(false)

const deletingRequest = ref<ModRequestItem | null>(null)
const deleteReqError = ref('')
const deletingReqBusy = ref(false)

const toasts = ref<ToastItem[]>([])
const liveAnnouncement = ref('')
let toastSeq = 0
let searchDebounce: ReturnType<typeof setTimeout> | null = null

const rangeStart = computed(() => (total.value === 0 ? 0 : (page.value - 1) * PAGE_LIMIT + 1))
const rangeEnd = computed(() =>
  total.value === 0 ? 0 : Math.min(rangeStart.value + items.value.length - 1, total.value)
)

function readSessionToken(): string {
  if (!import.meta.client) return ''
  try {
    return window.sessionStorage.getItem(SESSION_STORAGE_KEY) || ''
  } catch {
    return ''
  }
}

function saveSessionToken(token: string) {
  if (!import.meta.client) return
  try {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, token)
  } catch {
    // Ignore storage errors
  }
}

function clearSessionToken() {
  if (!import.meta.client) return
  try {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}

function authHeaders(token: string): Record<string, string> {
  return {
    Accept: 'application/json',
    Authorization: `Bearer ${token}`
  }
}

function normalizeStatus(raw: string): ModRequestStatus {
  return STATUS_LIST.includes(raw as ModRequestStatus) ? (raw as ModRequestStatus) : 'review'
}

function formatDate(iso: string): string {
  return formatRequestDate(iso, false) || '-'
}

function shortId(id: string): string {
  return String(id || '').slice(0, 8)
}

function isDirty(item: ModRequestItem): boolean {
  const draft = draftStatuses[item.id]
  return Boolean(draft && draft !== normalizeStatus(item.status))
}

function syncDrafts(list: ModRequestItem[]) {
  for (const key of Object.keys(draftStatuses)) {
    delete draftStatuses[key]
  }
  for (const item of list) {
    draftStatuses[item.id] = normalizeStatus(item.status)
  }
}

function announce(message: string) {
  if (import.meta.client && typeof (document as any).ariaNotify === 'function') {
    (document as any).ariaNotify(message)
    return
  }
  liveAnnouncement.value = ''
  setTimeout(() => {
    liveAnnouncement.value = message
  }, 20)
}

function dismissToast(id: number) {
  const idx = toasts.value.findIndex((t) => t.id === id)
  if (idx === -1) return
  const t = toasts.value[idx]
  if (t.timer) clearTimeout(t.timer)
  toasts.value.splice(idx, 1)
}

function startToastTimer(toast: ToastItem) {
  if (toast.timer) clearTimeout(toast.timer)
  toast.timer = setTimeout(() => {
    if (!toast.paused) dismissToast(toast.id)
  }, 3000)
}

function pauseToast(id: number) {
  const toast = toasts.value.find((t) => t.id === id)
  if (!toast) return
  toast.paused = true
  if (toast.timer) {
    clearTimeout(toast.timer)
    toast.timer = null
  }
}

function resumeToast(id: number) {
  const toast = toasts.value.find((t) => t.id === id)
  if (!toast) return
  toast.paused = false
  startToastTimer(toast)
}

function showToast(message: string, kind: 'success' | 'error' = 'success') {
  const id = ++toastSeq
  const entry: ToastItem = { id, message, kind, paused: false, timer: null }
  toasts.value.push(entry)
  announce(message)
  startToastTimer(entry)
}

function onChildToast(payload: { message: string; kind: 'success' | 'error' }) {
  showToast(payload.message, payload.kind)
}

function onGalleryTotalChange(nextTotal: number) {
  galleryTotal.value = nextTotal
}

function switchMainTab(tab: AdminTab) {
  activeTab.value = tab
  if (tab === 'gallery' && !galleryMounted.value) {
    galleryMounted.value = true
  }
}

function refreshActiveTab() {
  if (activeTab.value === 'gallery') {
    galleryTabRef.value?.refresh()
  } else {
    fetchRequests()
  }
}

function redirectToLogin(message = '') {
  clearSessionToken()
  items.value = []
  editingRequest.value = null
  deletingRequest.value = null
  galleryMounted.value = false
  galleryTotal.value = null
  activeTab.value = 'requests'
  loginError.value = message
  view.value = 'login'
  nextTick(() => {
    passwordInputRef.value?.focus()
  })
}

function togglePasswordVisibility() {
  showPassword.value = !showPassword.value
  nextTick(() => {
    passwordInputRef.value?.focus()
  })
}

async function handleLogin() {
  const password = passwordInput.value
  if (!password) {
    loginError.value = 'Masukkan password admin terlebih dahulu.'
    passwordInputRef.value?.focus()
    return
  }

  loginError.value = ''
  loggingIn.value = true

  try {
    const res = await fetch(`${REQUESTS_API_BASE_URL}/admin/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({ password })
    })

    let data: any = null
    try {
      data = await res.json()
    } catch {
      data = null
    }

    if (!res.ok || !data?.ok || !data?.token) {
      loginError.value = data?.error || 'Password salah.'
      passwordInputRef.value?.select()
      return
    }

    saveSessionToken(String(data.token))
    passwordInput.value = ''
    showPassword.value = false
    page.value = 1
    activeTab.value = 'requests'
    view.value = 'dashboard'
    await fetchRequests()
  } catch {
    loginError.value = 'Tidak dapat terhubung ke server.'
  } finally {
    loggingIn.value = false
  }
}

async function handleLogout() {
  const token = readSessionToken()
  loggingOut.value = true
  try {
    if (token) {
      await fetch(`${REQUESTS_API_BASE_URL}/admin/logout`, {
        method: 'POST',
        headers: authHeaders(token)
      })
    }
  } catch {
    // Clear client token even if network fails
  } finally {
    loggingOut.value = false
    redirectToLogin('')
    showToast('Anda telah keluar dari konsol admin.', 'success')
  }
}

async function fetchRequests() {
  const token = readSessionToken()
  if (!token) {
    redirectToLogin('Sesi admin tidak ditemukan. Silakan masuk kembali.')
    return
  }

  loading.value = true
  fetchError.value = ''

  const params = new URLSearchParams({
    page: String(page.value),
    limit: String(PAGE_LIMIT),
    status: statusFilter.value
  })
  if (activeQuery.value) {
    params.set('q', activeQuery.value)
  }

  try {
    const res = await fetch(`${REQUESTS_API_BASE_URL}/admin/requests?${params.toString()}`, {
      method: 'GET',
      headers: authHeaders(token),
      cache: 'no-store'
    })

    if (res.status === 401) {
      redirectToLogin('Sesi admin telah berakhir. Silakan masuk kembali.')
      return
    }

    const data = await res.json()
    if (!res.ok || !data?.ok) {
      throw new Error(data?.error || `HTTP ${res.status}`)
    }

    const list: ModRequestItem[] = Array.isArray(data.items) ? data.items : []
    items.value = list
    syncDrafts(list)
    page.value = Number(data.page) || 1
    total.value = Number(data.total) || 0
    totalPages.value = Math.max(1, Number(data.total_pages) || 1)

    if (data.counts && typeof data.counts === 'object') {
      counts.all = Number(data.counts.all || 0)
      counts.review = Number(data.counts.review || 0)
      counts.accepted = Number(data.counts.accepted || 0)
      counts.rejected = Number(data.counts.rejected || 0)
      counts.added = Number(data.counts.added || 0)
    }
  } catch (err: any) {
    fetchError.value = err?.message || 'Tidak dapat menghubungi server.'
  } finally {
    loading.value = false
  }
}

async function saveStatus(item: ModRequestItem) {
  const nextStatus = draftStatuses[item.id]
  const prevStatus = normalizeStatus(item.status)
  if (!nextStatus || nextStatus === prevStatus || savingIds[item.id]) return

  const token = readSessionToken()
  if (!token) {
    redirectToLogin('Sesi admin telah berakhir. Silakan masuk kembali.')
    return
  }

  savingIds[item.id] = true

  try {
    const res = await fetch(`${REQUESTS_API_BASE_URL}/admin/moderate`, {
      method: 'POST',
      headers: {
        ...authHeaders(token),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ id: item.id, action: nextStatus })
    })

    if (res.status === 401) {
      redirectToLogin('Sesi admin telah berakhir. Silakan masuk kembali.')
      return
    }

    const data = await res.json()
    if (!res.ok || !data?.ok) {
      throw new Error(data?.error || `HTTP ${res.status}`)
    }

    item.status = nextStatus
    draftStatuses[item.id] = nextStatus

    if (counts[prevStatus] > 0) counts[prevStatus] -= 1
    counts[nextStatus] += 1

    showToast(`Status ${item.gamertag} diubah ke ${STATUS_LABELS[nextStatus]}.`, 'success')

    if (statusFilter.value !== 'all' && statusFilter.value !== nextStatus) {
      await fetchRequests()
    }
  } catch (err: any) {
    showToast(err?.message || 'Gagal menyimpan status.', 'error')
  } finally {
    delete savingIds[item.id]
  }
}

function openEditRequest(item: ModRequestItem) {
  editingRequest.value = item
  editReqGamertag.value = item.gamertag || ''
  editReqDesc.value = item.description || ''
  editReqLink.value = item.link_url || ''
  editReqError.value = ''
}

function closeEditRequest() {
  if (savingEditRequest.value) return
  editingRequest.value = null
  editReqError.value = ''
}

async function submitEditRequest() {
  const item = editingRequest.value
  if (!item || savingEditRequest.value) return

  const gamertag = editReqGamertag.value.trim()
  const description = editReqDesc.value.trim()
  const linkUrl = editReqLink.value.trim()

  if (gamertag.length < 2 || gamertag.length > 32) {
    editReqError.value = 'Gamertag wajib diisi antara 2 hingga 32 karakter.'
    return
  }
  if (description.length < 10 || description.length > 500) {
    editReqError.value = 'Deskripsi wajib diisi antara 10 hingga 500 karakter.'
    return
  }
  if (!isAllowedRequestUrl(linkUrl)) {
    editReqError.value = 'Link wajib HTTPS, maksimal 300 karakter, tanpa kredensial/port khusus, dan berasal dari domain resmi.'
    return
  }

  const token = readSessionToken()
  if (!token) {
    redirectToLogin('Sesi admin telah berakhir. Silakan masuk kembali.')
    return
  }

  savingEditRequest.value = true
  editReqError.value = ''

  try {
    const res = await fetch(`${REQUESTS_API_BASE_URL}/admin/requests/edit`, {
      method: 'POST',
      headers: {
        ...authHeaders(token),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: item.id,
        gamertag,
        description,
        link_url: linkUrl
      })
    })

    if (res.status === 401) {
      editingRequest.value = null
      redirectToLogin('Sesi admin telah berakhir. Silakan masuk kembali.')
      return
    }

    const data = await res.json()
    if (!res.ok || !data?.ok) {
      editReqError.value = data?.error || `Gagal menyimpan perubahan (HTTP ${res.status}).`
      return
    }

    const updated: ModRequestItem | undefined = data.item
    const idx = items.value.findIndex((r) => r.id === item.id)
    if (idx !== -1 && updated) {
      items.value[idx] = { ...items.value[idx], ...updated }
      draftStatuses[item.id] = normalizeStatus(updated.status)
    }

    editingRequest.value = null
    showToast(`Request ${gamertag} berhasil diperbarui.`, 'success')
  } catch {
    editReqError.value = 'Tidak dapat terhubung ke server.'
  } finally {
    savingEditRequest.value = false
  }
}

function openDeleteRequest(item: ModRequestItem) {
  deletingRequest.value = item
  deleteReqError.value = ''
}

function closeDeleteRequest() {
  if (deletingReqBusy.value) return
  deletingRequest.value = null
  deleteReqError.value = ''
}

async function confirmDeleteRequest() {
  const item = deletingRequest.value
  if (!item || deletingReqBusy.value) return

  const token = readSessionToken()
  if (!token) {
    redirectToLogin('Sesi admin telah berakhir. Silakan masuk kembali.')
    return
  }

  deletingReqBusy.value = true
  deleteReqError.value = ''

  try {
    const res = await fetch(`${REQUESTS_API_BASE_URL}/admin/moderate`, {
      method: 'POST',
      headers: {
        ...authHeaders(token),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ id: item.id, action: 'delete' })
    })

    if (res.status === 401) {
      deletingRequest.value = null
      redirectToLogin('Sesi admin telah berakhir. Silakan masuk kembali.')
      return
    }

    const data = await res.json()
    if (!res.ok || !data?.ok) {
      deleteReqError.value = data?.error || `Gagal menghapus request (HTTP ${res.status}).`
      return
    }

    deletingRequest.value = null
    showToast(`Request ${item.gamertag} telah dihapus permanen.`, 'success')

    if (items.value.length <= 1 && page.value > 1) {
      page.value -= 1
    }
    await fetchRequests()
  } catch {
    deleteReqError.value = 'Tidak dapat terhubung ke server.'
  } finally {
    deletingReqBusy.value = false
  }
}

function selectStatus(status: FilterStatus) {
  if (statusFilter.value === status && !loading.value) return
  statusFilter.value = status
  page.value = 1
  fetchRequests()
}

function onStatusTabKeydown(ev: KeyboardEvent) {
  const idx = statusTabs.findIndex((tab) => tab.id === statusFilter.value)
  if (idx === -1) return
  let nextIdx = idx
  if (ev.key === 'ArrowRight') nextIdx = (idx + 1) % statusTabs.length
  else if (ev.key === 'ArrowLeft') nextIdx = (idx - 1 + statusTabs.length) % statusTabs.length
  else if (ev.key === 'Home') nextIdx = 0
  else if (ev.key === 'End') nextIdx = statusTabs.length - 1
  else return

  ev.preventDefault()
  const target = statusTabs[nextIdx]
  selectStatus(target.id)
  nextTick(() => {
    document.getElementById(`adm-tab-${target.id}`)?.focus()
  })
}

watch(searchInput, (val) => {
  if (searchDebounce) clearTimeout(searchDebounce)
  searchDebounce = setTimeout(() => {
    activeQuery.value = val.trim()
    page.value = 1
    fetchRequests()
  }, 250)
})

function clearSearch() {
  if (searchDebounce) clearTimeout(searchDebounce)
  searchInput.value = ''
  activeQuery.value = ''
  page.value = 1
  fetchRequests()
}

function goToPage(target: number) {
  const next = Math.min(Math.max(1, target), totalPages.value)
  if (next === page.value) return
  page.value = next
  fetchRequests()
  if (import.meta.client) {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })
  }
}

onMounted(async () => {
  const token = readSessionToken()
  if (!token) {
    redirectToLogin('')
    return
  }

  try {
    const res = await fetch(`${REQUESTS_API_BASE_URL}/admin/session`, {
      method: 'GET',
      headers: authHeaders(token),
      cache: 'no-store'
    })
    if (!res.ok) {
      redirectToLogin('')
      return
    }
    const data = await res.json()
    if (data?.ok && data?.authenticated) {
      view.value = 'dashboard'
      await fetchRequests()
    } else {
      redirectToLogin('')
    }
  } catch {
    redirectToLogin('')
  }
})

onBeforeUnmount(() => {
  if (searchDebounce) clearTimeout(searchDebounce)
  for (const t of toasts.value) {
    if (t.timer) clearTimeout(t.timer)
  }
})
</script>

<style scoped>
.adm-root {
  min-height: 100dvh;
  color: #eef2f7;
  font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  background:
    radial-gradient(ellipse 80% 42% at 50% -10%, rgba(201, 157, 67, 0.12), transparent 65%),
    linear-gradient(180deg, #050e1a 0%, #0b1829 52%, #050e1a 100%);
  overflow-x: hidden;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.adm-panel {
  background: linear-gradient(180deg, rgba(16, 34, 58, 0.94), rgba(11, 24, 41, 0.96));
  border: 1px solid rgba(226, 190, 109, 0.24);
  border-radius: 12px;
  box-shadow:
    inset 0 1px 0 rgba(255, 243, 196, 0.08),
    0 18px 42px rgba(2, 6, 14, 0.52);
}

.adm-eyebrow {
  margin: 0;
  font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #e2be6d;
}

.adm-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 16px;
  border-radius: 6px;
  font-weight: 600;
  font-size: 0.9rem;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
  transition: transform 120ms cubic-bezier(0.22, 1, 0.36, 1), border-color 140ms ease, filter 140ms ease;
}

.adm-btn-sm {
  font-size: 0.84rem;
  padding: 0 14px;
}

.adm-btn:active:not(:disabled) {
  transform: translateY(1px);
}

.adm-btn:disabled {
  cursor: not-allowed;
  opacity: 0.52;
}

.adm-btn:focus-visible,
.adm-main-tab:focus-visible,
.adm-stat-tab:focus-visible,
.adm-select:focus-visible,
.adm-pw-toggle:focus-visible,
.adm-search-clear:focus-visible,
.adm-toast-close:focus-visible,
.adm-domain-chip:focus-visible,
.adm-input:focus-visible,
.adm-textarea:focus-visible {
  outline: 2px solid #e2be6d;
  outline-offset: 2px;
}

.adm-btn-gold {
  color: #0b1420;
  border: 1px solid rgba(255, 232, 174, 0.58);
  background: linear-gradient(180deg, #e2be6d 0%, #c99d43 100%);
  box-shadow:
    inset 0 1px 0 rgba(255, 248, 224, 0.55),
    inset 0 -2px 0 rgba(102, 74, 18, 0.42),
    0 8px 20px rgba(2, 6, 14, 0.36);
}

.adm-btn-gold:hover:not(:disabled) {
  filter: brightness(1.06);
}

.adm-btn-slate {
  color: #eef2f7;
  border: 1px solid rgba(226, 190, 109, 0.24);
  background: linear-gradient(180deg, rgba(22, 42, 68, 0.92), rgba(13, 27, 45, 0.96));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

.adm-btn-slate:hover:not(:disabled) {
  border-color: rgba(226, 190, 109, 0.48);
  background: linear-gradient(180deg, rgba(28, 52, 82, 0.96), rgba(16, 33, 55, 0.98));
}

.adm-btn-danger {
  color: #fca5a5;
  border: 1px solid rgba(248, 113, 113, 0.36);
  background: rgba(239, 68, 68, 0.1);
}

.adm-btn-danger:hover:not(:disabled) {
  background: rgba(239, 68, 68, 0.2);
  border-color: rgba(248, 113, 113, 0.58);
}

.adm-btn-danger-solid {
  color: #fff5f5;
  border: 1px solid rgba(252, 165, 165, 0.55);
  background: linear-gradient(180deg, #dc2626 0%, #b91c1c 100%);
}

.adm-btn-icon {
  min-width: 44px;
  padding: 0;
}

/* Boot Loader */
.adm-boot {
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px;
  text-align: center;
}

.adm-boot-text {
  margin: 0;
  font-size: 0.92rem;
  color: #98a8bd;
}

.adm-spinner {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid rgba(226, 190, 109, 0.2);
  border-top-color: #e2be6d;
  animation: adm-spin 0.75s linear infinite;
  margin: 0 auto 12px;
}

.adm-spin {
  animation: adm-spin 0.75s linear infinite;
}

@keyframes adm-spin {
  to {
    transform: rotate(360deg);
  }
}

/* Login View */
.adm-login-shell {
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px 16px;
}

.adm-login-card {
  width: 100%;
  max-width: 420px;
  padding: 32px 26px;
}

.adm-login-title {
  margin: 10px 0 8px;
  font-family: 'Cinzel', Georgia, serif;
  font-size: clamp(1.45rem, 1.2rem + 0.9vw, 1.8rem);
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #eef2f7;
  line-height: 1.2;
}

.adm-login-desc {
  margin: 0 0 24px;
  font-size: 0.9rem;
  color: #98a8bd;
  line-height: 1.55;
}

.adm-label {
  display: block;
  margin: 0 0 8px;
  font-size: 0.84rem;
  font-weight: 600;
  color: #eef2f7;
}

.adm-pw-wrap {
  position: relative;
  display: flex;
  align-items: center;
  background: #081322;
  border: 1px solid rgba(226, 190, 109, 0.24);
  border-radius: 6px;
  transition: border-color 140ms ease;
}

.adm-pw-wrap:focus-within {
  border-color: #e2be6d;
}

.adm-pw-input {
  width: 100%;
  min-height: 46px;
  padding: 10px 52px 10px 14px;
  border: 0;
  outline: 0;
  background: transparent;
  font-size: 0.95rem;
  color: #eef2f7;
}

.adm-pw-input::placeholder {
  color: rgba(152, 168, 189, 0.72);
}

.adm-pw-toggle {
  position: absolute;
  right: 2px;
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border: 0;
  background: transparent;
  color: #98a8bd;
  cursor: pointer;
  border-radius: 6px;
}

.adm-pw-toggle:hover {
  color: #e2be6d;
}

.adm-login-error {
  margin: 14px 0 0;
  padding: 10px 12px;
  border-radius: 6px;
  font-size: 0.86rem;
  color: #fca5a5;
  background: rgba(239, 68, 68, 0.14);
  border: 1px solid rgba(248, 113, 113, 0.42);
}

.adm-login-submit {
  width: 100%;
  margin-top: 20px;
  min-height: 46px;
}

/* Dashboard */
.adm-dash-shell {
  width: min(1120px, calc(100% - 32px));
  margin: 0 auto;
  padding: 28px 0 56px;
  display: grid;
  gap: 20px;
}

.adm-section-stack {
  display: grid;
  gap: 18px;
}

.adm-topbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 18px;
  border-bottom: 1px solid rgba(226, 190, 109, 0.16);
}

.adm-topbar-title {
  margin: 6px 0 0;
  font-family: 'Cinzel', Georgia, serif;
  font-size: clamp(1.3rem, 1rem + 1vw, 1.8rem);
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #eef2f7;
  line-height: 1.2;
}

.adm-topbar-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

/* 2 Main Tabs */
.adm-main-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  padding: 5px;
  border-radius: 10px;
  background: rgba(8, 19, 34, 0.85);
  border: 1px solid rgba(226, 190, 109, 0.2);
}

.adm-main-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 46px;
  padding: 8px 14px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  color: #98a8bd;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: color 140ms ease, background-color 140ms ease, border-color 140ms ease;
}

.adm-main-tab:hover {
  color: #eef2f7;
}

.adm-main-tab.is-active {
  color: #eef2f7;
  border-color: rgba(226, 190, 109, 0.48);
  background: linear-gradient(180deg, rgba(226, 190, 109, 0.16), rgba(16, 34, 58, 0.96));
}

.adm-tab-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  padding: 2px 7px;
  border-radius: 999px;
  font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 0.74rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  background: rgba(152, 168, 189, 0.16);
  color: #dbe4ef;
}

.adm-main-tab.is-active .adm-tab-count {
  background: rgba(226, 190, 109, 0.22);
  color: #e2be6d;
}

.adm-stats-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

@media (min-width: 640px) {
  .adm-stats-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 860px) {
  .adm-stats-grid {
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 12px;
  }
}

.adm-stat-tab {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  min-height: 76px;
  padding: 13px 14px;
  text-align: left;
  background: #0c1a2e;
  border: 1px solid rgba(152, 168, 189, 0.2);
  border-radius: 10px;
  cursor: pointer;
  transition: border-color 140ms ease, background-color 140ms ease;
}

.adm-stat-tab:hover {
  border-color: rgba(226, 190, 109, 0.48);
  background: rgba(16, 34, 58, 0.92);
}

.adm-stat-tab.is-active {
  border-color: #e2be6d;
  background: linear-gradient(180deg, rgba(226, 190, 109, 0.14), rgba(16, 34, 58, 0.96));
  box-shadow: inset 0 1px 0 rgba(255, 243, 196, 0.16);
}

.adm-stat-label {
  font-size: 0.78rem;
  font-weight: 600;
  color: #98a8bd;
  line-height: 1.3;
}

.adm-stat-tab.is-active .adm-stat-label {
  color: #e2be6d;
}

.adm-stat-value {
  font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 1.35rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: #eef2f7;
  line-height: 1;
}

/* Search Toolbar */
.adm-toolbar {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

@media (min-width: 640px) {
  .adm-toolbar {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.adm-search-box {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1 1 auto;
  max-width: 460px;
  background: #081322;
  border: 1px solid rgba(226, 190, 109, 0.24);
  border-radius: 6px;
}

.adm-search-box:focus-within {
  border-color: #e2be6d;
}

.adm-search-icon {
  position: absolute;
  left: 13px;
  color: #98a8bd;
  pointer-events: none;
}

.adm-search-input {
  width: 100%;
  min-height: 44px;
  padding: 8px 46px 8px 40px;
  border: 0;
  outline: 0;
  background: transparent;
  font-size: 0.9rem;
  color: #eef2f7;
}

.adm-search-input::placeholder {
  color: rgba(152, 168, 189, 0.72);
}

.adm-search-input::-webkit-search-cancel-button {
  display: none;
}

.adm-search-clear {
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

.adm-result-meta {
  margin: 0;
  font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 0.8rem;
  font-variant-numeric: tabular-nums;
  color: #98a8bd;
}

/* Cards Grid */
.adm-cards-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px;
}

@media (min-width: 860px) {
  .adm-cards-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }
}

.adm-req-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 18px;
  gap: 14px;
  background: linear-gradient(180deg, rgba(16, 34, 58, 0.92), rgba(11, 24, 41, 0.96));
  border: 1px solid rgba(226, 190, 109, 0.22);
  border-radius: 10px;
  transition: border-color 140ms ease;
}

.adm-req-card.is-dirty {
  border-color: #e2be6d;
}

.adm-req-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  min-width: 0;
}

.adm-req-identity {
  min-width: 0;
}

.adm-req-gamertag {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: #eef2f7;
  overflow-wrap: anywhere;
  line-height: 1.3;
}

.adm-req-meta {
  margin: 4px 0 0;
  font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 0.74rem;
  color: #98a8bd;
  display: flex;
  flex-wrap: wrap;
  gap: 6px 10px;
}

.adm-badge {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 600;
  line-height: 1.2;
  border: 1px solid transparent;
  white-space: nowrap;
}

.adm-badge.st-review {
  color: #f3cf7a;
  background: rgba(226, 190, 109, 0.14);
  border-color: rgba(226, 190, 109, 0.42);
}

.adm-badge.st-accepted {
  color: #6ee7b7;
  background: rgba(16, 185, 129, 0.14);
  border-color: rgba(52, 211, 153, 0.42);
}

.adm-badge.st-rejected {
  color: #fca5a5;
  background: rgba(239, 68, 68, 0.14);
  border-color: rgba(248, 113, 113, 0.42);
}

.adm-badge.st-added {
  color: #7dd3fc;
  background: rgba(56, 189, 248, 0.14);
  border-color: rgba(56, 189, 248, 0.42);
}

.adm-req-body {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  min-width: 0;
}

.adm-req-desc {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.62;
  color: #dbe4ef;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.adm-domain-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 6px 11px;
  border-radius: 6px;
  font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 0.78rem;
  font-weight: 500;
  color: #e2be6d;
  text-decoration: none;
  background: rgba(226, 190, 109, 0.08);
  border: 1px solid rgba(226, 190, 109, 0.28);
}

.adm-domain-chip:hover {
  background: rgba(226, 190, 109, 0.16);
  border-color: #e2be6d;
}

.adm-domain-chip.is-disabled {
  color: #98a8bd;
  background: rgba(152, 168, 189, 0.08);
  border-color: rgba(152, 168, 189, 0.22);
  cursor: not-allowed;
}

.adm-req-foot {
  padding-top: 14px;
  border-top: 1px solid rgba(152, 168, 189, 0.16);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.adm-dirty-note {
  margin: 0;
  font-size: 0.76rem;
  font-weight: 600;
  color: #e2be6d;
  line-height: 1.2;
}

.adm-req-controls {
  display: flex;
  align-items: stretch;
  gap: 10px;
}

.adm-req-secondary {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.adm-req-secondary .adm-btn {
  flex: 1 1 0;
}

.adm-select {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 44px;
  padding: 0 34px 0 12px;
  border-radius: 6px;
  border: 1px solid rgba(226, 190, 109, 0.24);
  background-color: #081322;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23e2be6d' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  appearance: none;
  font-size: 0.88rem;
  font-weight: 500;
  color: #eef2f7;
  cursor: pointer;
}

.adm-select option {
  background: #0b1829;
  color: #eef2f7;
}

.adm-save-btn {
  min-width: 98px;
  flex-shrink: 0;
}

/* Modal Form Styles */
.adm-modal-form,
.adm-delete-content {
  display: grid;
  gap: 14px;
}

.adm-field {
  display: grid;
  gap: 6px;
}

.adm-field-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.adm-label-inline {
  font-size: 0.84rem;
  font-weight: 600;
  color: #eef2f7;
}

.adm-counter {
  font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 0.74rem;
  color: #98a8bd;
}

.adm-input,
.adm-textarea {
  width: 100%;
  padding: 10px 12px;
  border-radius: 6px;
  border: 1px solid rgba(226, 190, 109, 0.24);
  background: #081322;
  color: #eef2f7;
  font-size: 0.9rem;
  font-family: inherit;
}

.adm-input {
  min-height: 44px;
}

.adm-textarea {
  resize: vertical;
  line-height: 1.5;
}

.adm-field-hint {
  margin: 0;
  font-size: 0.76rem;
  color: #98a8bd;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.adm-form-error {
  margin: 0;
  padding: 10px 12px;
  border-radius: 6px;
  font-size: 0.84rem;
  color: #fca5a5;
  background: rgba(239, 68, 68, 0.14);
  border: 1px solid rgba(248, 113, 113, 0.42);
}

.adm-delete-meta {
  margin: 0;
  font-size: 0.94rem;
  color: #eef2f7;
}

.adm-delete-desc {
  margin: 0;
  font-size: 0.88rem;
  color: #dbe4ef;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

.adm-delete-warn {
  margin: 0;
  padding: 10px 12px;
  border-radius: 6px;
  font-size: 0.82rem;
  color: #f3cf7a;
  background: rgba(226, 190, 109, 0.1);
  border: 1px solid rgba(226, 190, 109, 0.34);
  line-height: 1.5;
}

/* Skeleton & States */
.adm-skeleton-card {
  height: 220px;
  border-radius: 10px;
  border: 1px solid rgba(152, 168, 189, 0.14);
  background: linear-gradient(
    90deg,
    rgba(16, 34, 58, 0.72) 25%,
    rgba(25, 50, 82, 0.84) 50%,
    rgba(16, 34, 58, 0.72) 75%
  );
  background-size: 200% 100%;
  animation: adm-shimmer 1.4s ease-in-out infinite;
}

@keyframes adm-shimmer {
  from {
    background-position: 200% 0;
  }
  to {
    background-position: -200% 0;
  }
}

.adm-state-panel {
  padding: 40px 24px;
  text-align: center;
  display: grid;
  justify-items: center;
  gap: 12px;
}

.adm-state-title {
  margin: 0;
  font-size: 1.02rem;
  font-weight: 600;
  color: #eef2f7;
}

.adm-state-desc {
  margin: 0;
  max-width: 440px;
  font-size: 0.9rem;
  color: #98a8bd;
}

/* Pagination */
.adm-pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 14px;
  border-top: 1px solid rgba(226, 190, 109, 0.16);
}

.adm-page-summary {
  margin: 0;
  font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 0.82rem;
  font-variant-numeric: tabular-nums;
  color: #98a8bd;
}

.adm-page-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.adm-page-indicator {
  min-width: 68px;
  text-align: center;
  font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 0.84rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: #eef2f7;
}

/* Toast Region */
.adm-toast-region {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 60;
  display: grid;
  gap: 10px;
  width: min(360px, calc(100vw - 32px));
  pointer-events: none;
}

.adm-toast {
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 12px 12px 14px;
  border-radius: 6px;
  background: #0f2036;
  border: 1px solid rgba(226, 190, 109, 0.48);
  box-shadow: 0 14px 32px rgba(2, 6, 14, 0.6);
  font-size: 0.86rem;
  color: #eef2f7;
  animation: adm-toast-in 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.adm-toast.is-success {
  border-color: rgba(52, 211, 153, 0.42);
}

.adm-toast.is-error {
  border-color: rgba(248, 113, 113, 0.42);
}

.adm-toast-close {
  min-width: 36px;
  min-height: 36px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: #98a8bd;
  cursor: pointer;
  flex-shrink: 0;
}

.adm-toast-close:hover {
  color: #eef2f7;
  background: rgba(255, 255, 255, 0.06);
}

@keyframes adm-toast-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 599px) {
  .adm-dash-shell {
    width: calc(100% - 24px);
    padding: 20px 0 40px;
    gap: 16px;
  }

  .adm-login-card {
    padding: 26px 20px;
  }

  .adm-topbar-actions {
    width: 100%;
  }

  .adm-topbar-actions .adm-btn {
    flex: 1 1 0;
  }

  .adm-main-tab {
    flex-direction: column;
    gap: 4px;
    font-size: 0.82rem;
    padding: 8px 6px;
    text-align: center;
  }

  .adm-req-card {
    padding: 15px;
  }

  .adm-req-controls {
    flex-direction: column;
  }

  .adm-save-btn {
    width: 100%;
  }

  .adm-pagination {
    flex-direction: column;
    align-items: stretch;
  }

  .adm-page-summary {
    text-align: center;
  }

  .adm-page-controls {
    justify-content: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
</style>

<template>
  <section id="mod-requests" class="grid gap-6 pt-4 border-t border-[rgba(212,175,55,0.2)]">
    <!-- Section Heading -->
    <div>
      <h2 class="font-display text-[clamp(1.3rem,1.05rem+0.9vw,1.7rem)] font-medium text-ivory leading-snug">
        {{ t('community.requests.title') }}
      </h2>
      <p class="text-mist text-[0.94rem] mt-1.5 max-w-[700px] leading-relaxed">
        {{ t('community.requests.subtitle') }}
      </p>
    </div>

    <!-- Request Form -->
    <div class="chronicle-panel chronicle-panel-ornate p-5 sm:p-7">
      <form class="grid gap-4" novalidate @submit.prevent="handleSubmit">
        <!-- Honeypot field (offscreen, not display:none) -->
        <div class="req-honeypot" aria-hidden="true">
          <label for="req-website">Website</label>
          <input
            id="req-website"
            v-model="honeypot"
            type="text"
            name="website"
            tabindex="-1"
            autocomplete="off"
          />
        </div>

        <div class="grid md:grid-cols-2 gap-4">
          <div class="grid gap-1.5 min-w-0">
            <div class="flex items-center justify-between gap-2">
              <label for="req-gamertag" class="text-[0.84rem] font-semibold text-ivory">
                {{ t('community.requests.gamertagLabel') }}
              </label>
              <span class="font-mono text-[0.74rem] text-muted tabular-nums">
                {{ gamertag.length }}/32
              </span>
            </div>
            <input
              id="req-gamertag"
              v-model="gamertag"
              type="text"
              minlength="2"
              maxlength="32"
              required
              autocomplete="username"
              class="req-input"
              :placeholder="t('community.requests.gamertagPlaceholder')"
            />
          </div>

          <div class="grid gap-1.5 min-w-0">
            <div class="flex items-center justify-between gap-2">
              <label for="req-link" class="text-[0.84rem] font-semibold text-ivory">
                {{ t('community.requests.linkLabel') }}
              </label>
              <span class="font-mono text-[0.74rem] text-muted tabular-nums">
                {{ linkUrl.length }}/300
              </span>
            </div>
            <input
              id="req-link"
              v-model="linkUrl"
              type="url"
              maxlength="300"
              required
              class="req-input"
              :placeholder="t('community.requests.linkPlaceholder')"
            />
          </div>
        </div>

        <div class="grid gap-1.5 min-w-0">
          <div class="flex items-center justify-between gap-2">
            <label for="req-description" class="text-[0.84rem] font-semibold text-ivory">
              {{ t('community.requests.descLabel') }}
            </label>
            <span class="font-mono text-[0.74rem] text-muted tabular-nums">
              {{ description.length }}/500
            </span>
          </div>
          <textarea
            id="req-description"
            v-model="description"
            rows="3"
            minlength="10"
            maxlength="500"
            required
            class="req-input req-textarea"
            :placeholder="t('community.requests.descPlaceholder')"
          />
          <p class="text-[0.78rem] text-muted m-0 leading-relaxed break-words">
            {{ t('community.requests.allowedDomainsHint') }}
            <span class="font-mono text-mist">{{ ALLOWED_REQUEST_DOMAINS.join(', ') }}</span>
          </p>
        </div>

        <p v-if="formError" class="req-feedback is-error" role="alert">
          {{ formError }}
        </p>
        <p v-else-if="formSuccess" class="req-feedback is-success" role="status">
          {{ formSuccess }}
        </p>

        <div class="flex flex-wrap items-center justify-end gap-3 pt-1">
          <button
            type="submit"
            class="btn-amber req-action-btn"
            :disabled="submitting"
          >
            {{ submitting ? t('community.requests.submitting') : t('community.requests.submit') }}
          </button>
        </div>
      </form>
    </div>

    <!-- Public Requests List -->
    <div ref="listTopRef" class="grid gap-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <h3 class="text-[1.06rem] font-semibold text-ivory">
            {{ t('community.requests.listTitle') }}
          </h3>
          <span class="font-mono text-[0.78rem] text-amber-light tabular-nums">
            {{ t('community.requests.totalLabel').replace('{count}', String(total)) }}
          </span>
        </div>

        <button
          type="button"
          class="btn-slate req-action-btn"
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
          <span>{{ loading ? t('community.requests.refreshing') : t('community.requests.refresh') }}</span>
        </button>
      </div>

      <!-- Loading Skeleton -->
      <div v-if="loading && !items.length" class="grid lg:grid-cols-2 gap-4" aria-busy="true">
        <div v-for="n in 4" :key="n" class="chronicle-panel p-5 grid gap-3">
          <div class="h-4 w-1/3 rounded-[3px] animate-pulse bg-surface" />
          <div class="h-3 w-full rounded-[3px] animate-pulse bg-surface/70" />
          <div class="h-3 w-2/3 rounded-[3px] animate-pulse bg-surface/70" />
        </div>
      </div>

      <!-- Error State -->
      <div
        v-else-if="error && !items.length"
        class="chronicle-panel chronicle-panel-ornate p-8 text-center grid justify-items-center gap-3.5"
      >
        <p class="text-ivory font-semibold">{{ t('community.requests.errorTitle') }}</p>
        <p class="text-mist text-[0.9rem] max-w-[460px]">{{ t('community.requests.errorBody') }}</p>
        <button type="button" class="btn-amber req-action-btn" @click="loadPage(page)">
          {{ t('community.requests.refresh') }}
        </button>
      </div>

      <!-- Empty State -->
      <div
        v-else-if="!loading && !items.length"
        class="chronicle-panel p-8 text-center text-mist text-[0.92rem]"
      >
        {{ t('community.requests.emptyList') }}
      </div>

      <!-- Request Cards -->
      <div v-else class="grid lg:grid-cols-2 gap-4">
        <article
          v-for="item in items"
          :key="item.id"
          class="chronicle-panel p-5 flex flex-col gap-3 min-w-0 max-w-full"
        >
          <div class="flex flex-wrap items-start justify-between gap-2 min-w-0">
            <div class="min-w-0">
              <div class="font-semibold text-ivory text-[0.96rem] break-words">
                {{ item.gamertag }}
              </div>
              <div v-if="item.created_at" class="font-mono text-[0.72rem] text-muted mt-0.5 tabular-nums">
                {{ formatRequestDate(item.created_at, isEn) }}
              </div>
            </div>
            <span class="req-status-badge shrink-0" :class="`is-${item.status}`">
              {{ statusLabel(item.status) }}
            </span>
          </div>

          <p class="text-[0.89rem] text-mist leading-relaxed whitespace-pre-line break-words m-0">
            {{ item.description }}
          </p>

          <div class="mt-auto pt-1 min-w-0">
            <a
              v-if="isAllowedRequestUrl(item.link_url)"
              :href="item.link_url"
              target="_blank"
              rel="noopener noreferrer nofollow ugc"
              class="req-ext-link"
            >
              <span class="truncate">{{ item.link_domain }}</span>
              <NavIcon name="external" :size="14" />
            </a>
            <span v-else class="font-mono text-[0.78rem] text-muted break-words">
              {{ item.link_domain }}
            </span>
          </div>
        </article>
      </div>

      <!-- Pagination Bar -->
      <nav
        v-if="items.length > 0"
        class="req-pagination chronicle-panel"
        :aria-label="t('community.requests.paginationAria')"
      >
        <p class="font-mono text-[0.82rem] text-mist tabular-nums m-0" aria-live="polite">
          {{ paginationSummary }}
        </p>
        <div class="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            class="btn-slate req-page-btn"
            :disabled="page <= 1 || loading"
            :aria-label="t('community.requests.prevPage')"
            @click="loadPage(page - 1, true)"
          >
            <NavIcon name="chevron-left" :size="16" />
          </button>
          <span class="font-mono text-[0.84rem] font-semibold text-ivory min-w-[56px] text-center tabular-nums" aria-live="polite">
            {{ page }} / {{ totalPages }}
          </span>
          <button
            type="button"
            class="btn-slate req-page-btn"
            :disabled="page >= totalPages || loading"
            :aria-label="t('community.requests.nextPage')"
            @click="loadPage(page + 1, true)"
          >
            <NavIcon name="chevron-right" :size="16" />
          </button>
        </div>
      </nav>
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  ALLOWED_REQUEST_DOMAINS,
  REQUESTS_PAGE_LIMIT,
  formatRequestDate,
  isAllowedRequestUrl,
  type ModRequestStatus
} from '~/composables/useModRequests'

const { t, isEn } = useI18n()
const { showToast } = useToast()
const {
  items,
  page,
  total,
  totalPages,
  loading,
  error,
  fetchRequests,
  submitRequest
} = useModRequests()

const listTopRef = ref<HTMLElement | null>(null)
const gamertag = ref('')
const description = ref('')
const linkUrl = ref('')
const honeypot = ref('')
const submitting = ref(false)
const formError = ref('')
const formSuccess = ref('')

const paginationSummary = computed(() => {
  const start = total.value === 0 ? 0 : (page.value - 1) * REQUESTS_PAGE_LIMIT + 1
  const end = Math.min(page.value * REQUESTS_PAGE_LIMIT, total.value)
  return t('community.requests.showingRange')
    .replace('{start}', String(start))
    .replace('{end}', String(end))
    .replace('{total}', String(total.value))
})

function statusLabel(status: ModRequestStatus): string {
  if (status === 'accepted') return t('community.requests.statusAccepted')
  if (status === 'rejected') return t('community.requests.statusRejected')
  if (status === 'added') return t('community.requests.statusAdded')
  return t('community.requests.statusReview')
}

function validateClient(): string | null {
  const gt = gamertag.value.trim()
  if (gt.length < 2 || gt.length > 32) return t('community.requests.errGamertag')
  const desc = description.value.trim()
  if (desc.length < 10 || desc.length > 500) return t('community.requests.errDescription')
  const url = linkUrl.value.trim()
  if (!isAllowedRequestUrl(url)) return t('community.requests.errLink')
  return null
}

function mapServerError(err: any): string {
  const status = err?.status
  const serverMsg = typeof err?.message === 'string' && !err.message.startsWith('HTTP ')
    ? err.message
    : ''
  if (status === 409) return serverMsg || t('community.requests.errHttp409')
  if (status === 429) return serverMsg || t('community.requests.errHttp429')
  if (status === 400) return serverMsg || t('community.requests.errHttp400')
  if (status === 500) return serverMsg || t('community.requests.errHttp500')
  return t('community.requests.errNetwork')
}

async function handleSubmit() {
  formError.value = ''
  formSuccess.value = ''

  const clientErr = validateClient()
  if (clientErr) {
    formError.value = clientErr
    return
  }

  submitting.value = true
  try {
    const res = await submitRequest({
      gamertag: gamertag.value,
      description: description.value,
      link_url: linkUrl.value,
      website: honeypot.value
    })
    gamertag.value = ''
    description.value = ''
    linkUrl.value = ''
    honeypot.value = ''
    const msg = res.is_visible === false
      ? t('community.requests.successPending')
      : t('community.requests.successPublic')
    formSuccess.value = msg
    showToast(msg)
    await fetchRequests(1)
  } catch (err: any) {
    formError.value = mapServerError(err)
  } finally {
    submitting.value = false
  }
}

async function loadPage(target: number, scrollIfNeeded = false) {
  await fetchRequests(target)
  if (!scrollIfNeeded || !import.meta.client) return
  nextTick(() => {
    const el = listTopRef.value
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

onMounted(() => {
  fetchRequests(1)
})
</script>

<style scoped>
.req-honeypot {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
}

.req-input {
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
.req-input::placeholder {
  color: var(--text-muted);
}
.req-input:focus {
  outline: none;
  border-color: var(--gold-light);
  box-shadow: 0 0 0 2px rgba(212, 175, 55, 0.18);
}

.req-textarea {
  min-height: 96px;
  resize: vertical;
  line-height: 1.5;
}

.req-action-btn {
  min-height: 44px;
  padding: 0 18px;
  font-size: 0.86rem;
}
.req-action-btn:disabled {
  cursor: not-allowed;
  opacity: 0.65;
  filter: none;
  transform: none;
}

.req-feedback {
  margin: 0;
  font-size: 0.86rem;
  line-height: 1.45;
  padding: 10px 12px;
  border-radius: 4px;
}
.req-feedback.is-error {
  color: var(--text-primary);
  border: 1px solid rgba(248, 113, 113, 0.45);
  background: rgba(127, 29, 29, 0.25);
}
.req-feedback.is-success {
  color: var(--gold-bright);
  border: 1px solid rgba(212, 175, 55, 0.45);
  background: rgba(212, 175, 55, 0.12);
}

.req-status-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 8px;
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  border: 1px solid rgba(148, 174, 200, 0.3);
  color: var(--text-mist);
  background: rgba(29, 58, 79, 0.35);
}
.req-status-badge.is-review {
  color: var(--gold-light);
  border-color: rgba(212, 175, 55, 0.4);
  background: rgba(212, 175, 55, 0.12);
}
.req-status-badge.is-accepted,
.req-status-badge.is-added {
  color: var(--tide-mist);
  border-color: rgba(126, 182, 204, 0.5);
  background: rgba(29, 58, 79, 0.55);
}
.req-status-badge.is-rejected {
  color: var(--text-primary);
  border-color: rgba(248, 113, 113, 0.45);
  background: rgba(127, 29, 29, 0.3);
}

.req-ext-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  min-height: 36px;
  padding: 4px 10px;
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--gold-light);
  border: 1px solid rgba(212, 175, 55, 0.32);
  background: rgba(212, 175, 55, 0.08);
  transition: border-color 150ms var(--ease-tide), color 150ms var(--ease-tide), background-color 150ms var(--ease-tide);
}
.req-ext-link:hover {
  color: var(--gold-bright);
  border-color: rgba(230, 194, 122, 0.62);
  background: rgba(212, 175, 55, 0.16);
}
.req-ext-link:focus-visible {
  outline: 2px solid var(--gold-bright);
  outline-offset: 2px;
}

.req-pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 16px;
  padding: 12px 16px;
}

.req-page-btn {
  min-width: 44px;
  min-height: 44px;
  padding: 0 10px;
}
.req-page-btn:disabled {
  cursor: not-allowed;
  color: var(--text-mist);
  border-color: rgba(148, 174, 200, 0.18);
  filter: none;
  transform: none;
}

@media (max-width: 639px) {
  .req-pagination {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
}
</style>

<template>
  <div ref="lbRootRef">
    <PageHeader
      :crumb="t('leaderboard.crumb')"
      :title="t('leaderboard.title')"
      :lead="t('leaderboard.lead')"
      eyebrow="Hall of Fame"
      :bg-image="assetUrl('assets/img/old/bg-masthead.webp')"
    />

    <div class="w-[min(1180px,calc(100%-40px))] mx-auto py-10 grid gap-7">
      <!-- Status / Last Updated Bar -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="text-[0.84rem] text-mist font-mono min-w-0">
          <template v-if="formattedUpdatedAt">
            <span class="text-muted">{{ t('leaderboard.updatedLabel') }}</span>
            <span class="text-ivory ml-1.5">{{ formattedUpdatedAt }}</span>
          </template>
          <span v-else-if="loading" class="text-muted">{{ t('leaderboard.loading') }}</span>
        </div>

        <button
          type="button"
          class="btn-slate lb-refresh-btn"
          :disabled="loading"
          @click="refresh"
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
          <span>{{ loading ? t('leaderboard.refreshing') : t('leaderboard.refresh') }}</span>
        </button>
      </div>

      <!-- 4 Category Tabs (Tactile Bevel, Local In-Memory Switch) -->
      <div
        class="flex flex-wrap gap-2.5"
        role="tablist"
        :aria-label="t('leaderboard.tabsAria')"
        @keydown="onTabKeydown"
      >
        <button
          v-for="tab in categoryTabs"
          :id="`lb-tab-${tab.id}`"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="activeBoardId === tab.id"
          :aria-controls="`lb-panel-${tab.id}`"
          :tabindex="activeBoardId === tab.id ? 0 : -1"
          class="lb-tab-btn"
          :class="activeBoardId === tab.id ? 'btn-amber' : 'btn-slate'"
          @click="selectBoard(tab.id)"
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- Active Board Panel -->
      <div
        :id="`lb-panel-${activeBoardId}`"
        role="tabpanel"
        :aria-labelledby="`lb-tab-${activeBoardId}`"
        class="grid gap-6"
      >
        <!-- Subtitle + Controls Bar -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="min-w-0">
            <h2 class="font-display text-[clamp(1.2rem,1rem+0.8vw,1.5rem)] font-medium text-ivory leading-snug">
              {{ activeTabLabel }}
            </h2>
            <p v-if="activeBoard?.subtitle" class="text-[0.88rem] text-mist mt-1">
              {{ activeBoard.subtitle }}
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            <div class="am-search-wrap sm:w-[250px]">
              <NavIcon name="search" :size="16" class="am-search-icon" />
              <input
                v-model="searchQuery"
                type="search"
                class="am-search-input"
                :placeholder="isPartyBoard ? t('leaderboard.searchPartyPlaceholder') : t('leaderboard.searchPlayerPlaceholder')"
                :aria-label="isPartyBoard ? t('leaderboard.searchPartyPlaceholder') : t('leaderboard.searchPlayerPlaceholder')"
                autocomplete="off"
              />
            </div>

            <!-- Platform filter ONLY for player boards -->
            <div
              v-if="!isPartyBoard"
              class="inline-flex rounded-[6px] border border-[rgba(212,175,55,0.28)] bg-[#0A121E] p-1 gap-1 self-start sm:self-auto"
              role="group"
              :aria-label="t('leaderboard.platformFilterAria')"
            >
              <button
                v-for="pf in platformOptions"
                :key="pf.id"
                type="button"
                class="lb-pf-btn"
                :class="{ active: platformFilter === pf.id }"
                :aria-pressed="platformFilter === pf.id"
                @click="platformFilter = pf.id"
              >
                {{ pf.label }}
              </button>
            </div>
          </div>
        </div>

        <!-- Loading Skeleton -->
        <div v-if="loading && !data" class="grid gap-5" aria-busy="true">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div v-for="n in 3" :key="n" class="chronicle-panel p-5 h-[132px] animate-pulse bg-[#0E1B2B]/70" />
          </div>
          <div class="chronicle-panel chronicle-panel-ornate p-6 grid gap-3">
            <div v-for="n in 6" :key="n" class="h-10 rounded-[4px] bg-[#132238]/70 animate-pulse" />
          </div>
        </div>

        <!-- Error State -->
        <div
          v-else-if="error && !data"
          class="chronicle-panel chronicle-panel-ornate p-8 text-center grid justify-items-center gap-4"
        >
          <p class="text-ivory font-semibold">{{ t('leaderboard.errorTitle') }}</p>
          <p class="text-mist text-[0.9rem] max-w-[460px]">{{ t('leaderboard.errorBody') }}</p>
          <button type="button" class="btn-amber" @click="refresh">
            {{ t('leaderboard.retry') }}
          </button>
        </div>

        <!-- Empty Boards State -->
        <div
          v-else-if="!loading && data && !activeBoard?.entries?.length"
          class="chronicle-panel chronicle-panel-ornate p-8 text-center text-mist"
        >
          {{ t('leaderboard.emptyBoard') }}
        </div>

        <!-- Live Content -->
        <template v-else-if="activeBoard">
          <!-- Top 3 Podium (shown only when search empty and platform === 'all') -->
          <section
            v-if="showPodium && podiumEntries.length"
            class="lb-podium grid grid-cols-1 md:grid-cols-3 gap-4 items-end"
            :aria-label="t('leaderboard.podiumAria')"
          >
            <article
              v-for="entry in podiumEntries"
              :key="`podium-${activeBoardId}-${entry.rank}-${entry.name}`"
              class="lb-podium-card chronicle-panel chronicle-panel-ornate"
              :class="[
                `is-rank-${entry.rank}`,
                entry.rank === 1 ? 'md:order-2' : entry.rank === 2 ? 'md:order-1' : 'md:order-3'
              ]"
            >
              <div class="flex items-center justify-between gap-2 mb-4">
                <span class="font-mono text-[0.8rem] font-semibold tracking-[0.08em]" :class="entry.rank === 1 ? 'text-amber-bright' : 'text-amber-light'">
                  #{{ entry.rank }}
                </span>
                <span v-if="!isPartyBoard && isBedrockPlayer(entry)" class="lb-be-badge">BE</span>
                <span v-else-if="!isPartyBoard && entry.extra" class="lb-extra-badge truncate max-w-[140px]">{{ entry.extra }}</span>
                <span v-else-if="isPartyBoard && entry.members != null" class="font-mono text-[0.74rem] text-tide-mist">
                  {{ entry.members }} {{ t('leaderboard.membersUnit') }}
                </span>
              </div>

              <div class="flex items-center gap-3 min-w-0">
                <!-- Avatar / Monogram / Party Crest -->
                <div class="lb-avatar shrink-0" :class="{ 'is-rank-1': entry.rank === 1 }" aria-hidden="true">
                  <img
                    v-if="resolveAvatarSrc(entry)"
                    :key="`podium-img-${avatarKey(entry)}-${failedAvatars[avatarKey(entry)] || 'ok'}`"
                    :src="resolveAvatarSrc(entry)!"
                    alt=""
                    width="44"
                    height="44"
                    loading="lazy"
                    decoding="async"
                    referrerpolicy="no-referrer"
                    class="w-full h-full object-cover mc-pixel"
                    @error="onAvatarError(entry)"
                  />
                  <svg
                    v-else-if="isPartyBoard"
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.9"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    class="text-amber-light"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                  <span v-else class="font-mono text-[0.85rem] font-semibold text-amber-light">
                    {{ getInitials(entry.name) }}
                  </span>
                </div>

                <div class="min-w-0">
                  <div class="font-semibold text-ivory text-[0.98rem] truncate">
                    {{ entry.name }}
                  </div>
                  <div
                    class="font-mono font-semibold text-[0.95rem] mt-0.5 tabular-nums"
                    :class="entry.rank === 1 ? 'text-amber-bright' : 'text-amber-light'"
                    :title="activeBoardId === 'vault_balance' ? formatExactCurrency(entry.value) : undefined"
                  >
                    {{ formatLeaderboardValue(activeBoardId, entry.value) }}
                  </div>
                </div>
              </div>
            </article>
          </section>

          <!-- Full Ranking Table -->
          <div
            v-if="!showPodium || tableEntries.length > 0"
            ref="tablePanelRef"
            class="chronicle-panel chronicle-panel-ornate overflow-hidden"
          >
            <div v-if="!filteredEntries.length" class="p-8 text-center text-mist text-[0.9rem]">
              {{ t('leaderboard.emptyFiltered') }}
            </div>

            <div v-else class="am-table-wrap !border-0 !bg-transparent">
              <table class="am-table lb-table">
                <thead>
                  <tr>
                    <th scope="col" class="w-[56px]">#</th>
                    <th scope="col">{{ isPartyBoard ? t('leaderboard.colParty') : t('leaderboard.colPlayer') }}</th>
                    <th v-if="isPartyBoard" scope="col" class="text-right w-[110px]">{{ t('leaderboard.colMembers') }}</th>
                    <th scope="col" class="text-right w-[140px]">{{ valueColumnLabel }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(entry, idx) in paginatedEntries"
                    :key="`row-${activeBoardId}-${entry.rank ?? (startIndex + idx + rankOffset + 1)}-${entry.name}`"
                  >
                    <td class="font-mono font-semibold tabular-nums" :class="(entry.rank ?? (startIndex + idx + rankOffset + 1)) <= 3 ? 'text-amber-bright' : 'text-mist'">
                      {{ entry.rank ?? (startIndex + idx + rankOffset + 1) }}
                    </td>
                    <td class="min-w-0">
                      <div class="flex items-center gap-3 min-w-0">
                        <div class="lb-avatar-sm shrink-0" aria-hidden="true">
                          <img
                            v-if="resolveAvatarSrc(entry)"
                            :key="`row-img-${avatarKey(entry)}-${failedAvatars[avatarKey(entry)] || 'ok'}`"
                            :src="resolveAvatarSrc(entry)!"
                            alt=""
                            width="28"
                            height="28"
                            loading="lazy"
                            decoding="async"
                            referrerpolicy="no-referrer"
                            class="w-full h-full object-cover mc-pixel"
                            @error="onAvatarError(entry)"
                          />
                          <svg
                            v-else-if="isPartyBoard"
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            class="text-amber-light"
                          >
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                          </svg>
                          <span v-else class="font-mono text-[0.68rem] font-semibold text-amber-light">
                            {{ getInitials(entry.name) }}
                          </span>
                        </div>

                        <div class="flex flex-wrap items-center gap-2 min-w-0">
                          <span class="font-semibold text-ivory truncate max-w-[170px] sm:max-w-none">{{ entry.name }}</span>
                          <span v-if="!isPartyBoard && isBedrockPlayer(entry)" class="lb-be-badge">BE</span>
                          <span v-if="!isPartyBoard && entry.extra" class="lb-extra-badge hidden sm:inline-flex">{{ entry.extra }}</span>
                        </div>
                      </div>
                    </td>
                    <td v-if="isPartyBoard" class="text-right font-mono text-mist tabular-nums">
                      {{ entry.members ?? '-' }}
                    </td>
                    <td
                      class="text-right font-mono font-semibold text-amber-light whitespace-nowrap tabular-nums"
                      :title="activeBoardId === 'vault_balance' ? formatExactCurrency(entry.value) : undefined"
                    >
                      {{ formatLeaderboardValue(activeBoardId, entry.value) }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Pagination Controls Bar -->
            <nav
              class="lb-pagination"
              :aria-label="t('leaderboard.paginationAria')"
            >
              <p class="lb-page-summary font-mono tabular-nums" aria-live="polite">
                {{ paginationSummary }}
              </p>

              <div class="lb-page-controls">
                <button
                  type="button"
                  class="btn-slate lb-page-btn"
                  :disabled="currentPage <= 1"
                  :aria-label="t('leaderboard.prevPage')"
                  @click="goToPage(currentPage - 1)"
                >
                  <NavIcon name="chevron-left" :size="16" />
                </button>

                <div class="hidden sm:inline-flex items-center gap-1.5">
                  <template v-for="(item, i) in visiblePages" :key="`pg-${i}-${item}`">
                    <span
                      v-if="item === 'ellipsis'"
                      class="lb-page-ellipsis font-mono"
                      aria-hidden="true"
                    >...</span>
                    <button
                      v-else
                      type="button"
                      class="lb-page-num font-mono tabular-nums"
                      :class="currentPage === item ? 'btn-amber' : 'btn-slate'"
                      :aria-current="currentPage === item ? 'page' : undefined"
                      :aria-label="t('leaderboard.pageAria').replace('{page}', String(item))"
                      @click="goToPage(item)"
                    >
                      {{ item }}
                    </button>
                  </template>
                </div>

                <span class="lb-page-mobile inline-flex sm:hidden font-mono tabular-nums" aria-live="polite">
                  {{ currentPage }} / {{ totalPages }}
                </span>

                <button
                  type="button"
                  class="btn-slate lb-page-btn"
                  :disabled="currentPage >= totalPages"
                  :aria-label="t('leaderboard.nextPage')"
                  @click="goToPage(currentPage + 1)"
                >
                  <NavIcon name="chevron-right" :size="16" />
                </button>
              </div>
            </nav>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  BOARD_ORDER,
  formatExactCurrency,
  formatLeaderboardValue,
  formatUpdatedAt,
  getInitials,
  getJavaAvatarUrl,
  getTextureAvatarUrl,
  isBedrockPlayer,
  isValidTextureId,
  type LeaderboardEntry
} from '~/composables/useLeaderboard'

const { t, isEn } = useI18n()
const { assetUrl } = useAssetUrl()
const { data, loading, error, refresh } = useLeaderboard()

useHead({
  title: 'Leaderboard: AMORFATI',
  meta: [
    {
      name: 'description',
      content: 'Live AMORFATI leaderboards: Top Rank, Top Party, Top Skills, and Top Balance.'
    }
  ]
})

const PAGE_SIZE = 10

const lbRootRef = ref<HTMLElement | null>(null)
const tablePanelRef = ref<HTMLElement | null>(null)
useChronicleMotion(lbRootRef)

const activeBoardId = ref<string>(BOARD_ORDER[0])
const searchQuery = ref('')
const platformFilter = ref<'all' | 'java' | 'bedrock'>('all')
const currentPage = ref(1)
const failedAvatars = reactive<Record<string, 'texture' | 'all'>>({})

const categoryTabs = computed(() => [
  { id: 'alonsoleagues_points', label: t('leaderboard.tabRank') },
  { id: 'party_level', label: t('leaderboard.tabParty') },
  { id: 'valhallammo_skills', label: t('leaderboard.tabSkills') },
  { id: 'vault_balance', label: t('leaderboard.tabBalance') }
])

const platformOptions = computed(() => [
  { id: 'all' as const, label: t('leaderboard.filterAll') },
  { id: 'java' as const, label: 'Java' },
  { id: 'bedrock' as const, label: 'Bedrock' }
])

const activeBoard = computed(() =>
  data.value?.boards.find((b) => b.id === activeBoardId.value) || null
)

const isPartyBoard = computed(() =>
  activeBoard.value?.kind === 'party' || activeBoardId.value === 'party_level'
)

const activeTabLabel = computed(() =>
  categoryTabs.value.find((tab) => tab.id === activeBoardId.value)?.label || activeBoard.value?.title || ''
)

const valueColumnLabel = computed(() => {
  if (activeBoardId.value === 'alonsoleagues_points') return t('leaderboard.colScore')
  if (activeBoardId.value === 'vault_balance') return t('leaderboard.colBalance')
  return t('leaderboard.colLevel')
})

const formattedUpdatedAt = computed(() =>
  formatUpdatedAt(data.value?.updated_at, isEn.value)
)

const filteredEntries = computed(() => {
  const entries = activeBoard.value?.entries || []
  const q = searchQuery.value.trim().toLowerCase()

  return entries.filter((entry) => {
    if (!isPartyBoard.value) {
      const be = isBedrockPlayer(entry)
      if (platformFilter.value === 'java' && be) return false
      if (platformFilter.value === 'bedrock' && !be) return false
    }
    if (!q) return true
    return (
      entry.name.toLowerCase().includes(q) ||
      (entry.extra || '').toLowerCase().includes(q)
    )
  })
})

const showPodium = computed(() =>
  !searchQuery.value.trim() && (isPartyBoard.value || platformFilter.value === 'all')
)

const podiumEntries = computed(() =>
  (activeBoard.value?.entries || []).slice(0, 3)
)

const tableEntries = computed(() =>
  showPodium.value ? filteredEntries.value.slice(3) : filteredEntries.value
)

const totalItems = computed(() => tableEntries.value.length)
const totalPages = computed(() => Math.max(1, Math.ceil(totalItems.value / PAGE_SIZE)))
const startIndex = computed(() => (currentPage.value - 1) * PAGE_SIZE)
const paginatedEntries = computed(() =>
  tableEntries.value.slice(startIndex.value, startIndex.value + PAGE_SIZE)
)
const rankOffset = computed(() => (showPodium.value ? 3 : 0))
const rangeStart = computed(() => (totalItems.value === 0 ? 0 : startIndex.value + rankOffset.value + 1))
const rangeEnd = computed(() =>
  totalItems.value === 0 ? 0 : startIndex.value + rankOffset.value + paginatedEntries.value.length
)

const paginationSummary = computed(() => {
  const unit = isPartyBoard.value ? t('leaderboard.unitParties') : t('leaderboard.unitPlayers')
  const total = showPodium.value ? filteredEntries.value.length : totalItems.value
  return t('leaderboard.showingRange')
    .replace('{start}', String(rangeStart.value))
    .replace('{end}', String(rangeEnd.value))
    .replace('{total}', String(total))
    .replace('{unit}', unit)
})

const visiblePages = computed<(number | 'ellipsis')[]>(() => {
  const total = totalPages.value
  const current = currentPage.value
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1)
  }
  const pages: (number | 'ellipsis')[] = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  if (start > 2) pages.push('ellipsis')
  for (let p = start; p <= end; p++) pages.push(p)
  if (end < total - 1) pages.push('ellipsis')
  pages.push(total)
  return pages
})

watch([searchQuery, platformFilter], () => {
  currentPage.value = 1
})

watch(totalPages, (maxPage) => {
  if (currentPage.value > maxPage) {
    currentPage.value = maxPage
  }
})

watch(() => data.value, () => {
  resetAvatarErrors()
})

function resetAvatarErrors() {
  for (const key of Object.keys(failedAvatars)) {
    delete failedAvatars[key]
  }
}

function goToPage(page: number) {
  const target = Math.min(Math.max(1, page), totalPages.value)
  if (target === currentPage.value) return
  currentPage.value = target
  resetAvatarErrors()
  nextTick(() => {
    const el = tablePanelRef.value
    if (!el || !import.meta.client) return
    const rect = el.getBoundingClientRect()
    const navOffset = 88
    if (rect.top < navOffset) {
      const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      const top = Math.max(0, window.scrollY + rect.top - navOffset)
      window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' })
    }
  })
}

function selectBoard(id: string) {
  activeBoardId.value = id
  searchQuery.value = ''
  platformFilter.value = 'all'
  currentPage.value = 1
  resetAvatarErrors()
}

function onTabKeydown(ev: KeyboardEvent) {
  const idx = categoryTabs.value.findIndex((t) => t.id === activeBoardId.value)
  if (idx === -1) return
  let nextIdx = idx
  if (ev.key === 'ArrowRight') nextIdx = (idx + 1) % categoryTabs.value.length
  else if (ev.key === 'ArrowLeft') nextIdx = (idx - 1 + categoryTabs.value.length) % categoryTabs.value.length
  else if (ev.key === 'Home') nextIdx = 0
  else if (ev.key === 'End') nextIdx = categoryTabs.value.length - 1
  else return
  ev.preventDefault()
  const nextTab = categoryTabs.value[nextIdx]
  selectBoard(nextTab.id)
  nextTick(() => {
    document.getElementById(`lb-tab-${nextTab.id}`)?.focus()
  })
}

function avatarKey(entry: LeaderboardEntry): string {
  return `${activeBoardId.value}:${entry.rank}:${entry.name}:${(entry.texture_id || '').toLowerCase()}`
}

function resolveAvatarSrc(entry: LeaderboardEntry): string | null {
  if (isPartyBoard.value) return null
  const key = avatarKey(entry)
  const failState = failedAvatars[key]
  if (failState === 'all') return null
  if (failState !== 'texture') {
    const texUrl = getTextureAvatarUrl(entry.texture_id)
    if (texUrl) return texUrl
  }
  if (!isBedrockPlayer(entry)) {
    return getJavaAvatarUrl(entry.name)
  }
  return null
}

function onAvatarError(entry: LeaderboardEntry) {
  const key = avatarKey(entry)
  if (
    failedAvatars[key] !== 'texture' &&
    isValidTextureId(entry.texture_id) &&
    !isBedrockPlayer(entry) &&
    entry.name
  ) {
    failedAvatars[key] = 'texture'
  } else {
    failedAvatars[key] = 'all'
  }
}

onMounted(() => {
  refresh()
})
</script>

<style scoped>
.lb-refresh-btn {
  min-height: 38px;
  padding: 0 14px;
  font-size: 0.82rem;
}

.lb-tab-btn {
  min-height: 42px;
  padding: 0 16px;
  font-size: 0.86rem;
}

.lb-pf-btn {
  appearance: none;
  border: 0;
  border-radius: 4px;
  padding: 6px 12px;
  min-height: 34px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-muted);
  background: transparent;
  cursor: pointer;
  transition: color 140ms var(--ease-tide), background-color 140ms var(--ease-tide);
}
.lb-pf-btn:hover {
  color: var(--text-primary);
}
.lb-pf-btn.active {
  color: var(--gold-bright);
  background: rgba(212, 175, 55, 0.18);
}

.lb-podium-card {
  padding: 20px 22px;
  border-radius: 5px;
}
.lb-podium-card.is-rank-1 {
  padding: 26px 22px;
  border-color: rgba(230, 194, 122, 0.62);
  box-shadow:
    inset 0 1px 0 rgba(255, 243, 196, 0.18),
    0 16px 38px rgba(2, 6, 14, 0.62),
    0 0 24px rgba(212, 175, 55, 0.14);
}

.lb-avatar {
  width: 44px;
  height: 44px;
  border-radius: 5px;
  overflow: hidden;
  border: 1px solid rgba(212, 175, 55, 0.36);
  background: var(--bg-navy);
  display: grid;
  place-items: center;
}
.lb-avatar.is-rank-1 {
  width: 50px;
  height: 50px;
  border-color: var(--gold-light);
}

.lb-avatar-sm {
  width: 28px;
  height: 28px;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid rgba(212, 175, 55, 0.24);
  background: var(--bg-navy);
  display: grid;
  place-items: center;
}

.lb-be-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 6px;
  border-radius: 3px;
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--tide-mist);
  border: 1px solid rgba(126, 182, 204, 0.4);
  background: rgba(29, 58, 79, 0.45);
}

.lb-extra-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 7px;
  border-radius: 3px;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 500;
  color: var(--gold-light);
  border: 1px solid rgba(212, 175, 55, 0.3);
  background: rgba(212, 175, 55, 0.1);
}

.lb-table th,
.lb-table td {
  vertical-align: middle;
  padding: 12px 14px;
}

.lb-pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 16px;
  padding: 14px 16px;
  border-top: 1px solid rgba(212, 175, 55, 0.16);
}

.lb-page-summary {
  margin: 0;
  font-size: 0.82rem;
  color: var(--text-mist);
  line-height: 1.4;
}

.lb-page-controls {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.lb-page-btn,
.lb-page-num {
  min-width: 44px;
  min-height: 44px;
  padding: 0 10px;
  font-size: 0.84rem;
  line-height: 1;
}

.lb-page-btn:focus-visible,
.lb-page-num:focus-visible {
  outline: 2px solid var(--gold-bright);
  outline-offset: 2px;
}

.lb-page-btn:disabled {
  cursor: not-allowed;
  color: var(--text-mist);
  border-color: rgba(148, 174, 200, 0.18);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.05),
    inset 0 -1px 0 rgba(0, 0, 0, 0.35);
  filter: none;
  transform: none;
}

.lb-page-btn:disabled:hover,
.lb-page-btn:disabled:active {
  color: var(--text-mist);
  border-color: rgba(148, 174, 200, 0.18);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.05),
    inset 0 -1px 0 rgba(0, 0, 0, 0.35);
  filter: none;
  transform: none;
}

.lb-page-btn:disabled:hover :deep(.nav-icon) {
  transform: none;
}

.lb-page-ellipsis {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  color: var(--text-muted);
  font-size: 0.84rem;
  user-select: none;
}

.lb-page-mobile {
  align-items: center;
  justify-content: center;
  min-width: 56px;
  padding: 0 6px;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-primary);
}

@media (max-width: 639px) {
  .lb-table th,
  .lb-table td {
    padding: 10px 10px;
    font-size: 0.84rem;
  }

  .lb-pagination {
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 14px 12px;
    gap: 10px;
  }
}
</style>

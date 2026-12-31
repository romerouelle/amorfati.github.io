<template>
  <div>
    <PageHeader
      :crumb="t('dp.crumbCurrent')"
      :title="`Datapack ${t('dp.titleRest')}`"
      :lead="t('dp.heroSub')"
      :eyebrow="t('dp.eyebrow')"
      parent-to="/wiki"
      :parent-label="t('dp.crumbWiki')"
    >
      <template #actions>
        <NuxtLink to="/wiki" class="btn-slate font-semibold">
          <NavIcon name="chevron-left" :size="15" />
          <span>{{ t('dp.backWiki') }}</span>
        </NuxtLink>
        <NuxtLink to="/wiki/enchantments" class="btn-amber font-semibold">
          <span>{{ t('dp.openEnch') }}</span>
          <NavIcon name="arrow-right" :size="15" />
        </NuxtLink>
        <NuxtLink to="/wiki/tool-trims" class="btn-slate font-semibold">
          <span>Tool Trims</span>
          <NavIcon name="arrow-right" :size="14" />
        </NuxtLink>
        <NuxtLink to="/wiki/items" class="btn-slate font-semibold">
          <span>{{ isEn ? 'Items & Recipes' : 'Item & Resep' }}</span>
          <NavIcon name="arrow-right" :size="14" />
        </NuxtLink>
        <NuxtLink to="/wiki/dungeons" class="btn-slate font-semibold">
          <span>{{ isEn ? 'Dungeons & Raids' : 'Dungeon & Raid' }}</span>
          <NavIcon name="arrow-right" :size="14" />
        </NuxtLink>
        <button type="button" class="btn-slate font-semibold" @click="expandAll">{{ t('dp.expandAll') }}</button>
        <button type="button" class="btn-slate font-semibold" @click="collapseAll">{{ t('dp.collapseAll') }}</button>
      </template>
    </PageHeader>

    <div class="w-[min(1280px,calc(100%-32px))] mx-auto py-10 grid gap-6">
      <WikiCatalogTabs group="dungeons-datapacks" />

      <!-- KPIs -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">{{ activeCount }}</div>
          <div class="text-[0.8rem] text-mist mt-0.5">{{ isEn ? 'Active /world/datapacks/' : 'Datapack Aktif di Server' }}</div>
        </ChronicleFrame>
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">{{ contentPackCount }}</div>
          <div class="text-[0.8rem] text-mist mt-0.5">{{ isEn ? 'Active Content Pack (v12)' : 'Content Pack Aktif (v12)' }}</div>
        </ChronicleFrame>
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">{{ dimensionCount }}</div>
          <div class="text-[0.8rem] text-mist mt-0.5">{{ isEn ? 'Dimension Groups' : 'Cakupan Dimensi' }}</div>
        </ChronicleFrame>
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">{{ allEntries.length }}</div>
          <div class="text-[0.8rem] text-mist mt-0.5">{{ isEn ? 'Documented Entries (12 Sections)' : 'Entri Lengkap (12 Bagian)' }}</div>
        </ChronicleFrame>
      </div>

      <!-- Search & Filter Toolbar -->
      <ChronicleFrame ornate padding-class="p-4">
        <div class="grid md:grid-cols-[1fr_200px_190px_auto] gap-3">
          <div class="am-search-wrap">
            <NavIcon name="search" :size="16" class="am-search-icon" />
            <input
              v-model="query"
              type="search"
              class="am-search-input"
              :placeholder="t('dp.searchPlaceholder')"
              autocomplete="off"
            />
          </div>
          <select v-model="selectedCat" class="am-select" aria-label="Filter by category">
            <option value="all">{{ t('dp.catAll') }}</option>
            <option value="worldgen">{{ t('dp.catWorldgen') }}</option>
            <option value="dungeons">{{ t('dp.catDungeons') }}</option>
            <option value="nether">{{ t('dp.catNether') }}</option>
            <option value="end">{{ t('dp.catEnd') }}</option>
            <option value="bosses">{{ t('dp.catBosses') }}</option>
            <option value="utility">{{ t('dp.catUtility') }}</option>
          </select>
          <select v-model="selectedDim" class="am-select" aria-label="Filter by dimension">
            <option value="all">{{ t('dp.dimAll') }}</option>
            <option value="overworld">Overworld</option>
            <option value="nether">The Nether</option>
            <option value="end">The End</option>
            <option value="lobby">{{ t('dp.dimLobby') }}</option>
            <option value="multi">{{ t('dp.dimMulti') }}</option>
          </select>
          <button type="button" class="btn-slate font-semibold" @click="resetFilters">{{ t('dp.resetBtn') }}</button>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 mt-3 text-[0.8rem] text-muted">
          <span>
            {{ isEn ? `Showing ${filtered.length} of ${allEntries.length} entries` : `Menampilkan ${filtered.length} dari ${allEntries.length} entri` }}
          </span>
          <span>{{ t('dp.creditNote') }}</span>
        </div>
      </ChronicleFrame>

      <!-- Jump Strip -->
      <div v-if="filtered.length" class="flex flex-wrap gap-2">
        <a
          v-for="dp in filtered"
          :key="`chip-${dp.slug}`"
          :href="`#dp-${dp.slug}`"
          class="dp-chip"
          @click="openOne(dp.slug)"
        >
          {{ dp.name }}
        </a>
      </div>

      <ChronicleFrame v-if="!filtered.length" class="text-center py-10">
        <p class="text-ivory font-medium mb-4">{{ t('dp.emptyTitle') }}</p>
        <button type="button" class="btn-slate font-semibold" @click="resetFilters">{{ t('dp.resetBtn') }}</button>
      </ChronicleFrame>

      <!-- Datapack Cards (12 Full Sections) -->
      <div class="grid gap-4">
        <details
          v-for="dp in filtered"
          :id="`dp-${dp.slug}`"
          :key="dp.slug"
          :open="openSlugs.has(dp.slug)"
          class="chronicle-panel p-5 dp-anchor"
          :class="{ 'border-l-[3px] border-l-[#D4AF37]': dp.status !== 'ACTIVE' }"
          @toggle="onToggle(dp.slug, $event)"
        >
          <summary class="cursor-pointer list-none flex flex-wrap items-start justify-between gap-3">
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2 mb-1.5">
                <span
                  class="font-mono text-[0.7rem] font-semibold px-2 py-0.5 rounded-[3px] border"
                  :class="dp.status === 'ACTIVE'
                    ? 'border-[rgba(52,211,153,0.45)] text-[#6EE7B7] bg-[rgba(52,211,153,0.1)]'
                    : 'border-[rgba(212,175,55,0.45)] text-amber-light bg-[rgba(212,175,55,0.1)]'"
                >
                  {{ locLabel(dp.statusLabel, dp.status) }}
                </span>
                <span class="font-mono text-[0.7rem] px-2 py-0.5 rounded-[3px] border border-[rgba(126,182,204,0.34)] text-tide-mist">
                  {{ locLabel(dp.categoryLabel, dp.category) }}
                </span>
                <span class="font-mono text-[0.7rem] text-muted">
                  {{ locLabel(dp.dimensionLabel, dp.dimension) }}
                </span>
              </div>
              <h2 class="font-display text-[1.16rem] font-semibold text-ivory">{{ dp.name }}</h2>
              <div class="font-mono text-[0.74rem] text-muted mt-0.5 flex flex-wrap gap-x-2">
                <span v-if="dp.version">v{{ dp.version }}</span>
                <span v-if="dp.developer">&bull; {{ dp.developer }}</span>
                <span v-if="dp.fileSize">&bull; {{ dp.fileSize }}</span>
              </div>
              <p class="text-[0.88rem] text-mist mt-2 leading-relaxed">{{ localized(dp).summary }}</p>
            </div>
            <span class="btn-slate !min-h-[38px] !px-3 text-[0.78rem] font-semibold shrink-0">
              {{ openSlugs.has(dp.slug) ? (isEn ? 'Collapse' : 'Tutup') : (isEn ? 'Expand' : 'Buka') }}
            </span>
          </summary>

          <div class="mt-5 pt-4 border-t border-[rgba(212,175,55,0.18)] grid gap-4 text-[0.87rem]">
            <!-- Policy Strip (Official / AMORFATI Changes / Disabled) -->
            <div class="grid md:grid-cols-3 gap-3">
              <div class="p-3.5 rounded-[3px] border border-[rgba(126,182,204,0.28)] bg-[rgba(59,110,140,0.1)]">
                <strong class="block text-tide-mist text-[0.78rem] uppercase tracking-wider mb-1">
                  {{ isEn ? 'Official Datapack Features' : 'Fitur Resmi Datapack' }}
                </strong>
                <p class="text-mist leading-relaxed">{{ localized(dp).officialFeatures || '-' }}</p>
              </div>
              <div class="p-3.5 rounded-[3px] border border-[rgba(212,175,55,0.3)] bg-[rgba(212,175,55,0.07)]">
                <strong class="block text-amber-light text-[0.78rem] uppercase tracking-wider mb-1">
                  {{ isEn ? 'AMORFATI Modifications' : 'Perubahan AMORFATI' }}
                </strong>
                <p class="text-mist leading-relaxed">{{ localized(dp).amorfatiChanges || '-' }}</p>
              </div>
              <div class="p-3.5 rounded-[3px] border border-[rgba(248,113,113,0.28)] bg-[rgba(248,113,113,0.06)]">
                <strong class="block text-[#FCA5A5] text-[0.78rem] uppercase tracking-wider mb-1">
                  {{ isEn ? 'Disabled / Untested' : 'Dinonaktifkan / Belum Diuji' }}
                </strong>
                <p class="text-mist leading-relaxed">{{ localized(dp).disabledOrUntested || '-' }}</p>
              </div>
            </div>

            <!-- All 12 Detailed Sections -->
            <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
              <div
                v-for="[key, title] in sectionLabels"
                :key="key"
                class="p-3.5 rounded-[3px] border border-[rgba(212,175,55,0.16)] bg-[rgba(7,13,23,0.7)]"
              >
                <h3 class="text-[0.8rem] font-semibold text-amber-light mb-1.5">{{ title }}</h3>
                <p class="text-[0.82rem] text-mist leading-relaxed whitespace-pre-line">
                  {{ localized(dp).sections?.[key] || '-' }}
                </p>
              </div>
            </div>

            <!-- Source Line -->
            <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[rgba(212,175,55,0.14)] text-[0.8rem] text-muted">
              <span v-if="dp.sourceUrl">
                {{ isEn ? 'Official Source' : 'Sumber Resmi' }}:
                <a
                  :href="dp.sourceUrl"
                  target="_blank"
                  rel="noopener"
                  class="inline-flex items-center gap-1 font-semibold text-amber-light hover:underline"
                >
                  <span>{{ dp.sourceLabel || dp.sourceUrl }}</span>
                  <NavIcon name="external" :size="13" />
                </a>
              </span>
              <span v-if="dp.fileName">File: <code class="text-ivory/85">{{ dp.fileName }}</code></span>
            </div>
            <div v-if="packWikiLinks(dp.slug).length" class="flex flex-wrap gap-2 pt-1">
              <NuxtLink
                v-for="lnk in packWikiLinks(dp.slug)"
                :key="lnk.to"
                :to="lnk.to"
                class="btn-slate !min-h-[34px] !px-3 text-[0.76rem] font-semibold"
              >
                <span>{{ lnk.label }}</span>
                <NavIcon name="arrow-right" :size="13" />
              </NuxtLink>
            </div>
          </div>
        </details>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { t, lang, isEn } = useI18n()
const { datapacksDb } = useWikiData()

useHead({ title: 'Datapack Encyclopedia: AMORFATI Wiki' })

const SECTION_LABELS: Record<string, Array<[string, string]>> = {
  id: [
    ['overview', '1. Overview'],
    ['features', '2. Fitur Utama'],
    ['structures', '3. Struktur'],
    ['mobsBosses', '4. Mob & Boss'],
    ['itemsEquipment', '5. Item & Equipment'],
    ['enchantments', '6. Enchantments'],
    ['lootRewards', '7. Loot & Rewards'],
    ['recipes', '8. Recipes'],
    ['abilities', '9. Abilities'],
    ['howToObtain', '10. Cara Mendapatkan'],
    ['knownIssues', '11. Known Issues'],
    ['compatibility', '12. Versi & Kompatibilitas']
  ],
  en: [
    ['overview', '1. Overview'],
    ['features', '2. Key Features'],
    ['structures', '3. Structures'],
    ['mobsBosses', '4. Mobs & Bosses'],
    ['itemsEquipment', '5. Items & Equipment'],
    ['enchantments', '6. Enchantments'],
    ['lootRewards', '7. Loot & Rewards'],
    ['recipes', '8. Recipes'],
    ['abilities', '9. Abilities'],
    ['howToObtain', '10. How to Obtain'],
    ['knownIssues', '11. Known Issues'],
    ['compatibility', '12. Version & Compatibility']
  ]
}

const query = ref('')
const selectedCat = ref('all')
const selectedDim = ref('all')
const allEntries = computed<any[]>(() => datapacksDb.datapacks || [])
const openSlugs = ref<Set<string>>(new Set(allEntries.value.slice(0, 3).map((d) => d.slug)))

const sectionLabels = computed(() => SECTION_LABELS[lang.value] || SECTION_LABELS.id)
const activeCount = computed(() =>
  typeof datapacksDb.meta?.activeDatapacks === 'number'
    ? datapacksDb.meta.activeDatapacks
    : allEntries.value.filter((d) => d.status === 'ACTIVE').length
)
const contentPackCount = computed(() => datapacksDb.meta?.contentPacks ?? 0)
const dimensionCount = computed(() => new Set(allEntries.value.map((d) => d.dimension)).size)

function localized(dp: any) {
  return dp[lang.value] || dp.id || dp.en || {}
}

function locLabel(val: any, fallback: string) {
  if (!val) return fallback
  if (typeof val === 'string') return val
  return val[lang.value] || val.id || val.en || fallback
}

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return allEntries.value.filter((item) => {
    if (selectedCat.value !== 'all' && item.category !== selectedCat.value) return false
    if (selectedDim.value !== 'all' && item.dimension !== selectedDim.value) return false
    if (!q) return true
    return JSON.stringify({
      name: item.name,
      file: item.fileName,
      dev: item.developer,
      cat: item.category,
      dim: item.dimension,
      c: localized(item)
    }).toLowerCase().includes(q)
  })
})

const DUNGEON_PACK_SLUGS = new Set([
  'decubed-dungeons',
  'dnt-ancient-city-overhaul',
  'dnt-woodland-mansion-overhaul',
  'dungeons-and-taverns',
  'explorify',
  'grim-kingdoms',
  'incendium',
  'stellarity',
  'deadly-deadly-dungeon',
  'true-ending',
  'free-elite-shrines',
  'betterstructures-103-default',
  'caves-and-lost-civilizations-free',
  'betterstructures-exploration-pack',
  'dungeoneering-modules-free',
  'tommyknockers-modules-free'
])

function packWikiLinks(slug: string): Array<{ to: string; label: string }> {
  const links: Array<{ to: string; label: string }> = []
  if (slug === 'tool-trims') {
    links.push({ to: '/wiki/tool-trims', label: isEn.value ? 'Open Tool Trims Simulator' : 'Buka Simulator Tool Trims' })
  }
  if (DUNGEON_PACK_SLUGS.has(slug)) {
    links.push({ to: '/wiki/dungeons', label: isEn.value ? 'Open Dungeons & Raids' : 'Buka Dungeon & Raid' })
  }
  if (slug === 'incendium' || slug === 'stellarity') {
    links.push({ to: '/wiki/items', label: isEn.value ? 'Browse Pack Items' : 'Lihat Item Pack' })
  }
  return links
}

function openOne(slug: string) {
  const next = new Set(openSlugs.value)
  next.add(slug)
  openSlugs.value = next
}

function expandAll() {
  openSlugs.value = new Set(filtered.value.map((x) => x.slug))
}
function collapseAll() {
  openSlugs.value = new Set()
}
function resetFilters() {
  query.value = ''
  selectedCat.value = 'all'
  selectedDim.value = 'all'
}
function onToggle(slug: string, ev: Event) {
  const el = ev.target as HTMLDetailsElement
  const next = new Set(openSlugs.value)
  if (el.open) next.add(slug)
  else next.delete(slug)
  openSlugs.value = next
}
</script>

<style scoped>
.dp-anchor {
  scroll-margin-top: 96px;
}
.dp-chip {
  padding: 5px 10px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.22);
  background: rgba(10, 18, 30, 0.8);
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--text-secondary);
  transition: border-color 140ms var(--ease-tide), color 140ms var(--ease-tide);
}
.dp-chip:hover {
  border-color: var(--gold-light);
  color: var(--gold-light);
}
.am-input,
.am-select {
  min-height: 44px;
  padding: 0 14px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.24);
  background: #070D17;
  color: var(--text-primary);
  font-size: 0.88rem;
  width: 100%;
}
</style>

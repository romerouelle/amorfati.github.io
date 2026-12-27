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
        <NuxtLink to="/wiki" class="btn-slate">{{ t('dp.backWiki') }}</NuxtLink>
        <NuxtLink to="/wiki/enchantments" class="btn-amber">{{ t('dp.openEnch') }}</NuxtLink>
        <button type="button" class="btn-slate" @click="expandAll">{{ t('dp.expandAll') }}</button>
        <button type="button" class="btn-slate" @click="collapseAll">{{ t('dp.collapseAll') }}</button>
      </template>
    </PageHeader>

    <div class="w-[min(1240px,calc(100%-32px))] mx-auto py-10 grid gap-6">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">{{ datapacksDb.meta?.activeDatapacks ?? allEntries.length }}</div>
          <div class="text-[0.8rem] text-mist mt-0.5">{{ isEn ? 'Active Datapacks' : 'Datapack Aktif' }}</div>
        </ChronicleFrame>
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">{{ datapacksDb.meta?.contentPacks ?? 6 }}</div>
          <div class="text-[0.8rem] text-mist mt-0.5">{{ isEn ? 'Content Packs' : 'Content Pack' }}</div>
        </ChronicleFrame>
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">{{ allEntries.length }}</div>
          <div class="text-[0.8rem] text-mist mt-0.5">{{ isEn ? 'Total Documented' : 'Total Terdokumentasi' }}</div>
        </ChronicleFrame>
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">277</div>
          <div class="text-[0.8rem] text-mist mt-0.5">{{ isEn ? 'Active Schematics' : 'Skematik Aktif' }}</div>
        </ChronicleFrame>
      </div>

      <ChronicleFrame ornate padding-class="p-4">
        <div class="grid md:grid-cols-[1fr_200px_190px_auto] gap-3">
          <input
            v-model="query"
            type="search"
            class="am-input"
            :placeholder="t('dp.searchPlaceholder')"
            autocomplete="off"
          />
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
          <button type="button" class="btn-slate" @click="resetFilters">{{ t('dp.resetBtn') }}</button>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 mt-3 text-[0.8rem] text-muted">
          <span>{{ filtered.length }} / {{ allEntries.length }} {{ isEn ? 'entries' : 'entri' }}</span>
          <span>{{ t('dp.creditNote') }}</span>
        </div>
      </ChronicleFrame>

      <ChronicleFrame v-if="!filtered.length" class="text-center py-10">
        <p class="text-ivory font-medium mb-4">{{ t('dp.emptyTitle') }}</p>
        <button type="button" class="btn-slate" @click="resetFilters">{{ t('dp.resetBtn') }}</button>
      </ChronicleFrame>

      <div class="grid gap-4">
        <details
          v-for="dp in filtered"
          :key="dp.slug"
          :open="openSlugs.has(dp.slug)"
          class="chronicle-panel p-5"
          @toggle="onToggle(dp.slug, $event)"
        >
          <summary class="cursor-pointer list-none flex flex-wrap items-start justify-between gap-3">
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2 mb-1.5">
                <span class="font-mono text-[0.72rem] px-2 py-0.5 rounded-[3px] border border-[rgba(212,175,55,0.36)] text-amber-light">
                  {{ dp.statusLabel || dp.status }}
                </span>
                <span v-if="dp.version" class="font-mono text-[0.72rem] text-muted">v{{ dp.version }}</span>
                <span v-if="dp.categoryLabel || dp.category" class="font-mono text-[0.72rem] text-tide-mist">
                  {{ dp.categoryLabel || dp.category }}
                </span>
                <span v-if="dp.dimensionLabel || dp.dimension" class="font-mono text-[0.72rem] text-muted">
                  {{ dp.dimensionLabel || dp.dimension }}
                </span>
              </div>
              <h2 class="font-display text-[1.14rem] font-semibold text-ivory">{{ dp.name }}</h2>
              <p class="text-[0.87rem] text-mist mt-1">{{ localized(dp).summary }}</p>
            </div>
            <span class="text-amber-light text-[1.1rem] font-mono leading-none pt-1">{{ openSlugs.has(dp.slug) ? '−' : '+' }}</span>
          </summary>

          <div class="mt-4 pt-4 border-t border-[rgba(212,175,55,0.16)] grid gap-4 text-[0.88rem]">
            <div class="flex flex-wrap gap-x-6 gap-y-1 text-[0.82rem] text-muted">
              <span v-if="dp.developer"><strong class="text-ivory">Developer:</strong> {{ dp.developer }}</span>
              <span v-if="dp.fileName"><strong class="text-ivory">File:</strong> <code>{{ dp.fileName }}</code></span>
              <span v-if="dp.fileSize"><strong class="text-ivory">Size:</strong> {{ dp.fileSize }}</span>
              <a v-if="dp.sourceUrl" :href="dp.sourceUrl" target="_blank" rel="noopener" class="text-amber-light hover:underline">
                {{ dp.sourceLabel || dp.sourceUrl }} &nearr;
              </a>
            </div>

            <div class="grid md:grid-cols-2 gap-4">
              <div v-if="localized(dp).officialFeatures?.length">
                <div class="text-ivory font-semibold mb-2">{{ isEn ? 'Official Features' : 'Fitur Resmi' }}</div>
                <ul class="clean-list">
                  <li v-for="(item, idx) in localized(dp).officialFeatures" :key="idx">{{ item }}</li>
                </ul>
              </div>
              <div v-if="localized(dp).amorfatiChanges?.length">
                <div class="text-amber-light font-semibold mb-2">{{ isEn ? 'AMORFATI Server Changes' : 'Modifikasi Server AMORFATI' }}</div>
                <ul class="clean-list">
                  <li v-for="(item, idx) in localized(dp).amorfatiChanges" :key="idx">{{ item }}</li>
                </ul>
              </div>
            </div>

            <div v-if="localized(dp).disabledOrUntested?.length" class="p-3.5 rounded-[3px] border border-[rgba(248,113,113,0.28)] bg-[rgba(248,113,113,0.06)]">
              <div class="text-[#F87171] font-semibold mb-1.5">{{ isEn ? 'Disabled / Notes' : 'Nonaktif / Catatan' }}</div>
              <ul class="clean-list">
                <li v-for="(item, idx) in localized(dp).disabledOrUntested" :key="idx">{{ item }}</li>
              </ul>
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

const query = ref('')
const selectedCat = ref('all')
const selectedDim = ref('all')
const openSlugs = ref<Set<string>>(new Set())

const allEntries = computed<any[]>(() => datapacksDb.datapacks || [])

function localized(dp: any) {
  return dp[lang.value] || dp.id || dp.en || {}
}

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return allEntries.value.filter((item) => {
    if (selectedCat.value !== 'all' && !String(item.category || '').toLowerCase().includes(selectedCat.value)) {
      return false
    }
    if (selectedDim.value !== 'all' && !String(item.dimension || '').toLowerCase().includes(selectedDim.value)) {
      return false
    }
    if (!q) return true
    return JSON.stringify(item).toLowerCase().includes(q)
  })
})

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

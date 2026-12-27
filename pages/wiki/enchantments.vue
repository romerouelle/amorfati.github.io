<template>
  <div>
    <PageHeader
      :crumb="t('enc.crumbCurrent')"
      :title="`${t('enc.heroTitleAccent')} ${t('enc.heroTitleMain')}`"
      :lead="t('enc.heroSub')"
      :eyebrow="t('enc.eyebrow')"
      parent-to="/wiki"
      :parent-label="t('enc.crumbWiki')"
    >
      <template #actions>
        <NuxtLink to="/wiki" class="btn-slate">{{ t('enc.backToWiki') }}</NuxtLink>
        <NuxtLink to="/wiki/datapacks" class="btn-slate">Datapack Encyclopedia</NuxtLink>
      </template>
    </PageHeader>

    <div class="w-[min(1240px,calc(100%-32px))] mx-auto py-10 grid gap-6">
      <!-- KPIs -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">{{ meta.totalRegistered ?? allEntries.length }}</div>
          <div class="text-[0.8rem] text-mist">{{ isEn ? 'Total Registered' : 'Total Terdaftar' }}</div>
        </ChronicleFrame>
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">{{ meta.playerFacing ?? 297 }}</div>
          <div class="text-[0.8rem] text-mist">{{ isEn ? 'Player Facing' : 'Enchant Pemain' }}</div>
        </ChronicleFrame>
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">{{ meta.technicalMarkers ?? 17 }}</div>
          <div class="text-[0.8rem] text-mist">{{ isEn ? 'Technical Markers' : 'Penanda Teknis' }}</div>
        </ChronicleFrame>
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">{{ Object.keys(meta.bySource || {}).length }}</div>
          <div class="text-[0.8rem] text-mist">{{ isEn ? 'Verified Sources' : 'Sumber Terverifikasi' }}</div>
        </ChronicleFrame>
      </div>

      <!-- Search & Filter Toolbar -->
      <ChronicleFrame ornate padding-class="p-4">
        <div class="grid md:grid-cols-[1fr_190px_180px_160px_auto] gap-3">
          <input
            v-model="query"
            type="search"
            class="am-input"
            :placeholder="t('enc.searchPlaceholder')"
            autocomplete="off"
          />
          <select v-model="selectedSource" class="am-select" aria-label="Filter by source">
            <option value="all">{{ t('enc.optAllSources') }}</option>
            <option value="superenchants">SuperEnchants (131)</option>
            <option value="enchantssquared">Enchants Squared (60)</option>
            <option value="valhalla_es">ValhallaMMO-ES (5)</option>
            <option value="vanilla">Vanilla 26.3 (43)</option>
            <option value="incendium">Incendium (1)</option>
            <option value="stellarity">Stellarity (23)</option>
            <option value="dnt">Dungeons &amp; Taverns (19)</option>
            <option value="elitemobs">EliteMobs (18)</option>
            <option value="fmm">FreeMinecraftModels (14)</option>
          </select>
          <select v-model="selectedCat" class="am-select" aria-label="Filter by category">
            <option value="all">{{ t('enc.optAllCats') }}</option>
            <option value="weapon">{{ t('enc.catWeapon') }}</option>
            <option value="ranged">{{ t('enc.catRanged') }}</option>
            <option value="armor">{{ t('enc.catArmor') }}</option>
            <option value="tool">{{ t('enc.catTool') }}</option>
            <option value="fishing">{{ t('enc.catFishing') }}</option>
            <option value="special">{{ t('enc.catSpecial') }}</option>
          </select>
          <select v-model="selectedStatus" class="am-select" aria-label="Filter by status">
            <option value="all">{{ t('enc.optAllStatus') }}</option>
            <option value="PASS">PASS</option>
            <option value="WARNING">WARNING</option>
            <option value="FAILED">FAILED</option>
            <option value="DISABLED">DISABLED</option>
            <option value="NOT TESTED">NOT TESTED</option>
          </select>
          <button type="button" class="btn-slate" @click="resetFilters">{{ t('enc.resetBtn') }}</button>
        </div>
        <div class="mt-3 text-[0.8rem] text-muted">
          {{ filtered.length }} / {{ allEntries.length }} {{ isEn ? 'enchantments shown' : 'enchantment ditampilkan' }}
        </div>
      </ChronicleFrame>

      <!-- Table View -->
      <div class="am-table-wrap">
        <table class="am-table">
          <thead>
            <tr>
              <th scope="col">Name / ID</th>
              <th scope="col">{{ isEn ? 'Source' : 'Sumber' }}</th>
              <th scope="col">{{ isEn ? 'Category' : 'Kategori' }}</th>
              <th scope="col">Max Lv</th>
              <th scope="col">Status</th>
              <th scope="col">{{ isEn ? 'Effect / Notes' : 'Efek / Catatan' }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="enc in visibleRows" :key="enc.internalId">
              <td>
                <div class="font-semibold text-ivory">{{ enc.name }}</div>
                <div class="font-mono text-[0.72rem] text-muted">{{ enc.internalId }}</div>
              </td>
              <td class="font-mono text-[0.8rem] text-tide-mist whitespace-nowrap">{{ enc.source }}</td>
              <td class="text-mist whitespace-nowrap">{{ enc.category }}</td>
              <td class="font-mono text-amber-light text-center">{{ enc.maxLevel }}</td>
              <td class="whitespace-nowrap">
                <span class="status-dot" :class="statusClass(enc.status)">{{ enc.status }}</span>
              </td>
              <td class="text-mist text-[0.85rem] min-w-[240px]">
                {{ loc(enc).description || loc(enc).effect || loc(enc).actualEffect || '-' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="filtered.length > limit" class="text-center">
        <button type="button" class="btn-slate" @click="limit += 80">
          {{ isEn ? `Show more (${filtered.length - limit} remaining)` : `Tampilkan lebih banyak (${filtered.length - limit} tersisa)` }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { t, lang, isEn } = useI18n()
const { enchantmentsDb } = useWikiData()

useHead({ title: 'Enchantment Encyclopedia: AMORFATI Wiki' })

const query = ref('')
const selectedSource = ref('all')
const selectedCat = ref('all')
const selectedStatus = ref('all')
const limit = ref(80)

const meta = computed<any>(() => enchantmentsDb.meta || {})
const allEntries = computed<any[]>(() => enchantmentsDb.enchantments || [])

function loc(enc: any) {
  return enc[lang.value] || enc.id || enc.en || {}
}

function statusClass(status: string) {
  if (status === 'PASS') return 'status-ok'
  if (status === 'WARNING') return 'status-warn'
  if (status === 'FAILED' || status === 'DISABLED') return 'status-err'
  return 'status-dev'
}

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return allEntries.value.filter((enc) => {
    if (selectedSource.value !== 'all' && enc.source !== selectedSource.value) return false
    if (selectedCat.value !== 'all' && !String(enc.category || '').toLowerCase().includes(selectedCat.value)) return false
    if (selectedStatus.value !== 'all' && enc.status !== selectedStatus.value) return false
    if (!q) return true
    const l = loc(enc)
    return `${enc.name} ${enc.internalId} ${enc.source} ${enc.category} ${l.description || ''} ${l.effect || ''}`.toLowerCase().includes(q)
  })
})

const visibleRows = computed(() => filtered.value.slice(0, limit.value))

watch([query, selectedSource, selectedCat, selectedStatus], () => {
  limit.value = 80
})

function resetFilters() {
  query.value = ''
  selectedSource.value = 'all'
  selectedCat.value = 'all'
  selectedStatus.value = 'all'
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

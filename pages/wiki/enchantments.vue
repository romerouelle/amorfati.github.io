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
        <NuxtLink to="/wiki" class="btn-slate font-semibold">
          <NavIcon name="chevron-left" :size="15" />
          <span>{{ t('enc.backToWiki') }}</span>
        </NuxtLink>
        <NuxtLink to="/wiki/datapacks" class="btn-slate font-semibold">
          <span>Datapack Encyclopedia</span>
          <NavIcon name="arrow-right" :size="15" />
        </NuxtLink>
      </template>
    </PageHeader>

    <div class="w-[min(1280px,calc(100%-32px))] mx-auto py-10 grid gap-8">
      <!-- 7 KPIs matching original enchantments.js -->
      <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <ChronicleFrame v-for="kpi in kpis" :key="kpi.label" ornate padding-class="p-3.5 text-center">
          <div class="font-display text-[1.35rem] font-semibold" :class="kpi.cls">{{ kpi.val }}</div>
          <div class="text-[0.72rem] text-mist mt-0.5">{{ kpi.label }}</div>
        </ChronicleFrame>
      </div>

      <!-- Search & Filter Toolbar -->
      <ChronicleFrame ornate padding-class="p-4 grid gap-3">
        <div class="grid md:grid-cols-[1fr_195px_180px_155px_auto] gap-3">
          <div class="am-search-wrap">
            <NavIcon name="search" :size="16" class="am-search-icon" />
            <input
              v-model="query"
              type="search"
              class="am-search-input"
              :placeholder="t('enc.searchPlaceholder')"
              autocomplete="off"
            />
          </div>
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
          <button type="button" class="btn-slate font-semibold" @click="resetFilters">{{ t('enc.resetBtn') }}</button>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 text-[0.8rem] text-muted">
          <span>
            {{ isEn
              ? `Showing ${filtered.length} of ${poolSize} enchantment definitions`
              : `Menampilkan ${filtered.length} dari ${poolSize} definisi enchantment` }}
          </span>
          <label class="inline-flex items-center gap-2 cursor-pointer text-ivory/90">
            <input v-model="showTech" type="checkbox" class="accent-[#D4AF37] w-4 h-4" />
            <span>{{ isEn ? 'Include technical markers' : 'Tampilkan penanda teknis' }}</span>
          </label>
        </div>
      </ChronicleFrame>

      <!-- Active Filter / Empty State -->
      <ChronicleFrame v-if="!filtered.length" class="text-center py-10">
        <p class="text-ivory font-medium mb-4">{{ isEn ? 'No enchantments match your filters.' : 'Tidak ada enchantment yang cocok dengan filter.' }}</p>
        <button type="button" class="btn-slate font-semibold" @click="resetFilters">{{ t('enc.resetBtn') }}</button>
      </ChronicleFrame>

      <!-- Grouped Enchantment Cards -->
      <template v-for="group in groupedSections" :key="group.id">
        <section v-if="group.items.length || (group.id === 'vanilla' && !hasActiveGlobalFilter && vanillaSub !== 'all')" class="grid gap-4">
          <div class="flex flex-wrap items-baseline justify-between gap-2 border-l-[3px] border-l-[#D4AF37] pl-3.5">
            <h2 class="font-display text-[1.28rem] font-medium text-ivory">{{ group.title }}</h2>
            <span class="font-mono text-[0.76rem] text-amber-light">
              {{ isEn ? `${group.items.length} shown` : `${group.items.length} tampil` }}
            </span>
          </div>

          <!-- Vanilla sub-tabs -->
          <div v-if="group.id === 'vanilla'" class="flex flex-wrap gap-2">
            <button
              v-for="tab in vanillaTabs"
              :key="tab.id"
              type="button"
              class="enc-tab-btn"
              :class="{ active: vanillaSub === tab.id }"
              @click="vanillaSub = tab.id"
            >
              {{ tab.label }}
            </button>
          </div>

          <div class="grid md:grid-cols-2 gap-4">
            <ChronicleFrame
              v-for="enc in group.items"
              :key="enc.internalId"
              padding-class="p-4 flex flex-col gap-2.5"
              :class="[
                enc.status === 'FAILED' ? 'border-l-[3px] border-l-[#F87171]' : '',
                enc.status === 'DISABLED' ? 'opacity-75' : '',
                enc.isTechnical ? 'border-l-[3px] border-l-[#A78BFA]' : ''
              ]"
            >
              <div class="flex flex-wrap items-start justify-between gap-2">
                <div class="min-w-0">
                  <h3 class="text-[0.98rem] font-semibold text-ivory">{{ enc.name }}</h3>
                  <div class="font-mono text-[0.7rem] text-muted break-all">{{ enc.internalId }}</div>
                </div>
                <div class="flex flex-wrap gap-1.5">
                  <span class="enc-badge is-lv">{{ isEn ? 'Max' : 'Maks' }} Lv. {{ toRoman(enc.maxLevel) }}</span>
                  <span class="enc-badge is-src">{{ SRC_LABELS[enc.source] || enc.source }}</span>
                  <span v-if="enc.isTechnical" class="enc-badge is-tech">{{ isEn ? 'TECHNICAL' : 'TEKNIS' }}</span>
                  <span class="enc-badge" :class="statusBadgeClass(enc.status)">{{ enc.status }}</span>
                </div>
              </div>

              <p class="text-[0.86rem] text-mist leading-relaxed">{{ loc(enc).description }}</p>

              <div
                v-if="loc(enc).actualEffect && loc(enc).intendedEffect && loc(enc).actualEffect !== loc(enc).intendedEffect"
                class="p-2.5 rounded-[3px] text-[0.8rem] border"
                :class="enc.status === 'FAILED'
                  ? 'border-[rgba(248,113,113,0.35)] bg-[rgba(248,113,113,0.08)] text-[#FECACA]'
                  : 'border-[rgba(212,175,55,0.35)] bg-[rgba(212,175,55,0.08)] text-amber-light'"
              >
                <div><strong>{{ isEn ? 'Intended Effect' : 'Efek Rencana' }}:</strong> {{ loc(enc).intendedEffect }}</div>
                <div class="mt-0.5"><strong>{{ isEn ? 'Actual Server Effect' : 'Efek Aktual Server' }}:</strong> {{ loc(enc).actualEffect }}</div>
              </div>

              <div class="grid sm:grid-cols-2 gap-2 pt-2 border-t border-[rgba(212,175,55,0.14)] text-[0.78rem]">
                <div><span class="text-muted block">{{ isEn ? 'Trigger' : 'Pemicu' }}</span><span class="text-ivory/90">{{ loc(enc).trigger || '-' }}</span></div>
                <div><span class="text-muted block">{{ isEn ? 'Compatible Items' : 'Item Kompatibel' }}</span><span class="text-ivory/90">{{ loc(enc).compatibleItems || '-' }}</span></div>
                <div><span class="text-muted block">{{ isEn ? 'Conflicts' : 'Konflik' }}</span><span class="text-ivory/90">{{ loc(enc).conflicts || '-' }}</span></div>
                <div><span class="text-muted block">{{ isEn ? 'Obtaining' : 'Cara Memperoleh' }}</span><span class="text-ivory/90">{{ loc(enc).obtainingMethod || '-' }}</span></div>
                <div v-if="loc(enc).notes" class="sm:col-span-2">
                  <span class="text-muted block">{{ isEn ? 'Notes' : 'Catatan' }}</span>
                  <span class="text-mist">{{ loc(enc).notes }}</span>
                </div>
              </div>
            </ChronicleFrame>
          </div>
        </section>
      </template>

      <!-- ===== STATIC AUDIT & REFERENCE SECTIONS (Hidden during active search) ===== -->
      <template v-if="!hasActiveGlobalFilter">
        <!-- Active Sources Table -->
        <section class="grid gap-3">
          <div class="flex flex-wrap items-baseline justify-between gap-2 border-l-[3px] border-l-[#3B6E8C] pl-3.5">
            <h2 class="font-display text-[1.24rem] font-medium text-ivory">{{ isEn ? 'Verified Active Sources' : 'Sumber Enchantment Aktif' }}</h2>
            <span class="font-mono text-[0.74rem] text-tide-mist">
              {{ isEn
                ? `${sources.length} active sources · ${zeroEnchantSources.length} zero-enchant verified`
                : `${sources.length} sumber aktif · ${zeroEnchantSources.length} terverifikasi 0 enchant` }}
            </span>
          </div>
          <div class="am-table-wrap">
            <table class="am-table">
              <thead>
                <tr>
                  <th scope="col">{{ isEn ? 'Source / Version' : 'Sumber / Versi' }}</th>
                  <th scope="col">{{ isEn ? 'Type' : 'Tipe' }}</th>
                  <th scope="col">{{ isEn ? 'Player' : 'Pemain' }}</th>
                  <th scope="col">{{ isEn ? 'Technical' : 'Teknis' }}</th>
                  <th scope="col">Status</th>
                  <th scope="col">{{ isEn ? 'Notes' : 'Catatan' }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="s in sources" :key="s.name">
                  <td>
                    <strong class="text-ivory">{{ s.name }}</strong>
                    <div class="font-mono text-[0.72rem] text-tide-mist">{{ s.version }}</div>
                  </td>
                  <td class="text-mist">{{ s.type }}</td>
                  <td class="font-mono text-amber-light">{{ s.playerCount }}</td>
                  <td class="font-mono text-[#DDD6FE]">{{ s.techCount }}</td>
                  <td><span class="enc-badge st-pass">{{ s.status }}</span></td>
                  <td class="text-mist text-[0.84rem]">{{ isEn ? s.noteEn : s.noteId }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- ValhallaMMO 33 Vanilla Scalings -->
        <section class="grid gap-3">
          <h2 class="sec-heading">{{ isEn ? 'ValhallaMMO Vanilla Enchantment Scalings' : 'Skala Enchantment Vanilla ValhallaMMO' }}</h2>
          <div class="am-table-wrap">
            <table class="am-table">
              <thead>
                <tr>
                  <th scope="col">Enchantment</th>
                  <th scope="col">{{ isEn ? 'ValhallaMMO Formula' : 'Rumus ValhallaMMO' }}</th>
                  <th scope="col">{{ isEn ? 'Cap' : 'Batas' }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="v in valhallaScalings" :key="v.id">
                  <td><code>minecraft:{{ v.id }}</code></td>
                  <td><code class="text-[0.74rem] text-[#B4D7E8]">{{ v.formula }}</code></td>
                  <td class="text-mist">{{ v.extraCap }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- AMORFATI Custom Systems -->
        <section class="grid gap-3">
          <h2 class="sec-heading">{{ isEn ? 'AMORFATI Custom Enchantment Systems' : 'Sistem Enchantment Kustom AMORFATI' }}</h2>
          <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            <ChronicleFrame
              v-for="sys in amorfatiSystems"
              :key="sys.name"
              padding-class="p-4 flex flex-col gap-2"
              :class="sys.status === 'STAGED' ? 'border-l-[3px] border-l-[#D4AF37]' : ''"
            >
              <div class="flex items-center justify-between gap-2">
                <strong class="text-ivory text-[0.94rem]">{{ sys.name }}</strong>
                <span class="enc-badge" :class="sys.status === 'LIVE' ? 'st-pass' : 'st-warning'">{{ sys.status }}</span>
              </div>
              <p class="text-[0.84rem] text-mist leading-relaxed">{{ isEn ? sys.descEn : sys.descId }}</p>
            </ChronicleFrame>
          </div>
        </section>

        <!-- Compatibility Matrix (6 Tabs) -->
        <section class="grid gap-3">
          <h2 class="sec-heading">{{ isEn ? 'Compatibility Matrix' : 'Matriks Kompatibilitas' }}</h2>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="tab in compatTabs"
              :key="tab.id"
              type="button"
              class="enc-tab-btn"
              :class="{ active: compatTab === tab.id }"
              @click="compatTab = tab.id"
            >
              {{ tab.label }}
            </button>
          </div>
          <div class="am-table-wrap">
            <table class="am-table">
              <thead>
                <tr>
                  <th scope="col">{{ isEn ? 'Pair / System' : 'Pasangan / Sistem' }}</th>
                  <th scope="col">{{ isEn ? 'Rule' : 'Aturan' }}</th>
                  <th scope="col">{{ isEn ? 'Explanation' : 'Penjelasan' }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="r in compatRows" :key="r.pair">
                  <td class="text-ivory font-semibold">{{ r.pair }}</td>
                  <td>
                    <span
                      class="enc-badge"
                      :class="(r.rule === 'CONFLICT' || r.rule === 'FAILED') ? 'st-failed' : (r.rule === 'STACKING' || r.rule === 'SAFE') ? 'st-pass' : 'st-warning'"
                    >
                      {{ r.rule }}
                    </span>
                  </td>
                  <td class="text-mist text-[0.84rem]">{{ isEn ? r.en : r.id }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- Non-Enchantment Items Separated Tables -->
        <section class="grid gap-5">
          <h2 class="sec-heading">{{ isEn ? 'Non-Enchantment Special Gear (Separated Audit)' : 'Item Khusus Non-Enchantment (Audit Terpisah)' }}</h2>
          <div v-for="tbl in nonEnchTables" :key="tbl.key" class="grid gap-2">
            <h3 class="text-[0.98rem] font-semibold text-amber-light">{{ tbl.title }}</h3>
            <div class="am-table-wrap">
              <table class="am-table">
                <thead>
                  <tr>
                    <th scope="col">{{ isEn ? 'Category' : 'Kategori' }}</th>
                    <th scope="col">{{ isEn ? 'Items / Gear' : 'Item / Gear' }}</th>
                    <th scope="col">{{ isEn ? 'Notes' : 'Catatan' }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in tbl.rows" :key="row.category">
                    <td class="text-ivory font-semibold">{{ row.category }}</td>
                    <td class="text-mist">{{ row.items }}</td>
                    <td class="text-mist text-[0.84rem]">{{ isEn ? row.noteEn : row.noteId }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- Duplicate Audit -->
        <section class="grid gap-3">
          <h2 class="sec-heading">{{ isEn ? 'Duplicate & Overlap Audit' : 'Audit Duplikasi & Tumpang Tindih' }}</h2>
          <div class="am-table-wrap">
            <table class="am-table">
              <thead>
                <tr>
                  <th scope="col">{{ isEn ? 'Shared Effect' : 'Efek Serupa' }}</th>
                  <th scope="col">{{ isEn ? 'Enchantments Compared' : 'Enchantment Dibandingkan' }}</th>
                  <th scope="col">{{ isEn ? 'Category' : 'Kategori' }}</th>
                  <th scope="col">{{ isEn ? 'Behavior & Note' : 'Mekanisme & Catatan' }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="d in duplicateAudit" :key="`${d.effect}-${d.pair}`">
                  <td class="text-ivory font-semibold">{{ d.effect }}</td>
                  <td><code class="text-[0.76rem] text-amber-light">{{ d.pair }}</code></td>
                  <td><span class="enc-badge" :class="dupBadgeClass(d.type)">{{ String(d.type || '').toUpperCase() }}</span></td>
                  <td class="text-mist text-[0.84rem]">{{ isEn ? d.en : d.id }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- Zero-Enchant Sources -->
        <section class="grid gap-3">
          <h2 class="sec-heading">{{ isEn ? 'Verified Zero-Enchant Sources' : 'Sumber Terverifikasi 0 Enchantment' }}</h2>
          <div class="am-table-wrap">
            <table class="am-table">
              <thead>
                <tr>
                  <th scope="col">{{ isEn ? 'Pack / Plugin' : 'Pack / Plugin' }}</th>
                  <th scope="col">{{ isEn ? 'Version' : 'Versi' }}</th>
                  <th scope="col">{{ isEn ? 'Type' : 'Tipe' }}</th>
                  <th scope="col">{{ isEn ? 'Audit Result' : 'Hasil Audit' }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="z in zeroEnchantSources" :key="z.name">
                  <td class="text-ivory font-semibold">{{ z.name }}</td>
                  <td><code>{{ z.version }}</code></td>
                  <td class="text-mist">{{ z.kind }}</td>
                  <td class="text-mist text-[0.84rem]">{{ isEn ? z.noteEn : z.noteId }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- Known Issues & Disabled -->
        <section class="grid gap-3">
          <h2 class="sec-heading">{{ isEn ? 'Known Issues & Disabled Entries' : 'Known Issues & Entri Dinonaktifkan' }}</h2>
          <div class="grid gap-3">
            <ChronicleFrame v-for="it in knownIssues" :key="it.id" padding-class="p-4">
              <div class="flex flex-wrap items-center gap-2 mb-1.5">
                <span class="enc-badge" :class="statusBadgeClass(it.severity)">{{ it.severity }}</span>
                <strong class="text-ivory">{{ isEn ? it.titleEn : it.titleId }}</strong>
                <code class="text-[0.72rem] text-muted">{{ it.id }}</code>
              </div>
              <p class="text-[0.85rem] text-mist leading-relaxed">{{ isEn ? it.detailEn : it.detailId }}</p>
            </ChronicleFrame>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
const { t, lang, isEn } = useI18n()
const { enchantmentsDb } = useWikiData()

useHead({ title: 'Enchantment Encyclopedia: AMORFATI Wiki' })

const SRC_LABELS: Record<string, string> = {
  superenchants: 'SuperEnchants',
  enchantssquared: 'Enchants Squared',
  valhalla_es: 'ValhallaMMO-ES',
  vanilla: 'Vanilla 26.3',
  incendium: 'Incendium',
  stellarity: 'Stellarity',
  dnt: 'DnT',
  elitemobs: 'EliteMobs',
  fmm: 'FMM (MagmaCore)'
}

const query = ref('')
const selectedSource = ref('all')
const selectedCat = ref('all')
const selectedStatus = ref('all')
const showTech = ref(true)
const vanillaSub = ref('all')
const compatTab = ref('weapon')

const meta = computed<any>(() => enchantmentsDb.meta || {})
const allEntries = computed<any[]>(() => enchantmentsDb.enchantments || [])
const sources = computed<any[]>(() => enchantmentsDb.sources || [])
const zeroEnchantSources = computed<any[]>(() => enchantmentsDb.zeroEnchantSources || [])
const valhallaScalings = computed<any[]>(() => enchantmentsDb.valhallaScalings || [])
const amorfatiSystems = computed<any[]>(() => enchantmentsDb.amorfatiSystems || [])
const duplicateAudit = computed<any[]>(() => enchantmentsDb.duplicateAudit || [])
const knownIssues = computed<any[]>(() => enchantmentsDb.knownIssues || [])
const nonEnchItems = computed<any>(() => enchantmentsDb.nonEnchantmentItems || {})

const poolSize = computed(() => (showTech.value ? (meta.value.totalRegistered ?? allEntries.value.length) : (meta.value.playerFacing ?? 297)))
const hasActiveGlobalFilter = computed(() => Boolean(query.value.trim() || selectedSource.value !== 'all' || selectedCat.value !== 'all' || selectedStatus.value !== 'all'))

const kpis = computed(() => {
  const m = meta.value
  const bs = m.byStatus || {}
  return [
    { val: m.totalRegistered ?? allEntries.value.length, label: isEn.value ? 'Total Registered' : 'Total Terdaftar', cls: 'text-ivory' },
    { val: m.playerFacing ?? 297, label: isEn.value ? 'Player-Facing' : 'Enchant Pemain', cls: 'text-tide-mist' },
    { val: m.technicalMarkers ?? 17, label: isEn.value ? 'Technical Markers' : 'Penanda Teknis', cls: 'text-[#DDD6FE]' },
    { val: bs.PASS ?? 0, label: 'PASS', cls: 'text-[#34D399]' },
    { val: bs.WARNING ?? 0, label: 'WARNING', cls: 'text-amber-light' },
    { val: bs.FAILED ?? 0, label: 'FAILED', cls: 'text-[#F87171]' },
    { val: bs.DISABLED ?? 0, label: 'DISABLED', cls: 'text-muted' }
  ]
})

const vanillaTabs = computed(() => [
  { id: 'all', label: isEn.value ? 'All Vanilla' : 'Semua Vanilla' },
  { id: 'weapon', label: isEn.value ? 'Weapons' : 'Senjata' },
  { id: 'ranged', label: 'Bow & Crossbow' },
  { id: 'armor', label: 'Armor' },
  { id: 'tool', label: isEn.value ? 'Tools & Universal' : 'Tools & Universal' },
  { id: 'fishing', label: 'Fishing Rod' },
  { id: 'special', label: isEn.value ? 'Curses' : 'Kutukan' }
])

const compatTabs = computed(() => [
  { id: 'weapon', label: isEn.value ? 'Weapon' : 'Senjata' },
  { id: 'armor', label: 'Armor' },
  { id: 'tool', label: isEn.value ? 'Tool' : 'Perkakas' },
  { id: 'fishing', label: isEn.value ? 'Fishing' : 'Pancing' },
  { id: 'custom_equipment', label: isEn.value ? 'Custom Equipment' : 'Equipment Custom' },
  { id: 'trinkets', label: 'Trinkets' }
])

const compatRows = computed<any[]>(() => enchantmentsDb.compatibilityMatrix?.[compatTab.value] || [])

const nonEnchTables = computed(() => [
  { key: 'incendium', title: 'Incendium Custom Items', rows: nonEnchItems.value.incendium || [] },
  { key: 'stellarity', title: 'Stellarity Custom Items', rows: nonEnchItems.value.stellarity || [] },
  { key: 'amorfati', title: 'AMORFATI Custom Gear', rows: nonEnchItems.value.amorfati || [] }
])

function loc(enc: any) {
  return enc[lang.value] || enc.id || enc.en || {}
}

function toRoman(n: any) {
  let rem = Number(n) || 1
  const map: Array<[number, string]> = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]
  let out = ''
  for (const [v, sym] of map) {
    while (rem >= v) {
      out += sym
      rem -= v
    }
  }
  return out || 'I'
}

function statusBadgeClass(st: string) {
  return `st-${String(st || 'not-tested').toLowerCase().replace(/\s+/g, '-')}`
}

function dupBadgeClass(type: string) {
  if (type === 'incompatible') return 'st-disabled'
  if (type === 'stacking') return 'st-pass'
  if (type === 'replacing') return 'st-warning'
  return 'st-not-tested'
}

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return allEntries.value.filter((e) => {
    if (!showTech.value && e.isTechnical) return false
    if (selectedSource.value !== 'all' && e.source !== selectedSource.value) return false
    if (selectedCat.value !== 'all' && e.category !== selectedCat.value) return false
    if (selectedStatus.value !== 'all' && e.status !== selectedStatus.value) return false
    if (!q) return true
    const l = loc(e)
    return `${e.name} ${e.internalId} ${e.subCategory} ${SRC_LABELS[e.source] || ''} ${l.description || ''} ${l.effect || ''} ${l.compatibleItems || ''} ${l.conflicts || ''} ${l.trigger || ''} ${l.obtainingMethod || ''} ${l.notes || ''}`.toLowerCase().includes(q)
  })
})

const groupedSections = computed(() => [
  { id: 'superenchants', title: 'SuperEnchants', items: filtered.value.filter((e) => e.source === 'superenchants') },
  { id: 'es', title: 'Enchants Squared & ValhallaMMO-ES', items: filtered.value.filter((e) => e.source === 'enchantssquared' || e.source === 'valhalla_es') },
  { id: 'vanilla', title: 'Vanilla 26.3', items: filtered.value.filter((e) => e.source === 'vanilla' && (vanillaSub.value === 'all' || e.category === vanillaSub.value)) },
  { id: 'incendium', title: 'Incendium', items: filtered.value.filter((e) => e.source === 'incendium') },
  { id: 'stellarity', title: 'Stellarity', items: filtered.value.filter((e) => e.source === 'stellarity') },
  { id: 'others', title: 'Dungeons & Taverns / EliteMobs / FMM', items: filtered.value.filter((e) => e.source === 'dnt' || e.source === 'elitemobs' || e.source === 'fmm') }
])

function resetFilters() {
  query.value = ''
  selectedSource.value = 'all'
  selectedCat.value = 'all'
  selectedStatus.value = 'all'
  showTech.value = true
  vanillaSub.value = 'all'
}
</script>

<style scoped>
.sec-heading {
  font-family: var(--font-display);
  font-size: clamp(1.2rem, 1rem + 0.9vw, 1.42rem);
  font-weight: 500;
  color: var(--text-primary);
  padding-left: 14px;
  border-left: 3px solid var(--gold-primary);
}
.enc-tab-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 8px 16px;
  border-radius: 6px;
  border: 1.5px solid color-mix(in srgb, var(--gold-primary) 26%, rgba(5, 8, 15, 0.92));
  background: var(--bg-raised);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    inset 0 -3px 0 rgba(0, 0, 0, 0.46),
    0 4px 12px rgba(2, 6, 14, 0.42);
  color: var(--text-primary);
  font-family: var(--font-sans);
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  transition: filter 150ms var(--ease-tide), border-color 150ms var(--ease-tide), color 150ms var(--ease-tide), transform 90ms var(--ease-tide), box-shadow 120ms var(--ease-tide);
}
.enc-tab-btn:hover {
  filter: brightness(1.08);
  border-color: color-mix(in srgb, var(--gold-light) 55%, rgba(5, 8, 15, 0.9));
  color: var(--gold-bright);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.2),
    inset 0 -3px 0 rgba(0, 0, 0, 0.48),
    0 6px 18px rgba(2, 6, 14, 0.5);
}
.enc-tab-btn:active {
  transform: translateY(2px);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.1),
    inset 0 -1px 0 rgba(0, 0, 0, 0.48),
    0 1px 4px rgba(2, 6, 14, 0.4);
}
.enc-tab-btn:focus-visible {
  outline: 2px solid var(--gold-light);
  outline-offset: 2px;
}
.enc-tab-btn.active {
  background: linear-gradient(180deg, rgba(212, 175, 55, 0.22), rgba(212, 175, 55, 0.1)), var(--bg-raised);
  border-color: var(--gold-light);
  color: var(--gold-bright);
}
@media (prefers-reduced-motion: reduce) {
  .enc-tab-btn {
    transition: none;
  }
  .enc-tab-btn:active {
    transform: none;
  }
}
.enc-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 7px;
  border-radius: 3px;
  font-family: var(--font-mono);
  font-size: 0.67rem;
  font-weight: 600;
  border: 1px solid rgba(169, 183, 198, 0.3);
  color: var(--text-secondary);
}
.enc-badge.is-lv {
  border-color: rgba(212, 175, 55, 0.42);
  color: var(--gold-light);
  background: rgba(212, 175, 55, 0.1);
}
.enc-badge.is-src {
  border-color: rgba(126, 182, 204, 0.36);
  color: #B4D7E8;
}
.enc-badge.is-tech {
  border-color: rgba(167, 139, 250, 0.45);
  color: #DDD6FE;
  background: rgba(167, 139, 250, 0.1);
}
.enc-badge.st-pass {
  border-color: rgba(52, 211, 153, 0.45);
  color: #6EE7B7;
  background: rgba(52, 211, 153, 0.1);
}
.enc-badge.st-warning {
  border-color: rgba(212, 175, 55, 0.5);
  color: var(--gold-light);
  background: rgba(212, 175, 55, 0.12);
}
.enc-badge.st-failed {
  border-color: rgba(248, 113, 113, 0.5);
  color: #FCA5A5;
  background: rgba(248, 113, 113, 0.12);
}
.enc-badge.st-disabled {
  border-color: rgba(148, 163, 184, 0.4);
  color: #CBD5E1;
  background: rgba(148, 163, 184, 0.1);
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

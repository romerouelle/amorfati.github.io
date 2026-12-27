<template>
  <div class="wiki-shell">
    <div class="w-[min(1320px,calc(100%-32px))] mx-auto pt-24 pb-16">
      <!-- Top Toolbar -->
      <div class="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-[rgba(212,175,55,0.2)]">
        <div class="flex items-center gap-3 min-w-0">
          <button
            type="button"
            class="lg:hidden btn-slate !min-h-[42px] !px-3.5 text-[0.84rem]"
            @click="sidebarOpen = !sidebarOpen"
          >
            {{ t('wiki.categoriesBtn') }}
          </button>
          <nav class="flex flex-wrap items-center gap-2 text-[0.82rem] text-muted" aria-label="Breadcrumb">
            <NuxtLink to="/" class="text-mist hover:text-amber-light">{{ t('common.home') }}</NuxtLink>
            <span aria-hidden="true">&rsaquo;</span>
            <span class="text-ivory">Wiki</span>
            <span v-if="activeTitle" aria-hidden="true">&rsaquo;</span>
            <span v-if="activeTitle" class="text-amber-light truncate max-w-[240px]">{{ activeTitle }}</span>
          </nav>
        </div>

        <button type="button" class="wiki-search-btn" @click="openSearch">
          <span class="flex items-center gap-2">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span>{{ t('wiki.searchLabel') }}</span>
          </span>
          <span class="kbd">Ctrl+K</span>
        </button>
      </div>

      <!-- 2-Column Documentation Grid -->
      <div class="grid lg:grid-cols-[270px_minmax(0,1fr)] gap-7 items-start">
        <!-- Sidebar -->
        <aside
          class="chronicle-panel p-4 lg:sticky lg:top-[84px] lg:max-h-[calc(100dvh-108px)] lg:overflow-y-auto"
          :class="sidebarOpen ? 'block' : 'hidden lg:block'"
          :aria-label="t('wiki.sidebarAria')"
        >
          <div class="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-amber-light px-2 pb-2">
            {{ t('wiki.groupEncyclopedia') }}
          </div>
          <ul class="grid gap-0.5 mb-5">
            <li v-for="sec in sections" :key="sec.id">
              <button
                type="button"
                class="wiki-nav-btn"
                :class="{ active: activeId === sec.id }"
                @click="selectSection(sec.id)"
              >
                <span class="font-mono text-[0.72rem] text-amber-light/85 w-6 shrink-0">{{ sec.num || '' }}</span>
                <span class="truncate">{{ sec.title }}</span>
              </button>
            </li>
          </ul>

          <div class="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-amber-light px-2 pb-2">
            {{ t('wiki.groupDownloads') }}
          </div>
          <ul class="grid gap-0.5">
            <li>
              <button
                type="button"
                class="wiki-nav-btn"
                :class="{ active: activeId === 'guidebook-v2' }"
                @click="selectSection('guidebook-v2')"
              >
                <span class="font-mono text-[0.72rem] text-amber-light/85 w-6 shrink-0">BK</span>
                <span class="truncate">{{ isEn ? 'Guidebook (18p)' : 'Guidebook (18 Hal)' }}</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                class="wiki-nav-btn"
                :class="{ active: activeId === 'downloads-resourcepack' }"
                @click="selectSection('downloads-resourcepack')"
              >
                <span class="font-mono text-[0.72rem] text-amber-light/85 w-6 shrink-0">RP</span>
                <span class="truncate">{{ isEn ? 'Resource Packs' : 'Unduh Resource Pack' }}</span>
              </button>
            </li>
            <li>
              <NuxtLink to="/wiki/enchantments" class="wiki-nav-btn">
                <span class="font-mono text-[0.72rem] text-tide-mist w-6 shrink-0">EN</span>
                <span class="truncate">Enchantments (314)</span>
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/wiki/datapacks" class="wiki-nav-btn">
                <span class="font-mono text-[0.72rem] text-tide-mist w-6 shrink-0">DP</span>
                <span class="truncate">Datapacks (15+6)</span>
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/wiki/mobs" class="wiki-nav-btn">
                <span class="font-mono text-[0.72rem] text-tide-mist w-6 shrink-0">MB</span>
                <span class="truncate">Mobs &amp; Bosses</span>
              </NuxtLink>
            </li>
          </ul>
        </aside>

        <!-- Article Body -->
        <article class="min-w-0 grid gap-6">
          <!-- Guidebook 18 pages -->
          <template v-if="activeId === 'guidebook-v2'">
            <ChronicleFrame ornate accent-left>
              <div class="chronicle-eyebrow mb-2">In-Game Book • /guide</div>
              <h1 class="font-display-gold text-[clamp(1.55rem,1.15rem+1.6vw,2.2rem)] font-semibold">
                Chronicles of Amorfati ({{ guidebookPages.length }} {{ isEn ? 'Pages' : 'Halaman' }})
              </h1>
            </ChronicleFrame>

            <div class="grid md:grid-cols-2 gap-4">
              <div
                v-for="(page, idx) in guidebookPages"
                :key="idx"
                class="chronicle-panel p-5 font-mono text-[0.78rem] leading-relaxed text-ivory whitespace-pre-wrap break-words"
              >
                <div class="font-sans text-[0.74rem] font-semibold text-amber-light pb-2 mb-2.5 border-b border-[rgba(212,175,55,0.2)]">
                  {{ t('guide.pageLabel', { n: idx + 1, total: guidebookPages.length }) }}
                </div>
                <div>{{ stripMc(page) }}</div>
              </div>
            </div>
          </template>

          <!-- Resource Pack Downloads -->
          <template v-else-if="activeId === 'downloads-resourcepack'">
            <ChronicleFrame ornate accent-left>
              <div class="chronicle-eyebrow mb-2">
                Resource Pack v{{ serverData.resourcePacks?.version || '3.7.0' }}
              </div>
              <h1 class="font-display-gold text-[clamp(1.55rem,1.15rem+1.6vw,2.2rem)] font-semibold">
                {{ isEn ? 'Resource Pack Downloads' : 'Unduhan Resource Pack Resmi' }}
              </h1>
              <p class="text-mist mt-2 text-[0.94rem]">
                {{ serverData.resourcePacks?.autoUpdateNote || (isEn ? 'Manual downloads for Java and Bedrock.' : 'Unduhan manual untuk Java dan Bedrock.') }}
              </p>
            </ChronicleFrame>

            <div class="grid md:grid-cols-2 gap-5">
              <ChronicleFrame
                v-for="(pack, pIdx) in resourcePackList"
                :key="pIdx"
                ornate
                class="flex flex-col justify-between gap-4"
              >
                <div>
                  <div class="font-mono text-[0.72rem] text-amber-light uppercase tracking-wider mb-1">
                    {{ pack.platform || 'Resource Pack' }}
                  </div>
                  <h2 class="text-[1.06rem] font-semibold text-ivory mb-2">{{ pack.label || pack.title || pack.name }}</h2>
                  <p class="text-[0.88rem] text-mist">{{ pack.notes || pack.desc || pack.description }}</p>
                </div>
                <div>
                  <a
                    :href="resolvePackUrl(pack.file || pack.href || pack.url)"
                    download
                    class="btn-amber w-full sm:w-auto"
                  >
                    {{ isEn ? 'Download' : 'Unduh' }} {{ pack.size ? `(${pack.size})` : '' }}
                  </a>
                </div>
              </ChronicleFrame>
            </div>
          </template>

          <!-- Dynamic Section Renderer (100% Parity for All 17 Sections) -->
          <template v-else-if="activeSection">
            <ChronicleFrame ornate accent-left>
              <div class="flex flex-wrap items-center gap-2.5 mb-2">
                <span class="font-mono text-[0.74rem] text-amber-light tracking-[0.14em] uppercase">
                  {{ activeSection.num }} • {{ activeSection.id }}
                </span>
                <span v-if="activeSection.status" class="status-dot status-ok">
                  {{ statuses[activeSection.status]?.label || activeSection.status }}
                </span>
              </div>
              <h1 class="font-display-gold text-[clamp(1.55rem,1.15rem+1.6vw,2.2rem)] font-semibold leading-tight">
                {{ activeSection.title }}
              </h1>
              <p v-if="activeSection.subtitle" class="mt-2.5 text-mist text-[0.95rem]">
                {{ activeSection.subtitle }}
              </p>
            </ChronicleFrame>

            <template v-for="(block, bIdx) in activeSection.blocks || []" :key="bIdx">
              <!-- Prose -->
              <ChronicleFrame v-if="block.type === 'prose'" padding-class="p-6">
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <div class="grid gap-3 text-[0.93rem] text-mist leading-relaxed">
                  <p v-for="(p, pIdx) in block.paragraphs || []" :key="pIdx">{{ p }}</p>
                </div>
              </ChronicleFrame>

              <!-- Callout -->
              <ChronicleFrame v-else-if="block.type === 'callout'" ornate accent-left padding-class="p-5">
                <div v-if="block.title" class="text-amber-light font-semibold mb-1.5">{{ block.title }}</div>
                <p class="text-[0.91rem] text-mist leading-relaxed">{{ block.body }}</p>
              </ChronicleFrame>

              <!-- Cards -->
              <section v-else-if="block.type === 'cards'" class="grid gap-3">
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <div class="grid md:grid-cols-2 gap-4">
                  <ChronicleFrame v-for="(c, cIdx) in block.items || []" :key="cIdx" padding-class="p-5">
                    <div v-if="c.meta" class="font-mono text-[0.72rem] text-amber-light mb-1">{{ c.meta }}</div>
                    <h3 class="text-[0.98rem] font-semibold text-ivory mb-1.5">{{ c.title }}</h3>
                    <p class="text-[0.88rem] text-mist leading-relaxed">{{ c.body || c.desc }}</p>
                  </ChronicleFrame>
                </div>
              </section>

              <!-- List -->
              <ChronicleFrame v-else-if="block.type === 'list'" padding-class="p-5">
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <ul class="clean-list text-[0.9rem]">
                  <li v-for="(item, iIdx) in block.items || []" :key="iIdx">
                    {{ typeof item === 'string' ? item : (item.title ? `${item.title}: ${item.body || ''}` : JSON.stringify(item)) }}
                  </li>
                </ul>
              </ChronicleFrame>

              <!-- Table (headers+rows OR tableRef) -->
              <section v-else-if="block.type === 'table'" class="grid gap-2.5">
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <div class="am-table-wrap">
                  <table class="am-table">
                    <thead>
                      <tr>
                        <th v-for="col in resolveHeaders(block)" :key="col" scope="col">{{ col }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(row, rIdx) in resolveRows(block)" :key="rIdx">
                        <td v-for="(val, cIdx) in resolveRowCells(row, resolveKeys(block))" :key="cIdx" class="text-mist">
                          {{ val }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p v-if="block.note" class="text-[0.8rem] text-muted">{{ block.note }}</p>
              </section>

              <!-- Crates Browser -->
              <section v-else-if="block.type === 'cratesBrowser'" class="grid gap-4">
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <ChronicleFrame v-for="crate in serverData.dataTables?.crates || []" :key="crate.id || crate.name" ornate padding-class="p-5">
                    <h3 class="font-display text-[1.06rem] font-semibold text-amber-light">{{ crate.name || crate.id }}</h3>
                    <div class="font-mono text-[0.76rem] text-ivory mt-1 mb-2">{{ crate.price || crate.keyPrice }}</div>
                    <p class="text-[0.85rem] text-mist">{{ crate.summary || crate.notes || `${(crate.rewards || []).length} rewards` }}</p>
                  </ChronicleFrame>
                </div>
              </section>

              <!-- MoreSwords Catalog -->
              <section v-else-if="block.type === 'swordsBrowser'" class="grid gap-3">
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <div class="am-table-wrap">
                  <table class="am-table">
                    <thead>
                      <tr>
                        <th scope="col">Name</th>
                        <th scope="col">Tier / Type</th>
                        <th scope="col">Detail</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(sw, sIdx) in serverData.dataTables?.moreSwordsCatalog || []" :key="sIdx">
                        <td class="text-ivory font-medium">{{ sw.name || sw.id }}</td>
                        <td class="font-mono text-[0.78rem] text-amber-light">{{ sw.tier || sw.rarity || sw.type || '-' }}</td>
                        <td class="text-mist text-[0.85rem]">{{ sw.effect || sw.ability || sw.notes || '-' }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              <!-- Commands Browser -->
              <section v-else-if="block.type === 'commandsBrowser'" class="grid gap-3">
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <div class="am-table-wrap">
                  <table class="am-table">
                    <thead>
                      <tr>
                        <th scope="col">Command</th>
                        <th scope="col">{{ isEn ? 'Category' : 'Kategori' }}</th>
                        <th scope="col">{{ isEn ? 'Description' : 'Fungsi' }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(cmd, cmdIdx) in serverData.dataTables?.commands || []" :key="cmdIdx">
                        <td><code>{{ cmd.cmd || cmd.command }}</code></td>
                        <td class="text-amber-light text-[0.82rem]">{{ cmd.category || '-' }}</td>
                        <td class="text-mist text-[0.86rem]">{{ cmd.desc || cmd.description || '-' }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              <!-- Trinket Catalog -->
              <section v-else-if="block.type === 'trinketCatalog'" class="grid gap-3">
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <div class="grid md:grid-cols-2 gap-4">
                  <ChronicleFrame v-for="(tr, trIdx) in serverData.dataTables?.trinketCatalog || []" :key="trIdx" ornate padding-class="p-5">
                    <div class="font-mono text-[0.72rem] text-amber-light mb-1">{{ tr.rarity || tr.tier || 'Relic' }}</div>
                    <h3 class="text-[0.98rem] font-semibold text-ivory mb-1.5">{{ tr.name || tr.id }}</h3>
                    <p class="text-[0.86rem] text-mist">{{ tr.effect || tr.desc || tr.description }}</p>
                  </ChronicleFrame>
                </div>
              </section>

              <!-- Custom World / Enchants / Systems -->
              <section v-else-if="block.type === 'customWorldBrowser'" class="grid gap-3">
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <div class="grid md:grid-cols-2 gap-4">
                  <ChronicleFrame v-for="(cw, cwIdx) in serverData.dataTables?.customWorldGen || []" :key="cwIdx" padding-class="p-5">
                    <h3 class="text-[0.98rem] font-semibold text-ivory mb-1">{{ cw.name || cw.title }}</h3>
                    <p class="text-[0.86rem] text-mist">{{ cw.desc || cw.description || cw.summary }}</p>
                  </ChronicleFrame>
                </div>
              </section>

              <section v-else-if="block.type === 'customEnchantsBrowser'" class="grid gap-3">
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <ChronicleFrame ornate padding-class="p-5 flex flex-wrap items-center justify-between gap-4">
                  <p class="text-mist text-[0.9rem]">
                    {{ isEn ? 'Browse all 314 verified enchantments with live search and compatibility filters.' : 'Jelajahi seluruh 314 enchantment terverifikasi dengan pencarian dan filter kompatibilitas.' }}
                  </p>
                  <NuxtLink to="/wiki/enchantments" class="btn-amber">Enchantment Encyclopedia</NuxtLink>
                </ChronicleFrame>
              </section>

              <section v-else-if="block.type === 'customSystemsBrowser'" class="grid gap-3">
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <div class="grid md:grid-cols-2 gap-4">
                  <ChronicleFrame v-for="(cs, csIdx) in serverData.dataTables?.customSystems || []" :key="csIdx" padding-class="p-5">
                    <h3 class="text-[0.98rem] font-semibold text-ivory mb-1">{{ cs.name || cs.title }}</h3>
                    <p class="text-[0.86rem] text-mist">{{ cs.desc || cs.description || cs.summary }}</p>
                  </ChronicleFrame>
                </div>
              </section>

              <!-- Admin Details -->
              <details v-else-if="block.type === 'adminDetails'" class="chronicle-panel p-5">
                <summary class="cursor-pointer font-semibold text-amber-light">{{ block.summary || block.heading || 'Detail' }}</summary>
                <p v-if="block.body" class="mt-3 text-[0.88rem] text-mist">{{ block.body }}</p>
                <ul v-if="block.items?.length" class="clean-list mt-3 text-[0.88rem]">
                  <li v-for="(item, i) in block.items" :key="i">{{ typeof item === 'string' ? item : JSON.stringify(item) }}</li>
                </ul>
              </details>

              <!-- Fallback for any remaining block -->
              <ChronicleFrame v-else-if="block.heading || block.body || block.caption" padding-class="p-5">
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <p v-if="block.body || block.caption" class="text-[0.9rem] text-mist">{{ block.body || block.caption }}</p>
              </ChronicleFrame>
            </template>

            <!-- Quick Links to Sub-Encyclopedias -->
            <div class="grid sm:grid-cols-3 gap-4 pt-2">
              <NuxtLink to="/wiki/enchantments" class="chronicle-panel p-4 hover:border-amber-gold transition-colors">
                <div class="font-mono text-[0.72rem] text-amber-light mb-1">314 ENTRIES</div>
                <div class="font-semibold text-ivory">Enchantment Encyclopedia</div>
              </NuxtLink>
              <NuxtLink to="/wiki/datapacks" class="chronicle-panel p-4 hover:border-amber-gold transition-colors">
                <div class="font-mono text-[0.72rem] text-amber-light mb-1">15 + 6 PACKS</div>
                <div class="font-semibold text-ivory">Datapack Encyclopedia</div>
              </NuxtLink>
              <NuxtLink to="/wiki/mobs" class="chronicle-panel p-4 hover:border-amber-gold transition-colors">
                <div class="font-mono text-[0.72rem] text-amber-light mb-1">BOSS TIERS</div>
                <div class="font-semibold text-ivory">Mobs &amp; Spawn Rules</div>
              </NuxtLink>
            </div>
          </template>
        </article>
      </div>
    </div>

    <!-- Search Modal -->
    <Transition name="fade-fast">
      <div
        v-if="searchOpen"
        class="fixed inset-0 z-[95] bg-[rgba(3,7,14,0.82)] backdrop-blur-sm flex items-start justify-center pt-20 px-4"
        role="dialog"
        aria-modal="true"
        @click.self="searchOpen = false"
      >
        <div class="chronicle-panel chronicle-panel-ornate w-full max-w-[600px] overflow-hidden bg-[#08101C]">
          <div class="flex items-center gap-3 px-4 py-3 border-b border-[rgba(212,175,55,0.2)]">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" class="text-amber-light shrink-0" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              ref="searchInputRef"
              v-model="searchQuery"
              type="search"
              class="flex-1 bg-transparent border-0 text-ivory outline-none text-[0.95rem]"
              :placeholder="t('wiki.searchPlaceholder')"
            />
            <button type="button" class="kbd cursor-pointer" @click="searchOpen = false">ESC</button>
          </div>

          <div class="max-h-[55dvh] overflow-y-auto p-2">
            <button
              v-for="hit in searchHits"
              :key="hit.id"
              type="button"
              class="w-full text-left px-3 py-2.5 rounded-[3px] hover:bg-[rgba(212,175,55,0.1)] transition-colors block"
              @click="jumpToHit(hit.id)"
            >
              <div class="font-medium text-ivory text-[0.9rem]">{{ hit.title }}</div>
              <div class="text-[0.8rem] text-muted truncate">{{ hit.subtitle }}</div>
            </button>
            <div v-if="!searchHits.length" class="p-6 text-center text-muted text-[0.88rem]">
              {{ isEn ? 'No matching wiki sections found.' : 'Tidak ada bagian wiki yang cocok.' }}
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { t, isEn } = useI18n()
const { serverData } = useWikiData()
const { assetUrl } = useAssetUrl()

useHead({ title: 'Wiki: AMORFATI: A Song of Tide and Amber' })

const sections = computed<any[]>(() => serverData.value?.sections || [])
const statuses = computed<Record<string, any>>(() => serverData.value?.statuses || {})
const guidebookPages = computed<string[]>(() => serverData.value?.guidebook?.pages || [])
const resourcePackList = computed<any[]>(() => serverData.value?.resourcePacks?.packages || [])

const activeId = ref<string>('01-getting-started')
const sidebarOpen = ref(false)
const searchOpen = ref(false)
const searchQuery = ref('')
const searchInputRef = ref<HTMLInputElement | null>(null)

const activeSection = computed(() => sections.value.find((s) => s.id === activeId.value) || sections.value[0])
const activeTitle = computed(() => {
  if (activeId.value === 'guidebook-v2') return 'Guidebook'
  if (activeId.value === 'downloads-resourcepack') return 'Resource Packs'
  return activeSection.value?.title || ''
})

function syncHash() {
  const h = (route.hash || '').replace(/^#/, '')
  if (!h) return
  if (h === 'guidebook-v2' || h === 'downloads-resourcepack' || sections.value.some((s) => s.id === h)) {
    activeId.value = h
  }
}

watch(() => route.hash, syncHash)

function selectSection(id: string) {
  activeId.value = id
  sidebarOpen.value = false
  if (import.meta.client) {
    window.history.replaceState(null, '', `#${id}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function stripMc(s: string): string {
  return String(s || '').replace(/§[0-9a-fk-or]/gi, '')
}

function resolvePackUrl(raw: string): string {
  if (!raw) return assetUrl('wiki/downloads/AMORFATI-Java-ResourcePack.zip')
  if (raw.startsWith('http')) return raw
  return assetUrl(raw.replace(/^(\.\.\/)+/, '').replace(/^\/+/, ''))
}

function resolveRows(block: any): any[] {
  if (Array.isArray(block.rows)) return block.rows
  if (block.tableRef && serverData.value?.dataTables?.[block.tableRef]) {
    const val = serverData.value.dataTables[block.tableRef]
    return Array.isArray(val) ? val : []
  }
  return []
}

function resolveKeys(block: any): string[] {
  const rows = resolveRows(block)
  if (rows.length && typeof rows[0] === 'object' && !Array.isArray(rows[0])) {
    return Object.keys(rows[0])
  }
  return []
}

function resolveHeaders(block: any): string[] {
  if (Array.isArray(block.headers)) return block.headers
  return resolveKeys(block)
}

function resolveRowCells(row: any, keys: string[]): string[] {
  if (Array.isArray(row)) return row.map((v) => String(v ?? ''))
  return keys.map((k) => {
    const v = row[k]
    if (v == null) return ''
    return typeof v === 'string' ? v : JSON.stringify(v)
  })
}

const searchHits = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  const base = [
    ...sections.value.map((s) => ({
      id: s.id,
      title: `${s.num} · ${s.title}`,
      subtitle: s.subtitle || '',
      blob: JSON.stringify(s).toLowerCase()
    })),
    { id: 'guidebook-v2', title: 'Chronicles of Amorfati (18 Pages)', subtitle: '/guide in-game handbook', blob: 'guidebook buku panduan 18' },
    { id: 'downloads-resourcepack', title: 'Resource Pack Downloads', subtitle: 'Java ZIP & Bedrock .mcpack', blob: 'download resource pack zip mcpack' }
  ]
  if (!q) return base
  return base.filter((h) => h.blob.includes(q))
})

function openSearch() {
  searchOpen.value = true
  nextTick(() => searchInputRef.value?.focus())
}

function jumpToHit(id: string) {
  searchOpen.value = false
  selectSection(id)
}

function onKeydown(ev: KeyboardEvent) {
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
    ev.preventDefault()
    openSearch()
  } else if (ev.key === 'Escape' && searchOpen.value) {
    searchOpen.value = false
  }
}

onMounted(() => {
  syncHash()
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('keydown', onKeydown)
  }
})
</script>

<style scoped>
.sec-h2 {
  font-family: var(--font-display);
  font-size: 1.15rem;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 12px;
}

.wiki-search-btn {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  min-width: 220px;
  min-height: 40px;
  padding: 0 12px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.24);
  background: rgba(10, 18, 30, 0.85);
  color: var(--text-muted);
  font-size: 0.85rem;
  cursor: pointer;
}
.wiki-search-btn:hover {
  border-color: var(--gold-light);
  color: var(--text-primary);
}

.wiki-nav-btn {
  width: 100%;
  min-height: 36px;
  padding: 6px 10px;
  border-radius: 3px;
  border: 0;
  background: transparent;
  color: var(--text-secondary);
  font-size: 0.84rem;
  display: flex;
  align-items: center;
  gap: 8px;
  text-align: left;
  cursor: pointer;
  transition: background-color 140ms var(--ease-tide), color 140ms var(--ease-tide);
}
.wiki-nav-btn:hover {
  background: rgba(255, 255, 255, 0.04);
  color: var(--text-primary);
}
.wiki-nav-btn.active {
  background: rgba(212, 175, 55, 0.12);
  color: var(--gold-light);
  border-left: 2px solid var(--gold-primary);
}

.fade-fast-enter-active,
.fade-fast-leave-active {
  transition: opacity 160ms var(--ease-tide);
}
.fade-fast-enter-from,
.fade-fast-leave-to {
  opacity: 0;
}
</style>

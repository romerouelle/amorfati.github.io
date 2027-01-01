<template>
  <div>
    <PageHeader
      :crumb="t('mobs.crumbCurrent')"
      :title="`${t('mobs.titleAccent')} & ${t('mobs.titleRest')}`"
      :lead="t('mobs.heroSub')"
      :eyebrow="t('mobs.eyebrow')"
      parent-to="/wiki"
      :parent-label="t('mobs.crumbWiki')"
    >
      <template #actions>
        <NuxtLink to="/wiki" class="btn-slate font-semibold">
          <NavIcon name="chevron-left" :size="15" />
          <span>{{ t('mobs.backWiki') }}</span>
        </NuxtLink>
        <NuxtLink to="/wiki/datapacks" class="btn-slate font-semibold">
          <span>{{ t('mobs.openDp') }}</span>
          <NavIcon name="arrow-right" :size="15" />
        </NuxtLink>
        <NuxtLink to="/wiki/dungeons" class="btn-slate font-semibold">
          <span>{{ isEn ? 'Dungeons & Raids' : 'Dungeon & Raid' }}</span>
          <NavIcon name="arrow-right" :size="14" />
        </NuxtLink>
        <NuxtLink to="/wiki/items" class="btn-slate font-semibold">
          <span>{{ isEn ? 'Items & Recipes' : 'Item & Resep' }}</span>
          <NavIcon name="arrow-right" :size="14" />
        </NuxtLink>
        <button type="button" class="btn-amber font-semibold" @click="expandAll">{{ t('mobs.expandAll') }}</button>
        <button type="button" class="btn-slate font-semibold" @click="collapseAll">{{ t('mobs.collapseAll') }}</button>
      </template>
    </PageHeader>

    <div class="w-[min(1280px,calc(100%-32px))] mx-auto py-10 grid gap-8">
      <!-- KPIs -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">{{ mobs.length }}</div>
          <div class="text-[0.8rem] text-mist">{{ isEn ? 'Verified Boss & Mob Systems' : 'Sistem Boss & Mob Terverifikasi' }}</div>
        </ChronicleFrame>
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">{{ isEn ? '3,000,000' : '3.000.000' }}</div>
          <div class="text-[0.8rem] text-mist">{{ isEn ? 'Max Boss HP (Ender Dragon)' : 'HP Boss Tertinggi (Ender Dragon)' }}</div>
        </ChronicleFrame>
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">{{ spawnRules.length }}</div>
          <div class="text-[0.8rem] text-mist">{{ isEn ? 'Global Spawn & Farm Rules' : 'Aturan Spawn & Farm Global' }}</div>
        </ChronicleFrame>
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">{{ categoryCount }}</div>
          <div class="text-[0.8rem] text-mist">{{ isEn ? 'Plugin & Custom Tiers' : 'Tier Plugin & Kustom' }}</div>
        </ChronicleFrame>
      </div>

      <!-- Global Spawn Rules -->
      <section>
        <h2 class="sec-heading">{{ t('mobs.rulesHeading') }}</h2>
        <p class="text-mist text-[0.92rem] mb-4">{{ t('mobs.rulesSub') }}</p>
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          <ChronicleFrame v-for="rule in spawnRules" :id="`rule-${rule.slug}`" :key="rule.slug" ornate padding-class="p-5 flex flex-col gap-2 mb-anchor">
            <span
              v-if="rule.badge"
              class="self-start font-mono text-[0.7rem] font-semibold px-2 py-0.5 rounded-[3px] border border-[rgba(212,175,55,0.38)] text-amber-light bg-[rgba(212,175,55,0.08)]"
            >
              {{ locLabel(rule.badge, '') }}
            </span>
            <h3 class="text-[0.98rem] font-semibold text-ivory">{{ loc(rule).title }}</h3>
            <p class="text-[0.86rem] text-ivory/85 leading-relaxed">{{ loc(rule).summary }}</p>
            <p v-if="loc(rule).details" class="text-[0.82rem] text-mist leading-relaxed border-t border-[rgba(212,175,55,0.14)] pt-2 mt-auto">
              {{ loc(rule).details }}
            </p>
          </ChronicleFrame>
        </div>
      </section>

      <!-- Filters -->
      <ChronicleFrame ornate padding-class="p-4">
        <div class="grid md:grid-cols-[1fr_220px_190px_auto] gap-3">
          <div class="am-search-wrap">
            <NavIcon name="search" :size="16" class="am-search-icon" />
            <input
              v-model="query"
              type="search"
              class="am-search-input"
              :placeholder="t('mobs.searchPlaceholder')"
              autocomplete="off"
            />
          </div>
          <select v-model="selectedCat" class="am-select" aria-label="Filter by system category">
            <option value="all">{{ t('mobs.catAll') }}</option>
            <option value="legendary">{{ t('mobs.catLegendary') }}</option>
            <option value="mythic">{{ t('mobs.catMythic') }}</option>
            <option value="shrines">{{ t('mobs.catShrines') }}</option>
            <option value="elitemobs">{{ t('mobs.catElite') }}</option>
            <option value="infernal">{{ t('mobs.catInfernal') }}</option>
            <option value="levelled-apex">{{ t('mobs.catLevelledApex') }}</option>
            <option value="datapack">{{ t('mobs.catDatapack') }}</option>
          </select>
          <select v-model="selectedDim" class="am-select" aria-label="Filter by dimension">
            <option value="all">{{ t('mobs.dimAll') }}</option>
            <option value="overworld">Overworld</option>
            <option value="nether">{{ t('mobs.dimNether') }}</option>
            <option value="end">The End</option>
            <option value="multi">{{ t('mobs.dimMulti') }}</option>
          </select>
          <button type="button" class="btn-slate font-semibold" @click="resetFilters">{{ t('mobs.resetBtn') }}</button>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 mt-3 text-[0.8rem] text-muted">
          <span>
            {{ isEn ? `Showing ${filtered.length} of ${mobs.length} mob entries` : `Menampilkan ${filtered.length} dari ${mobs.length} entri mob` }}
          </span>
          <span>{{ t('mobs.verifiedNote') }}</span>
        </div>
      </ChronicleFrame>

      <!-- Jump Strip -->
      <div v-if="filtered.length" class="flex flex-wrap gap-2">
        <a
          v-for="mob in filtered"
          :key="`chip-${mob.slug}`"
          :href="`#mob-${mob.slug}`"
          class="mb-chip"
          @click="openOne(mob.slug)"
        >
          {{ mob.name }}
        </a>
      </div>

      <ChronicleFrame v-if="!filtered.length" class="text-center py-10">
        <p class="text-ivory mb-4">{{ t('mobs.emptyTitle') }}</p>
        <button type="button" class="btn-slate font-semibold" @click="resetFilters">{{ t('mobs.resetBtn') }}</button>
      </ChronicleFrame>

      <!-- Mob Cards (6 Full Fields) -->
      <div class="grid gap-4">
        <details
          v-for="mob in filtered"
          :id="`mob-${mob.slug}`"
          :key="mob.slug"
          :open="openSlugs.has(mob.slug)"
          class="chronicle-panel p-5 mb-anchor"
          @toggle="onToggle(mob.slug, $event)"
        >
          <summary class="cursor-pointer list-none flex flex-wrap md:flex-nowrap items-start md:items-center justify-between gap-5">
            <button
              v-if="mob.previewImage?.src"
              type="button"
              class="mb-thumb-btn shrink-0 group"
              :aria-label="`${t('mobs.zoomPreview')}: ${mob.name}`"
              @click.prevent.stop="openLightboxForSlug(mob.slug)"
            >
              <img decoding="async"
                :src="assetUrl(mob.previewImage.src)"
                :alt="mob.name"
                class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
              <span class="mb-zoom-badge">{{ t('mobs.zoomPreview') }}</span>
            </button>
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2 mb-1.5">
                <span v-if="mob.hpRange" class="font-mono text-[0.7rem] font-semibold px-2 py-0.5 rounded-[3px] border border-[rgba(248,113,113,0.42)] text-[#FCA5A5] bg-[rgba(248,113,113,0.08)]">
                  {{ mob.hpRange }}
                </span>
                <span v-if="mob.mmr" class="font-mono text-[0.7rem] font-semibold px-2 py-0.5 rounded-[3px] border border-[rgba(212,175,55,0.42)] text-amber-light bg-[rgba(212,175,55,0.08)]">
                  {{ mob.mmr }}
                </span>
                <span class="font-mono text-[0.7rem] px-2 py-0.5 rounded-[3px] border border-[rgba(126,182,204,0.34)] text-tide-mist">
                  {{ locLabel(mob.categoryLabel, mob.category) }}
                </span>
                <span class="font-mono text-[0.7rem] text-muted">
                  {{ locLabel(mob.dimensionLabel, mob.dimension) }}
                </span>
              </div>
              <h3 class="font-display text-[1.14rem] font-semibold text-ivory">{{ mob.name }}</h3>
              <div v-if="mob.internalId" class="font-mono text-[0.72rem] text-muted mt-0.5">{{ mob.internalId }}</div>
              <p class="text-[0.87rem] text-mist mt-1.5 leading-relaxed">{{ loc(mob).summary }}</p>
            </div>
            <span class="btn-slate !min-h-[38px] !px-3 text-[0.78rem] font-semibold shrink-0">
              {{ openSlugs.has(mob.slug) ? (isEn ? 'Collapse' : 'Tutup') : (isEn ? 'Expand' : 'Buka') }}
            </span>
          </summary>

          <div class="mt-4 pt-4 border-t border-[rgba(212,175,55,0.16)] grid gap-3">
            <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
              <div
                v-for="[key, title, tone] in fieldLabels"
                :key="key"
                class="p-3.5 rounded-[3px] border bg-[rgba(7,13,23,0.72)]"
                :class="tone === 'spawn'
                  ? 'border-[rgba(126,182,204,0.3)]'
                  : tone === 'notes'
                    ? 'border-[rgba(212,175,55,0.32)]'
                    : 'border-[rgba(212,175,55,0.16)]'"
              >
                <h4
                  class="text-[0.78rem] font-semibold mb-1.5"
                  :class="tone === 'spawn' ? 'text-tide-mist' : 'text-amber-light'"
                >
                  {{ title }}
                </h4>
                <p class="text-[0.82rem] text-mist leading-relaxed whitespace-pre-line">
                  {{ loc(mob)[key] || '-' }}
                </p>
              </div>
            </div>
            <div v-if="mob.verifiedSource || mob.slug === 'ender-dragon-apex'" class="flex flex-wrap items-center justify-between gap-2 text-[0.78rem] text-muted pt-1">
              <span v-if="mob.verifiedSource">
                {{ isEn ? 'Verified Source' : 'Sumber Terverifikasi' }}:
                <code class="text-ivory/85">{{ mob.verifiedSource }}</code>
              </span>
              <NuxtLink
                v-if="mob.slug === 'ender-dragon-apex'"
                to="/wiki/dungeons#dg-ender-dragon-raid"
                class="btn-slate !min-h-[34px] !px-3 text-[0.76rem] font-semibold"
              >
                <span>{{ isEn ? 'Open Ender Dragon Raid Guide' : 'Buka Panduan Raid Ender Dragon' }}</span>
                <NavIcon name="arrow-right" :size="13" />
              </NuxtLink>
            </div>
          </div>
        </details>
      </div>
    </div>

    <WikiImageLightbox v-model="lightboxIndex" :images="lightboxImages" />
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { t, lang, isEn } = useI18n()
const { mobsDb } = useWikiData()
const { assetUrl } = useAssetUrl()

useHead({ title: 'Custom Mobs & Spawn Rules: AMORFATI Wiki' })

const FIELD_LABELS: Record<string, Array<[string, string, string]>> = {
  id: [
    ['stats', '1. Statistik & Pertahanan', ''],
    ['spawnRules', '2. Aturan Spawn & Lokasi', 'spawn'],
    ['abilities', '3. Skill & Kemampuan', ''],
    ['dropsAndMmr', '4. Drop & Hadiah MMR', ''],
    ['strategy', '5. Strategi Bertarung', ''],
    ['knownNotes', '6. Catatan Server', 'notes']
  ],
  en: [
    ['stats', '1. Stats & Defense', ''],
    ['spawnRules', '2. Spawn Rules & Locations', 'spawn'],
    ['abilities', '3. Skills & Abilities', ''],
    ['dropsAndMmr', '4. Drops & MMR Rewards', ''],
    ['strategy', '5. Combat Strategy', ''],
    ['knownNotes', '6. Server Notes', 'notes']
  ]
}

const query = ref('')
const selectedCat = ref('all')
const selectedDim = ref('all')
const spawnRules = computed<any[]>(() => mobsDb.spawnRules || [])
const mobs = computed<any[]>(() => mobsDb.mobs || [])
const openSlugs = ref<Set<string>>(new Set(mobs.value.slice(0, 5).map((m) => m.slug)))
const lightboxIndex = ref<number | null>(null)
const lightboxImages = computed(() =>
  filtered.value
    .filter((m) => m.previewImage?.src)
    .map((m) => ({
      src: m.previewImage.src,
      title: `${m.name} (${m.hpRange || ''})`,
      caption: m.previewImage.caption,
      creditName: m.previewImage.creditName,
      creditUrl: m.previewImage.creditUrl
    }))
)

function openLightboxForSlug(slug: string) {
  const list = filtered.value.filter((m) => m.previewImage?.src)
  const idx = list.findIndex((m) => m.slug === slug)
  if (idx >= 0) lightboxIndex.value = idx
}

const categoryCount = computed(() => new Set(mobs.value.map((m) => m.category)).size)
const fieldLabels = computed(() => FIELD_LABELS[lang.value] || FIELD_LABELS.id)

function loc(item: any) {
  return item[lang.value] || item.id || item.en || {}
}

function locLabel(val: any, fallback: string) {
  if (!val) return fallback
  if (typeof val === 'string') return val
  return val[lang.value] || val.id || val.en || fallback
}

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return mobs.value.filter((m) => {
    if (selectedCat.value !== 'all' && m.category !== selectedCat.value) return false
    if (selectedDim.value !== 'all' && m.dimension !== selectedDim.value) return false
    if (!q) return true
    return JSON.stringify({
      name: m.name,
      internalId: m.internalId,
      hpRange: m.hpRange,
      mmr: m.mmr,
      cat: m.categoryLabel,
      dim: m.dimensionLabel,
      c: loc(m)
    }).toLowerCase().includes(q)
  })
})

function openOne(slug: string) {
  const next = new Set(openSlugs.value)
  next.add(slug)
  openSlugs.value = next
}

function expandAll() {
  openSlugs.value = new Set(filtered.value.map((m) => m.slug))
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

async function applyHashAnchor(rawHash?: string) {
  if (!import.meta.client) return
  const hash = String(rawHash || '').replace(/^#/, '')
  if (!hash) return
  if (hash.startsWith('mob-')) {
    const slug = hash.slice(4)
    if (!mobs.value.some((m) => m.slug === slug)) return
    if (!filtered.value.some((m) => m.slug === slug)) {
      resetFilters()
    }
    openOne(slug)
    await nextTick()
    document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }
  if (hash.startsWith('rule-')) {
    const slug = hash.slice(5)
    if (!spawnRules.value.some((r) => r.slug === slug)) return
    await nextTick()
    document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

onMounted(() => {
  applyHashAnchor(route.hash)
})

watch(() => route.hash, (nextHash) => {
  applyHashAnchor(nextHash)
})
</script>

<style scoped>
.mb-anchor {
  scroll-margin-top: 96px;
}
.sec-heading {
  font-family: var(--font-display);
  font-size: clamp(1.25rem, 1rem + 1vw, 1.5rem);
  font-weight: 500;
  color: var(--text-primary);
  padding-left: 14px;
  border-left: 3px solid var(--gold-primary);
  margin-bottom: 10px;
}
.mb-chip {
  padding: 5px 10px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.22);
  background: rgba(10, 18, 30, 0.8);
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--text-secondary);
  transition: border-color 140ms var(--ease-tide), color 140ms var(--ease-tide);
}
.mb-chip:hover {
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
.mb-thumb-btn {
  position: relative;
  width: 320px;
  aspect-ratio: 16 / 9;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid rgba(212, 175, 55, 0.34);
  background: #0a1017;
  padding: 0;
  cursor: zoom-in;
  transition: border-color 180ms var(--ease-tide), box-shadow 180ms var(--ease-tide);
}
.mb-thumb-btn:hover {
  border-color: rgba(212, 175, 55, 0.58);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
}
@media (max-width: 1023px) {
  .mb-thumb-btn {
    width: 240px;
  }
}
@media (max-width: 767px) {
  .mb-thumb-btn {
    width: 100%;
  }
}
.mb-zoom-badge {
  position: absolute;
  right: 8px;
  bottom: 8px;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 3px;
  background: rgba(5, 10, 18, 0.86);
  color: var(--gold-light);
  border: 1px solid rgba(212, 175, 55, 0.38);
}
</style>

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
        <NuxtLink to="/wiki" class="btn-slate">{{ t('mobs.backWiki') }}</NuxtLink>
        <NuxtLink to="/wiki/datapacks" class="btn-slate">{{ t('mobs.openDp') }}</NuxtLink>
        <button type="button" class="btn-amber" @click="expandAll">{{ t('mobs.expandAll') }}</button>
        <button type="button" class="btn-slate" @click="collapseAll">{{ t('mobs.collapseAll') }}</button>
      </template>
    </PageHeader>

    <div class="w-[min(1240px,calc(100%-32px))] mx-auto py-10 grid gap-8">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">{{ spawnRules.length }}</div>
          <div class="text-[0.8rem] text-mist">{{ isEn ? 'Global Spawn Rules' : 'Aturan Spawn Global' }}</div>
        </ChronicleFrame>
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">{{ mobs.length }}</div>
          <div class="text-[0.8rem] text-mist">{{ isEn ? 'Custom Mobs & Bosses' : 'Mob & Boss Kustom' }}</div>
        </ChronicleFrame>
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">3.000.000</div>
          <div class="text-[0.8rem] text-mist">Final Boss Max HP</div>
        </ChronicleFrame>
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">3×</div>
          <div class="text-[0.8rem] text-mist">Nether Scaling</div>
        </ChronicleFrame>
      </div>

      <!-- Global Spawn Rules -->
      <section>
        <h2 class="sec-heading">{{ t('mobs.rulesHeading') }}</h2>
        <p class="text-mist text-[0.92rem] mb-4">{{ t('mobs.rulesSub') }}</p>
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          <ChronicleFrame v-for="rule in spawnRules" :key="rule.slug" ornate padding-class="p-5">
            <div v-if="rule.badge" class="font-mono text-[0.7rem] text-amber-light uppercase tracking-wider mb-1.5">{{ rule.badge }}</div>
            <h3 class="text-[0.98rem] font-semibold text-ivory mb-2">{{ loc(rule).title }}</h3>
            <p class="text-[0.87rem] text-mist leading-relaxed mb-3">{{ loc(rule).summary }}</p>
            <ul v-if="loc(rule).details?.length" class="clean-list text-[0.82rem]">
              <li v-for="(d, i) in loc(rule).details" :key="i">{{ d }}</li>
            </ul>
          </ChronicleFrame>
        </div>
      </section>

      <!-- Filters -->
      <ChronicleFrame ornate padding-class="p-4">
        <div class="grid md:grid-cols-[1fr_220px_190px_auto] gap-3">
          <input
            v-model="query"
            type="search"
            class="am-input"
            :placeholder="t('mobs.searchPlaceholder')"
            autocomplete="off"
          />
          <select v-model="selectedCat" class="am-select" aria-label="Filter by system category">
            <option value="all">{{ t('mobs.catAll') }}</option>
            <option value="legendary">{{ t('mobs.catLegendary') }}</option>
            <option value="mythic">{{ t('mobs.catMythic') }}</option>
            <option value="shrines">{{ t('mobs.catShrines') }}</option>
            <option value="elitemobs">{{ t('mobs.catElite') }}</option>
            <option value="infernal">{{ t('mobs.catInfernal') }}</option>
            <option value="levelled-apex">{{ t('mobs.catLevelledApex') }}</option>
          </select>
          <select v-model="selectedDim" class="am-select" aria-label="Filter by dimension">
            <option value="all">{{ t('mobs.dimAll') }}</option>
            <option value="overworld">Overworld</option>
            <option value="nether">{{ t('mobs.dimNether') }}</option>
            <option value="end">The End</option>
            <option value="multi">{{ t('mobs.dimMulti') }}</option>
          </select>
          <button type="button" class="btn-slate" @click="resetFilters">{{ t('mobs.resetBtn') }}</button>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 mt-3 text-[0.8rem] text-muted">
          <span>{{ filtered.length }} / {{ mobs.length }} {{ isEn ? 'mobs' : 'mob' }}</span>
          <span>{{ t('mobs.verifiedNote') }}</span>
        </div>
      </ChronicleFrame>

      <ChronicleFrame v-if="!filtered.length" class="text-center py-10">
        <p class="text-ivory mb-4">{{ t('mobs.emptyTitle') }}</p>
        <button type="button" class="btn-slate" @click="resetFilters">{{ t('mobs.resetBtn') }}</button>
      </ChronicleFrame>

      <div class="grid gap-4">
        <details
          v-for="mob in filtered"
          :key="mob.slug"
          :open="openSlugs.has(mob.slug)"
          class="chronicle-panel p-5"
          @toggle="onToggle(mob.slug, $event)"
        >
          <summary class="cursor-pointer list-none flex flex-wrap items-start justify-between gap-3">
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2 mb-1.5">
                <span class="font-mono text-[0.72rem] px-2 py-0.5 rounded-[3px] border border-[rgba(212,175,55,0.38)] text-amber-light">
                  {{ mob.categoryLabel || mob.category }}
                </span>
                <span class="font-mono text-[0.72rem] text-tide-mist">{{ mob.dimensionLabel || mob.dimension }}</span>
                <span v-if="mob.hpRange" class="font-mono text-[0.72rem] text-ivory">HP: {{ mob.hpRange }}</span>
                <span v-if="mob.mmr" class="font-mono text-[0.72rem] text-amber-light">MMR: {{ mob.mmr }}</span>
              </div>
              <h3 class="font-display text-[1.12rem] font-semibold text-ivory">{{ mob.name }}</h3>
              <p class="text-[0.87rem] text-mist mt-1">{{ loc(mob).summary }}</p>
            </div>
            <span class="text-amber-light text-[1.1rem] font-mono leading-none pt-1">{{ openSlugs.has(mob.slug) ? '−' : '+' }}</span>
          </summary>

          <div class="mt-4 pt-4 border-t border-[rgba(212,175,55,0.16)] grid md:grid-cols-2 gap-4 text-[0.87rem]">
            <div class="grid gap-3 content-start">
              <div v-if="loc(mob).stats?.length">
                <strong class="text-ivory block mb-1.5">{{ isEn ? 'Stats' : 'Statistik' }}</strong>
                <ul class="clean-list"><li v-for="(s, i) in loc(mob).stats" :key="i">{{ s }}</li></ul>
              </div>
              <div v-if="loc(mob).spawnRules?.length">
                <strong class="text-ivory block mb-1.5">{{ isEn ? 'Spawn Rules' : 'Aturan Spawn' }}</strong>
                <ul class="clean-list"><li v-for="(s, i) in loc(mob).spawnRules" :key="i">{{ s }}</li></ul>
              </div>
            </div>
            <div class="grid gap-3 content-start">
              <div v-if="loc(mob).abilities?.length">
                <strong class="text-ivory block mb-1.5">{{ isEn ? 'Abilities' : 'Kemampuan' }}</strong>
                <ul class="clean-list"><li v-for="(a, i) in loc(mob).abilities" :key="i">{{ a }}</li></ul>
              </div>
              <div v-if="loc(mob).dropsAndMmr?.length">
                <strong class="text-amber-light block mb-1.5">{{ isEn ? 'Drops & MMR' : 'Drop & MMR' }}</strong>
                <ul class="clean-list"><li v-for="(d, i) in loc(mob).dropsAndMmr" :key="i">{{ d }}</li></ul>
              </div>
              <div v-if="loc(mob).strategy?.length">
                <strong class="text-tide-mist block mb-1.5">{{ isEn ? 'Strategy' : 'Strategi' }}</strong>
                <ul class="clean-list"><li v-for="(st, i) in loc(mob).strategy" :key="i">{{ st }}</li></ul>
              </div>
            </div>
          </div>
        </details>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { t, lang, isEn } = useI18n()
const { mobsDb } = useWikiData()

useHead({ title: 'Custom Mobs & Spawn Rules: AMORFATI Wiki' })

const query = ref('')
const selectedCat = ref('all')
const selectedDim = ref('all')
const openSlugs = ref<Set<string>>(new Set())

const spawnRules = computed<any[]>(() => mobsDb.spawnRules || [])
const mobs = computed<any[]>(() => mobsDb.mobs || [])

function loc(item: any) {
  return item[lang.value] || item.id || item.en || {}
}

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return mobs.value.filter((m) => {
    if (selectedCat.value !== 'all' && !String(m.category || '').toLowerCase().includes(selectedCat.value)) {
      return false
    }
    if (selectedDim.value !== 'all' && !String(m.dimension || '').toLowerCase().includes(selectedDim.value)) {
      return false
    }
    if (!q) return true
    return JSON.stringify(m).toLowerCase().includes(q)
  })
})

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
</script>

<style scoped>
.sec-heading {
  font-family: var(--font-display);
  font-size: clamp(1.25rem, 1rem + 1vw, 1.5rem);
  font-weight: 500;
  color: var(--text-primary);
  padding-left: 14px;
  border-left: 3px solid var(--gold-primary);
  margin-bottom: 10px;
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

<template>
  <div class="ag-page">
    <PageHeader
      :crumb="t('ag.crumbCurrent')"
      :title="t('ag.title')"
      :lead="t('ag.heroSub')"
      :eyebrow="t('ag.eyebrow')"
      parent-to="/wiki"
      :parent-label="t('ag.crumbWiki')"
    >
      <template #actions>
        <NuxtLink to="/wiki" class="btn-slate font-semibold">
          <NavIcon name="chevron-left" :size="15" />
          <span>{{ t('ag.backWiki') }}</span>
        </NuxtLink>
        <a href="#overview" class="btn-slate font-semibold">{{ t('ag.navOverview') }}</a>
        <a href="#npcs" class="btn-slate font-semibold">{{ t('ag.navNpcs') }}</a>
        <a href="#party-raid" class="btn-slate font-semibold">{{ t('ag.navPartyRaid') }}</a>
        <a href="#content-packs" class="btn-slate font-semibold">{{ t('ag.navPacks') }}</a>
        <a href="#buff-v2" class="btn-amber font-semibold">
          <span>{{ t('ag.navBuffV2') }}</span>
          <NavIcon name="arrow-right" :size="14" />
        </a>
      </template>
    </PageHeader>

    <div class="w-[min(1280px,calc(100%-32px))] mx-auto py-10 grid grid-cols-1 gap-12 min-w-0">
      <WikiCatalogTabs group="dungeons-datapacks" />

      <!-- KPI Strip -->
      <section class="grid grid-cols-2 lg:grid-cols-4 gap-4 min-w-0" :aria-label="t('ag.title')">
        <ChronicleFrame
          v-for="(kpi, idx) in db.kpis"
          :key="idx"
          ornate
          padding-class="p-4 grid gap-1 min-w-0"
        >
          <div class="ag-kpi-val" :class="{ 'is-sea': idx % 2 === 1 }">{{ kpi.value }}</div>
          <div class="ag-kpi-lbl">{{ loc(kpi.label) }}</div>
          <div class="ag-kpi-sub">{{ loc(kpi.sub) }}</div>
        </ChronicleFrame>
      </section>

      <!-- Section 1: Overview, Access & Safety -->
      <section id="overview" class="scroll-anchor grid gap-6 min-w-0">
        <div class="grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-6 items-center">
          <div class="grid gap-3 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="ag-pill is-gold">{{ db.meta.hubWorld }}</span>
              <span class="ag-pill is-sea">{{ db.meta.packVersion }}</span>
              <span class="ag-pill">{{ db.meta.resourcePackLabel }}</span>
            </div>
            <h2 class="ag-h2">{{ loc(db.accessAndSafety.title) }}</h2>
            <p class="ag-lead">{{ t('ag.overviewLead') }}</p>
            <div class="flex flex-wrap gap-2.5 pt-1">
              <NuxtLink to="/wiki/dungeons#dungeon-rewards" class="btn-amber font-semibold">
                <span>{{ t('ag.ctaRewards') }}</span>
                <NavIcon name="arrow-right" :size="14" />
              </NuxtLink>
              <NuxtLink to="/wiki/valhalla" class="btn-slate font-semibold">
                <span>{{ t('ag.ctaValhalla') }}</span>
              </NuxtLink>
            </div>
          </div>

          <button
            type="button"
            class="ag-art-btn"
            :aria-label="loc(db.heroArt.title)"
            @click="openLightbox(0)"
          >
            <img decoding="async"
              :src="assetUrl(db.heroArt.src)"
              :alt="loc(db.heroArt.title)"
              loading="lazy"
              class="ag-art-img"
            />
            <span class="ag-art-cap">{{ loc(db.heroArt.caption) }}</span>
          </button>
        </div>

        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <ChronicleFrame
            v-for="(card, idx) in db.accessAndSafety.cards"
            :key="idx"
            padding-class="p-4 grid gap-1.5 min-w-0"
          >
            <span class="font-mono text-[0.68rem] text-tide-mist tracking-[0.06em]">{{ card.meta }}</span>
            <h3 class="ag-h3">{{ loc(card.title) }}</h3>
            <p class="text-[0.82rem] text-mist leading-relaxed m-0">{{ loc(card.body) }}</p>
          </ChronicleFrame>
        </div>
      </section>

      <!-- Section 2: 9 Hub NPCs & Facilities -->
      <section id="npcs" class="scroll-anchor grid gap-6 min-w-0">
        <div class="grid gap-1.5">
          <h2 class="ag-h2">{{ t('ag.npcsHeading') }}</h2>
          <p class="ag-lead">{{ t('ag.npcsLead') }}</p>
        </div>

        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 min-w-0">
          <article v-for="npc in db.hubNpcs" :key="npc.id" class="ag-npc-card">
            <div class="flex items-start gap-3">
              <div class="ag-npc-icon">
                <img decoding="async" :src="assetUrl(npc.icon)" :alt="loc(npc.name)" width="28" height="28" loading="lazy" class="pixelated" />
              </div>
              <div class="grid gap-0.5 min-w-0 flex-1">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <strong class="text-[0.94rem] text-ivory">{{ loc(npc.name) }}</strong>
                  <span class="ag-pill !text-[0.61rem]" :class="npc.status === 'LIVE' ? 'is-sea' : 'is-gold'">
                    {{ npc.status }}
                  </span>
                </div>
                <span class="font-mono text-[0.71rem] text-amber-light">{{ loc(npc.role) }}</span>
              </div>
            </div>
            <p class="text-[0.82rem] text-mist leading-relaxed m-0">{{ loc(npc.desc) }}</p>
          </article>
        </div>
      </section>

      <!-- Section 3: Party Raid Guide & Reward Sharing -->
      <section id="party-raid" class="scroll-anchor grid gap-6 min-w-0">
        <div class="grid gap-1.5">
          <h2 class="ag-h2">{{ t('ag.partyHeading') }}</h2>
          <p class="ag-lead">{{ t('ag.partyLead') }}</p>
        </div>

        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <ChronicleFrame
            v-for="step in db.partyRaid.steps"
            :key="step.num"
            ornate
            padding-class="p-4 grid gap-2 min-w-0"
          >
            <span class="font-mono text-[0.74rem] text-amber-light tabular-nums">{{ step.num }}</span>
            <h3 class="ag-h3">{{ loc(step.title) }}</h3>
            <p class="text-[0.82rem] text-mist leading-relaxed m-0">{{ loc(step.body) }}</p>
          </ChronicleFrame>
        </div>

        <div class="grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-5 items-start">
          <ChronicleFrame ornate accent-left padding-class="p-4 sm:p-5 grid gap-3 min-w-0">
            <h3 class="ag-h3">{{ t('ag.combatMatrixTitle') }}</h3>
            <div class="overflow-x-auto ag-table-wrap">
              <table class="ag-table">
                <thead>
                  <tr>
                    <th scope="col">{{ t('ag.colTier') }}</th>
                    <th scope="col">{{ t('ag.colSolo') }}</th>
                    <th scope="col">{{ t('ag.colDuo') }}</th>
                    <th scope="col">{{ t('ag.colSquad') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(row, idx) in db.partyRaid.combatMatrix" :key="idx">
                    <td class="font-semibold text-ivory whitespace-nowrap">{{ loc(row.tier) }}</td>
                    <td class="text-[#f8a09d] min-w-[190px]">{{ loc(row.solo) }}</td>
                    <td class="text-tide-mist min-w-[190px]">{{ loc(row.duo) }}</td>
                    <td class="text-[#86efac] font-medium min-w-[190px]">{{ loc(row.squad) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </ChronicleFrame>

          <ChronicleFrame ornate padding-class="p-4 sm:p-5 grid gap-3 min-w-0">
            <h3 class="ag-h3">{{ t('ag.rewardRulesTitle') }}</h3>
            <ul class="grid gap-2.5 m-0 p-0 list-none">
              <li
                v-for="(rule, idx) in db.partyRaid.rewardRules"
                :key="idx"
                class="grid gap-0.5 pb-2.5 border-b border-[rgba(236,232,223,0.08)] last:border-b-0 last:pb-0"
              >
                <strong class="text-[0.83rem] text-amber-light">{{ loc(rule.label) }}</strong>
                <span class="text-[0.8rem] text-mist leading-relaxed">{{ loc(rule.value) }}</span>
              </li>
            </ul>
          </ChronicleFrame>
        </div>
      </section>

      <!-- Section 4: Guild Rank, Economy, Soulbind & Visuals -->
      <section id="progression" class="scroll-anchor grid gap-6 min-w-0">
        <div class="grid gap-1.5">
          <h2 class="ag-h2">{{ t('ag.progHeading') }}</h2>
          <p class="ag-lead">{{ t('ag.progLead') }}</p>
        </div>
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <ChronicleFrame
            v-for="(card, idx) in db.guildRankEconomy.cards"
            :key="idx"
            padding-class="p-4 grid gap-1.5 min-w-0"
          >
            <h3 class="ag-h3">{{ loc(card.title) }}</h3>
            <p class="text-[0.82rem] text-mist leading-relaxed m-0">{{ loc(card.body) }}</p>
          </ChronicleFrame>
        </div>
      </section>

      <!-- Section 5: 8 Active Content Packs & 15 Live World Blueprints -->
      <section id="content-packs" class="scroll-anchor grid gap-6 min-w-0">
        <div class="grid gap-1.5">
          <h2 class="ag-h2">{{ t('ag.packsHeading') }}</h2>
          <p class="ag-lead">{{ t('ag.packsLead') }}</p>
        </div>

        <div class="grid md:grid-cols-2 xl:grid-cols-4 gap-4 min-w-0">
          <article v-for="(pk, idx) in db.contentPacks" :key="pk.slug" class="ag-pack-card">
            <button
              type="button"
              class="ag-pack-img-btn"
              :aria-label="loc(pk.name)"
              @click="openLightbox(idx + 1)"
            >
              <img decoding="async" :src="assetUrl(pk.previewSrc)" :alt="loc(pk.name)" loading="lazy" class="w-full h-full object-cover" />
              <span class="ag-pack-tier" :class="difficultyClass(pk.difficulty)">{{ pk.difficulty }}</span>
            </button>
            <div class="p-4 flex flex-col gap-2 flex-1 min-w-0">
              <strong class="text-[0.92rem] text-ivory leading-snug">{{ loc(pk.name) }}</strong>
              <p class="text-[0.78rem] text-mist leading-relaxed m-0 flex-1">{{ loc(pk.bossNotes) }}</p>
              <div v-if="pk.rewards" class="font-mono text-[0.71rem] text-amber-light tabular-nums pt-2 border-t border-[rgba(236,232,223,0.08)]">
                {{ pk.rewards.balance }} · {{ pk.rewards.mmr }} MMR
              </div>
              <NuxtLink :to="pk.to" class="btn-slate !min-h-[34px] !px-3 text-[0.76rem] font-semibold mt-1 justify-between">
                <span>{{ t('ag.openPackDetail') }}</span>
                <NavIcon name="arrow-right" :size="13" />
              </NuxtLink>
            </div>
          </article>
        </div>

        <ChronicleFrame padding-class="p-4 sm:p-5 grid gap-2.5 min-w-0">
          <span class="text-[0.78rem] font-semibold text-ivory">{{ t('ag.blueprintsTitle') }}</span>
          <div class="flex flex-wrap gap-1.5">
            <span v-for="bp in db.extraBlueprints" :key="bp" class="ag-bp-chip">{{ bp }}</span>
          </div>
        </ChronicleFrame>
      </section>

      <!-- Section 6: Buff v2 Anti-One-Shot Table -->
      <section id="buff-v2" class="scroll-anchor grid gap-5 min-w-0">
        <div class="grid gap-1.5">
          <h2 class="ag-h2">{{ t('ag.buffV2Heading') }}</h2>
          <p class="ag-lead">{{ t('ag.buffV2Lead') }}</p>
        </div>

        <ChronicleFrame ornate accent-left padding-class="p-4 sm:p-5 grid gap-3 min-w-0">
          <div class="overflow-x-auto ag-table-wrap">
            <table class="ag-table">
              <thead>
                <tr>
                  <th scope="col">{{ t('dungeons.rewardAgColTier') }}</th>
                  <th scope="col">{{ t('dungeons.rewardAgColHp') }}</th>
                  <th scope="col">{{ t('dungeons.rewardAgColArmor') }}</th>
                  <th scope="col">{{ t('dungeons.rewardAgColDmg') }}</th>
                  <th scope="col">{{ t('dungeons.rewardAgColCap') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColBalance') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColValhallaExp') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColMmr') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColCooldown') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in db.buffV2Table" :key="row.id">
                  <td class="font-semibold text-ivory whitespace-nowrap">{{ loc(row.label) }}</td>
                  <td class="font-mono text-[0.78rem] text-ivory tabular-nums whitespace-nowrap">{{ row.hp }}</td>
                  <td class="font-mono text-[0.76rem] text-mist whitespace-nowrap">{{ row.armor }}</td>
                  <td class="font-mono text-[0.78rem] text-tide-mist tabular-nums whitespace-nowrap">{{ row.damageMult }}</td>
                  <td class="text-[0.78rem] text-amber-light whitespace-nowrap">{{ loc(row.antiOneShotCap) }}</td>
                  <td class="font-mono text-[0.78rem] text-amber-light tabular-nums whitespace-nowrap">{{ row.balance }}</td>
                  <td class="font-mono text-[0.76rem] text-ivory tabular-nums whitespace-nowrap">{{ row.valhallaExp }}</td>
                  <td class="font-mono text-[0.76rem] text-mist tabular-nums whitespace-nowrap">{{ row.mmr }}</td>
                  <td class="font-mono text-[0.74rem] text-muted whitespace-nowrap">{{ loc(row.cooldown) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="text-[0.76rem] text-muted m-0">{{ t('ag.buffV2Note') }}</p>
        </ChronicleFrame>
      </section>

      <!-- Section 7: Commands & FAQ -->
      <section id="commands" class="scroll-anchor grid lg:grid-cols-2 gap-6 items-start min-w-0">
        <ChronicleFrame ornate padding-class="p-4 sm:p-5 grid gap-3 min-w-0">
          <h2 class="ag-h3 !text-[1.1rem]">{{ t('ag.commandsHeading') }}</h2>
          <div class="overflow-x-auto ag-table-wrap">
            <table class="ag-table">
              <thead>
                <tr>
                  <th scope="col">Command</th>
                  <th scope="col">Role</th>
                  <th scope="col">{{ t('ag.colDesc') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="c in db.commands" :key="c.cmd">
                  <td class="whitespace-nowrap"><code>{{ c.cmd }}</code></td>
                  <td class="font-mono text-[0.72rem] text-tide-mist whitespace-nowrap">{{ c.role }}</td>
                  <td class="text-[0.8rem] text-mist">{{ loc(c.desc) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </ChronicleFrame>

        <div class="grid gap-3 min-w-0">
          <h2 class="ag-h3 !text-[1.1rem]">{{ t('ag.faqHeading') }}</h2>
          <details
            v-for="(item, idx) in db.faq"
            :key="idx"
            class="ag-faq"
            :open="idx === 0"
          >
            <summary class="ag-faq-q">{{ loc(item.q) }}</summary>
            <p class="ag-faq-a">{{ loc(item.a) }}</p>
          </details>
        </div>
      </section>
    </div>

    <WikiImageLightbox
      v-if="lightboxIndex !== null"
      :images="lightboxImages"
      :initial-index="lightboxIndex"
      @close="lightboxIndex = null"
    />
  </div>
</template>

<script setup lang="ts">
import agDb from '~/data/wiki/adventure-guild-db.json'

const { t, isEn } = useI18n()
const { assetUrl } = useAssetUrl()
const db = agDb as any

const loc = (val: any): string => {
  if (!val) return ''
  if (typeof val === 'string') return val
  return isEn.value ? (val.en || val.id || '') : (val.id || val.en || '')
}

const difficultyClass = (d: string) => {
  const up = String(d || '').toUpperCase()
  if (up === 'APEX') return 'is-apex'
  if (up === 'EXTREME') return 'is-extreme'
  if (up === 'HARD') return 'is-hard'
  if (up === 'MEDIUM') return 'is-med'
  return 'is-early'
}

const lightboxIndex = ref<number | null>(null)
const lightboxImages = computed(() => [
  { src: db.heroArt.src, title: loc(db.heroArt.title), caption: loc(db.heroArt.caption) },
  ...db.contentPacks.map((pk: any) => ({
    src: pk.previewSrc,
    title: loc(pk.name),
    caption: loc(pk.previewCaption)
  }))
])
const openLightbox = (idx: number) => {
  lightboxIndex.value = idx
}

useHead(() => ({
  title: t('ag.metaTitle'),
  meta: [{ name: 'description', content: t('ag.metaDescription') }]
}))
</script>

<style scoped>
.ag-page {
  min-height: 100vh;
  background: var(--bg-abyss);
  color: var(--text-primary);
}
.scroll-anchor {
  scroll-margin-top: 96px;
}
.ag-kpi-val {
  font-family: var(--font-display);
  font-size: clamp(1.35rem, 1.1rem + 0.9vw, 1.85rem);
  font-weight: 600;
  color: var(--gold-light);
  font-variant-numeric: tabular-nums;
  line-height: 1.15;
}
.ag-kpi-val.is-sea {
  color: var(--tide-mist);
}
.ag-kpi-lbl {
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--text-primary);
}
.ag-kpi-sub {
  font-size: 0.75rem;
  color: var(--text-muted);
}
.ag-h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.25rem, 1rem + 0.9vw, 1.65rem);
  font-weight: 600;
  color: var(--gold-light);
  line-height: 1.25;
}
.ag-h3 {
  margin: 0;
  font-size: 0.96rem;
  font-weight: 600;
  color: var(--text-primary);
}
.ag-lead {
  margin: 0;
  font-size: 0.9rem;
  color: var(--text-secondary);
  line-height: 1.65;
  max-width: 72ch;
}
.ag-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 3px;
  border: 1px solid rgba(148, 174, 200, 0.24);
  background: rgba(14, 27, 43, 0.7);
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 0.69rem;
}
.ag-pill.is-gold {
  border-color: rgba(212, 175, 55, 0.45);
  color: var(--gold-light);
}
.ag-pill.is-sea {
  border-color: rgba(126, 182, 204, 0.4);
  color: var(--tide-mist);
}
.ag-art-btn {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 0;
  border: 1px solid rgba(212, 175, 55, 0.34);
  border-radius: 6px;
  background: #0a121e;
  overflow: hidden;
  cursor: zoom-in;
  text-align: left;
}
.ag-art-img {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  display: block;
}
.ag-art-cap {
  padding: 10px 14px;
  font-size: 0.76rem;
  color: var(--text-secondary);
  border-top: 1px solid rgba(236, 232, 223, 0.08);
}
.ag-npc-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  border-radius: 6px;
  border: 1px solid rgba(148, 174, 200, 0.16);
  background: rgba(10, 18, 30, 0.88);
}
.ag-npc-icon {
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 6px;
  border: 1px solid rgba(212, 175, 55, 0.3);
  background: rgba(7, 13, 23, 0.9);
}
.pixelated {
  image-rendering: pixelated;
}
.ag-pack-card {
  display: flex;
  flex-direction: column;
  border-radius: 6px;
  border: 1px solid rgba(148, 174, 200, 0.18);
  background: rgba(10, 18, 30, 0.9);
  overflow: hidden;
}
.ag-pack-img-btn {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  padding: 0;
  border: 0;
  background: #070d17;
  cursor: zoom-in;
  overflow: hidden;
}
.ag-pack-tier {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 2px 7px;
  border-radius: 3px;
  font-family: var(--font-mono);
  font-size: 0.65rem;
  font-weight: 600;
  background: rgba(7, 13, 23, 0.88);
  border: 1px solid rgba(212, 175, 55, 0.45);
  color: var(--gold-light);
}
.ag-pack-tier.is-apex { color: #f8a09d; border-color: rgba(248, 113, 113, 0.55); }
.ag-pack-tier.is-extreme { color: #fbbf24; border-color: rgba(251, 191, 36, 0.55); }
.ag-pack-tier.is-hard { color: #7eb6cc; border-color: rgba(126, 182, 204, 0.55); }
.ag-pack-tier.is-med { color: #e6c27a; border-color: rgba(230, 194, 122, 0.45); }
.ag-pack-tier.is-early { color: #86efac; border-color: rgba(134, 239, 172, 0.45); }
.ag-bp-chip {
  padding: 3px 8px;
  border-radius: 3px;
  border: 1px solid rgba(126, 182, 204, 0.25);
  background: rgba(14, 27, 43, 0.72);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--tide-mist);
}
.ag-table-wrap {
  border: 1px solid rgba(148, 174, 200, 0.14);
  border-radius: 4px;
}
.ag-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.81rem;
}
.ag-table th {
  padding: 10px 12px;
  text-align: left;
  font-weight: 600;
  color: var(--gold-light);
  background: rgba(14, 27, 43, 0.88);
  border-bottom: 1px solid rgba(212, 175, 55, 0.24);
  white-space: nowrap;
}
.ag-table td {
  padding: 10px 12px;
  border-bottom: 1px solid rgba(148, 174, 200, 0.1);
  vertical-align: top;
}
.ag-table tr:last-child td {
  border-bottom: 0;
}
.ag-faq {
  border: 1px solid rgba(148, 174, 200, 0.16);
  border-radius: 6px;
  background: rgba(10, 18, 30, 0.86);
  padding: 12px 16px;
}
.ag-faq-q {
  cursor: pointer;
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--text-primary);
  list-style: none;
}
.ag-faq-a {
  margin: 8px 0 0;
  font-size: 0.82rem;
  color: var(--text-secondary);
  line-height: 1.6;
}
</style>

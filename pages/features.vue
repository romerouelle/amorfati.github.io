<template>
  <div ref="featuresRootRef">
    <PageHeader
      :crumb="t('features.crumb')"
      :title="t('features.title')"
      :lead="t('features.lead')"
      eyebrow="RPG Systems"
    />

    <div class="w-[min(1180px,calc(100%-40px))] mx-auto py-12 grid gap-12">
      <!-- 6 Pillars -->
      <section class="features-pillars">
        <h2 class="sec-heading">{{ t('features.pillarsTitle') }}</h2>
        <div class="grid md:grid-cols-2 gap-5">
          <ChronicleFrame
            v-for="p in pillars"
            :key="p.num"
            tag="article"
            ornate
            :accent-left="p.num === 1"
          >
            <h3 class="text-[1.06rem] font-semibold text-ivory">{{ t(`features.p${p.num}Title`) }}</h3>
            <div class="font-mono text-[0.76rem] text-muted mt-1 mb-3.5">{{ t(`features.p${p.num}Meta`) }}</div>
            <ul class="clean-list text-[0.9rem]">
              <li v-for="(item, idx) in p.items" :key="idx">
                <span v-if="item.html" v-html="t(item.key)" />
                <template v-else>{{ t(item.key) }}</template>
              </li>
            </ul>
          </ChronicleFrame>
        </div>
      </section>

      <!-- Race / Class / Party Static 3-Card Photo Grid -->
      <section class="chronicle-panel chronicle-panel-ornate p-6 sm:p-9 bg-gradient-to-b from-[#0C1829] to-[#070D17]">
        <div class="text-center mb-6">
          <div class="chronicle-eyebrow">{{ t('features.identityEyebrow') }}</div>
          <h2 class="mt-2 font-display text-[clamp(1.35rem,1.05rem+1.2vw,1.85rem)] font-medium text-ivory">
            {{ t('features.identityTitle') }}
          </h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          <article
            v-for="item in identityItems"
            :key="item.num"
            class="identity-photo-card chronicle-panel chronicle-panel-ornate"
          >
            <img
              :src="item.image"
              alt=""
              aria-hidden="true"
              :width="item.imageWidth"
              :height="item.imageHeight"
              loading="lazy"
              decoding="async"
              class="identity-photo-bg"
              :style="{ objectPosition: item.imagePosition }"
            />
            <div class="identity-photo-scrim" aria-hidden="true" />
            <span class="identity-photo-badge">{{ item.num }}</span>

            <div class="identity-photo-body">
              <div class="font-mono text-[0.72rem] text-amber-light tracking-[0.04em] uppercase">
                {{ item.tag }}
              </div>
              <h3 class="mt-1 font-display text-[1.18rem] font-bold leading-tight tracking-[0.04em] uppercase text-ivory">
                {{ item.title }}
              </h3>
              <p class="mt-2 text-[0.875rem] leading-relaxed text-[color:var(--text-secondary)]" v-html="item.descHtml" />
              <div class="mt-3">
                <NuxtLink :to="item.to" class="identity-photo-link">
                  <span>{{ item.cta }}</span>
                  <NavIcon name="arrow-right" :size="14" />
                </NuxtLink>
              </div>
            </div>
          </article>
        </div>
      </section>

      <!-- ValhallaMMO Skills -->
      <section class="features-skills">
        <h2 class="sec-heading">{{ t('features.skillTitle') }}</h2>
        <ChronicleFrame ornate accent-left>
          <p class="text-mist text-[0.95rem] mb-3" v-html="t('features.skillP1Html')" />
          <p class="text-mist text-[0.95rem] mb-5" v-html="t('features.skillP2Html')" />
          <NuxtLink to="/wiki#02-player-progression" class="btn-amber">
            <span>{{ t('features.skillCta') }}</span>
            <NavIcon name="arrow-right" :size="15" />
          </NuxtLink>
        </ChronicleFrame>
      </section>

      <!-- Custom World & Enchants -->
      <section class="features-world">
        <h2 class="sec-heading">{{ t('features.worldTitle') }}</h2>
        <ChronicleFrame ornate accent-left>
          <p class="text-mist text-[0.95rem] mb-5" v-html="t('features.worldPHtml')" />
          <NuxtLink to="/wiki#13-custom-content" class="btn-amber">
            <span>{{ t('features.worldCta') }}</span>
            <NavIcon name="arrow-right" :size="15" />
          </NuxtLink>
        </ChronicleFrame>
      </section>

      <!-- VIP Table & Feature Status -->
      <section>
        <h2 class="sec-heading">{{ t('features.vipTitle') }}</h2>
        <div class="am-table-wrap mb-6">
          <table class="am-table">
            <thead>
              <tr>
                <th scope="col">{{ t('features.thVipBenefit') }}</th>
                <th scope="col">{{ t('features.thNormal') }}</th>
                <th scope="col">{{ t('features.thVip') }}</th>
                <th scope="col">{{ t('features.thMechanism') }}</th>
                <th scope="col">{{ t('features.thStatus') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, i) in vipRows" :key="i">
                <td class="text-ivory font-medium">{{ row.feature }}</td>
                <td class="text-mist">{{ row.normal }}</td>
                <td class="text-amber-light font-semibold">{{ row.vip }}</td>
                <td><code>{{ row.mechanism }}</code></td>
                <td>
                  <span class="status-dot status-ok">
                    {{ statuses[row.status]?.label || row.status }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="grid md:grid-cols-3 gap-5">
          <ChronicleFrame tag="article" ornate>
            <span class="status-dot status-ok">{{ t('features.stAvailable') }}</span>
            <h3 class="mt-3 mb-2 text-[1rem] font-semibold text-ivory">{{ t('features.sc1Title') }}</h3>
            <p class="text-mist text-[0.9rem]" v-html="t('features.sc1BodyHtml')" />
          </ChronicleFrame>
          <ChronicleFrame tag="article" ornate>
            <span class="status-dot status-ok">{{ t('features.stAvailable') }}</span>
            <h3 class="mt-3 mb-2 text-[1rem] font-semibold text-ivory">{{ t('features.sc2Title') }}</h3>
            <p class="text-mist text-[0.9rem]">{{ t('features.sc2Body') }}</p>
          </ChronicleFrame>
          <ChronicleFrame tag="article" ornate>
            <span class="status-dot status-err">{{ t('features.stDisabled') }}</span>
            <h3 class="mt-3 mb-2 text-[1rem] font-semibold text-ivory">{{ t('features.sc3Title') }}</h3>
            <p class="text-mist text-[0.9rem]">{{ t('features.sc3Body') }}</p>
          </ChronicleFrame>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
const { assetUrl } = useAssetUrl()
const { serverData } = useWikiData()

const featuresRootRef = ref<HTMLElement | null>(null)
useChronicleMotion(featuresRootRef, ({ revealOnScroll }) => {
  revealOnScroll('.features-pillars', '.features-pillars article', { y: 18, duration: 0.58, stagger: 0.07 })
  revealOnScroll('.features-skills', '.features-skills .chronicle-panel', { y: 18, duration: 0.58 })
  revealOnScroll('.features-world', '.features-world .chronicle-panel', { y: 18, duration: 0.58 })
})

useHead({ title: 'Features & RPG Systems: AMORFATI' })

const pillars = [
  { num: 1, items: [{ key: 'features.p1Li1Html', html: true }, { key: 'features.p1Li2', html: false }, { key: 'features.p1Li3Html', html: true }] },
  { num: 2, items: [{ key: 'features.p2Li1Html', html: true }, { key: 'features.p2Li2Html', html: true }, { key: 'features.p2Li3', html: false }] },
  { num: 3, items: [{ key: 'features.p3Li1', html: false }, { key: 'features.p3Li2Html', html: true }, { key: 'features.p3Li3', html: false }] },
  { num: 4, items: [{ key: 'features.p4Li1Html', html: true }, { key: 'features.p4Li2', html: false }, { key: 'features.p4Li3Html', html: true }] },
  { num: 5, items: [{ key: 'features.p5Li1Html', html: true }, { key: 'features.p5Li2Html', html: true }, { key: 'features.p5Li3', html: false }] },
  { num: 6, items: [{ key: 'features.p6Li1', html: false }, { key: 'features.p6Li2Html', html: true }, { key: 'features.p6Li3', html: false }] }
]

const identityItems = computed(() => [
  {
    num: 'RC',
    code: 'RACE',
    title: t('features.raceCardTitle'),
    tag: 'Human · Elf · Dwarf',
    descHtml: t('features.raceCardDesc'),
    to: '/wiki#02-player-progression',
    cta: t('features.raceCardLink'),
    image: assetUrl('assets/img/scene-meadow.webp'),
    imagePosition: 'center 50%',
    imageWidth: 1200,
    imageHeight: 612
  },
  {
    num: 'CL',
    code: 'CLASS',
    title: t('features.classCardTitle'),
    tag: 'Combat · Crafting · Gathering',
    descHtml: t('features.classCardDescHtml'),
    to: '/wiki#02-player-progression',
    cta: t('features.classCardLink'),
    image: assetUrl('assets/img/scene-rain-town.webp'),
    imagePosition: 'center 42%',
    imageWidth: 1200,
    imageHeight: 675
  },
  {
    num: 'PT',
    code: 'PARTY',
    title: t('features.partyCardTitle'),
    tag: '/party · Shared EXP · Top Party',
    descHtml: t('features.partyCardDescHtml'),
    to: '/wiki#09-social-community',
    cta: t('features.partyCardLink'),
    image: assetUrl('assets/img/scene-shrine-portal.webp'),
    imagePosition: 'center 42%',
    imageWidth: 1200,
    imageHeight: 606
  }
])

const vipRows = computed<any[]>(() => serverData.value?.dataTables?.vipBenefits || [])
const statuses = computed<Record<string, any>>(() => serverData.value?.statuses || {})
</script>

<style scoped>
.sec-heading {
  font-family: var(--font-display);
  font-size: clamp(1.25rem, 1rem + 1vw, 1.5rem);
  font-weight: 500;
  color: var(--text-primary);
  padding-left: 14px;
  border-left: 3px solid var(--gold-primary);
  margin-bottom: 18px;
}

.identity-photo-card {
  position: relative;
  min-height: 360px;
  padding: 22px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  overflow: hidden;
  border-radius: 6px;
}
.identity-photo-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 480ms var(--ease-tide);
}
.identity-photo-card:hover .identity-photo-bg {
  transform: scale(1.05);
}
.identity-photo-scrim {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 100% 0%, rgba(7, 13, 23, 0.72) 0%, transparent 42%),
    linear-gradient(
      180deg,
      rgba(7, 13, 23, 0.14) 0%,
      rgba(7, 13, 23, 0.46) 36%,
      rgba(7, 13, 23, 0.92) 72%,
      rgba(7, 13, 23, 0.98) 100%
    );
  pointer-events: none;
}
.identity-photo-badge {
  position: absolute;
  top: 14px;
  right: 16px;
  z-index: 3;
  font-family: var(--font-mono);
  font-size: 0.76rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--gold-bright);
  padding: 3px 8px;
  border-radius: 4px;
  border: 1px solid rgba(212, 175, 55, 0.36);
  background: rgba(7, 13, 23, 0.78);
}
.identity-photo-body {
  position: relative;
  z-index: 3;
}
.identity-photo-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--gold-light);
  font-size: 0.86rem;
  font-weight: 700;
  line-height: 1.2;
}
.identity-photo-link:hover {
  color: var(--gold-bright);
}
@media (prefers-reduced-motion: reduce) {
  .identity-photo-bg {
    transition: none;
  }
}
</style>

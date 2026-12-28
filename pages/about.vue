<template>
  <div ref="aboutRootRef">
    <PageHeader
      :crumb="t('about.crumb')"
      :title="t('about.title')"
      :lead="t('about.lead')"
      eyebrow="Our Story"
      :bg-image="assetUrl('assets/img/old/bg-masthead.webp')"
    />

    <div class="w-[min(1180px,calc(100%-40px))] mx-auto py-12 grid gap-10">
      <!-- First Reading Section: Community Journey Photo Banner + 2-Col Story -->
      <section class="about-journey chronicle-panel chronicle-panel-ornate overflow-hidden">
        <div class="relative w-full aspect-[16/10] sm:aspect-[21/9] max-h-[380px] lg:max-h-[400px] overflow-hidden border-b border-[rgba(212,175,55,0.2)]">
          <img
            :src="assetUrl('assets/img/about-community.webp')"
            :alt="t('about.journeyAlt')"
            width="1021"
            height="626"
            loading="eager"
            fetchpriority="high"
            decoding="async"
            class="w-full h-full object-cover object-[50%_70%]"
          />
          <div class="about-journey-fade" aria-hidden="true" />
        </div>

        <div class="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-start gap-6 lg:gap-8 p-6 lg:p-8">
          <div class="lg:col-span-4">
            <h2 class="font-display text-[clamp(1.25rem,1.05rem+1vw,1.55rem)] font-medium text-ivory leading-snug">
              {{ t('about.journeyTitle') }}
            </h2>
          </div>

          <div class="lg:col-span-8 grid gap-4 text-mist text-[0.94rem] leading-relaxed">
            <p v-html="t('about.journeyP1Html')" />
            <p v-html="t('about.journeyP2Html')" />
          </div>
        </div>
      </section>

      <div class="about-story grid md:grid-cols-2 gap-5">
        <ChronicleFrame tag="article" ornate accent-left>
          <h2 class="text-[1.1rem] font-semibold text-ivory mb-3">{{ t('about.philTitle') }}</h2>
          <p class="text-mist text-[0.94rem] mb-3" v-html="t('about.philP1Html')" />
          <p class="text-mist text-[0.94rem]" v-html="t('about.philP2Html')" />
        </ChronicleFrame>

        <ChronicleFrame tag="article" ornate>
          <h2 class="text-[1.1rem] font-semibold text-ivory mb-3">{{ t('about.visionTitle') }}</h2>
          <p class="text-mist text-[0.94rem] mb-3" v-html="t('about.visionPHtml')" />
          <ul class="clean-list text-[0.9rem]">
            <li>{{ t('about.visionLi1') }}</li>
            <li>{{ t('about.visionLi2') }}</li>
            <li>{{ t('about.visionLi3') }}</li>
          </ul>
        </ChronicleFrame>
      </div>

      <section class="about-worlds">
        <h2 class="sec-heading">{{ t('about.worldsTitle') }}</h2>
        <div class="grid md:grid-cols-2 gap-5">
          <ChronicleFrame v-for="w in worlds" :key="w.id" tag="article" ornate>
            <div class="font-mono text-[0.75rem] text-amber-light mb-1">{{ w.id }}</div>
            <h3 class="text-[1.06rem] font-semibold text-ivory mb-2">{{ w.label }}</h3>
            <p class="text-mist text-[0.92rem]">{{ w.desc }}</p>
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

useHead({
  title: 'About AMORFATI: A Song of Tide and Amber',
  link: [
    {
      rel: 'preload',
      as: 'image',
      href: assetUrl('assets/img/about-community.webp'),
      fetchpriority: 'high'
    }
  ]
})

const worlds = computed<any[]>(() => serverData.value?.meta?.server?.worlds || [])

const aboutRootRef = ref<HTMLElement | null>(null)
useChronicleMotion(aboutRootRef, ({ revealOnLoad, revealOnScroll }) => {
  revealOnLoad('.about-journey', { y: 16, duration: 0.58 })
  revealOnScroll('.about-story', '.about-story article', { y: 18, duration: 0.58, stagger: 0.08 })
  revealOnScroll('.about-worlds', '.about-worlds article', { y: 18, duration: 0.58, stagger: 0.08 })
})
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

.about-journey-fade {
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  height: 44px;
  background: linear-gradient(180deg, transparent 0%, rgba(11, 20, 34, 0.85) 100%);
  pointer-events: none;
}

.about-journey :deep(strong) {
  color: var(--text-primary);
  font-weight: 600;
}
</style>

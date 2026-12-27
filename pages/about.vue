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

useHead({ title: 'About AMORFATI: A Song of Tide and Amber' })

const worlds = computed<any[]>(() => serverData.value?.meta?.server?.worlds || [])

const aboutRootRef = ref<HTMLElement | null>(null)
useChronicleMotion(aboutRootRef, ({ revealOnScroll }) => {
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
</style>

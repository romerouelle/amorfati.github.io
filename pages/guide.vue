<template>
  <div ref="guideRootRef">
    <PageHeader
      :crumb="t('guide.crumb')"
      :title="t('guide.title')"
      :lead-html="t('guide.leadHtml')"
      eyebrow="Player Handbook"
    />

    <div class="w-[min(1180px,calc(100%-40px))] mx-auto py-12 grid gap-12">
      <!-- 1. Join Steps -->
      <section id="join-steps">
        <h2 class="sec-heading">{{ t('guide.sec1Title') }}</h2>
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          <ChronicleFrame id="java-pc" tag="article" ornate accent-left class="flex flex-col">
            <h3 class="text-[1.06rem] font-semibold text-ivory">{{ t('guide.javaTitle') }}</h3>
            <div class="font-mono text-[0.76rem] text-muted mt-1 mb-4">{{ t('guide.javaMeta') }}</div>
            <ul class="clean-list text-[0.9rem] flex-1">
              <li v-html="t('guide.javaStep1Html')" />
              <li v-html="t('guide.javaStep2Html')" />
              <li v-html="t('guide.javaStep3Html')" />
              <li v-html="t('guide.javaStep4Html')" />
            </ul>
            <div class="mt-5">
              <button type="button" class="btn-slate w-full sm:w-auto" @click="copyByKey('amorfati.raznar.net', 'toast.javaCopied')">
                {{ t('guide.copyJava') }}
              </button>
            </div>
          </ChronicleFrame>

          <ChronicleFrame id="bedrock-android" tag="article" ornate class="flex flex-col">
            <h3 class="text-[1.06rem] font-semibold text-ivory">{{ t('guide.bedrockMobTitle') }}</h3>
            <div class="font-mono text-[0.76rem] text-muted mt-1 mb-4">{{ t('guide.bedrockMobMeta') }}</div>
            <ul class="clean-list text-[0.9rem] flex-1">
              <li v-html="t('guide.bedrockMobStep1Html')" />
              <li v-html="t('guide.bedrockMobStep2Html')" />
              <li v-html="t('guide.bedrockMobStep3Html')" />
              <li v-html="t('guide.bedrockMobStep4Html').replace('../wiki/', '/amorfati.github.io/wiki/')" />
            </ul>
            <div class="mt-5">
              <button type="button" class="btn-slate w-full sm:w-auto" @click="copyByKey('amorfati.raznar.net:19132', 'toast.bedrockCopied')">
                {{ t('guide.copyBedrock') }}
              </button>
            </div>
          </ChronicleFrame>

          <ChronicleFrame id="bedrock-pc" tag="article" ornate class="flex flex-col">
            <h3 class="text-[1.06rem] font-semibold text-ivory">{{ t('guide.bedrockPcTitle') }}</h3>
            <div class="font-mono text-[0.76rem] text-muted mt-1 mb-4">{{ t('guide.bedrockPcMeta') }}</div>
            <ul class="clean-list text-[0.9rem] flex-1">
              <li v-html="t('guide.bedrockPcStep1Html')" />
              <li>{{ t('guide.bedrockPcStep2') }}</li>
              <li v-html="t('guide.bedrockPcStep3Html')" />
              <li>{{ t('guide.bedrockPcStep4') }}</li>
            </ul>
          </ChronicleFrame>
        </div>
      </section>

      <!-- 2. First Minutes & Voice Chat -->
      <section id="first-minutes">
        <h2 class="sec-heading">{{ t('guide.sec2Title') }}</h2>
        <div class="grid md:grid-cols-2 gap-5">
          <ChronicleFrame tag="article" ornate>
            <h3 class="text-[1.05rem] font-semibold text-ivory mb-3">{{ t('guide.first5Title') }}</h3>
            <ul class="clean-list text-[0.9rem]">
              <li v-html="t('guide.first5Item1Html')" />
              <li v-html="t('guide.first5Item2Html')" />
              <li v-html="t('guide.first5Item3Html')" />
              <li v-html="t('guide.first5Item4Html')" />
            </ul>
          </ChronicleFrame>

          <ChronicleFrame id="voice-chat" tag="article" ornate>
            <h3 class="text-[1.05rem] font-semibold text-ivory mb-3">{{ t('guide.voiceTitle') }}</h3>
            <ul class="clean-list text-[0.9rem]">
              <li v-html="t('guide.voiceItem1Html')" />
              <li v-html="t('guide.voiceItem2Html')" />
              <li v-html="t('guide.voiceItem3Html')" />
              <li v-html="t('guide.voiceItem4Html')" />
            </ul>
          </ChronicleFrame>
        </div>
      </section>

      <!-- 3. 18-Page Guidebook -->
      <section id="guidebook">
        <h2 class="sec-heading">{{ t('guide.sec3Title') }}</h2>
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          <article
            v-for="(parsed, i) in parsedGuidebookPages"
            :key="i"
            class="tooltip-card guide-book-card flex flex-col"
          >
            <div class="tooltip-card-head guide-book-eyebrow">
              {{ t('guide.pageLabel', { n: i + 1, total: parsedGuidebookPages.length }) }}
            </div>
            <div class="guide-book-header">
              <h3 class="guide-book-title">
                {{ parsed.title }}
              </h3>
              <p v-if="parsed.subtitle" class="guide-book-subtitle">
                {{ parsed.subtitle }}
              </p>
            </div>
            <div class="tooltip-card-body guide-book-body flex-1">{{ parsed.body }}</div>
          </article>
        </div>
      </section>

      <!-- 4. FAQ -->
      <section id="faq">
        <h2 class="sec-heading">{{ t('guide.sec4Title') }}</h2>
        <div class="grid gap-3">
          <details class="chronicle-panel px-5 py-1" open>
            <summary class="py-3.5 font-medium text-ivory cursor-pointer">{{ t('guide.faq1Q') }}</summary>
            <p class="pb-4 text-mist text-[0.92rem]" v-html="t('guide.faq1AHtml')" />
          </details>
          <details class="chronicle-panel px-5 py-1">
            <summary class="py-3.5 font-medium text-ivory cursor-pointer">{{ t('guide.faq2Q') }}</summary>
            <p class="pb-4 text-mist text-[0.92rem]" v-html="t('guide.faq2AHtml')" />
          </details>
          <details class="chronicle-panel px-5 py-1">
            <summary class="py-3.5 font-medium text-ivory cursor-pointer">{{ t('guide.faq3Q') }}</summary>
            <p class="pb-4 text-mist text-[0.92rem]">{{ t('guide.faq3A') }}</p>
          </details>
          <details class="chronicle-panel px-5 py-1">
            <summary class="py-3.5 font-medium text-ivory cursor-pointer">{{ t('guide.faq4Q') }}</summary>
            <p class="pb-4 text-mist text-[0.92rem]" v-html="t('guide.faq4AHtml')" />
          </details>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
const { copyByKey } = useToast()
const { serverData } = useWikiData()

useHead({ title: 'Guide & Player Handbook: AMORFATI' })

const guidebookPages = computed<string[]>(() => serverData.value?.guidebook?.pages || [])

interface ParsedGuidePage {
  title: string
  subtitle: string
  body: string
}

const parsedGuidebookPages = computed<ParsedGuidePage[]>(() =>
  guidebookPages.value.map((raw) => {
    const lines = stripMc(raw).split('\n')
    const sepIdx = lines.findIndex((line) => /^─{3,}$/.test(line.trim()))
    if (sepIdx > 0) {
      const title = (lines[0] || '').trim()
      const subtitle = sepIdx > 1 ? lines.slice(1, sepIdx).map((l) => l.trim()).filter(Boolean).join(' ') : ''
      const body = lines.slice(sepIdx + 1).join('\n').replace(/^\n+/, '')
      return { title, subtitle, body }
    }
    return {
      title: (lines[0] || '').trim(),
      subtitle: '',
      body: lines.slice(1).join('\n').replace(/^\n+/, '')
    }
  })
)

const guideRootRef = ref<HTMLElement | null>(null)
useChronicleMotion(guideRootRef, ({ revealOnScroll }) => {
  revealOnScroll('#join-steps', '#join-steps article', { y: 18, duration: 0.58, stagger: 0.08 })
  revealOnScroll('#first-minutes', '#first-minutes article', { y: 18, duration: 0.58, stagger: 0.08 })
  revealOnScroll('#faq', '#faq details', { y: 14, duration: 0.55, stagger: 0.06 })
})

function stripMc(s: string): string {
  return String(s || '').replace(/§[0-9a-fk-or]/gi, '')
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
  margin-bottom: 18px;
}

.guide-book-card {
  min-width: 0;
  height: 100%;
}

.guide-book-eyebrow {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  color: var(--gold-light);
}

.guide-book-header {
  padding: 14px 16px 12px;
  border-bottom: 1px solid rgba(212, 175, 55, 0.24);
  background: rgba(14, 27, 43, 0.45);
}

.guide-book-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.1rem, 1.02rem + 0.28vw, 1.25rem);
  font-weight: 600;
  letter-spacing: 0.04em;
  line-height: 1.3;
  color: var(--text-primary);
  overflow-wrap: break-word;
}

.guide-book-subtitle {
  margin: 4px 0 0;
  font-family: var(--font-sans);
  font-size: 0.84rem;
  font-weight: 500;
  color: var(--gold-light);
  line-height: 1.35;
}

.guide-book-body {
  font-size: 0.8rem;
  line-height: 1.65;
  color: var(--text-mist);
  padding-top: 12px;
  overflow-wrap: break-word;
}
</style>

<template>
  <div ref="homeRootRef">
    <!-- HERO — Clean, Open Atmospheric Composition (No Outer Box Frame) -->
    <section class="hero-stage" ref="heroRef">
      <img
        :src="assetUrl('assets/img/old/bg-masthead.webp')"
        alt=""
        aria-hidden="true"
        width="1293"
        height="713"
        fetchpriority="high"
        loading="eager"
        decoding="async"
        class="hero-bg w-full h-full object-cover"
      />
      <div class="hero-scrim" aria-hidden="true" />

      <div class="hero-open-wrap">
        <img
          :src="assetUrl('assets/img/amorfati-mc.webp')"
          :alt="t('nav.logoAlt')"
          width="124"
          height="124"
          fetchpriority="high"
          loading="eager"
          decoding="async"
          class="mx-auto mb-4 hero-emblem hero-anim"
        />

        <div class="season-rule mb-4 hero-anim">
          {{ t('home.tagline') }}
        </div>

        <!-- LOCKED Cinzel Display Font + Metallic Gold Gradient -->
        <h1 class="hero-title font-display-gold hero-anim">
          AMORFATI
        </h1>

        <p class="mt-4 max-w-[580px] mx-auto text-[1.03rem] sm:text-[1.12rem] leading-relaxed text-ivory/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] hero-anim">
          {{ t('home.subtitle').replace(' — ', ': ') }}
        </p>

        <!-- 3 Uniform-Height Hero Actions in 1 Horizontal Row -->
        <div class="mt-8 flex flex-wrap items-center justify-center gap-3 hero-anim">
          <button
            type="button"
            class="btn-amber hero-ip-btn"
            :aria-label="copiedAddr === 'hero' ? (isEn ? 'Copied' : 'Tersalin') : (isEn ? 'Copy server IP amorfati.raznar.net' : 'Salin IP server amorfati.raznar.net')"
            :title="copiedAddr === 'hero' ? (isEn ? 'Copied' : 'Tersalin') : (isEn ? 'Copy server IP amorfati.raznar.net' : 'Salin IP server amorfati.raznar.net')"
            @click="copyAddress('hero', 'amorfati.raznar.net', 'toast.javaCopied')"
          >
            <NavIcon :name="copiedAddr === 'hero' ? 'check' : 'copy'" :size="15" :stroke-width="2" />
            <span class="font-mono text-[0.84rem] tracking-tight">amorfati.raznar.net</span>
          </button>
          <NuxtLink to="/wiki" class="btn-amber">
            {{ t('home.ctaWiki') }}
          </NuxtLink>
          <NuxtLink to="/guide" class="btn-slate">
            {{ t('home.ctaJoin') }}
          </NuxtLink>
        </div>
      </div>

      <!-- Horizon Waterline Curve transitioning cleanly to #070D17 -->
      <div class="waterline-cut" aria-hidden="true">
        <svg viewBox="0 0 1440 52" preserveAspectRatio="none" class="w-full h-11 sm:h-[52px] block">
          <path d="M0,26 C260,52 520,2 760,24 C1000,46 1220,10 1440,30 L1440,52 L0,52 Z" fill="#070D17" />
        </svg>
      </div>
    </section>

    <!-- Our World Narrative Band (GSAP ScrollTrigger reveal) -->
    <section class="ocean-band">
      <div class="ocean-sheen" aria-hidden="true" />
      <div
        ref="ourWorldRef"
        class="relative z-10 w-[min(1180px,calc(100%-40px))] mx-auto pt-16 pb-10 text-center"
      >
        <div class="chronicle-eyebrow our-world-item">{{ t('home.ourWorld') }}</div>
        <p
          class="our-world-item mt-4 max-w-[780px] mx-auto text-[clamp(1.18rem,0.95rem+1.1vw,1.62rem)] leading-[1.5] font-medium text-ivory"
          v-html="t('home.narrativeHtml')"
        />
        <NuxtLink
          to="/about"
          class="our-world-item redirect-link inline-flex items-center gap-2 mt-6 text-[0.86rem] font-bold tracking-[0.12em] uppercase text-amber-light hover:text-amber-bright transition-colors"
        >
          <span>{{ t('home.diveStory') }}</span>
          <NavIcon name="arrow-right" :size="15" class="redirect-icon-right" />
        </NuxtLink>
      </div>

      <!-- 5 Pillars Spotlight Auto-Loop Carousel -->
      <div class="relative z-10 w-full max-w-[1380px] mx-auto pt-6 pb-20 px-3 sm:px-6">
        <div class="text-center max-w-[620px] mx-auto mb-6">
          <h2 class="font-display text-[clamp(1.45rem,1.1rem+1.4vw,2rem)] font-medium text-ivory">
            {{ t('home.pillarsHeading') }}
          </h2>
          <p class="mt-2 text-mist text-[0.95rem]">{{ t('home.pillarsSub') }}</p>
        </div>

        <DiveCarousel
          :items="pillarItems"
          :initial-index="1"
          :auto-play="true"
          :interval-ms="3500"
          :aria-label="t('home.pillarsTablistAria')"
        />
      </div>
    </section>

    <!-- Asymmetric 1 + 2 Chronicles Showcase Grid (GSAP ScrollTrigger reveal) -->
    <section class="w-[min(1180px,calc(100%-40px))] mx-auto py-16">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <!-- Left (lg:col-span-6): 1 Vertical Featured Card -->
        <article class="showcase-block showcase-card-vertical chronicle-panel overflow-hidden flex flex-col lg:col-span-6">
          <div class="showcase-media bg-abyss-navy overflow-hidden aspect-[16/10] w-full shrink-0">
            <img
              :src="assetUrl('assets/img/scene-dungeon-glow.webp')"
              :alt="t('home.featAlt')"
              width="1200"
              height="527"
              loading="lazy"
              decoding="async"
              class="w-full h-full object-cover"
            />
          </div>
          <div class="showcase-copy p-7 sm:p-8 flex flex-col justify-center flex-1">
            <div class="chronicle-eyebrow mb-2">Chronicles // 15</div>
            <h2 class="font-display text-[1.45rem] sm:text-[1.6rem] font-medium text-ivory leading-snug">
              {{ t('home.featTitle') }}
            </h2>
            <p class="mt-3 text-mist text-[0.94rem] leading-relaxed">
              {{ t('home.featBody') }}
            </p>
            <div class="mt-5">
              <NuxtLink to="/updates" class="redirect-link text-amber-light hover:text-amber-bright font-bold text-[0.91rem]">
                <span class="leading-none">{{ t('home.featCta') }}</span>
                <NavIcon name="arrow-right" :size="15" :stroke-width="2" class="redirect-icon-right" />
              </NuxtLink>
            </div>
          </div>
        </article>

        <!-- Right (lg:col-span-6): 2 Stacked Horizontal Cards -->
        <div class="lg:col-span-6 flex flex-col gap-5 h-full">
          <article class="showcase-block showcase-card-horiz chronicle-panel overflow-hidden flex-1 grid grid-cols-1 sm:grid-cols-12">
            <div class="showcase-media bg-abyss-navy overflow-hidden sm:col-span-5">
              <img
                :src="assetUrl('assets/img/scene-night-biome.webp')"
                :alt="t('home.split1Alt')"
                width="1200"
                height="612"
                loading="lazy"
                decoding="async"
                class="w-full h-full object-cover"
              />
            </div>
            <div class="showcase-copy p-6 sm:p-7 flex flex-col justify-center sm:col-span-7">
              <h2 class="font-display text-[1.24rem] font-medium text-ivory leading-snug">
                {{ t('home.split1Title') }}
              </h2>
              <p class="mt-2.5 text-mist text-[0.91rem] leading-relaxed" v-html="t('home.split1BodyHtml')" />
              <div class="mt-4">
                <NuxtLink to="/features" class="redirect-link text-tide-mist hover:text-amber-light font-bold text-[0.9rem]">
                  <span class="leading-none">{{ t('home.split1Cta') }}</span>
                  <NavIcon name="arrow-right" :size="15" :stroke-width="2" class="redirect-icon-right" />
                </NuxtLink>
              </div>
            </div>
          </article>

          <article class="showcase-block showcase-card-horiz chronicle-panel overflow-hidden flex-1 grid grid-cols-1 sm:grid-cols-12">
            <div class="showcase-media bg-abyss-navy overflow-hidden sm:col-span-5">
              <img
                :src="assetUrl('assets/img/old/bg-signup.webp')"
                :alt="t('home.split2Alt')"
                width="800"
                height="450"
                loading="lazy"
                decoding="async"
                class="w-full h-full object-cover"
              />
            </div>
            <div class="showcase-copy p-6 sm:p-7 flex flex-col justify-center sm:col-span-7">
              <h2 class="font-display text-[1.24rem] font-medium text-ivory leading-snug">
                {{ t('home.split2Title') }}
              </h2>
              <p class="mt-2.5 text-mist text-[0.91rem] leading-relaxed" v-html="t('home.split2BodyHtml')" />
              <div class="mt-4">
                <NuxtLink to="/guide" class="redirect-link text-tide-mist hover:text-amber-light font-bold text-[0.9rem]">
                  <span class="leading-none">{{ t('home.split2Cta') }}</span>
                  <NavIcon name="arrow-right" :size="15" :stroke-width="2" class="redirect-icon-right" />
                </NuxtLink>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- Wiki Directory (Elevated Interactive Row Hover) -->
    <section class="w-[min(1180px,calc(100%-40px))] mx-auto py-8 pb-20">
      <div class="flex flex-wrap items-end justify-between gap-4 pb-4 mb-6 border-b border-[rgba(212,175,55,0.2)]">
        <div>
          <h2 class="font-display text-[clamp(1.4rem,1.1rem+1.2vw,1.9rem)] font-medium text-ivory">
            {{ t('home.dirHeading') }}
          </h2>
          <p class="mt-1 text-mist text-[0.94rem]">{{ t('home.dirSub') }}</p>
        </div>
        <NuxtLink to="/wiki" class="btn-slate">{{ t('home.dirSearchCta') }}</NuxtLink>
      </div>

      <div class="grid md:grid-cols-2 gap-x-8">
        <NuxtLink
          v-for="dir in wikiDirs"
          :key="dir.num"
          :to="dir.to"
          class="wiki-dir-row"
          :class="{ 'md:col-span-2': dir.num === 'RP' }"
        >
          <span class="wiki-dir-num">{{ dir.num }}</span>
          <span class="min-w-0">
            <span class="wiki-dir-title">{{ t(dir.titleKey) }}</span>
            <span class="wiki-dir-desc">{{ t(dir.descKey) }}</span>
          </span>
          <span class="wiki-dir-arrow" aria-hidden="true">
            <NavIcon name="arrow-right" :size="16" />
          </span>
        </NuxtLink>
      </div>
    </section>

    <!-- Horizon Closing CTA (Split 2-Column with Merged Info Frame) -->
    <section class="horizon-band home-info-section">
      <img
        :src="assetUrl('assets/img/backdrop-harbor.webp')"
        alt=""
        aria-hidden="true"
        width="1440"
        height="810"
        loading="lazy"
        decoding="async"
        class="horizon-bg w-full h-full object-cover"
      />
      <div class="horizon-scrim" aria-hidden="true" />
      <div class="relative z-10 w-[min(1180px,calc(100%-40px))] mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-10">
        <!-- Left: Closing CTA Copy -->
        <div class="horizon-cta-copy lg:col-span-6 text-center lg:text-left">
          <div class="chronicle-eyebrow mb-3">{{ t('home.horizonEyebrow') }}</div>
          <h2 class="font-display-gold text-[clamp(1.75rem,1.25rem+2vw,2.5rem)] font-semibold tracking-[0.06em] uppercase leading-tight">
            {{ t('home.horizonTitle') }}
          </h2>
          <p class="mt-4 max-w-[560px] mx-auto lg:mx-0 text-mist text-[0.98rem] leading-relaxed">
            {{ t('home.horizonBody') }}
          </p>
          <div class="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3">
            <NuxtLink to="/guide#join-steps" class="btn-amber">{{ t('home.horizonCta1') }}</NuxtLink>
            <NuxtLink to="/wiki#downloads-resourcepack" class="btn-slate">{{ t('home.horizonCta2') }}</NuxtLink>
          </div>
        </div>

        <!-- Right: 3 Existing Info Cards Merged into 1 Tooltip-Frame Box -->
        <div class="lg:col-span-6">
          <div class="info-card info-frame-merged chronicle-panel chronicle-panel-ornate">
            <div class="info-merged-block">
              <h3 class="info-card-title">{{ t('home.addrTitle') }}</h3>
              <p class="text-mist text-[0.9rem] mb-2 flex items-center justify-between gap-3">
                <span class="min-w-0">Java: <code class="info-code">amorfati.raznar.net</code></span>
                <button
                  type="button"
                  class="btn-bevel-icon info-copy-btn"
                  :class="{ 'is-copied': copiedAddr === 'java' }"
                  :aria-label="copiedAddr === 'java' ? (isEn ? 'Copied' : 'Tersalin') : t('guide.copyJava')"
                  :title="copiedAddr === 'java' ? (isEn ? 'Copied' : 'Tersalin') : t('guide.copyJava')"
                  @click="copyAddress('java', 'amorfati.raznar.net', 'toast.javaCopied')"
                >
                  <NavIcon :name="copiedAddr === 'java' ? 'check' : 'copy'" :size="14" />
                </button>
              </p>
              <p class="text-mist text-[0.9rem] flex items-center justify-between gap-3">
                <span class="min-w-0">Bedrock: <code class="info-code">amorfati.raznar.net</code> (Port <code class="info-code">19132</code>)</span>
                <button
                  type="button"
                  class="btn-bevel-icon info-copy-btn"
                  :class="{ 'is-copied': copiedAddr === 'bedrock' }"
                  :aria-label="copiedAddr === 'bedrock' ? (isEn ? 'Copied' : 'Tersalin') : t('guide.copyBedrock')"
                  :title="copiedAddr === 'bedrock' ? (isEn ? 'Copied' : 'Tersalin') : t('guide.copyBedrock')"
                  @click="copyAddress('bedrock', 'amorfati.raznar.net:19132', 'toast.bedrockCopied')"
                >
                  <NavIcon :name="copiedAddr === 'bedrock' ? 'check' : 'copy'" :size="14" />
                </button>
              </p>
            </div>

            <div class="info-merged-block info-merged-divider">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div class="min-w-0">
                  <h3 class="info-card-title">{{ t('home.commTitle') }}</h3>
                  <p class="text-mist text-[0.9rem] info-links">
                    WhatsApp, Discord &amp; Instagram (<code>@amorfati_mc</code>) {{ isEn ? 'via' : 'melalui' }}
                    <a
                      href="https://linktr.ee/amorfatimc"
                      target="_blank"
                      rel="noopener"
                      class="redirect-ext inline-flex items-center gap-1 font-bold text-amber-light hover:text-amber-bright"
                    >
                      <span>linktr.ee/amorfatimc</span>
                      <NavIcon name="external" :size="13" class="redirect-icon-ext" />
                    </a>.
                  </p>
                </div>
                <a href="https://linktr.ee/amorfatimc" target="_blank" rel="noopener" class="info-qr-link inline-block shrink-0" aria-label="QR Code Linktree AMORFATI">
                  <img
                    :src="assetUrl('assets/img/qr-linktree.svg')"
                    :alt="t('home.qrAlt')"
                    width="88"
                    height="88"
                    loading="lazy"
                    decoding="async"
                    class="w-[88px] h-[88px] p-1.5 bg-white rounded-[3px]"
                  />
                </a>
              </div>
            </div>

            <div class="info-merged-block info-merged-divider">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div class="min-w-0">
                  <h3 class="info-card-title">{{ t('home.voteTitle') }}</h3>
                  <p class="text-mist text-[0.9rem]">{{ t('home.voteBody') }}</p>
                </div>
                <div class="shrink-0">
                  <a
                    href="https://minecraft-mp.com/server-s368381"
                    target="_blank"
                    rel="noopener"
                    class="btn-slate info-vote-btn redirect-ext inline-flex items-center gap-2 font-bold"
                  >
                    <span>{{ t('home.voteCta') }}</span>
                    <NavIcon name="external" :size="15" class="redirect-icon-ext" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import type { CarouselItem } from '~/components/DiveCarousel.vue'

const { t, isEn } = useI18n()
const { assetUrl } = useAssetUrl()
const { copyByKey } = useToast()
const homeRootRef = ref<HTMLElement | null>(null)
const heroRef = ref<HTMLElement | null>(null)
const ourWorldRef = ref<HTMLElement | null>(null)

const copiedAddr = ref<'hero' | 'java' | 'bedrock' | null>(null)
let addrCopyTimer: ReturnType<typeof setTimeout> | null = null

async function copyAddress(side: 'hero' | 'java' | 'bedrock', addr: string, key: string) {
  await copyByKey(addr, key)
  copiedAddr.value = side
  if (addrCopyTimer) clearTimeout(addrCopyTimer)
  addrCopyTimer = setTimeout(() => {
    copiedAddr.value = null
  }, 1600)
}

useHead({
  title: 'AMORFATI: A Song of Tide and Amber',
  link: [
    {
      rel: 'preload',
      as: 'image',
      href: assetUrl('assets/img/old/bg-masthead.webp'),
      fetchpriority: 'high'
    }
  ]
})

const pillarItems = computed<CarouselItem[]>(() => [
  {
    num: '01',
    code: 'WORLD',
    icon: 'compass',
    title: t('home.pillar1Title'),
    tag: t('home.pillar1Tag'),
    descHtml: t('home.pillar1Desc'),
    to: '/wiki#01-getting-started',
    cta: t('home.learnMore'),
    image: assetUrl('assets/img/scene-meadow.webp'),
    imagePosition: 'center 50%',
    imageWidth: 1200,
    imageHeight: 612
  },
  {
    num: '02',
    code: 'RPG',
    icon: 'sword',
    title: t('home.pillar2Title'),
    tag: t('home.pillar2Tag'),
    descHtml: t('home.pillar2DescHtml'),
    to: '/wiki#02-player-progression',
    cta: t('home.learnMore'),
    image: assetUrl('assets/img/scene-rain-town.webp'),
    imagePosition: 'center 42%',
    imageWidth: 1200,
    imageHeight: 675
  },
  {
    num: '03',
    code: 'ECON',
    icon: 'sparkles',
    title: t('home.pillar3Title'),
    tag: t('home.pillar3Tag'),
    descHtml: t('home.pillar3DescHtml'),
    to: '/wiki#04-gacha-crates',
    cta: t('home.learnMore'),
    image: assetUrl('assets/img/scene-lantern-village.webp'),
    imagePosition: 'center 48%',
    imageWidth: 1200,
    imageHeight: 600
  },
  {
    num: '04',
    code: 'VOICE',
    icon: 'voice',
    title: t('home.pillar4Title'),
    tag: t('home.pillar4Tag'),
    descHtml: t('home.pillar4DescHtml'),
    to: '/guide#join-steps',
    cta: t('home.learnMore'),
    image: assetUrl('assets/img/scene-dusk-reflection.webp'),
    imagePosition: 'center 45%',
    imageWidth: 1200,
    imageHeight: 675
  },
  {
    num: '05',
    code: 'BOSS',
    icon: 'skull',
    title: t('home.pillar5Title'),
    tag: t('home.pillar5Tag'),
    descHtml: t('home.pillar5Desc'),
    to: '/wiki#07-dungeon-boss',
    cta: t('home.learnMore'),
    image: assetUrl('assets/img/scene-shrine-portal.webp'),
    imagePosition: 'center 42%',
    imageWidth: 1200,
    imageHeight: 606
  }
])

const wikiDirs = [
  { num: '01', to: '/wiki#01-getting-started', titleKey: 'home.dir01Title', descKey: 'home.dir01Desc' },
  { num: '02', to: '/wiki#02-player-progression', titleKey: 'home.dir02Title', descKey: 'home.dir02Desc' },
  { num: '03', to: '/wiki#03-combat-equipment', titleKey: 'home.dir03Title', descKey: 'home.dir03Desc' },
  { num: '04', to: '/wiki#04-gacha-crates', titleKey: 'home.dir04Title', descKey: 'home.dir04Desc' },
  { num: '05', to: '/wiki#05-economy', titleKey: 'home.dir05Title', descKey: 'home.dir05Desc' },
  { num: '07', to: '/wiki#07-dungeon-boss', titleKey: 'home.dir07Title', descKey: 'home.dir07Desc' },
  { num: '13', to: '/wiki#13-custom-content', titleKey: 'home.dir13Title', descKey: 'home.dir13Desc' },
  { num: 'BK', to: '/wiki#guidebook-v2', titleKey: 'home.dirBkTitle', descKey: 'home.dirBkDesc' },
  { num: 'RP', to: '/wiki#downloads-resourcepack', titleKey: 'home.dirRpTitle', descKey: 'home.dirRpDesc' }
]

useChronicleMotion(homeRootRef, ({ gsap, revealOnLoad, revealOnScroll }) => {
  // 1. Hero opening entrance
  if (heroRef.value) {
    revealOnLoad(Array.from(heroRef.value.querySelectorAll('.hero-anim')), {
      y: 18,
      duration: 0.72,
      stagger: 0.08
    })
  }

  // 2. "Our World" ScrollTrigger staggered reveal
  if (ourWorldRef.value) {
    revealOnScroll(
      ourWorldRef.value,
      Array.from(ourWorldRef.value.querySelectorAll('.our-world-item')),
      { y: 22, duration: 0.68, stagger: 0.12, start: 'top 84%' }
    )
  }

  // 3. 3 Alternating Showcase Blocks ScrollTrigger reveals
  const blocks = gsap.utils.toArray('.showcase-block', homeRootRef.value) as HTMLElement[]
  blocks.forEach((block) => {
    const media = block.querySelector('.showcase-media')
    const copy = block.querySelector('.showcase-copy')
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: block,
        start: 'top 85%',
        once: true
      }
    })
    if (media) {
      tl.from(media, {
        opacity: 0,
        y: 20,
        scale: 0.985,
        duration: 0.62,
        ease: 'power2.out',
        clearProps: 'transform,opacity'
      })
    }
    if (copy) {
      tl.from(
        copy,
        {
          opacity: 0,
          y: 20,
          duration: 0.58,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        },
        '-=0.42'
      )
    }
  })

  // 4. Ensiklopedia Server rows (light editorial stagger)
  revealOnScroll('.wiki-dir-row', '.wiki-dir-row', {
    y: 14,
    duration: 0.55,
    stagger: 0.045,
    start: 'top 88%'
  })

  // 5. Closing CTA & Merged Info Frame
  revealOnScroll('.home-info-section', '.home-info-section .horizon-cta-copy, .home-info-section .info-card', {
    y: 18,
    duration: 0.58,
    stagger: 0.1,
    start: 'top 88%'
  })
})
</script>

<style scoped>
/* OPEN HERO — no outer box or rectangular border */
.hero-stage {
  position: relative;
  min-height: min(92dvh, 820px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: calc(var(--nav-h-top) + 20px) 20px 68px;
  overflow: hidden;
}

.hero-bg {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center 44%;
  transform: scale(1.02);
}

.hero-scrim {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 50% 42%, rgba(7, 13, 23, 0.2) 0%, rgba(7, 13, 23, 0.56) 72%),
    linear-gradient(180deg, rgba(7, 13, 23, 0.54) 0%, rgba(7, 13, 23, 0.26) 44%, rgba(7, 13, 23, 0.92) 94%, #070D17 100%);
}

.hero-open-wrap {
  position: relative;
  z-index: 2;
  width: min(920px, 100%);
  text-align: center;
}

.hero-emblem {
  width: clamp(98px, 10vw, 124px);
  height: auto;
  filter:
    drop-shadow(0 0 1px rgba(255, 243, 196, 0.45))
    drop-shadow(0 8px 22px rgba(2, 6, 14, 0.68));
}

.hero-ip-btn {
  padding-inline: 18px;
}

.hero-title {
  margin: 0;
  font-size: clamp(2.55rem, 1.55rem + 4.5vw, 4.5rem);
  font-weight: 700;
  letter-spacing: 0.1em;
  line-height: 1.08;
  text-transform: uppercase;
  filter: drop-shadow(0 6px 26px rgba(0, 0, 0, 0.52));
}

.waterline-cut {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  z-index: 3;
  pointer-events: none;
}

.ocean-band {
  position: relative;
  background: linear-gradient(180deg, #070D17 0%, #0E1B2B 48%, #070D17 100%);
  overflow: hidden;
}
.ocean-sheen {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(118deg, transparent 20%, rgba(59, 110, 140, 0.08) 28%, transparent 36%),
    linear-gradient(114deg, transparent 50%, rgba(212, 175, 55, 0.04) 55%, transparent 62%);
  pointer-events: none;
}

/* Ensiklopedia Server — Tangible Hover & Focus Feedback */
.wiki-dir-row {
  position: relative;
  display: grid;
  grid-template-columns: 38px minmax(0, 1fr) 22px;
  align-items: center;
  gap: 12px;
  padding: 15px 14px;
  margin-inline: -14px;
  border-radius: 4px;
  border-bottom: 1px solid rgba(169, 183, 198, 0.12);
  color: inherit;
  overflow: hidden;
  transition:
    background-color 200ms var(--ease-tide),
    border-color 200ms var(--ease-tide),
    transform 200ms var(--ease-tide);
}
.wiki-dir-row::before {
  content: '';
  position: absolute;
  left: 0;
  top: 10px;
  bottom: 10px;
  width: 2.5px;
  border-radius: 2px;
  background: linear-gradient(180deg, var(--gold-bright), var(--gold-primary));
  opacity: 0;
  transform: scaleY(0.35);
  transition: opacity 200ms var(--ease-tide), transform 220ms var(--ease-tide);
}
.wiki-dir-num {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  font-weight: 500;
  color: rgba(230, 194, 122, 0.82);
  transition: color 200ms var(--ease-tide), transform 200ms var(--ease-tide);
}
.wiki-dir-title {
  display: block;
  font-weight: 700;
  color: var(--text-primary);
  transition: color 200ms var(--ease-tide), transform 200ms var(--ease-tide);
}
.wiki-dir-desc {
  display: block;
  font-size: 0.84rem;
  color: var(--text-muted);
  margin-top: 2px;
  transition: color 200ms var(--ease-tide);
}
.wiki-dir-arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--gold-light);
  opacity: 0;
  transform: translateX(-8px);
  transition: opacity 200ms var(--ease-tide), transform 220ms var(--ease-tide);
}

/* Asymmetric 1 + 2 Showcase Cards */
.showcase-card-vertical,
.showcase-card-horiz {
  border-radius: 6px;
}
.showcase-card-horiz .showcase-media {
  min-height: 200px;
}
@media (max-width: 639px) {
  .showcase-card-horiz .showcase-media {
    aspect-ratio: 16 / 10;
    min-height: 0;
  }
}

/* Precision Optical Alignment for SVG Redirect Links */
.redirect-link,
.redirect-ext {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  line-height: 1.2;
}
.redirect-link:hover .redirect-icon-right,
.redirect-link:focus-visible .redirect-icon-right {
  transform: translateX(4px);
}
.redirect-ext:hover .redirect-icon-ext,
.redirect-ext:focus-visible .redirect-icon-ext {
  transform: translate(2px, -2px);
}
.wiki-dir-row:hover,
.wiki-dir-row:focus-visible {
  background: rgba(19, 34, 56, 0.72);
  border-bottom-color: rgba(212, 175, 55, 0.45);
  transform: translateX(4px);
}
.wiki-dir-row:hover::before,
.wiki-dir-row:focus-visible::before {
  opacity: 1;
  transform: scaleY(1);
}
.wiki-dir-row:hover .wiki-dir-num,
.wiki-dir-row:focus-visible .wiki-dir-num {
  color: var(--gold-bright);
}
.wiki-dir-row:hover .wiki-dir-title,
.wiki-dir-row:focus-visible .wiki-dir-title {
  color: var(--gold-light);
}
.wiki-dir-row:hover .wiki-dir-desc,
.wiki-dir-row:focus-visible .wiki-dir-desc {
  color: var(--text-secondary);
}
.wiki-dir-row:hover .wiki-dir-arrow,
.wiki-dir-row:focus-visible .wiki-dir-arrow {
  opacity: 1;
  transform: translateX(0);
}

/* 3 Bottom Info Cards — Elevated Hover & Focus-Within Feedback */
.info-card {
  position: relative;
  padding: 26px 24px;
  overflow: hidden;
  transition:
    transform 240ms var(--ease-tide),
    border-color 240ms var(--ease-tide),
    box-shadow 260ms var(--ease-tide);
}
.info-card::after {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 50% 0%, rgba(212, 175, 55, 0.1), transparent 68%);
  opacity: 0;
  pointer-events: none;
  transition: opacity 260ms var(--ease-tide);
}
.info-card > * {
  position: relative;
  z-index: 1;
}
.info-frame-merged {
  padding: 0;
}
.info-merged-block {
  padding: 22px 24px;
}
.info-merged-divider {
  border-top: 1px solid rgba(212, 175, 55, 0.16);
}
.info-card-title {
  font-size: 1.02rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 10px;
  transition: color 200ms var(--ease-tide);
}
.info-copy-btn {
  width: 32px;
  height: 32px;
}
.info-copy-btn.is-copied {
  border-color: #4ADE80;
  color: #4ADE80;
  background: rgba(74, 222, 128, 0.14);
}
.info-code {
  transition: border-color 180ms var(--ease-tide), color 180ms var(--ease-tide), background-color 180ms var(--ease-tide);
}
.info-qr-link {
  border-radius: 4px;
  transition: transform 200ms var(--ease-tide), box-shadow 200ms var(--ease-tide);
}
.info-card:hover,
.info-card:focus-within {
  transform: translateY(-4px);
  border-color: rgba(230, 194, 122, 0.62);
  box-shadow:
    inset 0 0 0 1px rgba(230, 194, 122, 0.22),
    0 0 28px rgba(212, 175, 55, 0.11),
    0 18px 36px rgba(2, 6, 14, 0.62);
}
.info-card:hover::after,
.info-card:focus-within::after {
  opacity: 1;
}
.info-card:hover .info-card-title,
.info-card:focus-within .info-card-title {
  color: var(--gold-light);
}
.info-card:hover .info-code,
.info-card:focus-within .info-code {
  border-color: rgba(212, 175, 55, 0.5);
  background: rgba(212, 175, 55, 0.1);
  color: var(--gold-bright);
}
.info-qr-link:hover {
  transform: scale(1.03);
  box-shadow: 0 8px 22px rgba(212, 175, 55, 0.2);
}
.info-card:hover .info-vote-btn {
  border-color: rgba(230, 194, 122, 0.72);
  color: var(--gold-light);
}

.horizon-band {
  position: relative;
  overflow: hidden;
  padding: 88px 0;
  border-top: 1px solid rgba(212, 175, 55, 0.2);
  border-bottom: 1px solid rgba(212, 175, 55, 0.2);
}
.horizon-bg {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  opacity: 0.28;
}
.horizon-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(7, 13, 23, 0.92) 0%, rgba(14, 27, 43, 0.68) 50%, rgba(7, 13, 23, 0.95) 100%);
}

@media (max-width: 720px) {
  .hero-stage {
    min-height: 74dvh;
    padding: calc(64px + 22px) 16px 68px;
  }
  .wiki-dir-row {
    margin-inline: 0;
    padding-inline: 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .wiki-dir-row,
  .wiki-dir-row::before,
  .wiki-dir-arrow,
  .info-card,
  .info-card::after,
  .info-qr-link {
    transition: none !important;
  }
}
</style>

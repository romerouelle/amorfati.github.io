<template>
  <div>
    <!-- HERO — Architectural Tide & Amber Poster Frame -->
    <section class="hero-stage" ref="heroRef">
      <div
        class="hero-bg"
        :style="{ backgroundImage: `url(${assetUrl('assets/img/old/bg-masthead.jpg')})` }"
        aria-hidden="true"
      />
      <div class="hero-scrim" aria-hidden="true" />

      <div class="hero-poster-frame">
        <div class="hero-content">
          <img
            :src="assetUrl('assets/img/amorfati-logo.png')"
            :alt="t('nav.logoAlt')"
            width="86"
            height="74"
            class="mx-auto mb-5 hero-anim"
          />

          <div class="season-rule mb-4 hero-anim">
            {{ t('home.tagline') }}
          </div>

          <!-- LOCKED Cinzel Display Font + Metallic Gold Gradient -->
          <h1 class="hero-title font-display-gold hero-anim">
            AMORFATI
          </h1>

          <p class="mt-4 max-w-[580px] mx-auto text-[1.03rem] sm:text-[1.1rem] leading-relaxed text-ivory/95 hero-anim">
            {{ t('home.subtitle').replace(' — ', ': ') }}
          </p>

          <div class="mt-8 flex flex-wrap items-center justify-center gap-3 hero-anim">
            <NuxtLink to="/wiki" class="btn-amber">
              {{ t('home.ctaWiki') }}
            </NuxtLink>
            <NuxtLink to="/guide" class="btn-slate">
              {{ t('home.ctaJoin') }}
            </NuxtLink>
          </div>
        </div>
      </div>

      <!-- Horizon Waterline Curve transitioning cleanly to #070D17 -->
      <div class="waterline-cut" aria-hidden="true">
        <svg viewBox="0 0 1440 52" preserveAspectRatio="none" class="w-full h-11 sm:h-[52px] block">
          <path d="M0,26 C260,52 520,2 760,24 C1000,46 1220,10 1440,30 L1440,52 L0,52 Z" fill="#070D17" />
        </svg>
      </div>
    </section>

    <!-- Integrated Server Connection Plaque -->
    <ServerConnectBar />

    <!-- Our World Narrative Band -->
    <section class="ocean-band">
      <div class="ocean-sheen" aria-hidden="true" />
      <div class="relative z-10 w-[min(1180px,calc(100%-40px))] mx-auto pt-16 pb-10 text-center">
        <div class="chronicle-eyebrow">{{ t('home.ourWorld') }}</div>
        <p
          class="mt-4 max-w-[780px] mx-auto text-[clamp(1.18rem,0.95rem+1.1vw,1.62rem)] leading-[1.5] font-medium text-ivory"
          v-html="t('home.narrativeHtml')"
        />
        <NuxtLink
          to="/about"
          class="inline-flex items-center gap-2 mt-6 text-[0.84rem] font-semibold tracking-[0.12em] uppercase text-amber-light hover:text-amber-bright"
        >
          <span>{{ t('home.diveStory') }}</span>
          <span aria-hidden="true">&raquo;</span>
        </NuxtLink>
      </div>

      <!-- 5 Pillars Focus Carousel -->
      <div class="relative z-10 w-[min(1180px,calc(100%-40px))] mx-auto pt-6 pb-20">
        <div class="text-center max-w-[620px] mx-auto mb-8">
          <h2 class="font-display text-[clamp(1.45rem,1.1rem+1.4vw,2rem)] font-medium text-ivory">
            {{ t('home.pillarsHeading') }}
          </h2>
          <p class="mt-2 text-mist text-[0.95rem]">{{ t('home.pillarsSub') }}</p>
        </div>

        <DiveCarousel
          :items="pillarItems"
          :initial-index="1"
          :aria-label="t('home.pillarsTablistAria')"
        />
      </div>
    </section>

    <!-- Featured Update & Alternating Showcases -->
    <section class="w-[min(1180px,calc(100%-40px))] mx-auto py-16">
      <article class="chronicle-panel chronicle-panel-ornate overflow-hidden grid lg:grid-cols-[1.35fr_1fr] mb-8">
        <div class="min-h-[260px] lg:min-h-[320px] bg-abyss-navy">
          <img
            :src="assetUrl('assets/img/old/demo-image-02.jpg')"
            :alt="t('home.featAlt')"
            width="1080"
            height="600"
            loading="lazy"
            decoding="async"
            class="w-full h-full object-cover"
          />
        </div>
        <div class="p-7 sm:p-9 flex flex-col justify-center border-t-[3px] lg:border-t-0 lg:border-l-[3px] border-amber-gold">
          <div class="chronicle-eyebrow mb-2">Chronicles // 15</div>
          <h2 class="font-display text-[1.45rem] sm:text-[1.6rem] font-medium text-ivory leading-snug">
            {{ t('home.featTitle') }}
          </h2>
          <p class="mt-3 text-mist text-[0.94rem] leading-relaxed">
            {{ t('home.featBody') }}
          </p>
          <div class="mt-5">
            <NuxtLink to="/updates" class="inline-flex items-center gap-2 text-amber-light hover:text-amber-bright font-medium text-[0.9rem]">
              <span>{{ t('home.featCta') }}</span>
              <span aria-hidden="true">&rarr;</span>
            </NuxtLink>
          </div>
        </div>
      </article>

      <div class="chronicle-panel overflow-hidden grid md:grid-cols-2">
        <div class="min-h-[240px] md:min-h-[290px]">
          <img
            :src="assetUrl('assets/img/backdrop-harbor.jpg')"
            :alt="t('home.split1Alt')"
            width="900"
            height="560"
            loading="lazy"
            decoding="async"
            class="w-full h-full object-cover"
          />
        </div>
        <div class="p-7 sm:p-9 flex flex-col justify-center">
          <h3 class="font-display text-[1.32rem] font-medium text-ivory">
            {{ t('home.split1Title') }}
          </h3>
          <p class="mt-3 text-mist text-[0.93rem]" v-html="t('home.split1BodyHtml')" />
          <div class="mt-5">
            <NuxtLink to="/features" class="inline-flex items-center gap-2 text-tide-mist hover:text-amber-light font-medium text-[0.9rem]">
              <span>{{ t('home.split1Cta') }}</span>
              <span aria-hidden="true">&rarr;</span>
            </NuxtLink>
          </div>
        </div>
      </div>

      <div class="chronicle-panel overflow-hidden grid md:grid-cols-2 border-t-0">
        <div class="p-7 sm:p-9 flex flex-col justify-center order-2 md:order-1">
          <h3 class="font-display text-[1.32rem] font-medium text-ivory">
            {{ t('home.split2Title') }}
          </h3>
          <p class="mt-3 text-mist text-[0.93rem]" v-html="t('home.split2BodyHtml')" />
          <div class="mt-5">
            <NuxtLink to="/guide" class="inline-flex items-center gap-2 text-tide-mist hover:text-amber-light font-medium text-[0.9rem]">
              <span>{{ t('home.split2Cta') }}</span>
              <span aria-hidden="true">&rarr;</span>
            </NuxtLink>
          </div>
        </div>
        <div class="min-h-[240px] md:min-h-[290px] order-1 md:order-2">
          <img
            :src="assetUrl('assets/img/old/bg-signup.jpg')"
            :alt="t('home.split2Alt')"
            width="800"
            height="500"
            loading="lazy"
            decoding="async"
            class="w-full h-full object-cover"
          />
        </div>
      </div>
    </section>

    <!-- Wiki Directory -->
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

      <div class="grid md:grid-cols-2 gap-x-10">
        <NuxtLink
          v-for="dir in wikiDirs"
          :key="dir.num"
          :to="dir.to"
          class="group grid grid-cols-[40px_minmax(0,1fr)] gap-3 py-4 border-b border-[rgba(169,183,198,0.12)] hover:border-[rgba(212,175,55,0.34)] transition-colors"
        >
          <span class="font-mono text-[0.8rem] font-medium text-amber-light pt-0.5">{{ dir.num }}</span>
          <span>
            <span class="block font-medium text-ivory group-hover:text-amber-light transition-colors">{{ t(dir.titleKey) }}</span>
            <span class="block text-[0.85rem] text-muted mt-0.5">{{ t(dir.descKey) }}</span>
          </span>
        </NuxtLink>
      </div>
    </section>

    <!-- Horizon Closing CTA -->
    <section class="horizon-band">
      <div
        class="horizon-bg"
        :style="{ backgroundImage: `url(${assetUrl('assets/img/backdrop-harbor.jpg')})` }"
        aria-hidden="true"
      />
      <div class="horizon-scrim" aria-hidden="true" />
      <div class="relative z-10 w-[min(740px,calc(100%-40px))] mx-auto text-center">
        <div class="chronicle-eyebrow mb-3">{{ t('home.horizonEyebrow') }}</div>
        <h2 class="font-display-gold text-[clamp(1.75rem,1.25rem+2vw,2.5rem)] font-semibold tracking-[0.06em] uppercase leading-tight">
          {{ t('home.horizonTitle') }}
        </h2>
        <p class="mt-4 max-w-[560px] mx-auto text-mist text-[0.98rem] leading-relaxed">
          {{ t('home.horizonBody') }}
        </p>
        <div class="mt-7 flex flex-wrap items-center justify-center gap-3">
          <NuxtLink to="/guide#join-steps" class="btn-amber">{{ t('home.horizonCta1') }}</NuxtLink>
          <NuxtLink to="/wiki#downloads-resourcepack" class="btn-slate">{{ t('home.horizonCta2') }}</NuxtLink>
        </div>
      </div>
    </section>

    <!-- Address / Community / Vote Trio -->
    <section class="w-[min(1180px,calc(100%-40px))] mx-auto pt-14">
      <div class="grid md:grid-cols-3 gap-5">
        <ChronicleFrame ornate>
          <h3 class="text-[1rem] font-semibold text-ivory mb-3">{{ t('home.addrTitle') }}</h3>
          <p class="text-mist text-[0.9rem] mb-2">Java: <code>amorfati.raznar.net</code></p>
          <p class="text-mist text-[0.9rem]">Bedrock: <code>amorfati.raznar.net</code> (Port <code>19132</code>)</p>
        </ChronicleFrame>

        <ChronicleFrame ornate>
          <h3 class="text-[1rem] font-semibold text-ivory mb-3">{{ t('home.commTitle') }}</h3>
          <p class="text-mist text-[0.9rem]" v-html="t('home.commBodyHtml')" />
          <a href="https://linktr.ee/amorfatimc" target="_blank" rel="noopener" class="inline-block mt-3" aria-label="QR Code Linktree AMORFATI">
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
        </ChronicleFrame>

        <ChronicleFrame ornate>
          <h3 class="text-[1rem] font-semibold text-ivory mb-3">{{ t('home.voteTitle') }}</h3>
          <p class="text-mist text-[0.9rem] mb-4">{{ t('home.voteBody') }}</p>
          <a href="https://minecraft-mp.com/server-s368381" target="_blank" rel="noopener" class="btn-slate">
            {{ t('home.voteCta') }}
          </a>
        </ChronicleFrame>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import type { CarouselItem } from '~/components/DiveCarousel.vue'

const { t } = useI18n()
const { assetUrl } = useAssetUrl()
const heroRef = ref<HTMLElement | null>(null)

useHead({
  title: 'AMORFATI: A Song of Tide and Amber'
})

const pillarItems = computed<CarouselItem[]>(() => [
  {
    num: '01',
    code: 'WORLD',
    title: t('home.pillar1Title'),
    tag: t('home.pillar1Tag'),
    descHtml: t('home.pillar1Desc'),
    to: '/wiki#01-getting-started',
    cta: t('home.learnMore')
  },
  {
    num: '02',
    code: 'RPG',
    title: t('home.pillar2Title'),
    tag: t('home.pillar2Tag'),
    descHtml: t('home.pillar2DescHtml'),
    to: '/wiki#02-player-progression',
    cta: t('home.learnMore')
  },
  {
    num: '03',
    code: 'ECON',
    title: t('home.pillar3Title'),
    tag: t('home.pillar3Tag'),
    descHtml: t('home.pillar3DescHtml'),
    to: '/wiki#04-gacha-crates',
    cta: t('home.learnMore')
  },
  {
    num: '04',
    code: 'VOICE',
    title: t('home.pillar4Title'),
    tag: t('home.pillar4Tag'),
    descHtml: t('home.pillar4DescHtml'),
    to: '/guide#join-steps',
    cta: t('home.learnMore')
  },
  {
    num: '05',
    code: 'BOSS',
    title: t('home.pillar5Title'),
    tag: t('home.pillar5Tag'),
    descHtml: t('home.pillar5Desc'),
    to: '/wiki#07-dungeon-boss',
    cta: t('home.learnMore')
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

onMounted(async () => {
  if (!import.meta.client) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const { gsap } = await import('gsap')
  if (!heroRef.value) return
  const items = heroRef.value.querySelectorAll('.hero-anim')
  gsap.fromTo(
    items,
    { opacity: 0, y: 18 },
    { opacity: 1, y: 0, duration: 0.72, stagger: 0.08, ease: 'power3.out', clearProps: 'transform' }
  )
})
</script>

<style scoped>
.hero-stage {
  position: relative;
  min-height: min(84dvh, 760px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: calc(var(--nav-h-top) + 28px) 16px 84px;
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
    radial-gradient(ellipse at 50% 42%, rgba(14, 27, 43, 0.22) 0%, rgba(7, 13, 23, 0.62) 72%),
    linear-gradient(180deg, rgba(7, 13, 23, 0.56) 0%, rgba(7, 13, 23, 0.28) 42%, rgba(7, 13, 23, 0.92) 94%, #070D17 100%);
}

/* Architectural Poster Frame — NO crosshair +, NO heavy black box */
.hero-poster-frame {
  position: relative;
  z-index: 2;
  width: min(880px, 100%);
  padding: clamp(32px, 5vw, 56px) clamp(20px, 4vw, 48px);
  border: 1px solid rgba(212, 175, 55, 0.28);
  border-radius: 6px;
  box-shadow: inset 0 0 0 1px rgba(212, 175, 55, 0.08);
  background: radial-gradient(ellipse at 50% 35%, rgba(7, 13, 23, 0.34), rgba(7, 13, 23, 0.54));
  text-align: center;
}

.hero-title {
  margin: 0;
  font-size: clamp(2.45rem, 1.5rem + 4.4vw, 4.35rem);
  font-weight: 700;
  letter-spacing: 0.1em;
  line-height: 1.08;
  text-transform: uppercase;
  filter: drop-shadow(0 6px 24px rgba(0, 0, 0, 0.45));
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
    padding: calc(64px + 18px) 14px 66px;
  }
}
</style>

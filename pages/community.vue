<template>
  <div ref="communityRootRef">
    <PageHeader
      :crumb="t('community.crumb')"
      :title="t('community.title')"
      :lead="t('community.lead')"
      eyebrow="Official Channels"
    />

    <div class="w-[min(1180px,calc(100%-40px))] mx-auto py-12 grid gap-7">
      <ChronicleFrame ornate accent-left class="grid md:grid-cols-[1.5fr_auto] gap-7 items-center">
        <div>
          <h2 class="font-display text-[1.38rem] font-medium text-ivory mb-2">
            {{ t('community.hubTitle') }}
          </h2>
          <p class="text-mist text-[0.95rem] mb-5" v-html="t('community.hubBodyHtml')" />
          <div class="flex flex-wrap gap-3">
            <a href="https://discord.gg/77kP8GaXYb" target="_blank" rel="noopener" class="btn-amber">
              {{ t('community.hubCtaDiscord') }}
            </a>
            <a href="https://linktr.ee/amorfatimc" target="_blank" rel="noopener" class="btn-slate">
              {{ t('community.hubCta1') }}
            </a>
            <a href="https://minecraft-mp.com/server-s368381" target="_blank" rel="noopener" class="btn-slate">
              {{ t('community.hubCta2') }}
            </a>
          </div>
        </div>

        <a
          href="https://linktr.ee/amorfatimc"
          target="_blank"
          rel="noopener"
          class="p-3 border border-[rgba(212,175,55,0.34)] rounded-[4px] bg-abyss text-center justify-self-start md:justify-self-end"
        >
          <img
            :src="assetUrl('assets/img/qr-linktree.svg')"
            :alt="t('community.qrAlt')"
            width="148"
            height="148"
            loading="lazy"
            decoding="async"
            class="w-[148px] h-[148px] bg-white rounded-[3px] mb-2"
          />
          <span class="block font-mono text-[0.72rem] text-mist">linktr.ee/amorfatimc</span>
        </a>
      </ChronicleFrame>

      <div class="community-channels grid md:grid-cols-3 gap-5">
        <ChronicleFrame tag="article" ornate>
          <h3 class="text-[1.04rem] font-semibold text-ivory mb-3">{{ t('community.addrTitle') }}</h3>
          <ul class="clean-list text-[0.9rem]">
            <li><strong>Java Edition:</strong> <code>amorfati.raznar.net</code> (1.21.11 – 26.4)</li>
            <li><strong>Bedrock Edition:</strong> <code>amorfati.raznar.net</code> Port <code>19132</code> (latest)</li>
          </ul>
        </ChronicleFrame>

        <ChronicleFrame tag="article" ornate>
          <h3 class="text-[1.04rem] font-semibold text-ivory mb-1">{{ t('community.socialTitle') }}</h3>
          <div class="font-mono text-[0.76rem] text-amber-light mb-3">@amorfati_mc</div>
          <p class="text-mist text-[0.9rem]">{{ t('community.socialBody') }}</p>
        </ChronicleFrame>

        <ChronicleFrame tag="article" ornate>
          <h3 class="text-[1.04rem] font-semibold text-ivory mb-1">{{ t('community.voteTitle') }}</h3>
          <div class="font-mono text-[0.76rem] text-amber-light mb-3">minecraft-mp.com/server-s368381</div>
          <p class="text-mist text-[0.9rem]">{{ t('community.voteBody') }}</p>
        </ChronicleFrame>
      </div>

      <div class="community-rules grid md:grid-cols-2 gap-5">
        <ChronicleFrame tag="article" ornate>
          <h3 class="text-[1.05rem] font-semibold text-ivory mb-3">{{ t('community.rulesTitle') }}</h3>
          <ul class="clean-list text-[0.9rem]">
            <li>{{ t('community.rule1') }}</li>
            <li v-html="t('community.rule2Html')" />
            <li>{{ t('community.rule3') }}</li>
          </ul>
        </ChronicleFrame>

        <ChronicleFrame tag="article" ornate>
          <h3 class="text-[1.05rem] font-semibold text-ivory mb-3">{{ t('community.bugTitle') }}</h3>
          <p class="text-mist text-[0.9rem] mb-5">{{ t('community.bugBody') }}</p>
          <NuxtLink to="/wiki#11-troubleshooting" class="btn-slate font-semibold">
            <span>{{ t('community.bugCta') }}</span>
            <NavIcon name="arrow-right" :size="15" />
          </NuxtLink>
        </ChronicleFrame>
      </div>

      <CommunityModRequestsSection />
    </div>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
const { assetUrl } = useAssetUrl()

useHead({ title: 'Community & Official Links: AMORFATI' })

const communityRootRef = ref<HTMLElement | null>(null)
useChronicleMotion(communityRootRef, ({ revealOnScroll }) => {
  revealOnScroll('.community-channels', '.community-channels article', { y: 18, duration: 0.58, stagger: 0.08 })
  revealOnScroll('.community-rules', '.community-rules article', { y: 18, duration: 0.58, stagger: 0.08 })
})
</script>

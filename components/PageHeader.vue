<template>
  <header class="subpage-header">
    <div
      v-if="bgImage"
      class="subpage-bg"
      :style="{ backgroundImage: `url(${bgImage})` }"
      aria-hidden="true"
    />
    <div class="subpage-scrim" aria-hidden="true" />
    <div class="relative z-10 w-[min(1180px,calc(100%-40px))] mx-auto">
      <nav class="flex flex-wrap items-center gap-2 text-[0.82rem] text-muted mb-3" aria-label="Breadcrumb">
        <NuxtLink to="/" class="text-mist hover:text-amber-light font-semibold">{{ t('common.home') }}</NuxtLink>
        <NavIcon name="chevron-right" :size="13" class="text-muted/70" />
        <NuxtLink v-if="parentTo && parentLabel" :to="parentTo" class="text-mist hover:text-amber-light font-semibold">
          {{ parentLabel }}
        </NuxtLink>
        <NavIcon v-if="parentTo && parentLabel" name="chevron-right" :size="13" class="text-muted/70" />
        <span class="text-ivory font-semibold">{{ crumb }}</span>
      </nav>

      <div v-if="eyebrow" class="chronicle-eyebrow mb-2.5">{{ eyebrow }}</div>

      <h1 class="font-display-gold font-semibold tracking-[0.07em] uppercase leading-[1.12] text-[clamp(1.75rem,1.2rem+2.2vw,2.65rem)]">
        {{ title }}
      </h1>

      <p v-if="leadHtml" class="mt-3 max-w-[660px] text-[1rem] text-mist leading-relaxed" v-html="leadHtml" />
      <p v-else-if="lead" class="mt-3 max-w-[660px] text-[1rem] text-mist leading-relaxed">
        {{ lead }}
      </p>

      <div v-if="$slots.actions" class="mt-5 flex flex-wrap gap-3">
        <slot name="actions" />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
defineProps<{
  crumb: string
  title: string
  lead?: string
  leadHtml?: string
  eyebrow?: string
  parentTo?: string
  parentLabel?: string
  bgImage?: string
}>()

const { t } = useI18n()
</script>

<style scoped>
.subpage-header {
  position: relative;
  overflow: hidden;
  padding-top: calc(var(--nav-h-top) + 34px);
  padding-bottom: 36px;
  border-bottom: 1px solid rgba(212, 175, 55, 0.2);
  background: linear-gradient(180deg, #091322 0%, #070D17 100%);
}
.subpage-bg {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  opacity: 0.22;
}
.subpage-scrim {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 20% 20%, rgba(29, 58, 79, 0.28), transparent 62%),
    linear-gradient(180deg, rgba(7, 13, 23, 0.52) 0%, rgba(7, 13, 23, 0.94) 100%);
}
@media (max-width: 720px) {
  .subpage-header {
    padding-top: calc(64px + 26px);
    padding-bottom: 28px;
  }
}
</style>

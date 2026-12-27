<template>
  <div class="min-h-dvh flex flex-col bg-abyss text-ivory">
    <a href="#main-content" class="skip-link">{{ t('nav.skipToContent') }}</a>
    <SiteHeader />
    <main id="main-content" class="flex-1">
      <slot />
    </main>
    <SiteFooter />
    <CopyToast />
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
</script>

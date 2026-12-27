<template>
  <footer class="mt-20 border-t border-[rgba(212,175,55,0.24)] bg-[#050A12] text-muted text-[0.84rem]">
    <div class="w-[min(1240px,calc(100%-40px))] mx-auto py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div>
        <div class="flex items-center gap-2.5">
          <img
            :src="assetUrl('assets/img/amorfati-logo.webp')"
            :alt="t('nav.logoAlt')"
            width="28"
            height="24"
            loading="lazy"
            decoding="async"
            class="object-contain opacity-90"
          />
          <span class="font-display-gold font-semibold tracking-[0.1em] text-sm">
            AMORFATI: A SONG OF TIDE AND AMBER
          </span>
        </div>
        <div class="mt-2 text-muted">
          Holoclub Studios &copy; 2020–2026 &middot;
          Java: <code>amorfati.raznar.net</code> (1.21.11–26.4) &middot;
          Bedrock: <code>amorfati.raznar.net</code> {{ t('footer.portLabel') }} <code>19132</code> (latest)
        </div>
      </div>

      <nav class="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer navigation">
        <NuxtLink to="/wiki" class="text-mist hover:text-amber-light">{{ t('footer.wiki') }}</NuxtLink>
        <NuxtLink to="/wiki/enchantments" class="text-mist hover:text-amber-light">{{ t('footer.enchantments') }}</NuxtLink>
        <NuxtLink to="/wiki/datapacks" class="text-mist hover:text-amber-light">{{ t('footer.datapacks') }}</NuxtLink>
        <NuxtLink to="/wiki/mobs" class="text-mist hover:text-amber-light">{{ t('footer.mobs') }}</NuxtLink>
        <NuxtLink to="/wiki#downloads-resourcepack" class="text-mist hover:text-amber-light">{{ t('footer.resourcePack') }}</NuxtLink>
        <a href="https://linktr.ee/amorfatimc" target="_blank" rel="noopener" class="text-mist hover:text-amber-light">linktr.ee/amorfatimc</a>
        <a href="https://minecraft-mp.com/server-s368381" target="_blank" rel="noopener" class="text-mist hover:text-amber-light">{{ t('footer.vote') }}</a>
      </nav>
    </div>
  </footer>
</template>

<script setup lang="ts">
const { t } = useI18n()
const { assetUrl } = useAssetUrl()
</script>

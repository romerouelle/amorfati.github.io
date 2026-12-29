<template>
  <footer class="mt-20 border-t border-[rgba(212,175,55,0.24)] bg-[#050A12] text-muted text-[0.84rem]">
    <div class="w-[min(1240px,calc(100%-40px))] mx-auto py-12 space-y-10">
      <!-- Row 1: Brand + Quick IP Pill + Verified Community Icon Buttons -->
      <div class="flex flex-wrap items-center justify-between gap-5 pb-8 border-b border-[rgba(148,174,200,0.12)]">
        <div class="flex items-center gap-3 min-w-0">
          <div class="footer-emblem-ring shrink-0" aria-hidden="true">
            <img
              :src="assetUrl('assets/img/amorfati-logo.webp')"
              :alt="t('nav.logoAlt')"
              width="28"
              height="24"
              loading="lazy"
              decoding="async"
              class="object-contain"
            />
          </div>
          <div class="min-w-0">
            <div class="font-display-gold font-semibold tracking-[0.1em] text-[0.98rem] leading-tight">
              AMORFATI
            </div>
            <div class="font-display tracking-[0.04em] text-[0.76rem] text-muted leading-tight mt-0.5">
              A Song of Tide and Amber
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            class="btn-amber footer-ip-pill"
            :aria-label="copiedQuick ? (isEn ? 'Copied' : 'Tersalin') : t('guide.copyJava')"
            :title="copiedQuick ? (isEn ? 'Copied' : 'Tersalin') : t('guide.copyJava')"
            @click="copyQuickIp"
          >
            <NavIcon :name="copiedQuick ? 'check' : 'copy'" :size="15" :stroke-width="2" />
            <span class="font-mono text-[0.8rem] tracking-tight">amorfati.raznar.net</span>
          </button>

          <a
            href="https://discord.gg/77kP8GaXYb"
            target="_blank"
            rel="noopener"
            class="btn-bevel-icon footer-social-btn"
            aria-label="Discord AMORFATI"
            title="Discord AMORFATI"
          >
            <NavIcon name="discord" :size="16" />
          </a>
          <a
            href="https://linktr.ee/amorfatimc"
            target="_blank"
            rel="noopener"
            class="btn-bevel-icon footer-social-btn"
            aria-label="Linktree AMORFATI"
            title="Linktree AMORFATI"
          >
            <NavIcon name="linktree" :size="16" />
          </a>
          <a
            href="https://minecraft-mp.com/server-s368381"
            target="_blank"
            rel="noopener"
            class="btn-bevel-icon footer-social-btn"
            aria-label="Vote AMORFATI"
            :title="t('footer.vote')"
          >
            <NavIcon name="vote" :size="16" />
          </a>
        </div>
      </div>

      <!-- Row 2: 4-Column Structured Grid (Existing Routes & Links Only) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] gap-8 lg:gap-10">
        <!-- Col 1: Server Summary -->
        <div>
          <p class="text-[0.86rem] leading-relaxed text-mist max-w-[380px]">
            {{ t('home.subtitle').replace(' — ', ': ') }}
          </p>
        </div>

        <!-- Col 2: Wiki -->
        <nav aria-label="Footer Wiki navigation">
          <div class="footer-col-heading">{{ t('footer.wiki') }}</div>
          <ul class="footer-col-list">
            <li><NuxtLink to="/wiki" class="footer-link">{{ t('footer.wiki') }}</NuxtLink></li>
            <li><NuxtLink to="/wiki/enchantments" class="footer-link">{{ t('footer.enchantments') }}</NuxtLink></li>
            <li><NuxtLink to="/wiki/datapacks" class="footer-link">{{ t('footer.datapacks') }}</NuxtLink></li>
            <li><NuxtLink to="/wiki/mobs" class="footer-link">{{ t('footer.mobs') }}</NuxtLink></li>
            <li><NuxtLink to="/wiki#downloads-resourcepack" class="footer-link">{{ t('footer.resourcePack') }}</NuxtLink></li>
          </ul>
        </nav>

        <!-- Col 3: Server / Navigation -->
        <nav aria-label="Footer server navigation">
          <div class="footer-col-heading">Server</div>
          <ul class="footer-col-list">
            <li><NuxtLink to="/guide" class="footer-link">{{ t('nav.guide') }}</NuxtLink></li>
            <li><NuxtLink to="/features" class="footer-link">{{ t('nav.features') }}</NuxtLink></li>
            <li><NuxtLink to="/leaderboard" class="footer-link">{{ t('nav.leaderboard') }}</NuxtLink></li>
            <li><NuxtLink to="/updates" class="footer-link">{{ t('nav.updates') }}</NuxtLink></li>
            <li><NuxtLink to="/about" class="footer-link">{{ t('nav.about') }}</NuxtLink></li>
          </ul>
        </nav>

        <!-- Col 4: Community (Verified External Links Only) -->
        <nav aria-label="Footer community navigation">
          <div class="footer-col-heading">{{ t('nav.community') }}</div>
          <ul class="footer-col-list">
            <li><NuxtLink to="/community" class="footer-link">{{ t('nav.community') }}</NuxtLink></li>
            <li><NuxtLink to="/gallery" class="footer-link">{{ t('nav.gallery') }}</NuxtLink></li>
            <li><a href="https://discord.gg/77kP8GaXYb" target="_blank" rel="noopener" class="footer-link">Discord</a></li>
            <li><a href="https://linktr.ee/amorfatimc" target="_blank" rel="noopener" class="footer-link">linktr.ee/amorfatimc</a></li>
            <li><a href="https://minecraft-mp.com/server-s368381" target="_blank" rel="noopener" class="footer-link">{{ t('footer.vote') }}</a></li>
          </ul>
        </nav>
      </div>

      <!-- Row 3: Copyright + Mojang Disclaimer -->
      <div class="pt-6 border-t border-[rgba(148,174,200,0.12)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[0.78rem] text-muted">
        <div>Holoclub Studios &copy; 2020–2026</div>
        <div class="sm:text-right">Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.</div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
const { t, isEn } = useI18n()
const { assetUrl } = useAssetUrl()
const { copyByKey } = useToast()

const copiedQuick = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null

async function copyQuickIp() {
  await copyByKey('amorfati.raznar.net', 'toast.javaCopied')
  copiedQuick.value = true
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    copiedQuick.value = false
  }, 1600)
}
</script>

<style scoped>
.footer-emblem-ring {
  width: 40px;
  height: 40px;
  border-radius: 9999px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(212, 175, 55, 0.48);
  background: var(--bg-navy);
  box-shadow: inset 0 0 0 2px rgba(7, 13, 23, 0.85);
}
.footer-ip-pill {
  min-height: 38px;
  padding: 0 14px;
  font-size: 0.8rem;
}
.footer-social-btn {
  width: 38px;
  height: 38px;
}
.footer-col-heading {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--gold-light);
  margin-bottom: 14px;
}
.footer-col-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 10px;
}
.footer-link {
  color: var(--text-secondary);
  font-size: 0.87rem;
  font-weight: 500;
  transition: color 150ms var(--ease-tide);
}
.footer-link:hover {
  color: var(--gold-light);
}
</style>

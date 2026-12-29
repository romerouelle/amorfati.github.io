<template>
  <header
    class="site-header"
    :class="{ 'is-scrolled': isScrolled, 'is-hero-page': isHome }"
  >
    <div class="site-header-inner">
      <!-- Brand (Left) — LOCKED Cinzel display font -->
      <NuxtLink to="/" class="brand-link" @click="closeDrawer(false)">
        <img
          :src="assetUrl('assets/img/amorfati-mc.webp')"
          :alt="t('nav.logoAlt')"
          width="36"
          height="36"
          decoding="async"
          class="brand-logo"
        />
        <span class="brand-wordmark font-display-gold">AMORFATI</span>
      </NuxtLink>

      <!-- Desktop Navigation (Center) — clean typography, zero heavy boxes -->
      <nav class="desktop-nav" :aria-label="t('nav.aria')">
        <ul class="desktop-nav-list">
          <li v-for="item in navItems" :key="item.id">
            <NuxtLink
              :to="item.to"
              class="nav-link"
              :class="{ 'is-active': isActive(item.to) }"
              :aria-current="isActive(item.to) ? 'page' : undefined"
            >
              <span>{{ t(item.key) }}</span>
              <span class="nav-pip" aria-hidden="true" />
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <!-- Utilities (Right) — minimal segmented ID/EN + burnished amber CTA -->
      <div class="header-actions">
        <div
          class="lang-segmented"
          role="group"
          :aria-label="t('nav.langSwitcherAria')"
        >
          <button
            type="button"
            class="lang-seg-btn"
            :class="{ active: lang === 'id' }"
            :aria-pressed="lang === 'id'"
            aria-label="Bahasa Indonesia"
            @click="switchLang('id')"
          >
            ID
          </button>
          <button
            type="button"
            class="lang-seg-btn"
            :class="{ active: lang === 'en' }"
            :aria-pressed="lang === 'en'"
            aria-label="English"
            @click="switchLang('en')"
          >
            EN
          </button>
        </div>

        <NuxtLink to="/guide#join-steps" class="header-cta">
          {{ t('nav.join') }}
        </NuxtLink>

        <button
          ref="burgerRef"
          type="button"
          class="burger-btn"
          :aria-expanded="drawerOpen ? 'true' : 'false'"
          aria-controls="mobile-nav-drawer"
          :aria-label="t('nav.menuAria')"
          @click="drawerOpen = !drawerOpen"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <template v-if="!drawerOpen">
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="20" y2="17" />
            </template>
            <template v-else>
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </template>
          </svg>
          <span class="burger-label">{{ t('nav.menuLabel') }}</span>
        </button>
      </div>
    </div>
  </header>

  <!-- Mobile Slide-Over Drawer -->
  <Transition name="drawer-fade">
    <div
      v-if="drawerOpen"
      id="mobile-nav-drawer"
      class="drawer-backdrop"
      @click.self="closeDrawer(true)"
    >
      <aside
        class="drawer-panel"
        role="dialog"
        aria-modal="true"
        :aria-label="t('nav.aria')"
      >
        <div class="drawer-head">
          <div class="flex items-center gap-2.5">
            <img
              :src="assetUrl('assets/img/amorfati-mc.webp')"
              :alt="t('nav.logoAlt')"
              width="32"
              height="32"
              loading="lazy"
              decoding="async"
              class="drawer-logo object-contain"
            />
            <span class="font-display-gold font-semibold tracking-[0.08em] text-sm">AMORFATI</span>
          </div>
          <button
            ref="drawerCloseRef"
            type="button"
            class="drawer-close-btn"
            :aria-label="t('nav.menuAria')"
            @click="closeDrawer(true)"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </svg>
          </button>
        </div>

        <nav class="drawer-nav" :aria-label="t('nav.aria')">
          <NuxtLink
            v-for="item in navItems"
            :key="item.id"
            :to="item.to"
            class="drawer-link"
            :class="{ 'is-active': isActive(item.to) }"
            :aria-current="isActive(item.to) ? 'page' : undefined"
            @click="closeDrawer(false)"
          >
            <span>{{ t(item.key) }}</span>
            <span v-if="isActive(item.to)" class="drawer-diamond" aria-hidden="true" />
          </NuxtLink>
        </nav>

        <div class="drawer-foot">
          <div class="flex items-center justify-between gap-3 py-3 border-t border-[rgba(212,175,55,0.18)]">
            <span class="text-sm text-mist">{{ t('nav.language') }}</span>
            <div class="lang-segmented" role="group" :aria-label="t('nav.langSwitcherAria')">
              <button
                type="button"
                class="lang-seg-btn is-touch"
                :class="{ active: lang === 'id' }"
                :aria-pressed="lang === 'id'"
                @click="switchLang('id')"
              >
                ID
              </button>
              <button
                type="button"
                class="lang-seg-btn is-touch"
                :class="{ active: lang === 'en' }"
                :aria-pressed="lang === 'en'"
                @click="switchLang('en')"
              >
                EN
              </button>
            </div>
          </div>

          <NuxtLink to="/guide#join-steps" class="btn-amber w-full mt-2" @click="closeDrawer(false)">
            {{ t('nav.join') }}
          </NuxtLink>
        </div>
      </aside>
    </div>
  </Transition>
</template>

<script setup lang="ts">
const route = useRoute()
const { lang, setLang, t } = useI18n()
const { showToast } = useToast()
const { assetUrl } = useAssetUrl()

const isScrolled = ref(false)
const drawerOpen = ref(false)
const burgerRef = ref<HTMLButtonElement | null>(null)
const drawerCloseRef = ref<HTMLButtonElement | null>(null)

const isHome = computed(() => route.path === '/' || route.path === '')

const navItems = [
  { id: 'home', to: '/', key: 'nav.home' },
  { id: 'wiki', to: '/wiki', key: 'nav.wiki' },
  { id: 'guide', to: '/guide', key: 'nav.guide' },
  { id: 'features', to: '/features', key: 'nav.features' },
  { id: 'leaderboard', to: '/leaderboard', key: 'nav.leaderboard' },
  { id: 'gallery', to: '/gallery', key: 'nav.gallery' },
  { id: 'community', to: '/community', key: 'nav.community' },
  { id: 'updates', to: '/updates', key: 'nav.updates' },
  { id: 'about', to: '/about', key: 'nav.about' }
]

function isActive(to: string): boolean {
  if (to === '/') return route.path === '/' || route.path === ''
  return route.path === to || route.path.startsWith(`${to}/`)
}

function switchLang(code: 'id' | 'en') {
  if (lang.value === code) return
  setLang(code)
  showToast(t('toast.langSwitched'))
}

function closeDrawer(restoreFocus: boolean) {
  drawerOpen.value = false
  if (restoreFocus) {
    nextTick(() => burgerRef.value?.focus())
  }
}

function onScroll() {
  const y = window.scrollY || 0
  isScrolled.value = y > 24
}

function onKeydown(ev: KeyboardEvent) {
  if (ev.key === 'Escape' && drawerOpen.value) {
    closeDrawer(true)
  }
}

watch(drawerOpen, (open) => {
  if (!import.meta.client) return
  document.body.style.overflow = open ? 'hidden' : ''
  if (open) {
    nextTick(() => drawerCloseRef.value?.focus())
  }
})

watch(() => route.fullPath, () => {
  drawerOpen.value = false
})

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('keydown', onKeydown)
    document.body.style.overflow = ''
  }
})
</script>

<style scoped>
.site-header {
  position: fixed;
  top: 0;
  inset-inline: 0;
  z-index: 70;
  height: var(--nav-h-top);
  background: linear-gradient(180deg, rgba(7, 13, 23, 0.78) 0%, rgba(7, 13, 23, 0.18) 100%);
  border-bottom: 1px solid rgba(212, 175, 55, 0.08);
  transition:
    height 260ms var(--ease-tide),
    background-color 260ms var(--ease-tide),
    border-color 260ms var(--ease-tide),
    box-shadow 260ms var(--ease-tide),
    backdrop-filter 260ms var(--ease-tide);
}

.site-header:not(.is-hero-page) {
  background: rgba(7, 13, 23, 0.72);
  backdrop-filter: blur(10px);
  border-bottom-color: rgba(212, 175, 55, 0.14);
}

.site-header.is-scrolled {
  height: var(--nav-h-scrolled);
  background: rgba(7, 13, 23, 0.88);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom-color: rgba(212, 175, 55, 0.24);
  box-shadow: 0 12px 32px rgba(2, 6, 14, 0.52);
}

.site-header-inner {
  width: min(1240px, calc(100% - 32px));
  height: 100%;
  margin-inline: auto;
  display: grid;
  grid-template-columns: minmax(max-content, 1fr) auto minmax(max-content, 1fr);
  align-items: center;
  gap: 16px;
}

.brand-link {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  flex-shrink: 0;
  justify-self: start;
  color: var(--text-primary);
}
.brand-logo {
  width: 36px;
  height: 36px;
  object-fit: contain;
  filter: drop-shadow(0 0 1px rgba(255, 243, 196, 0.45));
}
.drawer-logo {
  width: 32px;
  height: 32px;
  filter: drop-shadow(0 0 1px rgba(255, 243, 196, 0.45));
}
.brand-wordmark {
  font-size: 1.06rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  line-height: 1;
}

.desktop-nav {
  display: flex;
  align-items: center;
}
.desktop-nav-list {
  display: flex;
  align-items: center;
  gap: 4px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.nav-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  padding: 10px 13px;
  font-size: 0.875rem;
  font-weight: 500;
  letter-spacing: 0.015em;
  color: rgba(244, 239, 230, 0.76);
  white-space: nowrap;
  transition: color 180ms var(--ease-tide);
}
.nav-link:hover {
  color: var(--text-primary);
}
.nav-link.is-active {
  color: var(--gold-light);
}

.nav-pip {
  position: absolute;
  left: 50%;
  bottom: 2px;
  width: 0;
  height: 1px;
  transform: translateX(-50%);
  background: linear-gradient(90deg, transparent, var(--gold-light), transparent);
  transition: width 220ms var(--ease-tide);
}
.nav-link:hover .nav-pip {
  width: 55%;
}
.nav-link.is-active .nav-pip {
  width: 72%;
  height: 1.5px;
  background: linear-gradient(90deg, transparent, var(--gold-primary), transparent);
}
.nav-link.is-active .nav-pip::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 50%;
  width: 4px;
  height: 4px;
  transform: translate(-50%, -50%) rotate(45deg);
  background: var(--gold-light);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-shrink: 0;
  justify-self: end;
}

/* Segmented ID / EN Toggle — minimal, zero nested boxes */
.lang-segmented {
  position: relative;
  display: inline-flex;
  align-items: center;
  border-radius: 3px;
  background: rgba(14, 27, 43, 0.6);
  border: 1px solid rgba(212, 175, 55, 0.2);
  padding: 2px;
}
.lang-seg-btn {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.06em;
  min-width: 32px;
  min-height: 28px;
  padding: 0 8px;
  border-radius: 2px;
  cursor: pointer;
  transition: color 150ms var(--ease-tide), background-color 150ms var(--ease-tide);
}
.lang-seg-btn.is-touch {
  min-width: 44px;
  min-height: 38px;
}
.lang-seg-btn:hover {
  color: var(--text-primary);
}
.lang-seg-btn.active {
  color: var(--gold-light);
  background: rgba(212, 175, 55, 0.16);
}

/* Header CTA — Tactile Bevel Dark Navy + Gold Accent */
.header-cta {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 38px;
  padding: 0 16px;
  border-radius: 5px;
  border: 1.5px solid color-mix(in srgb, var(--gold-primary) 36%, rgba(5, 8, 15, 0.92));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.12),
    inset 0 -2px 0 rgba(0, 0, 0, 0.45),
    0 3px 10px rgba(2, 6, 14, 0.42);
  background: var(--bg-raised);
  color: var(--gold-light);
  font-size: 0.84rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  white-space: nowrap;
  overflow: hidden;
  transition: filter 150ms var(--ease-tide), border-color 150ms var(--ease-tide), color 150ms var(--ease-tide), transform 90ms var(--ease-tide), box-shadow 120ms var(--ease-tide);
}
.header-cta:hover {
  filter: brightness(1.08);
  border-color: var(--gold-light);
  color: var(--gold-bright);
}
.header-cta:active {
  transform: translateY(1.5px);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.08),
    inset 0 -1px 0 rgba(0, 0, 0, 0.45);
}

.burger-btn {
  display: none;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 44px;
  min-height: 44px;
  padding: 0 12px;
  border-radius: 5px;
  border: 1.5px solid color-mix(in srgb, var(--gold-primary) 28%, rgba(5, 8, 15, 0.92));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.12),
    inset 0 -2px 0 rgba(0, 0, 0, 0.45);
  background: var(--bg-raised);
  color: var(--text-primary);
  font-size: 0.82rem;
  font-weight: 500;
  cursor: pointer;
}
.burger-btn:active {
  transform: translateY(1.5px);
}
.burger-label {
  display: inline;
}

/* Mobile Slide-Over Drawer */
.drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(3, 7, 14, 0.76);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: flex-end;
}
.drawer-panel {
  width: min(86vw, 330px);
  height: 100dvh;
  background: #08101C;
  border-left: 1px solid rgba(212, 175, 55, 0.28);
  display: flex;
  flex-direction: column;
  padding: 18px 20px 24px;
  overflow-y: auto;
  box-shadow: -16px 0 40px rgba(0, 0, 0, 0.6);
}
.drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(212, 175, 55, 0.16);
}
.drawer-close-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  min-height: 44px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.24);
  background: rgba(14, 27, 43, 0.65);
  color: var(--text-primary);
  cursor: pointer;
}
.drawer-nav {
  display: grid;
  gap: 2px;
  padding: 16px 0;
  flex: 1;
}
.drawer-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 46px;
  padding: 0 14px;
  border-radius: 3px;
  color: var(--text-secondary);
  font-size: 0.98rem;
  font-weight: 500;
  transition: background-color 150ms var(--ease-tide), color 150ms var(--ease-tide);
}
.drawer-link:hover {
  color: var(--text-primary);
  background: rgba(255, 255, 255, 0.04);
}
.drawer-link.is-active {
  color: var(--gold-light);
  background: rgba(212, 175, 55, 0.1);
  border-left: 2px solid var(--gold-primary);
}
.drawer-diamond {
  width: 6px;
  height: 6px;
  transform: rotate(45deg);
  background: var(--gold-light);
}
.drawer-foot {
  margin-top: auto;
}

.drawer-fade-enter-active,
.drawer-fade-leave-active {
  transition: opacity 220ms var(--ease-tide);
}
.drawer-fade-enter-active .drawer-panel,
.drawer-fade-leave-active .drawer-panel {
  transition: transform 260ms var(--ease-tide);
}
.drawer-fade-enter-from,
.drawer-fade-leave-to {
  opacity: 0;
}
.drawer-fade-enter-from .drawer-panel,
.drawer-fade-leave-to .drawer-panel {
  transform: translateX(100%);
}

@media (max-width: 1320px) {
  .site-header-inner {
    gap: 10px;
  }
  .nav-link {
    padding: 10px 8px;
  }
  .header-actions {
    gap: 10px;
  }
}

@media (max-width: 1280px) {
  .site-header-inner {
    display: flex;
    justify-content: space-between;
  }
  .desktop-nav {
    display: none;
  }
  .burger-btn {
    display: inline-flex;
  }
}

@media (max-width: 720px) {
  .site-header {
    height: 64px;
  }
  .site-header.is-scrolled {
    height: 60px;
  }
  .header-cta {
    display: none;
  }
  .header-actions {
    gap: 8px;
  }
  .lang-seg-btn {
    min-width: 34px;
    min-height: 36px;
  }
}

@media (max-width: 390px) {
  .burger-label {
    display: none;
  }
}
</style>

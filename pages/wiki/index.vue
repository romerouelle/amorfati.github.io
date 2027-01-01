<template>
  <div class="wiki-shell">
    <div class="w-[min(1380px,calc(100%-32px))] mx-auto pt-24 pb-16">
      <!-- Top Toolbar -->
      <div class="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-[rgba(212,175,55,0.2)]">
        <div class="flex items-center gap-3 min-w-0">
          <button
            ref="drawerBtnRef"
            type="button"
            class="lg:hidden btn-slate !min-h-[44px] !px-3.5 text-[0.84rem] font-semibold"
            :aria-expanded="sidebarOpen ? 'true' : 'false'"
            aria-controls="wiki-sidebar-drawer"
            @click="sidebarOpen = !sidebarOpen"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
            <span>{{ t('wiki.categoriesBtn') }}</span>
          </button>

          <nav class="flex flex-wrap items-center gap-2 text-[0.82rem] text-muted min-w-0" aria-label="Breadcrumb">
            <NuxtLink to="/" class="inline-flex items-center gap-1 font-semibold text-mist hover:text-amber-light transition-colors">
              {{ t('common.home') }}
            </NuxtLink>
            <NavIcon name="chevron-right" :size="13" class="text-muted/70" />
            <button
              type="button"
              class="font-semibold text-ivory hover:text-amber-light transition-colors cursor-pointer bg-transparent border-0 p-0"
              @click="selectSection('01-getting-started')"
            >
              Wiki
            </button>
            <template v-if="activeBreadcrumbLabel">
              <NavIcon name="chevron-right" :size="13" class="text-muted/70" />
              <span class="text-amber-light font-semibold truncate max-w-[260px]">{{ activeBreadcrumbLabel }}</span>
            </template>
          </nav>
        </div>

        <button type="button" class="wiki-search-btn" @click="openSearch">
          <span class="flex items-center gap-2">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span>{{ t('wiki.searchLabel') }}</span>
          </span>
          <span class="kbd">Ctrl+K</span>
        </button>
      </div>

      <!-- Mobile Sidebar Backdrop -->
      <Transition name="fade-fast">
        <div
          v-if="sidebarOpen"
          class="fixed inset-0 z-[70] bg-[rgba(3,7,14,0.72)] backdrop-blur-sm lg:hidden"
          aria-hidden="true"
          @click="closeSidebar"
        />
      </Transition>

      <!-- 3-Column Documentation Layout (Sidebar | Content | TOC) -->
      <div class="grid lg:grid-cols-[276px_minmax(0,1fr)] xl:grid-cols-[276px_minmax(0,1fr)_210px] gap-7 items-start">
        <!-- Sidebar (Sticky desktop / Slide-over mobile) -->
        <aside
          id="wiki-sidebar-drawer"
          class="wiki-sidebar chronicle-panel p-4"
          :class="{ 'is-open': sidebarOpen }"
          :aria-label="t('wiki.sidebarAria')"
        >
          <div class="flex items-center justify-between lg:hidden pb-3 mb-3 border-b border-[rgba(212,175,55,0.2)]">
            <span class="font-display text-[0.95rem] font-semibold text-amber-light tracking-[0.06em]">WIKI MENU</span>
            <button
              type="button"
              class="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[3px] border border-[rgba(212,175,55,0.24)] text-ivory hover:border-amber-light cursor-pointer bg-transparent"
              :aria-label="isEn ? 'Close menu' : 'Tutup menu'"
              @click="closeSidebar"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div class="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-amber-light px-2 pb-2">
            {{ t('wiki.groupEncyclopedia') }}
          </div>
          <ul class="grid gap-0.5 mb-5">
            <li v-for="ch in WIKI_CHAPTERS" :key="ch.id">
              <button
                type="button"
                class="wiki-nav-btn"
                :class="{ active: activeChapter?.id === ch.id }"
                :aria-current="activeChapter?.id === ch.id ? 'page' : undefined"
                @click="selectSection(ch.members[0])"
              >
                <span class="font-mono text-[0.7rem] text-amber-light/90 w-5 shrink-0">{{ ch.num }}</span>
                <span class="wiki-nav-icon shrink-0" aria-hidden="true" v-html="getIconSvg(ch.icon)" />
                <span class="truncate">{{ t(ch.labelKey) }}</span>
              </button>
            </li>
          </ul>

          <div class="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-amber-light px-2 pb-2">
            {{ t('wiki.groupDownloads') }}
          </div>
          <ul class="grid gap-0.5 mb-5">
            <li v-for="link in SIDEBAR_CATALOG_LINKS" :key="link.id">
              <NuxtLink v-if="link.to" :to="link.to" class="wiki-nav-btn font-semibold" :class="link.toneClass">
                <span class="font-mono text-[0.7rem] w-5 shrink-0" :class="link.toneClass">{{ link.code }}</span>
                <span class="wiki-nav-icon shrink-0" aria-hidden="true" v-html="getIconSvg(link.icon)" />
                <span class="truncate">{{ t(link.labelKey) }}</span>
              </NuxtLink>
              <button
                v-else
                type="button"
                class="wiki-nav-btn font-semibold"
                :class="{ active: activeId === link.sectionId }"
                :aria-current="activeId === link.sectionId ? 'page' : undefined"
                @click="selectSection(link.sectionId!)"
              >
                <span class="font-mono text-[0.7rem] text-amber-light/90 w-5 shrink-0">{{ link.code }}</span>
                <span class="wiki-nav-icon shrink-0" aria-hidden="true" v-html="getIconSvg(link.icon)" />
                <span class="truncate">{{ t(link.labelKey) }}</span>
              </button>
            </li>
          </ul>

          <!-- Sidebar Server Metadata -->
          <div class="border-t border-[rgba(212,175,55,0.18)] pt-3.5 px-2 grid gap-1.5 text-[0.76rem] text-mist">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-ivory">Java:</strong>
              <code class="text-[0.72rem] text-amber-light">{{ serverMeta.ip }}</code>
            </div>
            <div class="flex items-center justify-between gap-2">
              <strong class="text-ivory">Bedrock:</strong>
              <code class="text-[0.72rem] text-amber-light">{{ serverMeta.bedrockIp || 'amorfati.raznar.net' }}</code>
            </div>
            <div class="flex items-center justify-between gap-2">
              <strong class="text-ivory">{{ t('wiki.bedrockPortLabel') }}:</strong>
              <code class="text-[0.72rem] text-amber-light">{{ serverMeta.bedrockPort }}</code>
            </div>
            <div class="flex items-center justify-between gap-2">
              <strong class="text-ivory">{{ t('wiki.wikiVersionLabel') }}:</strong>
              <span class="font-mono text-[0.72rem] text-tide-mist">v{{ wikiMeta.version }} ({{ wikiMeta.chronicle }})</span>
            </div>
          </div>
        </aside>

        <!-- Main Article Body -->
        <article class="min-w-0 grid gap-6">
          <!-- Chapter Sub-Tabs (when active merged chapter has multiple member sections) -->
          <nav
            v-if="activeChapter && activeChapter.members.length > 1"
            class="flex flex-wrap items-center gap-2 p-1.5 rounded-[4px] border border-[rgba(212,175,55,0.22)] bg-[rgba(7,13,23,0.78)]"
            :aria-label="t(activeChapter.labelKey)"
          >
            <template v-for="memberId in activeChapter.members" :key="memberId">
              <NuxtLink
                v-if="memberId === 'guidebook-v2'"
                to="/guide"
                class="wiki-tab-btn"
              >
                {{ getSubtabLabel(memberId) }}
              </NuxtLink>
              <button
                v-else
                type="button"
                class="wiki-tab-btn"
                :class="{ active: activeId === memberId }"
                :aria-current="activeId === memberId ? 'page' : undefined"
                @click="selectSection(memberId)"
              >
                {{ getSubtabLabel(memberId) }}
              </button>
            </template>
          </nav>

          <!-- ===== RESOURCE PACK DOWNLOADS ===== -->
          <template v-if="activeId === 'downloads-resourcepack'">
            <ChronicleFrame ornate accent-left>
              <div class="flex flex-wrap items-center gap-2.5 mb-2">
                <span class="font-mono text-[0.74rem] text-amber-light tracking-[0.14em] uppercase">
                  Resource Pack v{{ rp.version }}
                </span>
                <span class="status-dot status-ok">{{ statusInfo('AVAILABLE').label }}</span>
              </div>
              <h1 class="font-display-gold text-[clamp(1.55rem,1.15rem+1.6vw,2.2rem)] font-semibold leading-tight">
                {{ t('wiki.rpTitle') }}
              </h1>
              <p class="text-mist mt-2.5 text-[0.94rem] leading-relaxed">{{ t('wiki.rpSub') }}</p>
            </ChronicleFrame>

            <ChronicleFrame ornate accent-left padding-class="p-5">
              <div class="text-amber-light font-semibold mb-1.5">{{ t('wiki.rpPolicyTitle') }}</div>
              <p class="text-[0.9rem] text-mist leading-relaxed">{{ rp.autoUpdateNote }}</p>
            </ChronicleFrame>

            <section id="unduhan-pack" class="wiki-anchor grid gap-4">
              <h2 class="sec-h2">{{ t('wiki.rpHeading1', { date: rp.updatedAt }) }}</h2>
              <div class="grid md:grid-cols-2 gap-5">
                <ChronicleFrame
                  v-for="pkg in rpPackages"
                  :key="pkg.id || pkg.name"
                  ornate
                  padding-class="p-5 flex flex-col gap-3.5 min-w-0 max-w-full h-full"
                >
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="font-mono text-[0.72rem] text-amber-light uppercase tracking-[0.12em]">v{{ pkg.version }}</span>
                    <span class="status-dot" :class="statusToneClass(statusInfo(pkg.status).tone)">{{ statusInfo(pkg.status).label }}</span>
                  </div>
                  <div class="min-w-0">
                    <h3 class="text-[1.02rem] font-semibold text-ivory rp-wrap">{{ pkg.name }}</h3>
                    <div class="font-mono text-[0.76rem] text-tide-mist mt-1 rp-wrap">{{ pkg.platform }}</div>
                  </div>
                  <ul v-if="pkg.contents?.length" class="clean-list text-[0.86rem] min-w-0 rp-wrap">
                    <li v-for="(item, idx) in pkg.contents" :key="idx">{{ item }}</li>
                  </ul>
                  <div class="p-3 rounded-[3px] border border-[rgba(212,175,55,0.18)] bg-[rgba(7,13,23,0.75)] text-[0.78rem] text-muted grid gap-1.5 min-w-0 max-w-full">
                    <div class="min-w-0">
                      <strong class="text-ivory">{{ t('wiki.rpSizeLabel') }}</strong>
                      <code class="ml-1.5 text-amber-light">{{ formatBytes(pkg.sizeBytes) }}</code>
                    </div>
                    <div class="min-w-0 rp-wrap">
                      <strong class="text-ivory whitespace-nowrap">SHA-256:</strong>
                      <code class="ml-1.5 text-[0.72rem] text-mist rp-wrap inline">{{ pkg.sha256 }}</code>
                    </div>
                  </div>
                  <div class="flex flex-wrap gap-2.5 mt-auto pt-1">
                    <a
                      :href="getLockedPackUrl(pkg)"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="btn-amber font-semibold"
                    >
                      <span>{{ t('wiki.rpDownloadZip') }}</span>
                      <NavIcon name="external" :size="15" />
                    </a>
                  </div>
                </ChronicleFrame>
              </div>
            </section>

            <section id="panduan-pasang" class="wiki-anchor grid gap-4 min-w-0">
              <h2 class="sec-h2">{{ t('wiki.rpHeading2') }}</h2>
              <div class="grid md:grid-cols-2 gap-4 min-w-0">
                <ChronicleFrame
                  v-for="pkg in rp.packages || []"
                  :key="`steps-${pkg.id}`"
                  padding-class="p-5 min-w-0 max-w-full overflow-hidden"
                >
                  <h3 class="text-[0.98rem] font-semibold text-ivory mb-3">
                    {{ t('wiki.rpGuideTitle', { platform: pkg.platform || (String(pkg.id || '').startsWith('java') ? 'Java Edition' : 'Bedrock Edition') }) }}
                  </h3>
                  <ol class="pl-5 grid gap-2 text-[0.88rem] text-mist list-decimal min-w-0 max-w-full rp-steps">
                    <li v-for="(s, idx) in pkg.steps || []" :key="idx" class="min-w-0 rp-wrap">{{ s }}</li>
                  </ol>
                </ChronicleFrame>
              </div>
            </section>

            <section id="changelog-rp" class="wiki-anchor grid gap-4">
              <h2 class="sec-h2">{{ t('wiki.rpHeading3') }}</h2>
              <div class="grid md:grid-cols-2 gap-4">
                <ChronicleFrame v-for="(ch, idx) in rp.changelog || []" :key="idx" padding-class="p-5">
                  <h3 class="text-[0.98rem] font-semibold text-ivory">{{ t('wiki.rpVersionLabel', { v: ch.version }) }}</h3>
                  <div class="font-mono text-[0.74rem] text-amber-light mt-0.5 mb-2.5">{{ ch.date }}</div>
                  <ul class="clean-list text-[0.86rem]">
                    <li v-for="(n, ni) in ch.notes || []" :key="ni">{{ n }}</li>
                  </ul>
                </ChronicleFrame>
              </div>
            </section>

            <nav class="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[rgba(212,175,55,0.2)]" :aria-label="t('wiki.pagerAria')">
              <button type="button" class="btn-slate font-semibold" @click="selectSection(sections[sections.length - 1]?.id || '17-voice-chat')">
                <NavIcon name="chevron-left" :size="16" />
                <span>{{ sections[sections.length - 1]?.num }} {{ sections[sections.length - 1]?.title }}</span>
              </button>
              <NuxtLink to="/guide" class="btn-amber font-semibold">
                <span>{{ t('wiki.extraBookLabel') }}</span>
                <NavIcon name="arrow-right" :size="16" />
              </NuxtLink>
            </nav>
          </template>

          <!-- ===== GUIDEBOOK V2.0 (18 PAGES) ===== -->
          <template v-else-if="activeId === 'guidebook-v2'">
            <ChronicleFrame ornate accent-left>
              <div class="flex flex-wrap items-center gap-2.5 mb-2">
                <span class="font-mono text-[0.74rem] text-amber-light tracking-[0.14em] uppercase">
                  Guidebook v{{ gb.version }}
                </span>
                <span class="status-dot status-dev">{{ statusInfo('STAGED').label }}</span>
              </div>
              <h1 class="font-display-gold text-[clamp(1.55rem,1.15rem+1.6vw,2.2rem)] font-semibold leading-tight">
                {{ t('wiki.bookTitle', { title: gb.title }) }}
              </h1>
              <p class="text-mist mt-2.5 text-[0.94rem] leading-relaxed">{{ t('wiki.bookSub') }}</p>
            </ChronicleFrame>

            <section id="preview-buku" class="wiki-anchor grid gap-4">
              <h2 class="sec-h2 !mb-0">{{ t('wiki.bookHeading', { count: guidebookPages.length }) }}</h2>

              <div class="grid md:grid-cols-2 gap-4">
                <div
                  v-for="(page, idx) in guidebookPages"
                  :key="idx"
                  class="tooltip-card"
                >
                  <div class="tooltip-card-head">
                    {{ t('wiki.bookPageBadge', { n: idx + 1, total: guidebookPages.length }) }}
                  </div>
                  <div class="tooltip-card-body">{{ stripMc(page) }}</div>
                </div>
              </div>
            </section>

            <nav class="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[rgba(212,175,55,0.2)]" :aria-label="t('wiki.pagerAria')">
              <button type="button" class="btn-slate font-semibold" @click="selectSection('downloads-resourcepack')">
                <NavIcon name="chevron-left" :size="16" />
                <span>{{ t('wiki.extraRpLabel') }}</span>
              </button>
              <button type="button" class="btn-amber font-semibold" @click="selectSection('01-getting-started')">
                <span>01 {{ sections[0]?.title }}</span>
                <NavIcon name="arrow-right" :size="16" />
              </button>
            </nav>
          </template>

          <!-- ===== ENCYCLOPEDIA SECTIONS (01 - 17) ===== -->
          <template v-else-if="activeSection">
            <!-- Getting Started Hero Stats Banner -->
            <header
              v-if="activeSection.id === '01-getting-started'"
              class="wiki-hero chronicle-panel chronicle-panel-ornate relative overflow-hidden p-6 sm:p-8"
            >
              <div
                class="absolute inset-0 bg-cover bg-center opacity-25 pointer-events-none"
                :style="{ backgroundImage: `url(${assetUrl('assets/img/old/bg-masthead.webp')})` }"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-[#070D17] via-[rgba(7,13,23,0.82)] to-[rgba(7,13,23,0.58)] pointer-events-none" />
              <div class="relative z-10 grid gap-3">
                <div class="chronicle-eyebrow">{{ t('wiki.heroEyebrow', { chronicle: wikiMeta.chronicle }) }}</div>
                <h1 class="font-display-gold text-[clamp(1.85rem,3.6vw,2.65rem)] font-semibold leading-[1.08] tracking-[0.06em]">
                  AMORFATI WIKI
                </h1>
                <p class="text-mist text-[0.95rem] max-w-[68ch] leading-relaxed">{{ t('wiki.heroSub') }}</p>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
                  <div class="stat-chip">
                    <span class="stat-label">{{ t('wiki.javaIpLabel', { versions: serverMeta.javaVersions }) }}</span>
                    <span class="stat-val">{{ serverMeta.ip }}</span>
                  </div>
                  <div class="stat-chip">
                    <span class="stat-label">{{ t('wiki.bedrockIpLabel') }}</span>
                    <span class="stat-val">{{ serverMeta.bedrockIp || 'amorfati.raznar.net' }}</span>
                  </div>
                  <div class="stat-chip">
                    <span class="stat-label">{{ t('wiki.bedrockPortLabel') }}</span>
                    <span class="stat-val">{{ serverMeta.bedrockPort }}</span>
                  </div>
                  <div class="stat-chip">
                    <span class="stat-label">{{ t('wiki.versionChipLabel') }}</span>
                    <span class="stat-val">v{{ wikiMeta.version }}</span>
                  </div>
                </div>
              </div>
            </header>

            <!-- Section Header -->
            <ChronicleFrame id="top" class="wiki-anchor" ornate accent-left>
              <div class="flex flex-wrap items-center gap-2.5 mb-2">
                <span class="font-mono text-[0.74rem] text-amber-light tracking-[0.14em] uppercase">
                  {{ t('wiki.categoryCode', { num: activeSection.num, total: sections.length }) }}
                </span>
                <span v-if="activeSection.status" class="status-dot" :class="statusToneClass(statusInfo(activeSection.status).tone)">
                  {{ statusInfo(activeSection.status).label }}
                </span>
              </div>
              <h2 v-if="activeSection.id === '01-getting-started'" class="font-display-gold text-[clamp(1.45rem,1.1rem+1.4vw,2rem)] font-semibold leading-tight">
                {{ activeSection.title }}
              </h2>
              <h1 v-else class="font-display-gold text-[clamp(1.55rem,1.15rem+1.6vw,2.2rem)] font-semibold leading-tight">
                {{ activeSection.title }}
              </h1>
              <p v-if="activeSection.subtitle" class="mt-2.5 text-mist text-[0.95rem] leading-relaxed">
                {{ activeSection.subtitle }}
              </p>
            </ChronicleFrame>

            <!-- Dedicated Full Encyclopedia CTA for ValhallaMMO / ValhallaTrinkets -->
            <ChronicleFrame
              v-if="activeSection.id === '14-valhallammo' || activeSection.id === '15-valhallatrinkets'"
              ornate
              padding-class="p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div class="min-w-0 flex-1">
                <div class="font-mono text-[0.72rem] text-amber-light uppercase tracking-[0.14em]">
                  {{ activeSection.id === '15-valhallatrinkets' ? t('wiki.trinketsBannerEyebrow') : t('wiki.valhallaBannerEyebrow') }}
                </div>
                <div class="text-[1.02rem] font-semibold text-ivory mt-1">
                  {{ activeSection.id === '15-valhallatrinkets' ? t('wiki.trinketsBannerTitle') : t('wiki.valhallaBannerTitle') }}
                </div>
                <p class="text-[0.86rem] text-mist mt-1 leading-relaxed">
                  {{ activeSection.id === '15-valhallatrinkets' ? t('wiki.trinketsBannerBody') : t('wiki.valhallaBannerBody') }}
                </p>
              </div>
              <NuxtLink
                :to="activeSection.id === '15-valhallatrinkets' ? '/wiki/valhalla#trinkets' : '/wiki/valhalla'"
                class="btn-amber font-semibold shrink-0"
              >
                <span>{{ activeSection.id === '15-valhallatrinkets' ? t('wiki.trinketsBannerCta') : t('wiki.valhallaBannerCta') }}</span>
                <NavIcon name="arrow-right" :size="15" />
              </NuxtLink>
            </ChronicleFrame>

            <!-- Dedicated Adventure Guild Hub & Party Raid CTA -->
            <ChronicleFrame
              v-if="activeSection.id === '07-dungeon-boss'"
              ornate
              padding-class="p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div class="min-w-0 flex-1">
                <div class="font-mono text-[0.72rem] text-tide-mist uppercase tracking-[0.14em]">
                  {{ t('wiki.agBannerEyebrow') }}
                </div>
                <div class="text-[1.02rem] font-semibold text-ivory mt-1">
                  {{ t('wiki.agBannerTitle') }}
                </div>
                <p class="text-[0.86rem] text-mist mt-1 leading-relaxed">
                  {{ t('wiki.agBannerBody') }}
                </p>
              </div>
              <NuxtLink to="/wiki/adventure-guild" class="btn-amber font-semibold shrink-0">
                <span>{{ t('wiki.agBannerCta') }}</span>
                <NavIcon name="arrow-right" :size="15" />
              </NuxtLink>
            </ChronicleFrame>

            <!-- Dynamic Block Renderers (adminDetails hidden in UI without modifying synced JSON) -->
            <template v-for="(block, bIdx) in visibleBlocks" :key="`${activeSection.id}-${bIdx}`">
              <!-- 1. Prose -->
              <ChronicleFrame
                v-if="block.type === 'prose'"
                :id="block.heading ? slugify(block.heading) : undefined"
                class="wiki-anchor"
                padding-class="p-6"
              >
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <div class="grid gap-3 text-[0.93rem] text-mist leading-relaxed">
                  <p v-for="(p, pIdx) in block.paragraphs || []" :key="pIdx">{{ p }}</p>
                </div>
              </ChronicleFrame>

              <!-- 2. Callout -->
              <ChronicleFrame
                v-else-if="block.type === 'callout'"
                ornate
                padding-class="p-5"
                :class="calloutToneClass(block.tone)"
              >
                <div v-if="block.title" class="font-semibold mb-1.5" :class="calloutTitleClass(block.tone)">{{ block.title }}</div>
                <p class="text-[0.9rem] text-mist leading-relaxed">{{ block.body }}</p>
              </ChronicleFrame>

              <!-- 3. Cards -->
              <section
                v-else-if="block.type === 'cards'"
                :id="block.heading ? slugify(block.heading) : undefined"
                class="wiki-anchor grid gap-3"
              >
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <div class="grid md:grid-cols-2 gap-4">
                  <ChronicleFrame v-for="(c, cIdx) in block.items || []" :key="cIdx" padding-class="p-5">
                    <div v-if="c.meta" class="font-mono text-[0.72rem] text-amber-light mb-1">{{ c.meta }}</div>
                    <h3 class="text-[0.98rem] font-semibold text-ivory mb-1.5">{{ c.title }}</h3>
                    <p class="text-[0.88rem] text-mist leading-relaxed">{{ c.body || c.desc }}</p>
                  </ChronicleFrame>
                </div>
              </section>

              <!-- 4. List -->
              <ChronicleFrame
                v-else-if="block.type === 'list'"
                :id="block.heading ? slugify(block.heading) : undefined"
                class="wiki-anchor"
                padding-class="p-5"
              >
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <ul class="clean-list text-[0.9rem]">
                  <li v-for="(item, iIdx) in block.items || []" :key="iIdx">
                    {{ typeof item === 'string' ? item : (item.title ? `${item.title}: ${item.body || ''}` : JSON.stringify(item)) }}
                  </li>
                </ul>
              </ChronicleFrame>

              <!-- 5. Table (Dedicated tableRefs OR Generic headers+rows) -->
              <section
                v-else-if="block.type === 'table'"
                :id="block.heading ? slugify(block.heading) : undefined"
                class="wiki-anchor grid gap-3"
              >
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>

                <!-- 5a. Ranks -->
                <div v-if="block.tableRef === 'ranks'" class="am-table-wrap">
                  <table class="am-table">
                    <thead>
                      <tr>
                        <th scope="col">#</th>
                        <th scope="col">{{ t('wiki.thRankTier') }}</th>
                        <th scope="col">{{ t('wiki.thMinPoints') }}</th>
                        <th scope="col">{{ t('wiki.thRankBenefit') }}</th>
                        <th scope="col">{{ t('wiki.thRankChallenge') }}</th>
                        <th scope="col">{{ t('wiki.thRankUnlock') }}</th>
                        <th scope="col">{{ t('wiki.thIcon') }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(r, idx) in dataTables.ranks || []" :key="r.tier || idx">
                        <td class="font-mono text-muted">{{ idx + 1 }}</td>
                        <td class="font-semibold text-ivory whitespace-nowrap">{{ r.tier }}</td>
                        <td class="whitespace-nowrap"><code class="text-amber-light">{{ formatNum(r.points) }} pts</code></td>
                        <td class="text-[#34D399] font-medium text-[0.84rem]">{{ r.benefit || '-' }}</td>
                        <td class="text-mist text-[0.82rem]">{{ r.challenge || '-' }}</td>
                        <td class="text-ivory/90 text-[0.82rem]">{{ r.trinketUnlock || '-' }}</td>
                        <td class="whitespace-nowrap">
                          <span v-if="glyphUrl(r.icon)" class="glyph-badge-wrap" :title="t('wiki.glyphTooltip', { code: normalizeGlyphKey(r.icon) })">
                            <img decoding="async" :src="glyphUrl(r.icon)" :alt="`Icon ${r.tier}`" class="glyph-badge-img" loading="lazy" />
                          </span>
                          <code v-else class="text-[0.72rem]">{{ r.icon }}</code>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 5b. Races -->
                <div v-else-if="block.tableRef === 'races'" class="am-table-wrap">
                  <table class="am-table">
                    <thead>
                      <tr>
                        <th scope="col">{{ t('wiki.thRace') }}</th>
                        <th scope="col">{{ t('wiki.thFocus') }}</th>
                        <th scope="col">{{ t('wiki.thBuffs') }}</th>
                        <th scope="col">{{ t('wiki.thDrawbacks') }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="r in dataTables.races || []" :key="r.name">
                        <td class="whitespace-nowrap">
                          <div class="font-semibold text-ivory mb-1.5">{{ r.name }}</div>
                          <span v-if="glyphUrl(r.iconCode)" class="glyph-badge-wrap" :title="t('wiki.glyphTooltip', { code: normalizeGlyphKey(r.iconCode) })">
                            <img decoding="async" :src="glyphUrl(r.iconCode)" :alt="`Icon ${r.name}`" class="glyph-badge-img" loading="lazy" />
                          </span>
                        </td>
                        <td class="text-ivory/90 text-[0.86rem]">
                          <div>{{ r.focus }}</div>
                          <div v-if="r.recommendedFor" class="text-[0.78rem] text-muted mt-1">{{ r.recommendedFor }}</div>
                        </td>
                        <td class="text-[0.85rem] text-mist">
                          <ul class="grid gap-1">
                            <li v-for="(b, bi) in r.buffs || []" :key="bi" class="text-[#34D399]/95">&bull; {{ b }}</li>
                          </ul>
                        </td>
                        <td class="text-[0.85rem] text-mist">{{ r.drawbacks }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 5c. Classes -->
                <div v-else-if="block.tableRef === 'classes'" class="am-table-wrap">
                  <table class="am-table">
                    <thead>
                      <tr>
                        <th scope="col">{{ t('wiki.thGroup') }}</th>
                        <th scope="col">{{ t('wiki.thClass') }}</th>
                        <th scope="col">{{ t('wiki.thColor') }}</th>
                        <th scope="col">{{ t('wiki.thMainBonus') }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="c in dataTables.classes || []" :key="c.name">
                        <td class="text-tide-mist font-mono text-[0.78rem] whitespace-nowrap">{{ c.group }}</td>
                        <td class="whitespace-nowrap">
                          <div class="font-semibold text-ivory mb-1.5">{{ c.name }}</div>
                          <span v-if="glyphUrl(c.icon)" class="glyph-badge-wrap" :title="t('wiki.glyphTooltip', { code: normalizeGlyphKey(c.icon) })">
                            <img decoding="async" :src="glyphUrl(c.icon)" :alt="`Icon ${c.name}`" class="glyph-badge-img" loading="lazy" />
                          </span>
                        </td>
                        <td class="whitespace-nowrap"><code>{{ c.color }}</code></td>
                        <td class="text-mist text-[0.86rem]">{{ c.bonuses }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 5d. Skills (Interactive Category Filter Card Grid) -->
                <template v-else-if="block.tableRef === 'skills'">
                  <div class="flex flex-wrap gap-2" role="group" :aria-label="t('wiki.skillFilterAria')">
                    <button
                      v-for="cat in skillCategories"
                      :key="cat.id"
                      type="button"
                      class="wiki-tab-btn"
                      :class="{ active: activeSkillCat === cat.id }"
                      @click="activeSkillCat = cat.id"
                    >
                      {{ cat.label }}
                    </button>
                  </div>
                  <div class="grid md:grid-cols-2 gap-4">
                    <ChronicleFrame
                      v-for="s in filteredSkills"
                      :key="s.name"
                      padding-class="p-5 flex flex-col gap-2"
                      :style="{ borderLeft: `3px solid ${skillAccent(s.category)}` }"
                    >
                      <div class="flex items-baseline justify-between gap-2">
                        <h3 class="text-[0.98rem] font-semibold text-ivory">{{ s.name }}</h3>
                        <span class="font-mono text-[0.72rem] text-amber-light shrink-0">{{ s.category }} &bull; Max Lv.{{ s.maxLv }}</span>
                      </div>
                      <p class="text-[0.86rem] text-mist leading-relaxed">{{ s.whatItDoes }}</p>
                      <div class="text-[0.82rem] text-[#34D399]">
                        <strong>{{ t('wiki.skillPerLevel') }}</strong> {{ s.perLevel }}
                      </div>
                      <div class="text-[0.8rem] text-muted">
                        <strong>{{ t('wiki.skillStartEffect') }}</strong> {{ s.startEffect }}
                      </div>
                      <div class="mt-auto pt-2 border-t border-[rgba(212,175,55,0.14)] text-[0.78rem] text-tide-mist">
                        {{ s.example }}
                      </div>
                    </ChronicleFrame>
                  </div>
                </template>

                <!-- 5e. VIP & Partner Benefits -->
                <div v-else-if="block.tableRef === 'vipBenefits'" class="am-table-wrap">
                  <table class="am-table">
                    <thead>
                      <tr>
                        <th scope="col">{{ t('wiki.thBenefit') }}</th>
                        <th scope="col">{{ t('wiki.thNormal') }}</th>
                        <th scope="col">{{ t('wiki.thVip') }}</th>
                        <th scope="col">{{ t('wiki.thPartner') }}</th>
                        <th scope="col">{{ t('wiki.thStatus') }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="v in dataTables.vipBenefits || []" :key="v.feature">
                        <td>
                          <div class="font-semibold text-ivory">{{ v.feature }}</div>
                          <div v-if="v.mechanism" class="text-[0.78rem] text-muted mt-0.5">{{ v.mechanism }}</div>
                        </td>
                        <td class="text-mist text-[0.86rem]">{{ v.normal }}</td>
                        <td class="text-amber-light font-semibold text-[0.86rem]">{{ v.vip }}</td>
                        <td class="text-[#F87171] font-semibold text-[0.86rem]">{{ v.partner || '—' }}</td>
                        <td class="whitespace-nowrap">
                          <span class="status-dot" :class="statusToneClass(statusInfo(v.status).tone)">{{ statusInfo(v.status).label }}</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- 5f. Generic Table -->
                <div v-else class="am-table-wrap">
                  <table class="am-table">
                    <thead>
                      <tr>
                        <th v-for="col in block.headers || []" :key="col" scope="col">{{ col }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(row, rIdx) in block.rows || []" :key="rIdx">
                        <td v-for="(cell, cIdx) in row" :key="cIdx" class="text-mist text-[0.86rem]">{{ cell }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p v-if="block.note" class="text-[0.8rem] text-muted leading-relaxed">{{ block.note }}</p>
              </section>

              <!-- 6. Badges -->
              <div v-else-if="block.type === 'badges'" class="flex flex-wrap gap-2">
                <span
                  v-for="(b, bi) in block.items || []"
                  :key="bi"
                  class="doc-badge"
                  :class="`tone-${b.tone || 'official'}`"
                >
                  {{ b.label }}
                </span>
              </div>

              <!-- 7. Diagram (3 Inline Tide & Amber SVGs) -->
              <section
                v-else-if="block.type === 'diagram'"
                :id="block.heading ? slugify(block.heading) : undefined"
                class="wiki-anchor grid gap-3"
              >
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <ChronicleFrame ornate padding-class="p-4 sm:p-5">
                  <div class="overflow-x-auto">
                    <div class="min-w-[560px]" v-html="renderDiagramSvg(block.diagramId)" />
                  </div>
                  <p v-if="block.caption" class="text-[0.8rem] text-muted mt-3 text-center">{{ block.caption }}</p>
                </ChronicleFrame>
              </section>

              <!-- 8. Tutorial Tabs (Alchemy / Enchanting / Smithing) -->
              <section
                v-else-if="block.type === 'tutorialTabs'"
                :id="block.heading ? slugify(block.heading) : undefined"
                class="wiki-anchor grid gap-3"
              >
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="tab in tutorialTabDefs"
                    :key="tab.id"
                    type="button"
                    class="wiki-tab-btn"
                    :class="{ active: activeTutTab === tab.id }"
                    @click="activeTutTab = tab.id"
                  >
                    {{ tab.label }}
                  </button>
                </div>
                <ChronicleFrame ornate padding-class="p-5">
                  <h3 class="text-[1rem] font-semibold text-ivory">{{ currentTutorial.title }}</h3>
                  <div class="font-mono text-[0.75rem] text-amber-light mt-1 mb-3">{{ currentTutorial.meta }}</div>
                  <ol class="pl-5 grid gap-2 text-[0.89rem] text-mist list-decimal">
                    <li v-for="(s, idx) in currentTutorial.steps" :key="idx">{{ s }}</li>
                  </ol>
                </ChronicleFrame>
                <p v-if="block.note" class="text-[0.8rem] text-muted">{{ block.note }}</p>
              </section>

              <!-- 9. Admin Details -->
              <section
                v-else-if="block.type === 'adminDetails'"
                :id="block.heading ? slugify(block.heading) : undefined"
                class="wiki-anchor grid gap-3"
              >
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <details class="chronicle-panel p-5">
                  <summary class="cursor-pointer list-none flex flex-wrap items-center justify-between gap-2 font-semibold text-amber-light">
                    <span>{{ block.summary || block.heading || 'Admin Details' }}</span>
                    <span class="doc-badge tone-version">{{ block.badge || 'ADMIN ONLY' }}</span>
                  </summary>
                  <div class="grid md:grid-cols-2 gap-3 mt-4 pt-4 border-t border-[rgba(212,175,55,0.16)]">
                    <div
                      v-for="(it, idx) in block.items || []"
                      :key="idx"
                      class="p-4 rounded-[3px] border border-[rgba(212,175,55,0.16)] bg-[rgba(7,13,23,0.65)]"
                    >
                      <h3 class="text-[0.92rem] font-semibold text-ivory mb-1">{{ it.title }}</h3>
                      <p class="text-[0.84rem] text-mist leading-relaxed">{{ it.body }}</p>
                    </div>
                  </div>
                </details>
              </section>

              <!-- 10. Custom World Browser -->
              <section
                v-else-if="block.type === 'customWorldBrowser'"
                :id="block.heading ? slugify(block.heading) : undefined"
                class="wiki-anchor grid gap-3"
              >
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <div class="grid md:grid-cols-2 gap-4">
                  <ChronicleFrame
                    v-for="(w, idx) in dataTables.customWorldGen || []"
                    :key="idx"
                    padding-class="p-5 flex flex-col gap-1.5 border-l-[3px] border-l-[#3B6E8C]"
                  >
                    <div class="font-mono text-[0.72rem] text-tide-mist">{{ w.realm }} &bull; {{ w.kind }}</div>
                    <h3 class="text-[0.98rem] font-semibold text-ivory">{{ w.title }}</h3>
                    <p class="text-[0.87rem] text-mist leading-relaxed">{{ w.desc }}</p>
                  </ChronicleFrame>
                </div>
                <p v-if="block.note" class="text-[0.8rem] text-muted">{{ block.note }}</p>
              </section>

              <!-- 11. Custom Enchants Browser (182 entries + category tabs + search + banner) -->
              <section
                v-else-if="block.type === 'customEnchantsBrowser'"
                :id="block.heading ? slugify(block.heading) : undefined"
                class="wiki-anchor grid gap-3"
              >
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <ChronicleFrame ornate accent-left padding-class="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                  <div class="min-w-0">
                    <div class="font-semibold text-amber-light text-[0.92rem]">{{ t('wiki.encBannerTitle') }}</div>
                    <p class="text-[0.86rem] text-mist mt-1">{{ t('wiki.encBannerBody') }}</p>
                  </div>
                  <NuxtLink to="/wiki/enchantments" class="btn-amber font-semibold shrink-0">
                    <span>{{ t('wiki.encBannerCta') }}</span>
                    <NavIcon name="arrow-right" :size="15" />
                  </NuxtLink>
                </ChronicleFrame>

                <div class="flex flex-wrap gap-2" role="group" :aria-label="t('wiki.enchFilterAria')">
                  <button
                    v-for="cat in enchCategories"
                    :key="cat"
                    type="button"
                    class="wiki-tab-btn"
                    :class="{ active: activeEnchCat === cat }"
                    @click="activeEnchCat = cat"
                  >
                    {{ cat === 'all' ? t('wiki.filterAll', { count: (dataTables.customEnchants || []).length }) : cat }}
                  </button>
                </div>

                <div class="am-search-wrap">
                  <NavIcon name="search" :size="16" class="am-search-icon" />
                  <input
                    v-model="enchQuery"
                    type="search"
                    class="am-search-input"
                    :placeholder="t('wiki.enchSearchPlaceholder')"
                    :aria-label="t('wiki.enchSearchAria')"
                  />
                </div>

                <div v-if="filteredCustomEnchants.length" class="grid md:grid-cols-2 gap-3">
                  <ChronicleFrame
                    v-for="e in filteredCustomEnchants"
                    :key="`${e.name}-${e.source || ''}`"
                    padding-class="p-4 flex flex-col gap-1.5"
                    :style="e.isVolatile ? { borderLeft: '3px solid #F87171' } : undefined"
                  >
                    <div class="flex items-baseline justify-between gap-2">
                      <h3 class="text-[0.94rem] font-semibold text-ivory">{{ e.name }}</h3>
                      <span class="font-mono text-[0.71rem] text-amber-light shrink-0">
                        <template v-if="e.source">{{ e.source }} &bull; </template>{{ t('wiki.enchMaxLv', { lv: e.maxLv }) }}
                      </span>
                    </div>
                    <p class="text-[0.84rem] text-mist leading-relaxed">{{ e.desc }}</p>
                    <div class="text-[0.76rem] text-muted mt-auto pt-1">
                      {{ t('wiki.enchFor') }} <span class="text-ivory/85">{{ e.targets }}</span>
                      <template v-if="e.isVolatile">
                        &bull; <strong class="text-[#F87171]">Volatile</strong>
                      </template>
                    </div>
                  </ChronicleFrame>
                </div>
                <div v-else class="text-[0.86rem] text-muted py-4">{{ t('wiki.enchEmpty') }}</div>
                <p v-if="block.note" class="text-[0.8rem] text-muted">{{ block.note }}</p>
              </section>

              <!-- 12. Custom Systems Browser -->
              <section
                v-else-if="block.type === 'customSystemsBrowser'"
                :id="block.heading ? slugify(block.heading) : undefined"
                class="wiki-anchor grid gap-3"
              >
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <div class="grid md:grid-cols-2 gap-4">
                  <ChronicleFrame v-for="(cs, idx) in dataTables.customSystems || []" :key="idx" padding-class="p-5 flex flex-col gap-1.5">
                    <div class="font-mono text-[0.72rem] text-amber-light">{{ cs.tag }}</div>
                    <h3 class="text-[0.98rem] font-semibold text-ivory">{{ cs.title }}</h3>
                    <p class="text-[0.87rem] text-mist leading-relaxed">{{ cs.body }}</p>
                  </ChronicleFrame>
                </div>
                <p v-if="block.note" class="text-[0.8rem] text-muted">{{ block.note }}</p>
              </section>

              <!-- 13. MoreSwords Browser (array of strings) -->
              <section
                v-else-if="block.type === 'swordsBrowser'"
                :id="block.heading ? slugify(block.heading) : undefined"
                class="wiki-anchor grid gap-3"
              >
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <div class="am-search-wrap">
                  <NavIcon name="search" :size="16" class="am-search-icon" />
                  <input
                    v-model="swordQuery"
                    type="search"
                    class="am-search-input"
                    :placeholder="t('wiki.swordSearchPlaceholder')"
                    :aria-label="t('wiki.swordSearchAria')"
                  />
                </div>
                <div v-if="filteredSwords.length" class="flex flex-wrap gap-2">
                  <span
                    v-for="sw in filteredSwords"
                    :key="sw"
                    class="sword-chip"
                  >
                    {{ sw }}
                  </span>
                </div>
                <div v-else class="text-[0.86rem] text-muted py-3">{{ t('wiki.swordEmpty') }}</div>
                <p v-if="block.note" class="text-[0.8rem] text-muted">{{ block.note }}</p>
              </section>

              <!-- 14. Crates Browser (5 interactive crate tabs + 6 reward category cards) -->
              <section
                v-else-if="block.type === 'cratesBrowser'"
                :id="block.heading ? slugify(block.heading) : undefined"
                class="wiki-anchor grid gap-4"
              >
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <div class="flex flex-wrap gap-2" role="tablist" :aria-label="block.heading || 'Crates'">
                  <button
                    v-for="cr in dataTables.crates || []"
                    :key="cr.id"
                    type="button"
                    role="tab"
                    :aria-selected="activeCrate.id === cr.id ? 'true' : 'false'"
                    class="wiki-tab-btn"
                    :class="{ active: activeCrate.id === cr.id }"
                    @click="activeCrateId = cr.id"
                  >
                    {{ cr.name }} ({{ cr.priceNormal }})
                  </button>
                </div>

                <ChronicleFrame v-if="activeCrate" ornate accent-left padding-class="p-5">
                  <div class="font-mono text-[0.78rem] text-amber-light font-semibold">
                    {{ t('wiki.cratePriceLabel', { normal: activeCrate.priceNormal, vip: activeCrate.priceVip }) }}
                  </div>
                  <p class="text-[0.89rem] text-mist mt-1.5 leading-relaxed">{{ activeCrate.note }}</p>
                </ChronicleFrame>

                <div v-if="activeCrate?.categories" class="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <ChronicleFrame padding-class="p-5">
                    <h3 class="text-[0.94rem] font-semibold text-ivory mb-2.5">{{ t('wiki.crateCatSwords') }}</h3>
                    <ul class="clean-list text-[0.84rem]"><li v-for="(i, idx) in activeCrate.categories.swords || []" :key="idx">{{ i }}</li></ul>
                  </ChronicleFrame>
                  <ChronicleFrame padding-class="p-5">
                    <h3 class="text-[0.94rem] font-semibold text-ivory mb-2.5">{{ t('wiki.crateCatTrinkets') }}</h3>
                    <ul class="clean-list text-[0.84rem]"><li v-for="(i, idx) in activeCrate.categories.trinkets || []" :key="idx">{{ i }}</li></ul>
                  </ChronicleFrame>
                  <ChronicleFrame padding-class="p-5">
                    <h3 class="text-[0.94rem] font-semibold text-ivory mb-2.5">{{ t('wiki.crateCatMaterials') }}</h3>
                    <ul class="clean-list text-[0.84rem]"><li v-for="(i, idx) in activeCrate.categories.materials || []" :key="idx">{{ i }}</li></ul>
                  </ChronicleFrame>
                  <ChronicleFrame padding-class="p-5">
                    <h3 class="text-[0.94rem] font-semibold text-ivory mb-2.5">{{ t('wiki.crateCatUtility') }}</h3>
                    <ul class="clean-list text-[0.84rem]"><li v-for="(i, idx) in activeCrate.categories.utility || []" :key="idx">{{ i }}</li></ul>
                  </ChronicleFrame>
                  <ChronicleFrame padding-class="p-5">
                    <h3 class="text-[0.94rem] font-semibold text-ivory mb-2.5">{{ t('wiki.crateCatCommon') }}</h3>
                    <ul class="clean-list text-[0.84rem]"><li v-for="(i, idx) in activeCrate.categories.common || []" :key="idx">{{ i }}</li></ul>
                  </ChronicleFrame>
                  <ChronicleFrame padding-class="p-5">
                    <h3 class="text-[0.94rem] font-semibold text-ivory mb-2.5">{{ t('wiki.crateCatStats') }}</h3>
                    <ul class="clean-list text-[0.84rem]"><li v-for="(i, idx) in activeCrate.categories.stats || []" :key="idx">{{ i }}</li></ul>
                  </ChronicleFrame>
                </div>
              </section>

              <!-- 15. Commands Browser (role tabs + search + copy command) -->
              <section
                v-else-if="block.type === 'commandsBrowser'"
                :id="block.heading ? slugify(block.heading) : undefined"
                class="wiki-anchor grid gap-3"
              >
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <div class="flex flex-wrap items-center gap-2">
                  <button
                    v-for="r in cmdRoles"
                    :key="r.id"
                    type="button"
                    class="wiki-tab-btn"
                    :class="{ active: activeCmdRole === r.id }"
                    @click="activeCmdRole = r.id"
                  >
                    {{ r.label }}
                  </button>
                  <div class="am-search-wrap flex-1 min-w-[200px]">
                    <NavIcon name="search" :size="16" class="am-search-icon" />
                    <input
                      v-model="cmdQuery"
                      type="search"
                      class="am-search-input"
                      :placeholder="t('wiki.cmdSearchPlaceholder')"
                      :aria-label="t('wiki.cmdSearchAria')"
                    />
                  </div>
                </div>
                <div class="am-table-wrap">
                  <table class="am-table">
                    <thead>
                      <tr>
                        <th scope="col">{{ t('wiki.thCmd') }}</th>
                        <th scope="col">{{ t('wiki.thFunc') }}</th>
                        <th scope="col">{{ t('wiki.thCost') }}</th>
                        <th scope="col">{{ t('wiki.thPerm') }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="c in filteredCommands" :key="`${c.cmd}-${c.role}`">
                        <td class="whitespace-nowrap">
                          <button
                            type="button"
                            class="inline-flex items-center gap-1.5 bg-transparent border-0 p-0 cursor-pointer group"
                            :title="isEn ? 'Copy command' : 'Salin command'"
                            @click="copyCmd(c.cmd)"
                          >
                            <code class="text-amber-light group-hover:underline">{{ c.cmd }}</code>
                          </button>
                        </td>
                        <td class="text-mist text-[0.86rem]">{{ c.desc }}</td>
                        <td class="text-ivory/85 text-[0.84rem] whitespace-nowrap">{{ c.cost }}</td>
                        <td class="font-mono text-[0.76rem] text-tide-mist whitespace-nowrap">{{ c.perm }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p v-if="block.note" class="text-[0.8rem] text-muted">{{ block.note }}</p>
              </section>

              <!-- 16. Trinket Catalog (source tabs + search + detail modal) -->
              <section
                v-else-if="block.type === 'trinketCatalog'"
                :id="block.heading ? slugify(block.heading) : undefined"
                class="wiki-anchor grid gap-3"
              >
                <h2 v-if="block.heading" class="sec-h2">{{ block.heading }}</h2>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="src in trinketSources"
                    :key="src.id"
                    type="button"
                    class="wiki-tab-btn"
                    :class="{ active: activeTrinketSrc === src.id }"
                    @click="activeTrinketSrc = src.id"
                  >
                    {{ src.label }}
                  </button>
                </div>
                <div class="am-search-wrap">
                  <NavIcon name="search" :size="16" class="am-search-icon" />
                  <input
                    v-model="trinketQuery"
                    type="search"
                    class="am-search-input"
                    :placeholder="t('wiki.trinketSearchPlaceholder')"
                    :aria-label="t('wiki.trinketSearchAria')"
                  />
                </div>
                <div v-if="filteredTrinkets.length" class="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                  <button
                    v-for="tk in filteredTrinkets"
                    :key="tk.id"
                    type="button"
                    class="chronicle-panel trinket-card text-left p-4 flex flex-col gap-1.5 cursor-pointer"
                    :class="`src-${tk.source}`"
                    @click="selectedTrinket = tk"
                  >
                    <div class="flex items-center justify-between gap-2 w-full">
                      <span class="font-mono text-[0.7rem] text-tide-mist truncate">{{ tk.category }}</span>
                      <span class="trinket-rarity" :class="rarityClass(tk.rarity)">{{ tk.rarity }}</span>
                    </div>
                    <h3 class="text-[0.96rem] font-semibold text-ivory">{{ tk.name }}</h3>
                    <p class="text-[0.82rem] text-mist leading-relaxed">{{ tk.stats }}</p>
                    <div class="mt-auto pt-1.5 text-[0.74rem] text-muted">{{ tk.crate }} &bull; {{ tk.cooldown }}</div>
                  </button>
                </div>
                <div v-else class="text-[0.86rem] text-muted py-3">{{ t('wiki.trinketEmpty') }}</div>
                <p v-if="block.note" class="text-[0.8rem] text-muted">{{ block.note }}</p>
              </section>
            </template>

            <!-- Featured 6-Boss Visual Preview Strip (Dungeon & Boss chapter) -->
            <ChronicleFrame
              v-if="activeSection.id === '07-dungeon-boss' && featuredBossPreviews.length"
              ornate
              padding-class="p-5 grid gap-4"
            >
              <div class="flex flex-wrap items-center justify-between gap-3">
                <h2 class="sec-h2 !mb-0">{{ t('wiki.bossStripTitle') }}</h2>
                <NuxtLink to="/wiki/mobs" class="btn-amber !min-h-[38px] !px-3.5 text-[0.8rem] font-semibold">
                  <span>{{ t('wiki.bossStripCta') }}</span>
                  <NavIcon name="arrow-right" :size="14" />
                </NuxtLink>
              </div>
              <div class="grid md:grid-cols-2 gap-4">
                <div
                  v-for="(boss, idx) in featuredBossPreviews"
                  :key="boss.slug"
                  class="rounded-[4px] border border-[rgba(212,175,55,0.24)] bg-[rgba(7,13,23,0.82)] overflow-hidden flex flex-col"
                >
                  <button
                    type="button"
                    class="relative aspect-video w-full overflow-hidden border-0 p-0 bg-[#0a1017] cursor-zoom-in group"
                    :aria-label="`${t('mobs.zoomPreview')}: ${boss.name}`"
                    @click="bossLightboxIndex = idx"
                  >
                    <img decoding="async"
                      :src="assetUrl(boss.previewImage.src)"
                      :alt="boss.name"
                      class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                    <span class="absolute right-2 bottom-2 font-mono text-[0.68rem] font-semibold px-2 py-0.5 rounded-[3px] bg-[rgba(5,10,18,0.86)] text-amber-light border border-[rgba(212,175,55,0.38)]">
                      {{ t('mobs.zoomPreview') }}
                    </span>
                  </button>
                  <div class="p-3 flex items-center justify-between gap-2">
                    <div class="min-w-0">
                      <div class="text-[0.86rem] font-semibold text-ivory truncate">{{ boss.name }}</div>
                      <div class="font-mono text-[0.7rem] text-amber-light">{{ boss.hpRange }}</div>
                    </div>
                    <NuxtLink
                      :to="`/wiki/mobs#mob-${boss.slug}`"
                      class="btn-slate !min-h-[32px] !px-2.5 text-[0.74rem] font-semibold shrink-0"
                    >
                      Detail
                    </NuxtLink>
                  </div>
                </div>
              </div>
            </ChronicleFrame>

            <!-- Prev / Next Chapter Pager -->
            <nav class="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[rgba(212,175,55,0.2)]" :aria-label="t('wiki.pagerAria')">
              <button
                v-if="prevSection"
                type="button"
                class="btn-slate font-semibold"
                @click="selectSection(prevSection.id)"
              >
                <NavIcon name="chevron-left" :size="16" />
                <span>{{ prevSection.num }} {{ prevSection.title }}</span>
              </button>
              <span v-else />
              <button
                v-if="nextSection"
                type="button"
                class="btn-amber font-semibold"
                @click="selectSection(nextSection.id)"
              >
                <span>{{ nextSection.num }} {{ nextSection.title }}</span>
                <NavIcon name="arrow-right" :size="16" />
              </button>
              <button
                v-else
                type="button"
                class="btn-amber font-semibold"
                @click="selectSection('downloads-resourcepack')"
              >
                <span>{{ t('wiki.extraRpLabel') }}</span>
                <NavIcon name="arrow-right" :size="16" />
              </button>
            </nav>
          </template>
        </article>

        <!-- Right-side TOC Rail (Desktop XL) -->
        <aside class="hidden xl:block sticky top-[88px] max-h-[calc(100dvh-112px)] overflow-y-auto" aria-label="On this page">
          <div class="border-l border-[rgba(212,175,55,0.2)] grid gap-1">
            <div class="pl-3.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-amber-light/90 mb-1.5">
              {{ isEn ? 'On This Page' : 'Di Halaman Ini' }}
            </div>
            <a
              v-for="item in tocLinks"
              :key="item.href"
              :href="item.href"
              class="toc-link"
            >
              {{ item.label }}
            </a>
          </div>
        </aside>
      </div>
    </div>

    <!-- Search Modal (Tide & Amber Command Palette) -->
    <Transition name="fade-fast">
      <div
        v-if="searchOpen"
        class="fixed inset-0 z-[95] bg-[rgba(3,7,14,0.78)] backdrop-blur-[6px] flex items-start justify-center pt-[10dvh] sm:pt-[12dvh] px-3 sm:px-5"
        role="dialog"
        aria-modal="true"
        :aria-label="t('wiki.searchLabel')"
        @click.self="searchOpen = false"
      >
        <div class="search-palette">
          <!-- Header -->
          <div class="search-palette-header">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" class="text-amber-light shrink-0" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              ref="searchInputRef"
              v-model="searchQuery"
              type="search"
              class="search-palette-input"
              :placeholder="t('wiki.searchPlaceholder')"
              autocomplete="off"
              spellcheck="false"
              @keydown="onSearchInputKeydown"
            />
            <button
              v-if="searchQuery"
              type="button"
              class="search-palette-clear"
              :aria-label="isEn ? 'Clear search' : 'Hapus pencarian'"
              @click="clearSearch"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
            <button
              type="button"
              class="search-palette-esc"
              :aria-label="isEn ? 'Close search' : 'Tutup pencarian'"
              @click="searchOpen = false"
            >
              <kbd>ESC</kbd>
            </button>
          </div>

          <!-- Results List (Hidden native scrollbar + edge fade mask) -->
          <div
            ref="searchListRef"
            class="search-palette-list"
            :class="{
              'fade-top': searchFadeTop,
              'fade-bottom': searchFadeBottom
            }"
            role="listbox"
            @scroll="updateSearchScrollFades"
          >
            <button
              v-for="(hit, idx) in searchHits"
              :key="`${hit.route}-${hit.title}-${idx}`"
              :ref="(el) => setHitRef(el as HTMLElement | null, idx)"
              type="button"
              role="option"
              :aria-selected="idx === activeHitIdx ? 'true' : 'false'"
              class="search-hit"
              :class="{ 'is-active': idx === activeHitIdx }"
              @mouseenter="activeHitIdx = idx"
              @click="jumpToHit(hit.route)"
            >
              <div class="min-w-0">
                <div class="search-hit-cat">{{ hit.category }}</div>
                <div class="search-hit-title">{{ hit.title }}</div>
                <div v-if="hit.snippet" class="search-hit-snippet">{{ hit.snippet }}</div>
              </div>
              <NavIcon name="arrow-right" :size="15" class="search-hit-arrow" />
            </button>

            <div v-if="!searchHits.length" class="search-palette-empty">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" class="text-muted/70 mx-auto mb-2.5" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <line x1="20" y1="20" x2="16.2" y2="16.2" />
                <line x1="8.5" y1="8.5" x2="13.5" y2="13.5" />
              </svg>
              <p class="text-[0.9rem] font-semibold text-ivory/90 mb-1">{{ t('wiki.searchNoHits') }}</p>
              <p class="text-[0.78rem] text-muted mb-3">
                {{ isEn ? 'Try another keyword or clear the search.' : 'Coba kata kunci lain atau bersihkan pencarian.' }}
              </p>
              <button
                v-if="searchQuery"
                type="button"
                class="search-palette-reset"
                @click="clearSearch"
              >
                {{ isEn ? 'Clear search' : 'Bersihkan pencarian' }}
              </button>
            </div>
          </div>

          <!-- Minimal Footer Hint Bar -->
          <div class="search-palette-footer">
            <span class="font-mono text-[0.71rem] text-muted">
              {{ searchHits.length }} {{ isEn ? (searchHits.length === 1 ? 'result' : 'results') : 'hasil' }}
            </span>
            <div class="hidden sm:flex items-center gap-3.5 text-[0.71rem] text-muted">
              <span class="inline-flex items-center gap-1">
                <kbd class="search-hint-kbd">↑↓</kbd>
                <span>{{ isEn ? 'Select' : 'Pilih' }}</span>
              </span>
              <span class="inline-flex items-center gap-1">
                <kbd class="search-hint-kbd">↵</kbd>
                <span>{{ isEn ? 'Open' : 'Buka' }}</span>
              </span>
              <span class="inline-flex items-center gap-1">
                <kbd class="search-hint-kbd">ESC</kbd>
                <span>{{ isEn ? 'Close' : 'Tutup' }}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Trinket Detail Modal -->
    <Transition name="fade-fast">
      <div
        v-if="selectedTrinket"
        class="fixed inset-0 z-[96] bg-[rgba(3,7,14,0.84)] backdrop-blur-sm flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        :aria-label="selectedTrinket.name"
        @click.self="selectedTrinket = null"
      >
        <div class="chronicle-panel chronicle-panel-ornate w-full max-w-[580px] p-6 bg-[#08101C] grid gap-4 max-h-[88dvh] overflow-y-auto">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <span class="trinket-rarity" :class="rarityClass(selectedTrinket.rarity)">{{ selectedTrinket.rarity }}</span>
              <h3 class="font-display text-[1.32rem] font-semibold text-ivory mt-1.5">{{ selectedTrinket.name }}</h3>
              <div class="font-mono text-[0.74rem] text-tide-mist mt-0.5">
                {{ selectedTrinket.category }} &bull;
                {{ selectedTrinket.source === 'custom' ? t('wiki.trinketSourceCustom') : t('wiki.trinketSourceDefault') }}
              </div>
            </div>
            <button type="button" class="btn-slate !min-h-[40px] !px-3.5 text-[0.82rem] font-semibold shrink-0" @click="selectedTrinket = null">
              {{ t('wiki.trinketCloseBtn') }}
            </button>
          </div>

          <div class="grid sm:grid-cols-2 gap-3">
            <div class="trinket-kv">
              <div class="trinket-kv-label">{{ t('wiki.trinketLabelId') }}</div>
              <div class="trinket-kv-val"><code>{{ selectedTrinket.id }}</code></div>
            </div>
            <div class="trinket-kv">
              <div class="trinket-kv-label">{{ t('wiki.trinketLabelCrate') }}</div>
              <div class="trinket-kv-val">{{ selectedTrinket.crate }}</div>
            </div>
            <div class="trinket-kv">
              <div class="trinket-kv-label">{{ t('wiki.trinketLabelTrigger') }}</div>
              <div class="trinket-kv-val">{{ selectedTrinket.trigger }}</div>
            </div>
            <div class="trinket-kv">
              <div class="trinket-kv-label">{{ t('wiki.trinketLabelCooldown') }}</div>
              <div class="trinket-kv-val">{{ selectedTrinket.cooldown }}</div>
            </div>
          </div>

          <div class="trinket-kv">
            <div class="trinket-kv-label">{{ t('wiki.trinketLabelStats') }}</div>
            <div class="trinket-kv-val text-[#34D399] font-medium">{{ selectedTrinket.stats }}</div>
          </div>

          <div class="trinket-kv">
            <div class="trinket-kv-label">{{ t('wiki.trinketLabelObtain') }}</div>
            <div class="trinket-kv-val">{{ selectedTrinket.obtain }}</div>
          </div>

          <p v-if="selectedTrinket.note" class="text-[0.8rem] text-muted leading-relaxed">{{ selectedTrinket.note }}</p>
        </div>
      </div>
    </Transition>
    <WikiImageLightbox v-model="bossLightboxIndex" :images="bossLightboxImages" />
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { t, lang, isEn } = useI18n()
const { serverData, mobsDb } = useWikiData()
const { assetUrl } = useAssetUrl()
const { showToast } = useToast()

import { RESOURCE_PACK_DRIVE_LINKS } from '~/utils/resourcePackLinks'
import { WIKI_CHAPTERS, SIDEBAR_CATALOG_LINKS, getChapterForSection, resolveWikiChapterTarget } from '~/utils/wikiChapters'
import toolTrimsDb from '~/data/wiki/tool-trims-db.json'
import itemsDb from '~/data/wiki/items-db.json'
import dungeonsDb from '~/data/wiki/dungeons-db.json'
import { localizeText } from '~/utils/encyclopediaFilters'

useHead({ title: 'Wiki: AMORFATI: A Song of Tide and Amber' })

const ICONS: Record<string, string> = {
  compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  sword: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/></svg>',
  sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z"/></svg>',
  coins: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/></svg>',
  scroll: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/></svg>',
  skull: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M8 20v2h8v-2"/><path d="M16 20a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20"/></svg>',
  wheat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 22 16 8"/><path d="M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>',
  terminal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>',
  wrench: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>'
}

const GLYPH_IMAGES: Record<string, string> = {
  '\\uE800': 'rank_unranked.png', '\\uE801': 'rank_admiral_4.png', '\\uE802': 'rank_admiral_3.png',
  '\\uE803': 'rank_admiral_2.png', '\\uE804': 'rank_admiral_1.png', '\\uE805': 'rank_archmage_5.png',
  '\\uE806': 'rank_archmage_4.png', '\\uE807': 'rank_archmage_3.png', '\\uE808': 'rank_archmage_2.png',
  '\\uE809': 'rank_archmage_1.png', '\\uE80A': 'rank_master_5.png', '\\uE80B': 'rank_master_4.png',
  '\\uE80C': 'rank_master_3.png', '\\uE80D': 'rank_master_2.png', '\\uE80E': 'rank_master_1.png',
  '\\uE80F': 'rank_knight_5.png', '\\uE810': 'rank_knight_4.png', '\\uE811': 'rank_knight_3.png',
  '\\uE812': 'rank_knight_2.png', '\\uE813': 'rank_knight_1.png', '\\uE814': 'rank_chief_5.png',
  '\\uE815': 'rank_chief_4.png', '\\uE816': 'rank_chief_3.png', '\\uE817': 'rank_chief_2.png',
  '\\uE818': 'rank_chief_1.png', '\\uE819': 'rank_grand_admiral_5.png', '\\uE81A': 'rank_grand_admiral_4.png',
  '\\uE81B': 'rank_grand_admiral_3.png', '\\uE81C': 'rank_grand_admiral_2.png', '\\uE81D': 'rank_grand_admiral_1.png',
  '\\uE81E': 'rank_conqueror.png', '\\uE820': 'race_human.png', '\\uE821': 'race_elf.png',
  '\\uE822': 'race_dwarf.png', '\\uE830': 'class_warrior.png', '\\uE831': 'class_barbarian.png',
  '\\uE832': 'class_ranger.png', '\\uE833': 'class_alchemist.png', '\\uE834': 'class_enchanter.png',
  '\\uE835': 'class_blacksmith.png', '\\uE836': 'class_miner.png', '\\uE837': 'class_farmer_fisherman.png',
  '\\uE838': 'class_terraformer.png', '\\uE839': 'class_adventurer.png', '\\uE840': 'lp_vip.png',
  '\\uE841': 'lp_admin.png', '\\uE842': 'lp_owner.png', '\\uE843': 'lp_dev.png',
  '\\uE844': 'lp_helper.png', '\\uE845': 'lp_partner.png'
}

const sections = computed<any[]>(() => serverData.value?.sections || [])
const dataTables = computed<any>(() => serverData.value?.dataTables || {})
const statuses = computed<Record<string, any>>(() => serverData.value?.statuses || {})
const wikiMeta = computed<any>(() => serverData.value?.meta || {})
const serverMeta = computed<any>(() => wikiMeta.value?.server || {})
const rp = computed<any>(() => serverData.value?.resourcePacks || {})
const rpPackages = computed<any[]>(() => rp.value?.packages || [])
const gb = computed<any>(() => serverData.value?.guidebook || {})
const guidebookPages = computed<string[]>(() => gb.value?.pages || [])

const activeId = ref<string>('01-getting-started')
const sidebarOpen = ref(false)
const drawerBtnRef = ref<HTMLButtonElement | null>(null)
const searchOpen = ref(false)
const searchQuery = ref('')
const searchInputRef = ref<HTMLInputElement | null>(null)
const searchListRef = ref<HTMLElement | null>(null)
const activeHitIdx = ref(0)
const searchFadeTop = ref(false)
const searchFadeBottom = ref(false)
const hitEls: Array<HTMLElement | null> = []

// Interactive filter states
const activeCrateId = ref('wave')
const activeCmdRole = ref('all')
const activeSkillCat = ref('all')
const activeEnchCat = ref('all')
const activeTrinketSrc = ref('all')
const activeTutTab = ref<'alchemy' | 'enchanting' | 'smithing'>('alchemy')
const enchQuery = ref('')
const swordQuery = ref('')
const cmdQuery = ref('')
const trinketQuery = ref('')
const selectedTrinket = ref<any>(null)

const activeIndex = computed(() => sections.value.findIndex((s) => s.id === activeId.value))
const activeSection = computed(() => sections.value[activeIndex.value] || sections.value[0])
const activeChapter = computed(() => getChapterForSection(activeId.value))
const prevSection = computed(() => (activeIndex.value > 0 ? sections.value[activeIndex.value - 1] : null))
const nextSection = computed(() => (activeIndex.value >= 0 && activeIndex.value < sections.value.length - 1 ? sections.value[activeIndex.value + 1] : null))

const SUBTAB_KEY_MAP: Record<string, string> = {
  '01-getting-started': 'wiki.subtabGettingStarted',
  'guidebook-v2': 'wiki.subtabGuidebook',
  '02-player-progression': 'wiki.subtabProgression',
  '14-valhallammo': 'wiki.subtabValhallaMmo',
  '15-valhallatrinkets': 'wiki.subtabValhallaTrinkets',
  '03-combat-equipment': 'wiki.subtabCombat',
  '13-custom-content': 'wiki.subtabCustomContent',
  '16-pvp-arena': 'wiki.subtabPvpArena',
  '05-economy': 'wiki.subtabEconomy',
  '04-gacha-crates': 'wiki.subtabCrates',
  '06-quest-battlepass': 'wiki.subtabQuests',
  '08-farming-gathering': 'wiki.subtabFarming',
  '09-social-community': 'wiki.subtabSocial',
  '17-voice-chat': 'wiki.subtabVoice',
  '10-commands-permissions': 'wiki.subtabCommands',
  '11-troubleshooting': 'wiki.subtabTroubleshooting',
  '12-updates-patch-notes': 'wiki.subtabUpdates'
}

function getSubtabLabel(memberId: string) {
  const key = SUBTAB_KEY_MAP[memberId]
  return key ? t(key) : memberId
}

const FEATURED_BOSS_SLUGS = [
  'ender-dragon-apex',
  'stellarity-empress-radiant',
  'blue-dragon',
  'tidebreaker-leviathan',
  'incendium-hovering-inferno',
  'wither-apex'
]
const bossLightboxIndex = ref<number | null>(null)
const featuredBossPreviews = computed<any[]>(() => {
  const list = mobsDb?.mobs || []
  return FEATURED_BOSS_SLUGS
    .map((slug) => list.find((m: any) => m.slug === slug))
    .filter((m: any) => m && m.previewImage?.src)
})
const bossLightboxImages = computed(() =>
  featuredBossPreviews.value.map((m: any) => ({
    src: m.previewImage.src,
    title: `${m.name} (${m.hpRange || ''})`,
    caption: m.previewImage.caption,
    creditName: m.previewImage.creditName,
    creditUrl: m.previewImage.creditUrl
  }))
)

const activeBreadcrumbLabel = computed(() => {
  if (activeId.value === 'downloads-resourcepack') return t('wiki.rpCrumb')
  if (activeId.value === 'guidebook-v2') return t('wiki.bookCrumb')
  return activeSection.value ? `${activeSection.value.num} - ${activeSection.value.title}` : ''
})

const visibleBlocks = computed<any[]>(() =>
  (activeSection.value?.blocks || []).filter((b: any) => b?.type !== 'adminDetails')
)

const tocLinks = computed(() => {
  if (activeId.value === 'downloads-resourcepack') {
    return [
      { href: '#unduhan-pack', label: t('wiki.rpToc1') },
      { href: '#panduan-pasang', label: t('wiki.rpToc2') },
      { href: '#changelog-rp', label: t('wiki.rpToc3') }
    ]
  }
  if (activeId.value === 'guidebook-v2') {
    return [{ href: '#preview-buku', label: t('wiki.bookToc1') }]
  }
  const headings = visibleBlocks.value.filter((b: any) => b.heading).map((b: any) => ({
    href: `#${slugify(b.heading)}`,
    label: b.heading
  }))
  return headings.length ? headings : [{ href: '#top', label: t('wiki.tocOverview') }]
})

function getIconSvg(name?: string) {
  return ICONS[name || 'compass'] || ICONS.compass
}

function normalizeGlyphKey(code?: string) {
  return String(code || '').trim().replace(/^\\\\/, '\\')
}

function glyphUrl(code?: string) {
  const file = GLYPH_IMAGES[normalizeGlyphKey(code)]
  return file ? assetUrl(`assets/img/badges/${file}`) : ''
}

function slugify(str: string) {
  return String(str || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function stripMc(raw: string) {
  return String(raw || '').replace(/§[0-9a-fk-or]/gi, '')
}

function formatNum(val: any) {
  const loc = lang.value === 'en' ? 'en-US' : 'id-ID'
  return Number(val || 0).toLocaleString(loc)
}

function formatBytes(bytes: number) {
  if (!bytes || bytes <= 0) return t('wiki.pendingSync')
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`
}

function getLockedPackUrl(pkg: any): string {
  const key = `${pkg?.id || ''} ${pkg?.name || ''} ${pkg?.platform || ''}`.toLowerCase()
  return key.includes('bedrock')
    ? RESOURCE_PACK_DRIVE_LINKS.bedrock
    : RESOURCE_PACK_DRIVE_LINKS.java
}

function statusInfo(key?: string) {
  return statuses.value[key || ''] || { label: key || 'Available', tone: 'available' }
}

function statusToneClass(tone?: string) {
  if (tone === 'live' || tone === 'available' || tone === 'ok') return 'status-ok'
  if (tone === 'warning' || tone === 'amber' || tone === 'partial') return 'status-warn'
  if (tone === 'danger' || tone === 'error' || tone === 'disabled') return 'status-err'
  return 'status-dev'
}

function calloutToneClass(tone?: string) {
  if (tone === 'danger') return 'border-l-[3px] border-l-[#F87171]'
  if (tone === 'amber' || tone === 'warning') return 'border-l-[3px] border-l-[#D4AF37]'
  return 'border-l-[3px] border-l-[#3B6E8C]'
}

function calloutTitleClass(tone?: string) {
  if (tone === 'danger') return 'text-[#F87171]'
  if (tone === 'amber' || tone === 'warning') return 'text-amber-light'
  return 'text-tide-mist'
}

function skillAccent(cat: string) {
  if (cat === 'Combat') return '#D4AF37'
  if (cat === 'Crafting') return '#A78BFA'
  if (cat === 'Gathering') return '#34D399'
  return '#7EB6CC'
}

function rarityClass(rarity?: string) {
  const r = String(rarity || '').toLowerCase().split(/\s+/)[0]
  return `r-${r || 'common'}`
}

// Skills
const skillCategories = computed(() => [
  { id: 'all', label: t('wiki.filterAll', { count: (dataTables.value.skills || []).length }) },
  { id: 'Core', label: t('wiki.skillCatCore') },
  { id: 'Combat', label: t('wiki.skillCatCombat') },
  { id: 'Crafting', label: t('wiki.skillCatCrafting') },
  { id: 'Gathering', label: t('wiki.skillCatGathering') }
])
const filteredSkills = computed(() => {
  const list = dataTables.value.skills || []
  return activeSkillCat.value === 'all' ? list : list.filter((s: any) => s.category === activeSkillCat.value)
})

// Crates
const activeCrate = computed(() => {
  const list = dataTables.value.crates || []
  return list.find((c: any) => c.id === activeCrateId.value) || list[0]
})

// Custom Enchants
const enchCategories = ['all', 'Weapons', 'Armor & Shield', 'Tools', 'Ranged & Special', 'Volatile']
const filteredCustomEnchants = computed(() => {
  const q = enchQuery.value.trim().toLowerCase()
  return (dataTables.value.customEnchants || []).filter((e: any) => {
    if (activeEnchCat.value !== 'all' && e.category !== activeEnchCat.value) return false
    if (!q) return true
    return `${e.name} ${e.desc} ${e.targets} ${e.source || ''}`.toLowerCase().includes(q)
  })
})

// MoreSwords
const filteredSwords = computed(() => {
  const q = swordQuery.value.trim().toLowerCase()
  return (dataTables.value.moreSwordsCatalog || []).filter((s: string) => !q || s.toLowerCase().includes(q))
})

// Commands
const cmdRoles = computed(() => [
  { id: 'all', label: t('wiki.filterAllSimple') },
  { id: 'player', label: t('wiki.filterPlayer') },
  { id: 'vip', label: t('wiki.filterVip') },
  { id: 'staff', label: t('wiki.filterStaff') }
])
const filteredCommands = computed(() => {
  const q = cmdQuery.value.trim().toLowerCase()
  return (dataTables.value.commands || []).filter((c: any) => {
    if (activeCmdRole.value !== 'all' && c.role !== activeCmdRole.value) return false
    if (!q) return true
    return `${c.cmd} ${c.desc} ${c.perm}`.toLowerCase().includes(q)
  })
})

// Trinkets
const trinketSources = computed(() => [
  { id: 'all', label: t('wiki.trinketFilterAll', { count: (dataTables.value.trinketCatalog || []).length }) },
  { id: 'custom', label: t('wiki.trinketFilterCustom') },
  { id: 'default', label: t('wiki.trinketFilterDefault') }
])
const filteredTrinkets = computed(() => {
  const q = trinketQuery.value.trim().toLowerCase()
  return (dataTables.value.trinketCatalog || []).filter((tk: any) => {
    if (activeTrinketSrc.value !== 'all' && tk.source !== activeTrinketSrc.value) return false
    if (!q) return true
    return `${tk.name} ${tk.stats} ${tk.crate} ${tk.category} ${tk.id}`.toLowerCase().includes(q)
  })
})

// Tutorial Tabs
const tutorialTabDefs = computed(() => [
  { id: 'alchemy' as const, label: t('wiki.tutAlchemy') },
  { id: 'enchanting' as const, label: t('wiki.tutEnchanting') },
  { id: 'smithing' as const, label: t('wiki.tutSmithing') }
])
const currentTutorial = computed(() => {
  const en = isEn.value
  const map = {
    alchemy: {
      title: en ? 'Alchemy: High-Quality Brewing' : 'Alchemy: Meramu Potion Berkualitas',
      meta: en ? 'Station: Brewing Stand • Class Synergy: Alchemist' : 'Stasiun: Brewing Stand • Sinergi Class: Alchemist',
      steps: en ? [
        'Prepare Nether Wart, Glass Bottles, Blaze Powder, and your target effect ingredient.',
        'Brew inside a Brewing Stand: Alchemy XP is awarded as each batch completes.',
        'Unlock Alchemy perks in /skills to increase potion duration, potency, and save ingredients.',
        'Pair with Alchemist’s Vial Trinket for an instant +2.0 HP heal whenever you drink a potion.',
        'Common pitfall: letting hoppers extract potions too early can skip XP credit; claim brewed potions directly.'
      ] : [
        'Siapkan Nether Wart, botol kaca, Blaze Powder, dan bahan efek potion yang diinginkan.',
        'Masak di Brewing Stand: XP Alchemy otomatis masuk setiap kali proses selesai.',
        'Buka perk Alchemy di /skills untuk memperpanjang durasi, memperkuat efek, dan menghemat bahan.',
        'Padukan dengan Trinket Alchemist’s Vial agar setiap teguk potion juga memulihkan +2.0 HP instan.',
        'Kesalahan umum: memakai hopper otomatis terlalu cepat bisa melewati kredit XP; ambil potion langsung dari stand.'
      ]
    },
    enchanting: {
      title: en ? 'Enchanting: Exceeding Vanilla Caps' : 'Enchanting: Menembus Batas Vanilla',
      meta: en ? 'Station: Enchanting Table & Anvil • Class Synergy: Enchanter' : 'Stasiun: Enchanting Table & Anvil • Sinergi Class: Enchanter',
      steps: en ? [
        'Gather Lapis Lazuli, Bookshelves (up to 15), and XP levels to roll enchantments.',
        'Higher Enchanting skill raises item enchantment quality and allows +1/+2 bonus levels on select vanilla enchants.',
        'AMORFATI lifts the vanilla Anvil "Too Expensive!" cap so endgame gear remains upgradeable.',
        'Note on Disenchanting: running Enchanted Books through a Grindstone produces a clean vanilla Book (no leftover lore/chance metadata).',
        'Common pitfall: red X in Anvil means incompatible target type (e.g., Timber only fits Axes).'
      ] : [
        'Siapkan Lapis Lazuli, Bookshelf (maksimal 15), dan level XP untuk melakukan enchant.',
        'Level Enchanting tinggi meningkatkan kualitas hasil & membuka bonus +1/+2 level pada enchant vanilla tertentu.',
        'AMORFATI menonaktifkan batas "Too Expensive!" di Anvil sehingga gear endgame tetap bisa ditingkatkan.',
        'Catatan Grindstone: buku enchant yang diproses di Grindstone otomatis dibersihkan kembali menjadi Book vanilla segar.',
        'Kesalahan umum: tanda silang merah (X) di Anvil berarti tipe item tidak cocok (contoh: Timber khusus Kapak).'
      ]
    },
    smithing: {
      title: en ? 'Smithing: Forging Superior Gear' : 'Smithing: Menempa Gear Berkualitas',
      meta: en ? 'Station: Crafting Table / Anvil / Smithing Table • Class Synergy: Blacksmith' : 'Stasiun: Crafting Table / Anvil / Smithing Table • Sinergi Class: Blacksmith',
      steps: en ? [
        'Smelt ores into ingots and craft armor, swords, or tools to earn Smithing XP.',
        'Higher Smithing quality boosts durability, armor rating, and weapon damage on crafted gear.',
        'Upgrade Diamond equipment to Netherite at a Smithing Table once your templates are ready.',
        'Pair with the Blacksmith Class for +25 Smithing Quality and -20% durability loss.',
        'Common pitfall: check /recipes before crafting high-tier gear to verify any required skill perks.'
      ] : [
        'Lebur ore menjadi ingot lalu buat armor, pedang, atau tool untuk mendapatkan XP Smithing.',
        'Kualitas Smithing yang lebih tinggi meningkatkan durability, armor, dan damage gear buatanmu.',
        'Tingkatkan peralatan Diamond ke Netherite di Smithing Table setelah memiliki template.',
        'Padukan dengan Class Blacksmith untuk +25 Smithing Quality dan -20% pengurangan durability.',
        'Kesalahan umum: periksa /recipes sebelum membuat gear tingkat tinggi untuk memastikan perk yang dibutuhkan.'
      ]
    }
  }
  return map[activeTutTab.value]
})

function escSvg(s: string) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function renderDiagramSvg(id: string) {
  const en = isEn.value
  if (id === 'valhalla-flow') {
    const l = en
      ? ['Actions', 'Mine / Fight / Craft', '13 Skills + XP', 'Levels & Power', 'Perks & Stats', 'Attributes & Bonus', 'Endgame Gear', 'Boss & Raid Ready']
      : ['Aksi Pemain', 'Tambang / Duel / Craft', '13 Skill + XP', 'Level & Power', 'Perk & Stats', 'Atribut & Bonus', 'Gear Endgame', 'Siap Raid & Boss']
    return `<svg viewBox="0 0 760 124" class="w-full h-auto" role="img" aria-label="${escSvg(l[0])} to ${escSvg(l[6])}">
      <defs><marker id="af-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#D4AF37"/></marker></defs>
      <rect x="10" y="22" width="160" height="80" rx="4" fill="#0B1624" stroke="#7EB6CC" stroke-width="1.4"/>
      <text x="90" y="55" text-anchor="middle" fill="#F4EFE6" font-size="13" font-weight="600">${escSvg(l[0])}</text>
      <text x="90" y="76" text-anchor="middle" fill="#A9B7C6" font-size="11">${escSvg(l[1])}</text>
      <line x1="170" y1="62" x2="202" y2="62" stroke="#D4AF37" stroke-width="2" marker-end="url(#af-arr)"/>
      <rect x="206" y="22" width="160" height="80" rx="4" fill="#0B1624" stroke="#D4AF37" stroke-width="1.4"/>
      <text x="286" y="55" text-anchor="middle" fill="#F4EFE6" font-size="13" font-weight="600">${escSvg(l[2])}</text>
      <text x="286" y="76" text-anchor="middle" fill="#A9B7C6" font-size="11">${escSvg(l[3])}</text>
      <line x1="366" y1="62" x2="398" y2="62" stroke="#D4AF37" stroke-width="2" marker-end="url(#af-arr)"/>
      <rect x="402" y="22" width="160" height="80" rx="4" fill="#0B1624" stroke="#E6C27A" stroke-width="1.4"/>
      <text x="482" y="55" text-anchor="middle" fill="#F4EFE6" font-size="13" font-weight="600">${escSvg(l[4])}</text>
      <text x="482" y="76" text-anchor="middle" fill="#A9B7C6" font-size="11">${escSvg(l[5])}</text>
      <line x1="562" y1="62" x2="594" y2="62" stroke="#D4AF37" stroke-width="2" marker-end="url(#af-arr)"/>
      <rect x="598" y="22" width="152" height="80" rx="4" fill="#0B1624" stroke="#34D399" stroke-width="1.4"/>
      <text x="674" y="55" text-anchor="middle" fill="#F4EFE6" font-size="13" font-weight="600">${escSvg(l[6])}</text>
      <text x="674" y="76" text-anchor="middle" fill="#A9B7C6" font-size="11">${escSvg(l[7])}</text>
    </svg>`
  }
  if (id === 'trinket-equip-flow') {
    const l = en
      ? ['1. Hold Trinket', 'From Gacha Crate', '2. Open /trinkets', 'GUI / Right-Click', '3. Equip Slot 1-3', 'Close Menu', '4. Stats Synced', 'Active + ActionBar']
      : ['1. Pegang Trinket', 'Dari Gacha Crate', '2. Buka /trinkets', 'GUI / Klik Kanan', '3. Pasang Slot 1-3', 'Tutup Menu', '4. Stat Tersinkron', 'Aktif + ActionBar']
    return `<svg viewBox="0 0 760 116" class="w-full h-auto" role="img" aria-label="Trinket Equip Flow">
      <defs><marker id="tk-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#E6C27A"/></marker></defs>
      <rect x="10" y="18" width="160" height="76" rx="4" fill="#0B1624" stroke="#D4AF37" stroke-width="1.4"/>
      <text x="90" y="50" text-anchor="middle" fill="#F4EFE6" font-size="12.5" font-weight="600">${escSvg(l[0])}</text>
      <text x="90" y="70" text-anchor="middle" fill="#A9B7C6" font-size="11">${escSvg(l[1])}</text>
      <line x1="170" y1="56" x2="202" y2="56" stroke="#E6C27A" stroke-width="2" marker-end="url(#tk-arr)"/>
      <rect x="206" y="18" width="160" height="76" rx="4" fill="#0B1624" stroke="#7EB6CC" stroke-width="1.4"/>
      <text x="286" y="50" text-anchor="middle" fill="#F4EFE6" font-size="12.5" font-weight="600">${escSvg(l[2])}</text>
      <text x="286" y="70" text-anchor="middle" fill="#A9B7C6" font-size="11">${escSvg(l[3])}</text>
      <line x1="366" y1="56" x2="398" y2="56" stroke="#E6C27A" stroke-width="2" marker-end="url(#tk-arr)"/>
      <rect x="402" y="18" width="160" height="76" rx="4" fill="#0B1624" stroke="#E6C27A" stroke-width="1.4"/>
      <text x="482" y="50" text-anchor="middle" fill="#F4EFE6" font-size="12.5" font-weight="600">${escSvg(l[4])}</text>
      <text x="482" y="70" text-anchor="middle" fill="#A9B7C6" font-size="11">${escSvg(l[5])}</text>
      <line x1="562" y1="56" x2="594" y2="56" stroke="#E6C27A" stroke-width="2" marker-end="url(#tk-arr)"/>
      <rect x="598" y="18" width="152" height="76" rx="4" fill="#0B1624" stroke="#34D399" stroke-width="1.4"/>
      <text x="674" y="50" text-anchor="middle" fill="#F4EFE6" font-size="12.5" font-weight="600">${escSvg(l[6])}</text>
      <text x="674" y="70" text-anchor="middle" fill="#A9B7C6" font-size="11">${escSvg(l[7])}</text>
    </svg>`
  }
  if (id === 'trinket-slots') {
    const def = en ? 'UNLOCKED (Default)' : 'TERBUKA (Default)'
    const lock = en ? 'LOCKED (Progression)' : 'TERKUNCI (Progression)'
    const title = en ? 'AMORFATI Trinket Slot Policy: Non-Admin Default 3 Slots' : 'Kebijakan Slot Trinket AMORFATI: Default Non-Admin 3 Slot'
    return `<svg viewBox="0 0 760 144" class="w-full h-auto" role="img" aria-label="Trinket Slots 1 to 6">
      <text x="380" y="24" text-anchor="middle" fill="#F4EFE6" font-size="13" font-weight="600">${escSvg(title)}</text>
      <rect x="20" y="42" width="110" height="80" rx="4" fill="rgba(52,211,153,0.12)" stroke="#34D399" stroke-width="1.4"/>
      <text x="75" y="75" text-anchor="middle" fill="#F4EFE6" font-size="13" font-weight="700">Slot 1</text>
      <text x="75" y="96" text-anchor="middle" fill="#34D399" font-size="10">${escSvg(def)}</text>
      <rect x="142" y="42" width="110" height="80" rx="4" fill="rgba(52,211,153,0.12)" stroke="#34D399" stroke-width="1.4"/>
      <text x="197" y="75" text-anchor="middle" fill="#F4EFE6" font-size="13" font-weight="700">Slot 2</text>
      <text x="197" y="96" text-anchor="middle" fill="#34D399" font-size="10">${escSvg(def)}</text>
      <rect x="264" y="42" width="110" height="80" rx="4" fill="rgba(52,211,153,0.12)" stroke="#34D399" stroke-width="1.4"/>
      <text x="319" y="75" text-anchor="middle" fill="#F4EFE6" font-size="13" font-weight="700">Slot 3</text>
      <text x="319" y="96" text-anchor="middle" fill="#34D399" font-size="10">${escSvg(def)}</text>
      <rect x="386" y="42" width="110" height="80" rx="4" fill="rgba(212,175,55,0.08)" stroke="#D4AF37" stroke-dasharray="5 3" stroke-width="1.4"/>
      <text x="441" y="75" text-anchor="middle" fill="#E6C27A" font-size="13" font-weight="700">Slot 4</text>
      <text x="441" y="96" text-anchor="middle" fill="#D4AF37" font-size="10">${escSvg(lock)}</text>
      <rect x="508" y="42" width="110" height="80" rx="4" fill="rgba(167,139,250,0.08)" stroke="#A78BFA" stroke-dasharray="5 3" stroke-width="1.4"/>
      <text x="563" y="75" text-anchor="middle" fill="#DDD6FE" font-size="13" font-weight="700">Slot 5</text>
      <text x="563" y="96" text-anchor="middle" fill="#A78BFA" font-size="10">${escSvg(lock)}</text>
      <rect x="630" y="42" width="110" height="80" rx="4" fill="rgba(248,113,113,0.08)" stroke="#F87171" stroke-dasharray="5 3" stroke-width="1.4"/>
      <text x="685" y="75" text-anchor="middle" fill="#FECACA" font-size="13" font-weight="700">Slot 6+</text>
      <text x="685" y="96" text-anchor="middle" fill="#F87171" font-size="10">${escSvg(en ? 'Endgame / Admin' : 'Endgame / Admin')}</text>
    </svg>`
  }
  return ''
}

// Rich Search Index matching original app.js
const searchIndex = computed(() => {
  const items: Array<{ route: string; category: string; title: string; snippet: string }> = []
  for (const sec of sections.value) {
    items.push({ route: sec.id, category: `${sec.num} / ${sec.title}`, title: sec.title, snippet: sec.subtitle || '' })
    for (const blk of sec.blocks || []) {
      if (blk?.type === 'adminDetails') continue
      if (blk.heading) {
        items.push({
          route: sec.id,
          category: `${sec.num} / ${sec.title}`,
          title: blk.heading,
          snippet: blk.paragraphs?.[0] || blk.note || blk.body || ''
        })
      }
      if (blk.items) {
        for (const it of blk.items) {
          if (typeof it === 'object' && it?.title) {
            items.push({ route: sec.id, category: `${sec.num} / ${sec.title}`, title: it.title, snippet: it.body || '' })
          }
        }
      }
    }
  }
  for (const c of dataTables.value.commands || []) {
    items.push({ route: '10-commands-permissions', category: '10 / Commands', title: `${c.cmd} (${c.cost})`, snippet: c.desc || '' })
  }
  for (const s of dataTables.value.moreSwordsCatalog || []) {
    items.push({ route: '03-combat-equipment', category: '03 / MoreSwords', title: s, snippet: t('wiki.swordCatalogSnippet') })
  }
  for (const en of dataTables.value.customEnchants || []) {
    items.push({ route: '13-custom-content', category: '13 / Custom Enchant', title: `${en.name} (${t('wiki.enchMaxLv', { lv: en.maxLv })})`, snippet: en.desc || '' })
  }
  for (const sk of dataTables.value.skills || []) {
    items.push({ route: '02-player-progression', category: `02 / Skill (${sk.category})`, title: `${sk.name} (Max Lv.${sk.maxLv})`, snippet: `${sk.perLevel}. ${sk.whatItDoes}` })
  }
  for (const tk of dataTables.value.trinketCatalog || []) {
    items.push({ route: '15-valhallatrinkets', category: `15 / Trinket (${tk.category})`, title: `${tk.name} (${tk.crate})`, snippet: `${tk.stats}. ${tk.trigger}` })
  }
  const en = isEn.value
  // Tool Trims Encyclopedia (/wiki/tool-trims)
  items.push({
    route: '/wiki/tool-trims',
    category: 'TT / Tool Trims',
    title: en ? 'Tool Trims v3.0.8 Encyclopedia (4 × 11 × 46)' : 'Ensiklopedia Tool Trims v3.0.8 (4 × 11 × 46)',
    snippet: en
      ? 'Interactive Smithing trim simulator, 4 templates, 11 materials, 46 tools, duplication recipes, drop rates & weapon guard (JoeFly).'
      : 'Simulator trim Smithing interaktif, 4 template, 11 material, 46 tool, resep duplikasi, drop rate & proteksi senjata (JoeFly).'
  })
  for (const tpl of (toolTrimsDb as any).templates || []) {
    items.push({
      route: '/wiki/tool-trims',
      category: 'TT / Tool Trim Template',
      title: localizeText(tpl.name, en),
      snippet: [tpl.id, localizeText(tpl.description, en), localizeText(tpl.vanillaSources, en), tpl.amorfatiChestRate ? `Chest ${tpl.amorfatiChestRate}` : ''].filter(Boolean).join(' · ')
    })
  }
  for (const mat of (toolTrimsDb as any).materials || []) {
    items.push({
      route: '/wiki/tool-trims',
      category: 'TT / Trim Material',
      title: localizeText(mat.name, en),
      snippet: [mat.id, mat.itemId, mat.hex].filter(Boolean).join(' · ')
    })
  }
  for (const tool of (toolTrimsDb as any).tools || []) {
    items.push({
      route: '/wiki/tool-trims',
      category: `TT / Trim Tool (${tool.group || tool.tier || 'tool'})`,
      title: localizeText(tool.name, en),
      snippet: [tool.id, tool.group, tool.tier].filter(Boolean).join(' · ')
    })
  }
  for (const dup of (toolTrimsDb as any).duplicationRecipes || []) {
    items.push({
      route: '/wiki/tool-trims',
      category: 'TT / Duplication Recipe',
      title: localizeText(dup.title, en),
      snippet: [dup.id, dup.templateId, localizeText(dup.badgeLabel, en)].filter(Boolean).join(' · ')
    })
  }
  if ((toolTrimsDb as any).protectedWeapons) {
    items.push({
      route: '/wiki/tool-trims',
      category: 'TT / Protected Weapons',
      title: en ? 'Custom / 3D Weapon Trim Guard' : 'Proteksi Trim Senjata Kustom / 3D',
      snippet: localizeText((toolTrimsDb as any).protectedWeapons.summary, en)
    })
  }
  for (const adv of (toolTrimsDb as any).advancements || []) {
    items.push({
      route: '/wiki/tool-trims',
      category: 'TT / Advancement',
      title: localizeText(adv.title || adv.name, en),
      snippet: [adv.id, localizeText(adv.description, en)].filter(Boolean).join(' · ')
    })
  }
  // Custom Items & Recipes Encyclopedia (/wiki/items — all 316 items)
  for (const it of (itemsDb as any).items || []) {
    const bossLabel = it.boss || it.stats?.boss || ''
    items.push({
      route: `/wiki/items#item-${it.id}`,
      category: `IT / ${it.category}${it.subCategory ? ` · ${it.subCategory}` : ''}`,
      title: localizeText(it.name, en),
      snippet: [it.id, bossLabel, localizeText(it.effects, en), localizeText(it.obtain, en)].filter(Boolean).join(' · ')
    })
  }
  // Dungeons, Vaults & Raids Encyclopedia (/wiki/dungeons — all 47 dungeons)
  for (const dg of (dungeonsDb as any).dungeons || []) {
    const mobsList = (dg.mobsAndBosses || []).map((m: any) => m?.name).filter(Boolean).join(', ')
    const keysList = (dg.vaultAndKeys?.keys || []).map((k: any) => `${k?.name || ''} ${k?.id || ''}`.trim()).filter(Boolean).join(', ')
    items.push({
      route: `/wiki/dungeons#dg-${dg.slug}`,
      category: `DG / ${dg.sourcePack} · ${dg.dimension}`,
      title: localizeText(dg.name, en),
      snippet: [dg.slug, dg.creditName, mobsList, keysList, localizeText(dg.vaultAndKeys?.lootHighlights, en)].filter(Boolean).join(' · ')
    })
  }
  // Bosses & Mobs Encyclopedia (/wiki/mobs — all 37 entries)
  for (const mob of mobsDb?.mobs || []) {
    items.push({
      route: `/wiki/mobs#mob-${mob.slug}`,
      category: `MB / ${localizeText(mob.categoryLabel, en) || mob.category}`,
      title: `${mob.name} (${mob.hpRange || ''})`,
      snippet: [mob.internalId, mob.mmr, localizeText(mob[en ? 'en' : 'id']?.summary, en)].filter(Boolean).join(' · ')
    })
  }
  items.push({ route: 'downloads-resourcepack', category: t('wiki.searchRpCat'), title: t('wiki.searchRpTitle'), snippet: t('wiki.searchRpSnippet') })
  items.push({ route: 'guidebook-v2', category: t('wiki.searchBookCat'), title: t('wiki.searchBookTitle'), snippet: t('wiki.searchBookSnippet') })
  return items
})

const searchHits = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return searchIndex.value.slice(0, 14)
  return searchIndex.value
    .filter((it) => it.title.toLowerCase().includes(q) || it.snippet.toLowerCase().includes(q) || it.category.toLowerCase().includes(q))
    .slice(0, 22)
})

function syncHash() {
  const h = (route.hash || '').replace(/^#/, '')
  if (!h) return
  const resolved = resolveWikiChapterTarget(h)
  if (resolved && (resolved === 'guidebook-v2' || resolved === 'downloads-resourcepack' || sections.value.some((s) => s.id === resolved))) {
    activeId.value = resolved
  }
}

watch(() => route.hash, syncHash)

function closeSidebar() {
  if (!sidebarOpen.value) return
  sidebarOpen.value = false
  nextTick(() => drawerBtnRef.value?.focus())
}

function selectSection(id: string) {
  activeId.value = id
  sidebarOpen.value = false
  if (import.meta.client) {
    window.history.replaceState(null, '', `#${id}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function setHitRef(el: HTMLElement | null, idx: number) {
  hitEls[idx] = el
}

function updateSearchScrollFades() {
  const el = searchListRef.value
  if (!el) {
    searchFadeTop.value = false
    searchFadeBottom.value = false
    return
  }
  searchFadeTop.value = el.scrollTop > 6
  searchFadeBottom.value = el.scrollTop + el.clientHeight < el.scrollHeight - 6
}

watch(searchHits, () => {
  activeHitIdx.value = 0
  hitEls.length = 0
  nextTick(updateSearchScrollFades)
})

function openSearch() {
  searchOpen.value = true
  activeHitIdx.value = 0
  nextTick(() => {
    searchInputRef.value?.focus()
    updateSearchScrollFades()
  })
}

function clearSearch() {
  searchQuery.value = ''
  activeHitIdx.value = 0
  nextTick(() => {
    searchInputRef.value?.focus()
    updateSearchScrollFades()
  })
}

function onSearchInputKeydown(ev: KeyboardEvent) {
  const len = searchHits.value.length
  if (!len) return
  if (ev.key === 'ArrowDown') {
    ev.preventDefault()
    activeHitIdx.value = (activeHitIdx.value + 1) % len
    nextTick(() => hitEls[activeHitIdx.value]?.scrollIntoView({ block: 'nearest' }))
  } else if (ev.key === 'ArrowUp') {
    ev.preventDefault()
    activeHitIdx.value = (activeHitIdx.value - 1 + len) % len
    nextTick(() => hitEls[activeHitIdx.value]?.scrollIntoView({ block: 'nearest' }))
  } else if (ev.key === 'Enter') {
    ev.preventDefault()
    const target = searchHits.value[activeHitIdx.value]
    if (target) jumpToHit(target.route)
  }
}

function jumpToHit(id: string) {
  searchOpen.value = false
  sidebarOpen.value = false
  if (id.startsWith('/')) {
    navigateTo(id)
    return
  }
  selectSection(id)
}

async function copyCmd(cmd: string) {
  if (!import.meta.client) return
  try {
    await navigator.clipboard.writeText(cmd)
    showToast(isEn.value ? `Copied: ${cmd}` : `Disalin: ${cmd}`)
  } catch {
    showToast(cmd)
  }
}

function onKeydown(ev: KeyboardEvent) {
  const tag = (document.activeElement?.tagName || '').toLowerCase()
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
    ev.preventDefault()
    openSearch()
  } else if (ev.key === '/' && tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
    ev.preventDefault()
    openSearch()
  } else if (ev.key === 'Escape') {
    if (selectedTrinket.value) selectedTrinket.value = null
    else if (searchOpen.value) searchOpen.value = false
    else if (sidebarOpen.value) closeSidebar()
  }
}

onMounted(() => {
  syncHash()
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('keydown', onKeydown)
  }
})
</script>

<style scoped>
.wiki-anchor {
  scroll-margin-top: 96px;
}

.rp-wrap,
.rp-steps,
.rp-steps li {
  min-width: 0;
  max-width: 100%;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.sec-h2 {
  font-family: var(--font-display);
  font-size: 1.18rem;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 12px;
}

.wiki-search-btn {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  min-width: 220px;
  min-height: 44px;
  padding: 0 12px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.24);
  background: rgba(10, 18, 30, 0.85);
  color: var(--text-muted);
  font-size: 0.85rem;
  cursor: pointer;
}
.wiki-search-btn:hover {
  border-color: var(--gold-light);
  color: var(--text-primary);
}

.wiki-sidebar {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 80;
  width: min(300px, calc(100vw - 44px));
  overflow-y: auto;
  transform: translateX(-104%);
  transition: transform 220ms var(--ease-tide);
  background: rgba(7, 13, 23, 0.98);
  border-radius: 0;
}
.wiki-sidebar.is-open {
  transform: translateX(0);
}

@media (min-width: 1024px) {
  .wiki-sidebar {
    position: sticky;
    top: 88px;
    bottom: auto;
    z-index: auto;
    width: auto;
    max-height: calc(100dvh - 112px);
    transform: none;
    background: var(--surface-panel);
    border-radius: 3px;
  }
}

.wiki-nav-btn {
  width: 100%;
  min-height: 40px;
  padding: 6px 10px;
  border-radius: 3px;
  border: 0;
  border-left: 2px solid transparent;
  background: transparent;
  color: var(--text-secondary);
  font-size: 0.83rem;
  display: flex;
  align-items: center;
  gap: 8px;
  text-align: left;
  cursor: pointer;
  transition: background-color 140ms var(--ease-tide), color 140ms var(--ease-tide), border-color 140ms var(--ease-tide);
}
@media (max-width: 1023px) {
  .wiki-nav-btn {
    min-height: 44px;
  }
}
.wiki-nav-btn:hover {
  background: rgba(212, 175, 55, 0.08);
  color: var(--text-primary);
}
.wiki-nav-btn.active {
  background: rgba(212, 175, 55, 0.14);
  color: var(--gold-light);
  border-left-color: var(--gold-primary);
  font-weight: 600;
}

.wiki-nav-icon :deep(svg) {
  width: 15px;
  height: 15px;
  display: block;
}

.stat-chip {
  padding: 10px 12px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.24);
  background: rgba(7, 13, 23, 0.78);
  display: grid;
  gap: 3px;
  min-width: 0;
}
.stat-label {
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
}
.stat-val {
  font-family: var(--font-mono);
  font-size: 0.84rem;
  color: var(--gold-light);
  overflow-wrap: anywhere;
}

.glyph-badge-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: max-content;
  max-width: none;
  padding: 5px 9px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.34);
  background: rgba(7, 13, 23, 0.9);
  white-space: nowrap;
}
.glyph-badge-img {
  height: 18px;
  width: auto;
  max-width: none;
  object-fit: contain;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  display: block;
}

.wiki-tab-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 9px 18px;
  border-radius: 6px;
  border: 1.5px solid color-mix(in srgb, var(--gold-primary) 26%, rgba(5, 8, 15, 0.92));
  background: var(--bg-raised);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    inset 0 -3px 0 rgba(0, 0, 0, 0.46),
    0 4px 12px rgba(2, 6, 14, 0.42);
  color: var(--text-primary);
  font-family: var(--font-sans);
  font-size: 0.86rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: filter 150ms var(--ease-tide), border-color 150ms var(--ease-tide), background-color 150ms var(--ease-tide), color 150ms var(--ease-tide), transform 90ms var(--ease-tide), box-shadow 120ms var(--ease-tide);
}
.wiki-tab-btn:hover {
  filter: brightness(1.08);
  border-color: color-mix(in srgb, var(--gold-light) 55%, rgba(5, 8, 15, 0.9));
  color: var(--gold-bright);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.2),
    inset 0 -3px 0 rgba(0, 0, 0, 0.48),
    0 6px 18px rgba(2, 6, 14, 0.5);
}
.wiki-tab-btn:active {
  transform: translateY(2px);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.1),
    inset 0 -1px 0 rgba(0, 0, 0, 0.48),
    0 1px 4px rgba(2, 6, 14, 0.4);
}
.wiki-tab-btn:focus-visible {
  outline: 2px solid var(--gold-light);
  outline-offset: 2px;
}
.wiki-tab-btn.active {
  background: linear-gradient(180deg, rgba(212, 175, 55, 0.22), rgba(212, 175, 55, 0.1)), var(--bg-raised);
  border-color: var(--gold-light);
  color: var(--gold-bright);
  box-shadow:
    inset 0 1px 0 rgba(255, 243, 196, 0.24),
    inset 0 -3px 0 rgba(0, 0, 0, 0.48),
    0 5px 16px rgba(2, 6, 14, 0.48);
}
@media (prefers-reduced-motion: reduce) {
  .wiki-tab-btn {
    transition: none;
  }
  .wiki-tab-btn:active {
    transform: none;
  }
}

.am-input {
  min-height: 44px;
  padding: 0 14px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.24);
  background: #070D17;
  color: var(--text-primary);
  font-size: 0.88rem;
  width: 100%;
}
.am-input:focus {
  outline: none;
  border-color: var(--gold-light);
}

.sword-chip {
  padding: 6px 11px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.22);
  background: rgba(10, 18, 30, 0.8);
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--text-primary);
}

.doc-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 3px;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  border: 1px solid rgba(212, 175, 55, 0.28);
  background: rgba(212, 175, 55, 0.1);
  color: var(--gold-light);
}
.doc-badge.tone-version {
  border-color: rgba(126, 182, 204, 0.36);
  background: rgba(59, 110, 140, 0.18);
  color: #B4D7E8;
}

.trinket-card {
  transition: border-color 160ms var(--ease-tide), transform 160ms var(--ease-tide), background-color 160ms var(--ease-tide);
}
.trinket-card:hover {
  border-color: var(--gold-primary);
  background: rgba(18, 32, 50, 0.92);
  transform: translateY(-2px);
}
.trinket-card.src-custom {
  border-left: 3px solid var(--gold-primary);
}
.trinket-card.src-default {
  border-left: 3px solid #3B6E8C;
}

.trinket-rarity {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 2px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  border: 1px solid rgba(169, 183, 198, 0.3);
  color: var(--text-secondary);
}
.trinket-rarity.r-legendary,
.trinket-rarity.r-mythic {
  border-color: rgba(212, 175, 55, 0.55);
  background: rgba(212, 175, 55, 0.14);
  color: var(--gold-light);
}
.trinket-rarity.r-epic {
  border-color: rgba(167, 139, 250, 0.5);
  background: rgba(167, 139, 250, 0.12);
  color: #DDD6FE;
}
.trinket-rarity.r-rare {
  border-color: rgba(126, 182, 204, 0.5);
  background: rgba(59, 110, 140, 0.2);
  color: #B4D7E8;
}
.trinket-rarity.r-uncommon {
  border-color: rgba(52, 211, 153, 0.45);
  background: rgba(52, 211, 153, 0.12);
  color: #6EE7B7;
}

.trinket-kv {
  padding: 10px 12px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.18);
  background: rgba(7, 13, 23, 0.72);
  display: grid;
  gap: 3px;
}
.trinket-kv-label {
  font-size: 0.7rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-muted);
}
.trinket-kv-val {
  font-size: 0.87rem;
  color: var(--text-primary);
  line-height: 1.45;
}

.toc-link {
  position: relative;
  display: block;
  padding: 4px 4px 4px 14px;
  margin-left: -1px;
  border-left: 2px solid transparent;
  font-size: 0.8rem;
  font-weight: 500;
  line-height: 1.4;
  color: var(--text-muted);
  transition: color 150ms var(--ease-tide), border-color 150ms var(--ease-tide), background-color 150ms var(--ease-tide);
}
.toc-link:hover,
.toc-link:focus-visible {
  color: var(--gold-bright);
  font-weight: 700;
  border-left-color: var(--gold-primary);
  background: linear-gradient(90deg, rgba(212, 175, 55, 0.12), transparent);
}

.fade-fast-enter-active,
.fade-fast-leave-active {
  transition: opacity 160ms var(--ease-tide);
}
.fade-fast-enter-from,
.fade-fast-leave-to {
  opacity: 0;
}

/* ==========================================================================
   SEARCH PALETTE — Tide & Amber Command Palette (Hidden Native Scrollbars)
   ========================================================================== */
.search-palette {
  width: 100%;
  max-width: 640px;
  max-height: 78dvh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 5px;
  border: 1px solid rgba(212, 175, 55, 0.36);
  background-color: rgba(8, 15, 26, 0.94);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  box-shadow:
    inset 0 0 0 4px rgba(8, 15, 26, 0.94),
    inset 0 0 0 5px rgba(212, 175, 55, 0.24),
    0 24px 60px rgba(2, 6, 14, 0.72);
}

.search-palette-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  border-bottom: 1px solid rgba(212, 175, 55, 0.16);
  transition: border-color 160ms var(--ease-tide), box-shadow 160ms var(--ease-tide);
}
.search-palette-header:focus-within {
  border-bottom-color: rgba(230, 194, 122, 0.48);
  box-shadow: 0 1px 0 rgba(212, 175, 55, 0.16);
}

.search-palette-input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: none;
  box-shadow: none;
  background: transparent;
  color: var(--text-primary);
  font-family: var(--font-sans);
  font-size: 0.96rem;
  font-weight: 500;
  line-height: 1.4;
}
.search-palette-input::placeholder {
  color: var(--text-muted);
}
.search-palette-input:focus,
.search-palette-input:focus-visible {
  outline: none;
  box-shadow: none;
}
.search-palette-input::-webkit-search-cancel-button,
.search-palette-input::-webkit-search-decoration {
  -webkit-appearance: none;
  appearance: none;
  display: none;
}

.search-palette-clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 34px;
  min-height: 34px;
  border: 0;
  border-radius: 3px;
  background: rgba(148, 174, 200, 0.08);
  color: var(--text-secondary);
  cursor: pointer;
  transition: background-color 140ms var(--ease-tide), color 140ms var(--ease-tide);
}
.search-palette-clear:hover {
  background: rgba(212, 175, 55, 0.16);
  color: var(--gold-bright);
}

.search-palette-esc {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 34px;
  padding: 0 2px;
  border: 0;
  background: transparent;
  cursor: pointer;
  flex-shrink: 0;
}
.search-palette-esc kbd {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--text-secondary);
  background: rgba(14, 27, 43, 0.85);
  border: 1px solid rgba(148, 174, 200, 0.24);
  border-radius: 3px;
  padding: 4px 8px;
  transition: border-color 140ms var(--ease-tide), color 140ms var(--ease-tide), background-color 140ms var(--ease-tide);
}
.search-palette-esc:hover kbd,
.search-palette-esc:focus-visible kbd {
  border-color: rgba(230, 194, 122, 0.56);
  color: var(--gold-bright);
  background: rgba(212, 175, 55, 0.12);
}

.search-palette-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  scroll-behavior: smooth;
  padding: 8px;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2px;
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.search-palette-list::-webkit-scrollbar {
  display: none;
}
.search-palette-list.fade-bottom {
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, #000 calc(100% - 28px), transparent 100%);
  mask-image: linear-gradient(to bottom, #000 0%, #000 calc(100% - 28px), transparent 100%);
}
.search-palette-list.fade-top {
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 24px, #000 100%);
  mask-image: linear-gradient(to bottom, transparent 0%, #000 24px, #000 100%);
}
.search-palette-list.fade-top.fade-bottom {
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
  mask-image: linear-gradient(to bottom, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
}

.search-hit {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-width: 0;
  padding: 11px 14px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  text-align: left;
  cursor: pointer;
  transition: background-color 140ms var(--ease-tide), box-shadow 140ms var(--ease-tide);
}
.search-hit:hover,
.search-hit.is-active {
  background: rgba(212, 175, 55, 0.11);
  box-shadow: inset 2px 0 0 var(--gold-light);
}

.search-hit-cat {
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.search-hit:hover .search-hit-cat,
.search-hit.is-active .search-hit-cat {
  color: rgba(230, 194, 122, 0.85);
}

.search-hit-title {
  font-size: 0.91rem;
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}
.search-hit:hover .search-hit-title,
.search-hit.is-active .search-hit-title {
  color: var(--gold-bright);
}

.search-hit-snippet {
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--text-secondary);
  opacity: 0.82;
  line-height: 1.42;
  margin-top: 2px;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}
@media (min-width: 640px) {
  .search-hit-snippet {
    -webkit-line-clamp: 2;
  }
}

.search-hit-arrow {
  color: var(--gold-light);
  opacity: 0;
  transform: translateX(-4px);
  transition: opacity 150ms var(--ease-tide), transform 150ms var(--ease-tide);
}
.search-hit:hover .search-hit-arrow,
.search-hit.is-active .search-hit-arrow {
  opacity: 1;
  transform: translateX(0);
}

.search-palette-empty {
  padding: 36px 20px;
  text-align: center;
}
.search-palette-reset {
  min-height: 38px;
  padding: 6px 14px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.34);
  background: rgba(14, 27, 43, 0.85);
  color: var(--gold-light);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}
.search-palette-reset:hover {
  border-color: var(--gold-bright);
  background: rgba(212, 175, 55, 0.14);
}

.search-palette-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 18px;
  border-top: 1px solid rgba(212, 175, 55, 0.14);
  background: rgba(5, 10, 18, 0.65);
}
.search-hint-kbd {
  font-family: var(--font-mono);
  font-size: 0.64rem;
  font-weight: 600;
  color: var(--text-secondary);
  background: rgba(14, 27, 43, 0.9);
  border: 1px solid rgba(148, 174, 200, 0.22);
  border-radius: 2px;
  padding: 1px 5px;
  line-height: 1.3;
}
</style>

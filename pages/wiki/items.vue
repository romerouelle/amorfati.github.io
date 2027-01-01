<template>
  <div class="it-page">
    <PageHeader
      :crumb="t('items.crumbCurrent')"
      :title="t('items.title')"
      :lead="t('items.heroSub')"
      :eyebrow="t('items.eyebrow')"
      parent-to="/wiki"
      :parent-label="t('items.crumbWiki')"
    >
      <template #actions>
        <NuxtLink to="/wiki" class="btn-slate font-semibold">
          <NavIcon name="chevron-left" :size="15" />
          <span>{{ t('items.backWiki') }}</span>
        </NuxtLink>
        <a href="#trinket-slots" class="btn-slate font-semibold">{{ t('items.jumpSlots') }}</a>
        <a href="#armor-bridge" class="btn-slate font-semibold">{{ t('items.jumpArmors') }}</a>
        <a href="#trial-key-guard" class="btn-slate font-semibold">{{ t('items.jumpTrialGuard') }}</a>
        <a href="#item-catalog" class="btn-amber font-semibold">
          <span>{{ t('items.jumpCatalog') }}</span>
          <NavIcon name="arrow-right" :size="14" />
        </a>
      </template>
    </PageHeader>

    <div class="w-[min(1280px,calc(100%-32px))] mx-auto py-10 grid gap-10">
      <WikiCatalogTabs group="equipment" />

      <!-- KPI Strip -->
      <section :aria-label="t('items.title')">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <ChronicleFrame ornate padding-class="p-4">
            <div class="it-kpi-value">{{ formatNum(counts.totalItems) }}</div>
            <div class="it-kpi-label">{{ t('items.kpiTotal') }}</div>
            <div class="it-kpi-sub">{{ t('items.kpiTotalSub') }}</div>
          </ChronicleFrame>
          <ChronicleFrame ornate padding-class="p-4">
            <div class="it-kpi-value is-sea">{{ formatNum(craftableCount) }}</div>
            <div class="it-kpi-label">{{ t('items.kpiCraftable') }}</div>
            <div class="it-kpi-sub">{{ t('items.kpiCraftableSub') }}</div>
          </ChronicleFrame>
          <ChronicleFrame ornate padding-class="p-4">
            <div class="it-kpi-value">{{ formatNum(counts.trinkets) }}</div>
            <div class="it-kpi-label">{{ t('items.kpiTrinkets') }}</div>
            <div class="it-kpi-sub">{{ t('items.kpiTrinketsSub') }}</div>
          </ChronicleFrame>
          <ChronicleFrame ornate padding-class="p-4">
            <div class="it-kpi-value is-sea">{{ trinketProg.maxSlots }}</div>
            <div class="it-kpi-label">{{ t('items.kpiMaxSlots') }}</div>
            <div class="it-kpi-sub">{{ t('items.kpiMaxSlotsSub') }}</div>
          </ChronicleFrame>
        </div>
      </section>

      <!-- Trinket 7-Slot Progression Banner -->
      <section id="trinket-slots" class="scroll-anchor grid gap-4">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <div class="grid gap-1.5">
            <h2 class="it-sec-heading">{{ t('items.slotsHeading') }}</h2>
            <p class="it-sec-lead">{{ loc(trinketProg.summary) }}</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <span class="it-mono-pill is-gold">{{ t('items.slotsBadge', { max: trinketProg.maxSlots }) }}</span>
            <code class="it-mono-pill is-sea">{{ t('items.slotsMenuChip', { cmd: trinketProg.menuCommand }) }}</code>
            <code class="it-mono-pill">{{ t('items.slotsClaimChip', { cmd: trinketProg.claimCommand }) }}</code>
          </div>
        </div>

        <ChronicleFrame ornate accent-left padding-class="p-5 grid gap-4">
          <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <!-- Slots 1-3 Default Open -->
            <div class="it-slot-card is-default md:col-span-full">
              <div class="flex flex-wrap items-center gap-3 min-w-0">
                <div class="flex items-center gap-1.5 shrink-0">
                  <span
                    v-for="n in trinketProg.defaultUnlocked"
                    :key="n"
                    class="it-slot-num is-open"
                  >
                    {{ n }}
                  </span>
                </div>
                <div class="grid gap-0.5 min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-[0.9rem] font-semibold text-ivory">
                      {{ t('items.slotsDefaultTitle') }}
                    </span>
                    <span class="it-mono-pill is-active">{{ t('items.statusACTIVE') }}</span>
                  </div>
                  <p class="text-[0.8rem] text-mist leading-relaxed">
                    {{ t('items.slotsDefaultBody') }}
                  </p>
                </div>
              </div>
              <code class="it-inline-code shrink-0 self-start md:self-center">{{ trinketProg.menuCommand }}</code>
            </div>

            <!-- Slots 4-7 Unlockable -->
            <div
              v-for="slot in trinketProg.slots"
              :key="slot.slot"
              class="it-slot-card"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-[0.9rem] font-semibold text-ivory">
                  {{ t('items.slotsSlotLabel', { slot: slot.slot }) }}
                </span>
                <span class="it-mono-pill is-gold">{{ t('items.slotsUnlockStatus') }}</span>
              </div>

              <div class="it-slot-mat">
                <div class="it-slot-icon">
                  <img decoding="async"
                    :src="assetUrl(slot.requiredMaterialIcon)"
                    :alt="slot.requiredMaterialLabel"
                    width="28"
                    height="28"
                    loading="lazy"
                    class="pixelated"
                  />
                </div>
                <div class="min-w-0 grid">
                  <span class="text-[0.7rem] text-muted">{{ t('items.slotsMatLabel') }}</span>
                  <span class="text-[0.82rem] font-semibold text-ivory truncate">
                    {{ slot.requiredAmount }}× {{ slot.requiredMaterialLabel }}
                  </span>
                </div>
              </div>

              <dl class="it-slot-stats">
                <div>
                  <dt>{{ t('items.slotsVaultLabel') }}</dt>
                  <dd class="font-mono text-amber-light">${{ formatNum(slot.vaultCost) }}</dd>
                </div>
                <div>
                  <dt>{{ t('items.slotsRankLabel') }}</dt>
                  <dd>
                    <span class="text-ivory">{{ slot.minRankLabel }}</span>
                    <span class="font-mono text-[0.7rem] text-muted ml-1">
                      ({{ t('items.slotsRankPoints', { points: formatNum(slot.minRankPoints) }) }})
                    </span>
                  </dd>
                </div>
                <div>
                  <dt>{{ t('items.slotsPowerLabel') }}</dt>
                  <dd class="font-mono text-tide-mist">{{ t('items.slotsPowerVal', { power: slot.minPowerLevel }) }}</dd>
                </div>
              </dl>

              <div class="it-cmd-bar mt-auto">
                <code class="it-cmd-code" :title="slot.command">{{ slot.command }}</code>
                <button
                  type="button"
                  class="it-copy-btn shrink-0"
                  @click="copyCommand(slot.command, `slot-${slot.slot}`)"
                >
                  <NavIcon :name="copiedKey === `slot-${slot.slot}` ? 'check' : 'copy'" :size="13" />
                  <span>{{ copiedKey === `slot-${slot.slot}` ? t('items.slotsCopied') : t('items.slotsCopyCmd') }}</span>
                </button>
              </div>
            </div>
          </div>

          <p class="text-[0.81rem] text-mist leading-relaxed border-t border-[rgba(236,232,223,0.08)] pt-3">
            {{ t('items.slotsBedrockNote') }}
          </p>
        </ChronicleFrame>
      </section>

      <!-- Custom 3D Armors Bridge + Trial Key Guard -->
      <section class="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-5 items-stretch">
        <!-- Custom Armor Bridge Card -->
        <ChronicleFrame id="armor-bridge" ornate accent-left padding-class="scroll-anchor p-5 flex flex-col justify-between gap-4">
          <div class="flex flex-wrap sm:flex-nowrap items-start gap-4">
            <div class="it-bridge-icon shrink-0">
              <img decoding="async"
                :src="assetUrl(armorsBridge.previewIcon)"
                :alt="loc(armorsBridge.title)"
                width="56"
                height="56"
                loading="lazy"
                class="pixelated"
              />
            </div>
            <div class="grid gap-1.5 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="it-mono-pill is-gold">{{ t('items.armorBridgeBadge') }}</span>
                <span class="it-mono-pill">{{ armorsBridge.to }}</span>
              </div>
              <h2 class="text-[1.08rem] font-semibold text-ivory leading-snug">
                {{ loc(armorsBridge.title) }}
              </h2>
              <p class="text-[0.84rem] text-mist leading-relaxed">
                {{ loc(armorsBridge.description) }}
              </p>
            </div>
          </div>

          <div class="grid gap-4">
            <div class="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <div class="it-mini-stat">
                <span class="it-mini-val">{{ armorsBridge.meta.fullSets }}</span>
                <span class="it-mini-lbl">{{ t('items.armorBridgeSets') }}</span>
              </div>
              <div class="it-mini-stat">
                <span class="it-mini-val">{{ armorsBridge.meta.standaloneRelics }}</span>
                <span class="it-mini-lbl">{{ t('items.armorBridgeRelics') }}</span>
              </div>
              <div class="it-mini-stat">
                <span class="it-mini-val">{{ armorsBridge.meta.totalPieces }}</span>
                <span class="it-mini-lbl">{{ t('items.armorBridgePieces') }}</span>
              </div>
              <div class="it-mini-stat">
                <span class="it-mini-val">{{ armorsBridge.meta.totalRecipes }}</span>
                <span class="it-mini-lbl">{{ t('items.armorBridgeRecipes') }}</span>
              </div>
              <div class="it-mini-stat col-span-2 sm:col-span-1">
                <span class="it-mini-val is-sea">
                  {{ armorsBridge.meta.maxCap.armor }} / {{ armorsBridge.meta.maxCap.toughness }}
                </span>
                <span class="it-mini-lbl">{{ t('items.armorBridgeCap') }}</span>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-3">
              <NuxtLink :to="armorsBridge.to" class="btn-amber font-semibold !min-h-[40px] !px-4 text-[0.84rem]">
                <span>{{ t('items.armorBridgeCta') }}</span>
                <NavIcon name="arrow-right" :size="14" />
              </NuxtLink>
            </div>
          </div>
        </ChronicleFrame>

        <!-- Vanilla Trial Key Separation Guard -->
        <ChronicleFrame id="trial-key-guard" ornate padding-class="scroll-anchor p-5 flex flex-col justify-between gap-4 border-l-[3px] border-l-[#72b8cc]">
          <div class="grid gap-2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="it-mono-pill is-sea">{{ t('items.trialGuardBadge') }}</span>
            </div>
            <h2 class="text-[1.04rem] font-semibold text-ivory leading-snug">
              {{ loc(trialKeyCallout.title) }}
            </h2>
            <p class="text-[0.83rem] text-mist leading-relaxed">
              {{ loc(trialKeyCallout.body) }}
            </p>
          </div>

          <div class="grid sm:grid-cols-2 gap-2.5">
            <div class="it-key-box">
              <div class="flex items-center gap-2 shrink-0">
                <img decoding="async"
                  :src="assetUrl(trialKeyCallout.vanillaIcon)"
                  alt="Vanilla Trial Key"
                  width="28"
                  height="28"
                  loading="lazy"
                  class="pixelated"
                />
                <img decoding="async"
                  :src="assetUrl(trialKeyCallout.ominousVanillaIcon)"
                  alt="Vanilla Ominous Trial Key"
                  width="28"
                  height="28"
                  loading="lazy"
                  class="pixelated"
                />
              </div>
              <div class="min-w-0">
                <div class="text-[0.78rem] font-semibold text-ivory">{{ t('items.trialGuardVanillaLabel') }}</div>
                <div class="text-[0.71rem] text-muted">{{ t('items.trialGuardVanillaHint') }}</div>
              </div>
            </div>

            <div class="it-key-box is-custom">
              <img decoding="async"
                :src="assetUrl(trialKeyCallout.customSampleIcon)"
                alt="AMORFATI DnT Key"
                width="28"
                height="28"
                loading="lazy"
                class="pixelated shrink-0"
              />
              <div class="min-w-0">
                <div class="text-[0.78rem] font-semibold text-amber-light">{{ t('items.trialGuardCustomLabel') }}</div>
                <div class="text-[0.71rem] text-muted font-mono truncate">{{ t('items.trialGuardCustomHint') }}</div>
              </div>
            </div>
          </div>

          <div>
            <button
              type="button"
              class="btn-slate !min-h-[38px] !px-3.5 text-[0.8rem] font-semibold"
              @click="jumpToKeysCategory"
            >
              <span>{{ t('items.trialGuardFilterCta') }}</span>
              <NavIcon name="arrow-right" :size="14" />
            </button>
          </div>
        </ChronicleFrame>
      </section>

      <!-- Main Item Catalog -->
      <section id="item-catalog" tabindex="-1" class="scroll-anchor grid gap-5">
        <div class="grid gap-1.5">
          <h2 class="it-sec-heading">{{ t('items.catalogHeading') }}</h2>
          <p class="it-sec-lead">{{ t('items.catalogLead') }}</p>
        </div>

        <!-- Category Tabs -->
        <div class="it-cat-tabs" role="tablist" :aria-label="t('items.catalogHeading')">
          <button
            type="button"
            role="tab"
            :aria-selected="selectedCategory === 'all'"
            class="it-cat-pill"
            :class="{ 'is-active': selectedCategory === 'all' }"
            @click="selectedCategory = 'all'"
          >
            <span>{{ t('items.allCategories', { count: items.length }) }}</span>
          </button>
          <button
            v-for="cat in categories"
            :key="cat.id"
            type="button"
            role="tab"
            :aria-selected="selectedCategory === cat.id"
            class="it-cat-pill"
            :class="{ 'is-active': selectedCategory === cat.id }"
            @click="selectedCategory = cat.id"
          >
            <span>{{ loc(cat.label) }}</span>
          </button>
        </div>

        <!-- Active Category Description / Caveat Banner -->
        <div
          v-if="activeCategoryInfo"
          class="it-context-banner"
          :class="{ 'is-warn': activeCategoryInfo.id === 'moreswords' || activeCategoryInfo.id === 'keys' }"
        >
          <div class="text-[0.84rem] text-ivory leading-relaxed">
            {{ loc(activeCategoryInfo.description) }}
          </div>
          <div v-if="activeCategoryInfo.id === 'moreswords'" class="it-mono-pill is-gold shrink-0">
            {{ loc(meta.moreSwordsCaveat) }}
          </div>
          <div v-else-if="activeCategoryInfo.id === 'keys'" class="it-mono-pill is-sea shrink-0">
            {{ t('items.trialGuardBadge') }}
          </div>
        </div>

        <!-- Multi-Filter Toolbar -->
        <ChronicleFrame padding-class="p-4 grid gap-3">
          <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(220px,1.5fr)_repeat(3,minmax(150px,1fr))_auto]">
            <!-- Search -->
            <label class="it-field">
              <span class="it-field-label">{{ t('items.searchLabel') }}</span>
              <span class="it-search-wrap">
                <NavIcon name="search" :size="15" class="it-search-icon" />
                <input
                  v-model="searchQuery"
                  type="search"
                  class="it-input it-input-search"
                  :placeholder="t('items.searchPlaceholder')"
                />
                <button
                  v-if="searchQuery"
                  type="button"
                  class="it-clear-x"
                  :aria-label="t('items.clearSearch')"
                  @click="searchQuery = ''"
                >
                  ×
                </button>
              </span>
            </label>

            <!-- Obtain Source Dropdown -->
            <label class="it-field">
              <span class="it-field-label">{{ t('items.filterSource') }}</span>
              <select v-model="selectedObtainSource" class="it-select">
                <option value="all">{{ t('items.filterAll') }}</option>
                <option
                  v-for="src in obtainSourceOptions"
                  :key="src.id"
                  :value="src.id"
                >
                  {{ src.label }} ({{ src.count }})
                </option>
              </select>
            </label>

            <!-- Rarity Dropdown -->
            <label class="it-field">
              <span class="it-field-label">{{ t('items.filterRarity') }}</span>
              <select v-model="selectedRarity" class="it-select">
                <option value="all">{{ t('items.filterAll') }}</option>
                <option
                  v-for="rar in rarityOptions"
                  :key="rar.id"
                  :value="rar.id"
                >
                  {{ loc(rar.label) }} ({{ rar.count }})
                </option>
              </select>
            </label>

            <!-- Availability Dropdown -->
            <label class="it-field">
              <span class="it-field-label">{{ t('items.filterAvailability') }}</span>
              <select v-model="selectedAvailability" class="it-select">
                <option value="all">{{ t('items.filterAll') }}</option>
                <option
                  v-for="st in availabilityOptions"
                  :key="st.id"
                  :value="st.id"
                >
                  {{ statusLabel(st.id) }} ({{ st.count }})
                </option>
              </select>
            </label>

            <!-- Craftable Toggle -->
            <div class="it-field self-end">
              <button
                type="button"
                class="it-toggle-btn"
                :class="{ 'is-active': craftableOnly }"
                :aria-pressed="craftableOnly"
                @click="craftableOnly = !craftableOnly"
              >
                <span class="it-toggle-dot" aria-hidden="true" />
                <span>{{ t('items.craftableOnly', { count: craftableCount }) }}</span>
              </button>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[rgba(236,232,223,0.08)]">
            <span class="text-[0.8rem] text-mist font-mono tabular-nums">
              {{ rangeSummary }}
            </span>

            <button
              v-if="hasActiveFilters"
              type="button"
              class="it-reset-btn"
              @click="resetFilters"
            >
              {{ t('items.clearFilters') }}
            </button>
          </div>
        </ChronicleFrame>

        <!-- Item Card Grid -->
        <div
          v-if="pageResult.items.length > 0"
          class="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          <article
            v-for="item in pageResult.items"
            :id="`item-${item.id}`"
            :key="item.id"
            class="it-card-shell scroll-anchor"
            :class="{
              'is-highlighted': highlightedId === item.id,
              'is-non-active': item.availabilityStatus !== 'ACTIVE'
            }"
            :style="{ '--rarity-color': rarityColor(item.rarity) }"
          >
            <button
              type="button"
              class="it-card-btn"
              @click="openModal(item, $event)"
            >
              <span class="it-card-top">
                <span class="it-sprite-frame">
                  <img decoding="async"
                    :src="assetUrl(item.icon)"
                    :alt="loc(item.name)"
                    width="44"
                    height="44"
                    loading="lazy"
                    class="pixelated"
                  />
                </span>
                <span class="it-card-head">
                  <span class="it-card-name">{{ loc(item.name) }}</span>
                  <span class="it-card-sub">
                    {{ categoryShortName(item.category) }}
                    <span v-if="item.subCategory" class="it-sub-sep">·</span>
                    <span v-if="item.subCategory">{{ subCategoryLabel(item.subCategory) }}</span>
                  </span>
                </span>
              </span>

              <span class="it-card-badges">
                <span class="it-rarity-pill" :style="{ color: rarityColor(item.rarity), borderColor: rarityBorder(item.rarity) }">
                  {{ rarityLabel(item.rarity) }}
                </span>
                <span class="it-status-pill" :class="statusClass(item.availabilityStatus)">
                  {{ statusLabel(item.availabilityStatus) }}
                </span>
                <span v-if="item.craftable && item.recipe" class="it-craft-pill">
                  {{ t('items.craftableChip') }} · {{ recipeKindShort(item.recipe.kind) }}
                </span>
              </span>

              <span class="it-card-effect">
                {{ loc(item.effects) }}
              </span>

              <span class="it-card-foot">
                <span class="it-card-id">{{ item.id }}</span>
                <span v-if="item.boss" class="it-card-boss">{{ item.boss }}</span>
              </span>
            </button>
          </article>
        </div>

        <!-- Empty State -->
        <ChronicleFrame v-else padding-class="p-10 text-center grid gap-3 justify-items-center">
          <div class="text-[1rem] font-semibold text-ivory">{{ t('items.resultEmpty') }}</div>
          <p class="text-[0.86rem] text-mist max-w-[50ch]">{{ t('items.resultEmptyHint') }}</p>
          <button
            type="button"
            class="btn-amber !min-h-[38px] !px-4 text-[0.82rem] font-semibold mt-1"
            @click="resetFilters"
          >
            {{ t('items.clearFilters') }}
          </button>
        </ChronicleFrame>

        <!-- Pagination -->
        <nav
          v-if="pageResult.totalPages > 1"
          class="it-pagination"
          :aria-label="t('items.paginationLabel')"
        >
          <button
            type="button"
            class="it-page-btn"
            :disabled="pageResult.page <= 1"
            @click="goToPage(pageResult.page - 1)"
          >
            <NavIcon name="chevron-left" :size="15" />
            <span>{{ t('items.pagePrev') }}</span>
          </button>

          <div class="it-page-numbers">
            <template v-for="(entry, idx) in paginationButtons" :key="`${entry}-${idx}`">
              <span v-if="entry === '...'" class="it-page-ellipsis">…</span>
              <button
                v-else
                type="button"
                class="it-page-num"
                :class="{ 'is-active': pageResult.page === entry }"
                :aria-current="pageResult.page === entry ? 'page' : undefined"
                @click="goToPage(entry)"
              >
                {{ entry }}
              </button>
            </template>
          </div>

          <button
            type="button"
            class="it-page-btn"
            :disabled="pageResult.page >= pageResult.totalPages"
            @click="goToPage(pageResult.page + 1)"
          >
            <span>{{ t('items.pageNext') }}</span>
            <NavIcon name="chevron-right" :size="15" />
          </button>

          <span class="it-page-status">
            {{ t('items.pageStatus', { page: pageResult.page, total: pageResult.totalPages }) }}
          </span>
        </nav>
      </section>

      <!-- Data Sources & Creator Credits -->
      <section class="grid gap-4 pt-4 border-t border-[rgba(236,232,223,0.09)]">
        <h2 class="it-sec-heading">{{ t('items.sourcesHeading') }}</h2>
        <div class="grid md:grid-cols-3 gap-4">
          <ChronicleFrame
            v-for="src in meta.sources"
            :key="src.name"
            accent-left
            padding-class="p-4 flex flex-col justify-between gap-3"
          >
            <div class="grid gap-1.5">
              <strong class="text-[0.9rem] text-ivory">{{ src.name }}</strong>
              <p class="text-[0.8rem] text-mist leading-relaxed">{{ loc(src.note) }}</p>
            </div>
            <a
              v-if="src.url"
              :href="src.url"
              target="_blank"
              rel="noopener noreferrer"
              class="it-ext-link self-start"
            >
              <span>{{ t('items.sourcesOpenLink') }}</span>
              <NavIcon name="external" :size="13" />
            </a>
          </ChronicleFrame>
        </div>

        <div class="grid gap-3 pt-2">
          <h3 class="text-[0.86rem] font-semibold text-mist">{{ t('items.footerLinksHeading') }}</h3>
          <div class="flex flex-wrap gap-2.5">
            <NuxtLink to="/wiki/tool-trims" class="btn-slate !min-h-[40px] !px-4 text-[0.82rem] font-semibold">
              <span>{{ t('items.footerToolTrims') }}</span>
              <NavIcon name="arrow-right" :size="14" />
            </NuxtLink>
            <NuxtLink to="/wiki/dungeons" class="btn-slate !min-h-[40px] !px-4 text-[0.82rem] font-semibold">
              <span>{{ t('items.footerDungeons') }}</span>
              <NavIcon name="arrow-right" :size="14" />
            </NuxtLink>
            <NuxtLink to="/wiki/armors" class="btn-slate !min-h-[40px] !px-4 text-[0.82rem] font-semibold">
              <span>{{ t('items.footerArmors') }}</span>
              <NavIcon name="arrow-right" :size="14" />
            </NuxtLink>
            <NuxtLink to="/wiki/mobs" class="btn-slate !min-h-[40px] !px-4 text-[0.82rem] font-semibold">
              <span>{{ t('items.footerMobs') }}</span>
              <NavIcon name="arrow-right" :size="14" />
            </NuxtLink>
          </div>
        </div>
      </section>
    </div>

    <!-- Keyboard-Accessible Item Detail Modal -->
    <Teleport to="body">
      <div
        v-if="selectedItem"
        ref="modalDialogRef"
        class="it-modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="it-modal-title"
        @click.self="closeModal"
      >
        <div
          class="it-modal-shell"
          :style="{ '--rarity-color': rarityColor(selectedItem.rarity) }"
        >
          <header class="it-modal-head">
            <div class="flex items-center gap-3.5 min-w-0">
              <div class="it-modal-sprite shrink-0">
                <img decoding="async"
                  :src="assetUrl(selectedItem.icon)"
                  :alt="loc(selectedItem.name)"
                  width="52"
                  height="52"
                  class="pixelated"
                />
              </div>
              <div class="min-w-0 grid gap-1">
                <h2 id="it-modal-title" class="text-[1.18rem] font-semibold text-ivory leading-tight">
                  {{ loc(selectedItem.name) }}
                </h2>
                <div class="flex flex-wrap items-center gap-2">
                  <code class="it-inline-code">{{ selectedItem.id }}</code>
                  <button
                    type="button"
                    class="it-copy-btn"
                    @click="copyShareLink(selectedItem.id)"
                  >
                    <NavIcon :name="copiedKey === `link-${selectedItem.id}` ? 'check' : 'copy'" :size="13" />
                    <span>{{ copiedKey === `link-${selectedItem.id}` ? t('items.modalLinkCopied') : t('items.modalCopyLink') }}</span>
                  </button>
                </div>
              </div>
            </div>

            <button
              ref="modalCloseBtnRef"
              type="button"
              class="it-modal-close"
              :aria-label="t('items.modalCloseAria')"
              @click="closeModal"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </header>

          <div ref="modalBodyRef" class="it-modal-body">
            <!-- Badges Row -->
            <div class="flex flex-wrap gap-2">
              <span class="it-rarity-pill" :style="{ color: rarityColor(selectedItem.rarity), borderColor: rarityBorder(selectedItem.rarity) }">
                {{ rarityLabel(selectedItem.rarity) }}
              </span>
              <span class="it-status-pill" :class="statusClass(selectedItem.availabilityStatus)">
                {{ statusLabel(selectedItem.availabilityStatus) }}
              </span>
              <span class="it-mono-pill">{{ categoryShortName(selectedItem.category) }}</span>
              <span v-if="selectedItem.subCategory" class="it-mono-pill">
                {{ subCategoryLabel(selectedItem.subCategory) }}
              </span>
              <span
                v-for="src in (selectedItem.obtainSources || [])"
                :key="src"
                class="it-mono-pill is-sea"
              >
                {{ obtainSourceLabel(src) }}
              </span>
            </div>

            <!-- Conditional Callouts -->
            <div
              v-if="selectedItem.availabilityNote"
              class="it-alert"
              :class="statusClass(selectedItem.availabilityStatus)"
            >
              <strong>{{ statusLabel(selectedItem.availabilityStatus) }}:</strong>
              {{ loc(selectedItem.availabilityNote) }}
            </div>

            <div
              v-if="selectedItem.stats?.enderDragonPeerlessImmunity === true"
              class="it-alert is-status-disabled"
            >
              <strong>{{ t('items.modalPeerlessWarnTitle') }}</strong>
              <span class="block mt-1">{{ t('items.modalPeerlessWarnBody') }}</span>
            </div>

            <div
              v-if="selectedItem.category === 'moreswords'"
              class="it-alert is-status-locked"
            >
              {{ loc(meta.moreSwordsCaveat) }}
            </div>

            <div
              v-if="selectedItem.category === 'keys' && selectedItem.subCategory === 'dnt-key'"
              class="it-alert is-status-sea"
            >
              {{ t('items.modalKeyGuardNote') }}
            </div>

            <!-- Main Detail Cards -->
            <div class="grid gap-3 md:grid-cols-2">
              <div class="it-detail-box">
                <div class="it-detail-label">{{ t('items.modalEffects') }}</div>
                <p class="it-detail-text">{{ loc(selectedItem.effects) }}</p>
              </div>
              <div class="it-detail-box">
                <div class="it-detail-label">{{ t('items.modalObtain') }}</div>
                <p class="it-detail-text">{{ loc(selectedItem.obtain) }}</p>
              </div>
              <div class="it-detail-box">
                <div class="it-detail-label">{{ t('items.modalUsage') }}</div>
                <p class="it-detail-text">{{ loc(selectedItem.usage) }}</p>
              </div>
              <div class="it-detail-box grid gap-2.5 content-start">
                <div v-if="selectedItem.cooldown">
                  <div class="it-detail-label">{{ t('items.modalCooldown') }}</div>
                  <p class="it-detail-text font-mono text-amber-light">{{ loc(selectedItem.cooldown) }}</p>
                </div>
                <div v-if="selectedItem.sourcePlugin">
                  <div class="it-detail-label">{{ t('items.modalSourcePlugin') }}</div>
                  <p class="it-detail-text font-mono text-[0.78rem]">{{ selectedItem.sourcePlugin }}</p>
                </div>
              </div>
            </div>

            <!-- Recipe Visual Renderer -->
            <section v-if="selectedItem.craftable && selectedItem.recipe" class="grid gap-2.5">
              <h3 class="it-modal-sec-title">{{ t('items.modalRecipeHeading') }}</h3>

              <!-- 1. Crafting 3x3 -->
              <CraftingGrid3x3
                v-if="selectedItem.recipe.kind === 'crafting_3x3'"
                :recipe="asCraftingRecipe(selectedItem.recipe)"
                :result-icon="selectedItem.recipe.resultIcon || selectedItem.icon"
                :result-label="selectedItem.recipe.resultLabel || loc(selectedItem.name)"
                :result-amount="selectedItem.recipe.resultAmount || 1"
                :title="t('items.recipeCraftingTitle')"
                :badge-label="t('items.recipeCraftingBadge')"
                badge-tone="neutral"
              />

              <!-- 2. Smithing Table (supports template: null!) -->
              <SmithingRecipeCard
                v-else-if="selectedItem.recipe.kind === 'smithing'"
                :template-icon="selectedItem.recipe.template?.icon || null"
                :template-label="selectedItem.recipe.template?.label || null"
                :base-icon="selectedItem.recipe.base?.icon || null"
                :base-label="selectedItem.recipe.base?.label || '-'"
                :material-icon="selectedItem.recipe.material?.icon || null"
                :material-label="selectedItem.recipe.material?.label || '-'"
                :result-icon="selectedItem.recipe.resultIcon || selectedItem.icon"
                :result-label="selectedItem.recipe.resultLabel || loc(selectedItem.name)"
                :title="t('items.recipeSmithingTitle')"
                :badge-label="selectedItem.recipe.template ? t('items.recipeSmithingBadge') : t('items.recipeSmithingNoTemplate')"
              />

              <!-- 3. Stonecutter -->
              <div
                v-else-if="selectedItem.recipe.kind === 'stonecutter'"
                class="it-recipe-card"
              >
                <div class="it-recipe-head">
                  <span class="it-recipe-title">{{ t('items.recipeStonecutterTitle') }}</span>
                  <span class="it-mono-pill is-sea">{{ t('items.recipeStonecutterBadge') }}</span>
                </div>
                <div class="it-scut-stage">
                  <div class="it-recipe-slot-wrap">
                    <span class="it-slot-cap">{{ t('items.recipeStonecutterInput') }}</span>
                    <div class="it-recipe-slot">
                      <img decoding="async"
                        v-if="selectedItem.recipe.input?.icon"
                        :src="assetUrl(selectedItem.recipe.input.icon)"
                        :alt="selectedItem.recipe.input.label || ''"
                        width="38"
                        height="38"
                        class="pixelated"
                      />
                      <span v-else class="it-slot-token">{{ shortToken(selectedItem.recipe.input?.rawId || selectedItem.recipe.input?.label) }}</span>
                      <span v-if="(selectedItem.recipe.input?.amount || 1) > 1" class="it-slot-qty">
                        ×{{ selectedItem.recipe.input?.amount }}
                      </span>
                    </div>
                    <span class="text-[0.78rem] text-ivory">{{ selectedItem.recipe.input?.label || '-' }}</span>
                  </div>

                  <div class="it-scut-arrow" aria-hidden="true">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <line x1="4" y1="12" x2="20" y2="12" />
                      <polyline points="14 6 20 12 14 18" />
                    </svg>
                  </div>

                  <div class="it-recipe-slot-wrap">
                    <span class="it-slot-cap">{{ t('items.recipeStonecutterOutput') }}</span>
                    <div class="it-recipe-slot is-result">
                      <img decoding="async"
                        :src="assetUrl(selectedItem.recipe.resultIcon || selectedItem.icon)"
                        :alt="selectedItem.recipe.resultLabel || loc(selectedItem.name)"
                        width="42"
                        height="42"
                        class="pixelated"
                      />
                      <span v-if="(selectedItem.recipe.resultAmount || 1) > 1" class="it-slot-qty">
                        ×{{ selectedItem.recipe.resultAmount }}
                      </span>
                    </div>
                    <span class="text-[0.78rem] text-amber-light font-semibold">
                      {{ selectedItem.recipe.resultLabel || loc(selectedItem.name) }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- 4. Altar of the Accursed -->
              <div
                v-else-if="selectedItem.recipe.kind === 'altar'"
                class="it-recipe-card is-altar"
              >
                <div class="it-recipe-head">
                  <span class="it-recipe-title">{{ t('items.recipeAltarTitle') }}</span>
                  <span class="it-mono-pill is-gold">
                    {{ t('items.recipeAltarBadge', { count: (selectedItem.recipe.ingredients || []).length }) }}
                  </span>
                </div>

                <div class="it-altar-stage">
                  <div class="it-altar-grid">
                    <div
                      v-for="(ing, idx) in (selectedItem.recipe.ingredients || [])"
                      :key="`${ing.id || ing.rawId || idx}-${idx}`"
                      class="it-recipe-slot"
                      :title="`${ing.amount || 1}× ${ing.label || ing.rawId || ''}`"
                    >
                      <img decoding="async"
                        v-if="ing.icon"
                        :src="assetUrl(ing.icon)"
                        :alt="ing.label || ing.rawId || ''"
                        width="34"
                        height="34"
                        class="pixelated"
                      />
                      <span v-else class="it-slot-token">{{ shortToken(ing.rawId || ing.label) }}</span>
                      <span v-if="(ing.amount || 1) > 1" class="it-slot-qty">×{{ ing.amount }}</span>
                    </div>
                  </div>

                  <div class="it-scut-arrow" aria-hidden="true">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <line x1="4" y1="12" x2="20" y2="12" />
                      <polyline points="14 6 20 12 14 18" />
                    </svg>
                  </div>

                  <div class="it-recipe-slot is-result" :title="selectedItem.recipe.resultLabel || loc(selectedItem.name)">
                    <img decoding="async"
                      :src="assetUrl(selectedItem.recipe.resultIcon || selectedItem.icon)"
                      :alt="selectedItem.recipe.resultLabel || loc(selectedItem.name)"
                      width="42"
                      height="42"
                      class="pixelated"
                    />
                    <span v-if="(selectedItem.recipe.resultAmount || 1) > 1" class="it-slot-qty">
                      ×{{ selectedItem.recipe.resultAmount }}
                    </span>
                  </div>
                </div>

                <div class="border-t border-[rgba(236,232,223,0.09)] pt-3">
                  <div class="text-[0.72rem] text-muted mb-2">
                    {{ t('items.recipeAltarTotals', { count: selectedItem.recipe.totalItemCount ?? sumIngredientAmounts(selectedItem.recipe.ingredients) }) }}
                  </div>
                  <div class="flex flex-wrap gap-1.5">
                    <span
                      v-for="(ing, idx) in (selectedItem.recipe.ingredients || [])"
                      :key="`chip-${ing.id || idx}-${idx}`"
                      class="it-ing-chip"
                    >
                      <img decoding="async"
                        v-if="ing.icon"
                        :src="assetUrl(ing.icon)"
                        :alt="ing.label || ''"
                        width="16"
                        height="16"
                        class="pixelated shrink-0"
                      />
                      <strong class="font-mono text-amber-light">{{ ing.amount || 1 }}×</strong>
                      <span>{{ ing.label || ing.rawId }}</span>
                    </span>
                  </div>
                </div>
              </div>

              <!-- Optional Recipe Notes -->
              <div v-if="selectedItem.recipe.notes" class="it-recipe-note">
                <strong class="text-ivory">{{ t('items.recipeNotesLabel') }}:</strong>
                {{ loc(selectedItem.recipe.notes) }}
              </div>
            </section>

            <!-- Stats Key-Value Table -->
            <section v-if="selectedItemStats.length > 0" class="grid gap-2.5">
              <h3 class="it-modal-sec-title">{{ t('items.modalStatsHeading') }}</h3>
              <div class="overflow-x-auto it-stats-wrap">
                <table class="it-stats-table">
                  <tbody>
                    <tr v-for="row in selectedItemStats" :key="row.key">
                      <th scope="row">{{ row.label }}</th>
                      <td>
                        <a
                          v-if="row.isUrl"
                          :href="String(row.raw)"
                          target="_blank"
                          rel="noopener noreferrer"
                          class="it-ext-link"
                        >
                          <span>{{ t('items.modalOfficialWikiLink') }}</span>
                          <NavIcon name="external" :size="13" />
                        </a>
                        <span
                          v-else-if="row.isBool"
                          class="it-mono-pill"
                          :class="row.raw ? 'is-active' : 'is-status-disabled'"
                        >
                          {{ row.raw ? t('items.modalBoolYes') : t('items.modalBoolNo') }}
                        </span>
                        <code v-else-if="row.isMono" class="it-inline-code break-all">{{ row.display }}</code>
                        <span v-else>{{ row.display }}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <!-- Cross-Links -->
            <section v-if="selectedItem.crossLinks && selectedItem.crossLinks.length > 0" class="grid gap-2.5">
              <h3 class="it-modal-sec-title">{{ t('items.modalCrossLinksHeading') }}</h3>
              <div class="flex flex-wrap gap-2">
                <template v-for="(link, idx) in selectedItem.crossLinks" :key="`${link.to}-${idx}`">
                  <button
                    v-if="extractItemAnchor(link.to)"
                    type="button"
                    class="btn-slate !min-h-[38px] !px-3.5 text-[0.8rem] font-semibold"
                    @click="openItemById(extractItemAnchor(link.to)!)"
                  >
                    <span>{{ loc(link.label) }}</span>
                    <NavIcon name="arrow-right" :size="13" />
                  </button>
                  <NuxtLink
                    v-else
                    :to="link.to"
                    class="btn-slate !min-h-[38px] !px-3.5 text-[0.8rem] font-semibold"
                    @click="closeModal"
                  >
                    <span>{{ loc(link.label) }}</span>
                    <NavIcon name="arrow-right" :size="13" />
                  </NuxtLink>
                </template>
              </div>
            </section>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import itemsDb from '~/data/wiki/items-db.json'
import {
  filterItems,
  localizeText,
  paginateList,
  resolveDeepLinkPage,
  type AvailabilityStatus,
  type ItemEntry,
  type LocalizedText,
  type RecipeData,
  type RecipeKind,
  type RecipeSlot
} from '~/utils/encyclopediaFilters'

const PAGE_SIZE = 36

const { t, lang, isEn } = useI18n()
const { assetUrl } = useAssetUrl()
const route = useRoute()

useHead(() => ({
  title: t('items.metaTitle'),
  meta: [
    { name: 'description', content: t('items.metaDescription') }
  ]
}))

const meta = itemsDb.meta
const counts = meta.counts
const categories = itemsDb.categories
const rarities = itemsDb.rarities
const trinketProg = itemsDb.trinketSlotProgression
const armorsBridge = itemsDb.armorsBridge
const trialKeyCallout = meta.trialKeyCallout
const items = itemsDb.items as unknown as ItemEntry[]

const STATUS_LOCALE_KEYS: Record<AvailabilityStatus, string> = {
  ACTIVE: 'items.statusACTIVE',
  LOCKED_PREVIEW: 'items.statusLOCKED_PREVIEW',
  TEMPORARILY_DISABLED: 'items.statusTEMPORARILY_DISABLED',
  ADMIN_ONLY: 'items.statusADMIN_ONLY'
}

const OBTAIN_SOURCE_KEYS: Record<string, string> = {
  'admin-only': 'items.srcAdminOnly',
  'altar-craft': 'items.srcAltarCraft',
  archaeology: 'items.srcArchaeology',
  'boss-drop': 'items.srcBossDrop',
  'cauldron-craft': 'items.srcCauldronCraft',
  consecration: 'items.srcConsecration',
  crafting: 'items.srcCrafting',
  crate: 'items.srcCrate',
  'crate-shop': 'items.srcCrateShop',
  'in-game-command': 'items.srcInGameCommand',
  'legacy-removed': 'items.srcLegacyRemoved',
  mining: 'items.srcMining',
  'mob-drop': 'items.srcMobDrop',
  smithing: 'items.srcSmithing',
  stonecutter: 'items.srcStonecutter',
  'structure-loot': 'items.srcStructureLoot',
  'unknown-end': 'items.srcUnknownEnd',
  'vault-key': 'items.srcVaultKey',
  'vault-loot': 'items.srcVaultLoot',
  'villager-trade': 'items.srcVillagerTrade',
  'void-fishing': 'items.srcVoidFishing',
  vote: 'items.srcVote'
}

const SUBCATEGORY_KEYS: Record<string, string> = {
  'amorfati-custom': 'items.subAmorfatiCustom',
  'valhalla-default': 'items.subValhallaDefault',
  'end-boss-drop': 'items.subEndBossDrop',
  'boss-drop': 'items.subBossDrop',
  'mythic-relic': 'items.subMythicRelic',
  'stone-variant-recipe': 'items.subStoneVariantRecipe',
  'crate-destiny': 'items.subCrateDestiny',
  'crate-lumina': 'items.subCrateLumina',
  'crate-amber': 'items.subCrateAmber',
  'crate-echo': 'items.subCrateEcho',
  'crate-wave': 'items.subCrateWave',
  'swords-catalog': 'items.subSwordsCatalog',
  'structure-loot': 'items.subStructureLoot',
  'mob-drop': 'items.subMobDrop',
  crafting: 'items.subCrafting',
  'vault-loot': 'items.subVaultLoot',
  smithing: 'items.subSmithing',
  weapons: 'items.subWeapons',
  spellbooks: 'items.subSpellbooks',
  materials: 'items.subMaterials',
  foods: 'items.subFoods',
  trinkets: 'items.subTrinkets',
  elytras: 'items.subElytras',
  utility: 'items.subUtility',
  tools: 'items.subTools',
  armor: 'items.subArmor',
  brews: 'items.subBrews',
  'dnt-key': 'items.subDntKey',
  'crate-key': 'items.subCrateKey',
  'magic-weapon': 'items.subMagicWeapon',
  'magic-tool': 'items.subMagicTool',
  'elite-bronze': 'items.subEliteBronze',
  'elite-living': 'items.subEliteLiving',
  'elite-palladium': 'items.subElitePalladium',
  'elite-corrupted': 'items.subEliteCorrupted',
  'elite-ultimatium': 'items.subEliteUltimatium',
  'elite-relic': 'items.subEliteRelic'
}

const STAT_KEYS: Record<string, string> = {
  attackDamage: 'items.statAttackDamage',
  attackSpeed: 'items.statAttackSpeed',
  baseDamage: 'items.statBaseDamage',
  baseMaterial: 'items.statBaseMaterial',
  broadcastOnDrop: 'items.statBroadcastOnDrop',
  cooldown: 'items.statCooldown',
  crate: 'items.statCrate',
  crateChance: 'items.statCrateChance',
  crateKeyId: 'items.statCrateKeyId',
  crateTier: 'items.statCrateTier',
  customEnchants: 'items.statCustomEnchants',
  customModelData: 'items.statCustomModelData',
  damageAndSkills: 'items.statDamageAndSkills',
  dimension: 'items.statDimension',
  dropRate: 'items.statDropRate',
  enderDragonPeerlessImmunity: 'items.statEnderDragonPeerlessImmunity',
  itemModel: 'items.statItemModel',
  judgmentSplashDamage: 'items.statJudgmentSplashDamage',
  maxSafeHitCap: 'items.statMaxSafeHitCap',
  namespaceKey: 'items.statNamespaceKey',
  officialWiki: 'items.statOfficialWiki',
  outputAmount: 'items.statOutputAmount',
  partnerDiscount: 'items.statPartnerDiscount',
  priceNormal: 'items.statPriceNormal',
  priceVip: 'items.statPriceVip',
  qualityTier: 'items.statQualityTier',
  recipeKind: 'items.statRecipeKind',
  role: 'items.statRole',
  structure: 'items.statStructure',
  subType: 'items.statSubType',
  trigger: 'items.statTrigger',
  unbreakable: 'items.statUnbreakable',
  vanillaEnchants: 'items.statVanillaEnchants',
  vanillaTrialChamberCompatible: 'items.statVanillaTrialChamberCompatible',
  vaultTier: 'items.statVaultTier',
  voteDropRate: 'items.statVoteDropRate',
  parityTier: 'items.statParityTier',
  parityDmgMult: 'items.statParityDmgMult',
  manaCost: 'items.statManaCost',
  enchantCap: 'items.statEnchantCap',
  armorBonus: 'items.statArmorBonus',
  miningBonus: 'items.statMiningBonus'
}

const MONO_STAT_KEYS = new Set([
  'customModelData',
  'itemModel',
  'namespaceKey',
  'crateKeyId',
  'recipeKind'
])

const searchQuery = ref('')
const selectedCategory = ref('all')
const selectedRarity = ref('all')
const selectedObtainSource = ref('all')
const selectedAvailability = ref('all')
const craftableOnly = ref(false)
const currentPage = ref(1)
const selectedItemId = ref<string | null>(null)
const highlightedId = ref<string | null>(null)
const copiedKey = ref('')
const modalDialogRef = ref<HTMLElement | null>(null)
const modalCloseBtnRef = ref<HTMLButtonElement | null>(null)
const modalBodyRef = ref<HTMLElement | null>(null)

let lastTriggerEl: HTMLElement | null = null
let lastTriggerItemId: string | null = null
let prevBodyOverflow: string | null = null
let copyTimer: ReturnType<typeof setTimeout> | null = null
let suppressPageReset = false

const rarityById = computed(() => {
  const map = new Map<string, (typeof rarities)[number]>()
  for (const r of rarities) map.set(r.id, r)
  return map
})

const categoryById = computed(() => {
  const map = new Map<string, (typeof categories)[number]>()
  for (const c of categories) map.set(c.id, c)
  return map
})

const craftableCount = computed(() => items.filter((it) => it.craftable).length)

const obtainSourceOptions = computed(() => {
  const countMap = new Map<string, number>()
  for (const it of items) {
    for (const src of it.obtainSources || []) {
      countMap.set(src, (countMap.get(src) || 0) + 1)
    }
  }
  return [...countMap.entries()]
    .map(([id, count]) => ({ id, count, label: obtainSourceLabel(id) }))
    .sort((a, b) => a.label.localeCompare(b.label))
})

const rarityOptions = computed(() => {
  const countMap = new Map<string, number>()
  for (const it of items) countMap.set(it.rarity, (countMap.get(it.rarity) || 0) + 1)
  return rarities
    .map((r) => ({ ...r, count: countMap.get(r.id) || 0 }))
    .filter((r) => r.count > 0)
})

const availabilityOptions = computed(() => {
  const order: AvailabilityStatus[] = ['ACTIVE', 'LOCKED_PREVIEW', 'TEMPORARILY_DISABLED', 'ADMIN_ONLY']
  const countMap = new Map<AvailabilityStatus, number>()
  for (const it of items) {
    countMap.set(it.availabilityStatus, (countMap.get(it.availabilityStatus) || 0) + 1)
  }
  return order
    .map((id) => ({ id, count: countMap.get(id) || 0 }))
    .filter((entry) => entry.count > 0)
})

const activeCategoryInfo = computed(() =>
  selectedCategory.value !== 'all' ? categoryById.value.get(selectedCategory.value) || null : null
)

const filteredItems = computed(() =>
  filterItems(
    items,
    {
      search: searchQuery.value,
      category: selectedCategory.value,
      rarity: selectedRarity.value,
      obtainSource: selectedObtainSource.value,
      availability: selectedAvailability.value,
      craftableOnly: craftableOnly.value
    },
    isEn.value
  )
)

const pageResult = computed(() =>
  paginateList(filteredItems.value, currentPage.value, PAGE_SIZE)
)

const paginationButtons = computed<Array<number | '...'>>(() => {
  const total = pageResult.value.totalPages
  const page = pageResult.value.page
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }
  const pages: Array<number | '...'> = [1]
  if (page > 3) pages.push('...')
  const start = Math.max(2, page - 1)
  const end = Math.min(total - 1, page + 1)
  for (let p = start; p <= end; p++) pages.push(p)
  if (page < total - 2) pages.push('...')
  pages.push(total)
  return pages
})

const hasActiveFilters = computed(() =>
  Boolean(
    searchQuery.value.trim() ||
    selectedCategory.value !== 'all' ||
    selectedRarity.value !== 'all' ||
    selectedObtainSource.value !== 'all' ||
    selectedAvailability.value !== 'all' ||
    craftableOnly.value
  )
)

const rangeSummary = computed(() => {
  const total = filteredItems.value.length
  if (total === 0) {
    return t('items.resultRange', { start: 0, end: 0, total: 0, grandTotal: items.length })
  }
  const start = (pageResult.value.page - 1) * PAGE_SIZE + 1
  const end = Math.min(total, start + pageResult.value.items.length - 1)
  return t('items.resultRange', { start, end, total, grandTotal: items.length })
})

const selectedItem = computed(() =>
  selectedItemId.value ? items.find((it) => it.id === selectedItemId.value) || null : null
)

const selectedItemStats = computed(() => {
  const stats = selectedItem.value?.stats
  if (!stats || typeof stats !== 'object') return []
  return Object.entries(stats)
    .filter(([, val]) => val !== null && val !== undefined && String(val).trim() !== '')
    .map(([key, raw]) => {
      const isUrl = typeof raw === 'string' && /^https?:\/\//i.test(raw)
      const isBool = typeof raw === 'boolean'
      const isMono = MONO_STAT_KEYS.has(key)
      return {
        key,
        raw,
        isUrl,
        isBool,
        isMono,
        label: STAT_KEYS[key] ? t(STAT_KEYS[key]) : key,
        display: String(raw)
      }
    })
})

function loc(val: LocalizedText | string | null | undefined): string {
  return localizeText(val, isEn.value)
}

function formatNum(value: number): string {
  return Number(value || 0).toLocaleString(lang.value === 'en' ? 'en-US' : 'id-ID')
}

function statusLabel(status: AvailabilityStatus): string {
  return STATUS_LOCALE_KEYS[status] ? t(STATUS_LOCALE_KEYS[status]) : status
}

function statusClass(status: AvailabilityStatus): string {
  if (status === 'ACTIVE') return 'is-active'
  if (status === 'LOCKED_PREVIEW') return 'is-status-locked'
  if (status === 'TEMPORARILY_DISABLED') return 'is-status-disabled'
  if (status === 'ADMIN_ONLY') return 'is-status-admin'
  return ''
}

function obtainSourceLabel(src: string): string {
  return OBTAIN_SOURCE_KEYS[src] ? t(OBTAIN_SOURCE_KEYS[src]) : src
}

function subCategoryLabel(sub: string): string {
  return SUBCATEGORY_KEYS[sub] ? t(SUBCATEGORY_KEYS[sub]) : sub
}

function categoryShortName(catId: string): string {
  const cat = categoryById.value.get(catId)
  if (!cat) return catId
  return loc(cat.label).replace(/\s*\(\d+\)\s*$/, '')
}

function rarityLabel(rarityId: string): string {
  const rar = rarityById.value.get(rarityId)
  return rar ? loc(rar.label) : rarityId
}

function rarityColor(rarityId: string): string {
  return rarityById.value.get(rarityId)?.color || '#a3acba'
}

function rarityBorder(rarityId: string): string {
  return `${rarityColor(rarityId)}66`
}

function recipeKindShort(kind: RecipeKind): string {
  if (kind === 'crafting_3x3') return '3×3'
  if (kind === 'stonecutter') return t('items.recipeStonecutterBadge')
  if (kind === 'smithing') return t('items.recipeSmithingBadge')
  return 'Altar'
}

function asCraftingRecipe(recipe: RecipeData) {
  return {
    id: recipe.id || 'recipe',
    resultId: recipe.resultId || 'item',
    allowNetherite: recipe.allowNetherite,
    grid: recipe.grid || [],
    totals: recipe.totals || [],
    totalItemCount: recipe.totalItemCount ?? 0
  }
}

function sumIngredientAmounts(ingredients?: RecipeSlot[]): number {
  if (!Array.isArray(ingredients)) return 0
  return ingredients.reduce((acc, ing) => acc + (Number(ing.amount) || 1), 0)
}

function shortToken(raw?: string): string {
  const cleaned = String(raw || '')
    .replace(/^(minecraft|custom|incendium|stellarity):/i, '')
    .replace(/_/g, ' ')
    .trim()
  return cleaned.length > 10 ? cleaned.slice(0, 10) : cleaned
}

function extractItemAnchor(to: string): string | null {
  const match = String(to || '').match(/^\/wiki\/items#item-([a-z0-9_:-]+)$/i)
  return match ? match[1] : null
}

function resetFilters() {
  searchQuery.value = ''
  selectedCategory.value = 'all'
  selectedRarity.value = 'all'
  selectedObtainSource.value = 'all'
  selectedAvailability.value = 'all'
  craftableOnly.value = false
  currentPage.value = 1
}

function escapeCssIdent(value: string): string {
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
    return CSS.escape(value)
  }
  return value.replace(/[^a-zA-Z0-9_-]/g, '\\$&')
}

function findCardTrigger(itemId: string): HTMLButtonElement | null {
  if (!import.meta.client) return null
  return document.querySelector<HTMLButtonElement>(`#item-${escapeCssIdent(itemId)} .it-card-btn`)
}

function jumpToKeysCategory() {
  resetFilters()
  selectedCategory.value = 'keys'
  currentPage.value = 1
  if (import.meta.client) {
    document.getElementById('item-catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

function goToPage(page: number) {
  currentPage.value = Math.min(pageResult.value.totalPages, Math.max(1, page))
  if (import.meta.client) {
    document.getElementById('item-catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

function openModal(item: ItemEntry, event?: Event) {
  if (import.meta.client && event?.currentTarget instanceof HTMLElement) {
    lastTriggerEl = event.currentTarget
  }
  lastTriggerItemId = item.id
  selectedItemId.value = item.id
  highlightedId.value = item.id
}

function closeModal() {
  const prevEl = lastTriggerEl
  const prevId = lastTriggerItemId
  lastTriggerEl = null
  lastTriggerItemId = null
  selectedItemId.value = null
  if (import.meta.client) {
    nextTick(() => {
      if (prevEl && prevEl.isConnected) {
        prevEl.focus()
      } else if (prevId) {
        const fallbackBtn = findCardTrigger(prevId)
        if (fallbackBtn) {
          fallbackBtn.focus()
        } else {
          document.getElementById('item-catalog')?.focus()
        }
      } else {
        document.getElementById('item-catalog')?.focus()
      }
    })
  }
}

async function openItemById(targetId: string, scrollCard = true) {
  const allMatch = resolveDeepLinkPage(items, targetId, (it) => it.id, PAGE_SIZE)
  if (!allMatch.found || !allMatch.item) return

  const visibleMatch = filteredItems.value.some((it) => it.id === targetId)
  suppressPageReset = true
  if (!visibleMatch) {
    searchQuery.value = ''
    selectedCategory.value = 'all'
    selectedRarity.value = 'all'
    selectedObtainSource.value = 'all'
    selectedAvailability.value = 'all'
    craftableOnly.value = false
    currentPage.value = allMatch.page
  } else {
    const filteredMatch = resolveDeepLinkPage(filteredItems.value, targetId, (it) => it.id, PAGE_SIZE)
    currentPage.value = filteredMatch.page
  }
  highlightedId.value = targetId
  lastTriggerItemId = targetId
  selectedItemId.value = targetId

  await nextTick()
  suppressPageReset = false

  if (modalBodyRef.value) {
    modalBodyRef.value.scrollTop = 0
  }
  if (import.meta.client) {
    lastTriggerEl = findCardTrigger(targetId)
    if (scrollCard) {
      const targetEl = document.getElementById(`item-${targetId}`)
      targetEl?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }
}

function parseItemHash(rawHash: string): string | null {
  if (!rawHash || !rawHash.startsWith('#item-')) return null
  try {
    const id = decodeURIComponent(rawHash.slice('#item-'.length)).trim()
    return id || null
  } catch {
    return null
  }
}

function handleHash(rawHash: string) {
  const targetId = parseItemHash(rawHash)
  if (!targetId) return
  void openItemById(targetId, true)
}

async function copyTextWithKey(text: string, key: string) {
  if (!import.meta.client) return
  try {
    await navigator.clipboard.writeText(text)
    copiedKey.value = key
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copiedKey.value = ''
    }, 1800)
  } catch {
    copiedKey.value = ''
  }
}

function copyCommand(cmd: string, key: string) {
  void copyTextWithKey(cmd, key)
}

function copyShareLink(itemId: string) {
  if (!import.meta.client) return
  const base = window.location.href.split('#')[0]
  void copyTextWithKey(`${base}#item-${itemId}`, `link-${itemId}`)
}

function getModalFocusable(container: HTMLElement | null): HTMLElement[] {
  if (!container) return []
  const selector = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(', ')
  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true' && el.getClientRects().length > 0
  )
}

function onKeyDown(e: KeyboardEvent) {
  if (!selectedItem.value) return
  if (e.key === 'Escape') {
    e.preventDefault()
    closeModal()
  } else if (e.key === 'Tab') {
    const focusables = getModalFocusable(modalDialogRef.value)
    if (!focusables.length) {
      e.preventDefault()
      return
    }
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    const active = document.activeElement as HTMLElement | null
    if (e.shiftKey) {
      if (!active || active === first || !modalDialogRef.value?.contains(active)) {
        e.preventDefault()
        last.focus()
      }
    } else if (!active || active === last || !modalDialogRef.value?.contains(active)) {
      e.preventDefault()
      first.focus()
    }
  }
}

function lockScroll() {
  if (!import.meta.client || prevBodyOverflow !== null) return
  prevBodyOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'
}

function unlockScroll() {
  if (!import.meta.client || prevBodyOverflow === null) return
  document.body.style.overflow = prevBodyOverflow
  prevBodyOverflow = null
}

watch(
  [searchQuery, selectedCategory, selectedRarity, selectedObtainSource, selectedAvailability, craftableOnly],
  () => {
    if (!suppressPageReset) {
      currentPage.value = 1
    }
  }
)

watch(
  () => Boolean(selectedItem.value),
  async (open) => {
    if (!import.meta.client) return
    if (open) {
      lockScroll()
      window.addEventListener('keydown', onKeyDown)
      await nextTick()
      modalCloseBtnRef.value?.focus()
    } else {
      unlockScroll()
      window.removeEventListener('keydown', onKeyDown)
    }
  }
)

watch(
  () => route.hash,
  (nextHash) => {
    if (!import.meta.client) return
    handleHash(nextHash)
  }
)

onMounted(() => {
  if (!import.meta.client) return
  if (route.hash) {
    handleHash(route.hash)
  } else if (window.location.hash) {
    handleHash(window.location.hash)
  }
})

onBeforeUnmount(() => {
  if (copyTimer) clearTimeout(copyTimer)
  if (!import.meta.client) return
  unlockScroll()
  window.removeEventListener('keydown', onKeyDown)
})
</script>

<style scoped>
.it-page {
  background: #090c11;
}

.scroll-anchor {
  scroll-margin-top: 96px;
}

.it-kpi-value {
  font-family: var(--font-display);
  font-size: 1.75rem;
  font-weight: 600;
  line-height: 1.15;
  color: #d8b460;
  font-variant-numeric: tabular-nums;
}

.it-kpi-value.is-sea {
  color: #72b8cc;
}

.it-kpi-label {
  font-size: 0.84rem;
  font-weight: 600;
  color: #ece8df;
  margin-top: 4px;
}

.it-kpi-sub {
  font-size: 0.74rem;
  color: #768092;
  margin-top: 2px;
}

.it-sec-heading {
  font-size: clamp(1.2rem, 1rem + 0.65vw, 1.45rem);
  font-weight: 600;
  line-height: 1.25;
  color: #ece8df;
  padding-left: 14px;
  border-left: 3px solid #c9a24b;
}

.it-sec-lead {
  font-size: 0.9rem;
  color: #a3acba;
  line-height: 1.55;
  max-width: 72ch;
}

.it-mono-pill {
  font-family: var(--font-mono);
  font-size: 0.69rem;
  font-variant-numeric: tabular-nums;
  padding: 2px 8px;
  border-radius: 3px;
  color: #a3acba;
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.12);
  white-space: nowrap;
}

.it-mono-pill.is-gold {
  color: #d8b460;
  border-color: rgba(201, 162, 75, 0.42);
  background: rgba(201, 162, 75, 0.1);
}

.it-mono-pill.is-sea {
  color: #72b8cc;
  border-color: rgba(114, 184, 204, 0.38);
  background: rgba(114, 184, 204, 0.08);
}

.it-mono-pill.is-active {
  color: #6ee7b7;
  border-color: rgba(52, 211, 153, 0.38);
  background: rgba(52, 211, 153, 0.1);
}

.it-mono-pill.is-status-disabled {
  color: #fca5a5;
  border-color: rgba(248, 113, 113, 0.42);
  background: rgba(248, 113, 113, 0.1);
}

.it-inline-code {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: #d8b460;
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.1);
  border-radius: 3px;
  padding: 2px 6px;
}

/* Trinket 7-Slot Banner */
.it-slot-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 13px;
  border-radius: 4px;
  background: #0d1118;
  border: 1px solid rgba(236, 232, 223, 0.09);
}

.it-slot-card.is-default {
  background: #111620;
  border-color: rgba(52, 211, 153, 0.28);
}

@media (min-width: 768px) {
  .it-slot-card.is-default {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
  }
}

.it-slot-num {
  width: 24px;
  height: 24px;
  border-radius: 3px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 600;
}

.it-slot-num.is-open {
  color: #6ee7b7;
  background: rgba(52, 211, 153, 0.12);
  border: 1px solid rgba(52, 211, 153, 0.4);
}

.it-slot-mat {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border-radius: 3px;
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.08);
}

.it-slot-icon {
  width: 36px;
  height: 36px;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #181f2c;
  border: 1px solid rgba(201, 162, 75, 0.3);
  flex-shrink: 0;
}

.it-slot-stats {
  display: grid;
  gap: 5px;
  margin: 0;
  font-size: 0.76rem;
}

.it-slot-stats > div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 6px;
}

.it-slot-stats dt {
  color: #768092;
}

.it-slot-stats dd {
  margin: 0;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.it-cmd-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 3px;
  background: #090c11;
  border: 1px solid rgba(201, 162, 75, 0.28);
}

.it-cmd-code {
  min-width: 0;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  line-height: 1.3;
  color: #d8b460;
  background: transparent;
  border: 0;
  border-radius: 0;
  padding: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.it-copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 6px;
  border: 1.5px solid color-mix(in srgb, var(--gold-primary) 30%, rgba(5, 8, 15, 0.92));
  background: var(--bg-raised);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    inset 0 -2px 0 rgba(0, 0, 0, 0.44),
    0 2px 8px rgba(2, 6, 14, 0.36);
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: filter 150ms var(--ease-tide), border-color 150ms var(--ease-tide), color 150ms var(--ease-tide), transform 90ms var(--ease-tide);
}

.it-copy-btn:hover {
  filter: brightness(1.08);
  border-color: var(--gold-light);
  color: var(--gold-bright);
}

.it-copy-btn:active {
  transform: translateY(1px);
}

/* Bridge & Guard */
.it-bridge-icon {
  width: 72px;
  height: 72px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #090c11;
  border: 1px solid rgba(201, 162, 75, 0.48);
}

.it-mini-stat {
  padding: 8px 10px;
  border-radius: 3px;
  background: #0d1118;
  border: 1px solid rgba(236, 232, 223, 0.08);
  display: grid;
  gap: 2px;
}

.it-mini-val {
  font-family: var(--font-mono);
  font-size: 0.9rem;
  font-weight: 600;
  color: #d8b460;
  font-variant-numeric: tabular-nums;
}

.it-mini-val.is-sea {
  color: #72b8cc;
}

.it-mini-lbl {
  font-size: 0.69rem;
  color: #a3acba;
}

.it-key-box {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border-radius: 4px;
  background: #0d1118;
  border: 1px solid rgba(236, 232, 223, 0.09);
}

.it-key-box.is-custom {
  border-color: rgba(201, 162, 75, 0.42);
}

/* Category Tabs & Toolbar */
.it-cat-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.it-cat-pill {
  padding: 8px 15px;
  border-radius: 6px;
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--text-primary);
  background: var(--bg-raised);
  border: 1.5px solid color-mix(in srgb, var(--gold-primary) 26%, rgba(5, 8, 15, 0.92));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    inset 0 -3px 0 rgba(0, 0, 0, 0.46),
    0 4px 12px rgba(2, 6, 14, 0.42);
  cursor: pointer;
  transition: filter 150ms var(--ease-tide), color 150ms var(--ease-tide), border-color 150ms var(--ease-tide), transform 90ms var(--ease-tide), box-shadow 120ms var(--ease-tide);
}

.it-cat-pill:hover {
  filter: brightness(1.08);
  color: var(--gold-bright);
  border-color: color-mix(in srgb, var(--gold-light) 55%, rgba(5, 8, 15, 0.9));
}

.it-cat-pill:active {
  transform: translateY(2px);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.1),
    inset 0 -1px 0 rgba(0, 0, 0, 0.48),
    0 1px 4px rgba(2, 6, 14, 0.4);
}

.it-cat-pill:focus-visible {
  outline: 2px solid var(--gold-light);
  outline-offset: 2px;
}

.it-cat-pill.is-active {
  color: var(--gold-bright);
  background: linear-gradient(180deg, rgba(212, 175, 55, 0.22), rgba(212, 175, 55, 0.1)), var(--bg-raised);
  border-color: var(--gold-light);
}

.it-context-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 11px 14px;
  border-radius: 4px;
  background: #111620;
  border: 1px solid rgba(236, 232, 223, 0.09);
  border-left: 3px solid #72b8cc;
}

.it-context-banner.is-warn {
  border-left-color: #c9a24b;
}

.it-field {
  display: grid;
  gap: 5px;
  min-width: 0;
}

.it-field-label {
  font-size: 0.72rem;
  font-weight: 500;
  color: #a3acba;
}

.it-search-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.it-search-icon {
  position: absolute;
  left: 11px;
  color: #768092;
  pointer-events: none;
}

.it-input,
.it-select {
  width: 100%;
  min-height: 40px;
  padding: 0 12px;
  border-radius: 4px;
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.14);
  color: #ece8df;
  font-size: 0.84rem;
  outline: none;
  transition: border-color 140ms ease;
}

.it-input-search {
  padding-left: 34px;
  padding-right: 30px;
}

.it-input:focus,
.it-select:focus {
  border-color: #c9a24b;
}

.it-clear-x {
  position: absolute;
  right: 8px;
  width: 24px;
  height: 24px;
  border-radius: 3px;
  border: 0;
  background: transparent;
  color: #a3acba;
  font-size: 1rem;
  line-height: 1;
  cursor: pointer;
}

.it-clear-x:hover {
  color: #ece8df;
  background: #181f2c;
}

.it-toggle-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 40px;
  padding: 0 14px;
  border-radius: 6px;
  background: var(--bg-raised);
  border: 1.5px solid color-mix(in srgb, var(--gold-primary) 26%, rgba(5, 8, 15, 0.92));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    inset 0 -3px 0 rgba(0, 0, 0, 0.46),
    0 3px 10px rgba(2, 6, 14, 0.38);
  color: var(--text-primary);
  font-size: 0.82rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: filter 150ms var(--ease-tide), border-color 150ms var(--ease-tide), color 150ms var(--ease-tide), transform 90ms var(--ease-tide);
}

.it-toggle-btn:hover {
  filter: brightness(1.08);
  border-color: color-mix(in srgb, var(--gold-light) 55%, rgba(5, 8, 15, 0.9));
  color: var(--gold-bright);
}

.it-toggle-btn:active {
  transform: translateY(1px);
}

.it-toggle-btn.is-active {
  color: var(--gold-bright);
  border-color: var(--gold-light);
  background: linear-gradient(180deg, rgba(212, 175, 55, 0.22), rgba(212, 175, 55, 0.1)), var(--bg-raised);
}

.it-toggle-dot {
  width: 8px;
  height: 8px;
  border-radius: 9999px;
  background: #768092;
}

.it-toggle-btn.is-active .it-toggle-dot {
  background: #d8b460;
}

.it-reset-btn {
  padding: 6px 12px;
  border-radius: 6px;
  border: 1.5px solid color-mix(in srgb, var(--gold-primary) 26%, rgba(5, 8, 15, 0.92));
  background: var(--bg-raised);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    inset 0 -2px 0 rgba(0, 0, 0, 0.44),
    0 3px 10px rgba(2, 6, 14, 0.36);
  color: var(--text-primary);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: filter 150ms var(--ease-tide), border-color 150ms var(--ease-tide), color 150ms var(--ease-tide), transform 90ms var(--ease-tide);
}

.it-reset-btn:hover {
  filter: brightness(1.08);
  border-color: var(--gold-light);
  color: var(--gold-bright);
}

.it-reset-btn:active {
  transform: translateY(1px);
}

/* Item Cards */
.it-card-shell {
  border-radius: 4px;
  background: #111620;
  border: 1px solid rgba(236, 232, 223, 0.09);
  border-top: 2px solid var(--rarity-color, #94a3b8);
  overflow: hidden;
  transition: border-color 150ms ease, background-color 150ms ease;
}

.it-card-shell.is-non-active {
  background: #0e131b;
}

.it-card-shell:hover,
.it-card-shell:focus-within {
  border-color: #c9a24b;
  background: #181f2c;
}

.it-card-shell.is-highlighted {
  border-color: #d8b460;
  box-shadow: 0 0 0 2px rgba(201, 162, 75, 0.38);
}

.it-card-btn {
  display: grid;
  gap: 10px;
  align-content: start;
  width: 100%;
  height: 100%;
  padding: 13px;
  background: transparent;
  border: 0;
  text-align: left;
  cursor: pointer;
}

.it-card-top {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.it-sprite-frame {
  width: 56px;
  height: 56px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.12);
  flex-shrink: 0;
}

.it-card-head {
  display: grid;
  gap: 3px;
  min-width: 0;
}

.it-card-name {
  font-size: 0.92rem;
  font-weight: 600;
  color: #ece8df;
  line-height: 1.25;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.it-card-sub {
  display: block;
  font-size: 0.72rem;
  color: #a3acba;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.it-sub-sep {
  margin: 0 4px;
  color: #768092;
}

.it-card-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.it-rarity-pill,
.it-status-pill,
.it-craft-pill {
  font-family: var(--font-mono);
  font-size: 0.66rem;
  padding: 2px 6px;
  border-radius: 3px;
  border: 1px solid rgba(236, 232, 223, 0.14);
  background: #090c11;
  white-space: nowrap;
}

.it-status-pill.is-active {
  color: #6ee7b7;
  border-color: rgba(52, 211, 153, 0.36);
  background: rgba(52, 211, 153, 0.08);
}

.it-status-pill.is-status-locked {
  color: #cbd5e1;
  border-color: rgba(148, 163, 184, 0.38);
  background: rgba(148, 163, 184, 0.1);
}

.it-status-pill.is-status-disabled {
  color: #fca5a5;
  border-color: rgba(248, 113, 113, 0.42);
  background: rgba(248, 113, 113, 0.1);
}

.it-status-pill.is-status-admin {
  color: #fde047;
  border-color: rgba(253, 224, 71, 0.42);
  background: rgba(253, 224, 71, 0.1);
}

.it-craft-pill {
  color: #72b8cc;
  border-color: rgba(114, 184, 204, 0.36);
  background: rgba(114, 184, 204, 0.08);
}

.it-card-effect {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: 0.78rem;
  color: #a3acba;
  line-height: 1.45;
  min-height: 2.25em;
}

.it-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 8px;
  margin-top: auto;
  border-top: 1px solid rgba(236, 232, 223, 0.07);
}

.it-card-id {
  font-family: var(--font-mono);
  font-size: 0.67rem;
  color: #768092;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.it-card-boss {
  font-family: var(--font-mono);
  font-size: 0.66rem;
  color: #d8b460;
  white-space: nowrap;
  flex-shrink: 0;
}

/* Pagination */
.it-pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding-top: 6px;
}

.it-page-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 38px;
  padding: 0 13px;
  border-radius: 6px;
  background: var(--bg-raised);
  border: 1.5px solid color-mix(in srgb, var(--gold-primary) 26%, rgba(5, 8, 15, 0.92));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    inset 0 -2px 0 rgba(0, 0, 0, 0.44),
    0 3px 10px rgba(2, 6, 14, 0.36);
  color: var(--text-primary);
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: filter 150ms var(--ease-tide), border-color 150ms var(--ease-tide), color 150ms var(--ease-tide), transform 90ms var(--ease-tide);
}

.it-page-btn:hover:not(:disabled) {
  filter: brightness(1.08);
  border-color: var(--gold-light);
  color: var(--gold-bright);
}

.it-page-btn:active:not(:disabled) {
  transform: translateY(1px);
}

.it-page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.it-page-numbers {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
}

.it-page-num {
  min-width: 36px;
  height: 36px;
  padding: 0 8px;
  border-radius: 4px;
  background: #111620;
  border: 1px solid rgba(236, 232, 223, 0.12);
  color: #a3acba;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  cursor: pointer;
}

.it-page-num:hover {
  border-color: #c9a24b;
  color: #ece8df;
}

.it-page-num.is-active {
  background: #c9a24b;
  border-color: #d8b460;
  color: #090c11;
  font-weight: 600;
}

.it-page-ellipsis {
  padding: 0 4px;
  color: #768092;
  font-family: var(--font-mono);
}

.it-page-status {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: #768092;
  margin-left: 4px;
}

.it-ext-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #72b8cc;
  font-size: 0.8rem;
}

.it-ext-link:hover {
  color: #d8b460;
}

/* Detail Modal */
.it-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 210;
  background: rgba(9, 12, 17, 0.88);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
}

.it-modal-shell {
  width: min(860px, 100%);
  max-height: calc(100dvh - 36px);
  background: #0d1118;
  border: 1px solid rgba(201, 162, 75, 0.44);
  border-top: 3px solid var(--rarity-color, #c9a24b);
  border-radius: 6px;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  overflow: hidden;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.72);
}

.it-modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 16px 20px;
  background: #111620;
  border-bottom: 1px solid rgba(236, 232, 223, 0.09);
}

.it-modal-sprite {
  width: 68px;
  height: 68px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #090c11;
  border: 1px solid var(--rarity-color, rgba(201, 162, 75, 0.48));
}

.it-modal-close {
  width: 38px;
  height: 38px;
  border-radius: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #181f2c;
  border: 1px solid rgba(236, 232, 223, 0.14);
  color: #ece8df;
  cursor: pointer;
  flex-shrink: 0;
}

.it-modal-close:hover {
  border-color: #c9a24b;
  color: #d8b460;
}

.it-modal-body {
  padding: 18px 20px 22px;
  overflow-y: auto;
  display: grid;
  gap: 16px;
  align-content: start;
}

.it-alert {
  padding: 10px 13px;
  border-radius: 4px;
  font-size: 0.82rem;
  line-height: 1.5;
  border: 1px solid rgba(236, 232, 223, 0.12);
  background: #111620;
  color: #ece8df;
}

.it-alert.is-status-locked {
  border-color: rgba(201, 162, 75, 0.42);
  background: rgba(201, 162, 75, 0.08);
  color: #fde68a;
}

.it-alert.is-status-disabled {
  border-color: rgba(248, 113, 113, 0.45);
  background: rgba(248, 113, 113, 0.09);
  color: #fecaca;
}

.it-alert.is-status-admin {
  border-color: rgba(253, 224, 71, 0.45);
  background: rgba(253, 224, 71, 0.08);
  color: #fef08a;
}

.it-alert.is-status-sea {
  border-color: rgba(114, 184, 204, 0.42);
  background: rgba(114, 184, 204, 0.09);
  color: #bae6fd;
}

.it-detail-box {
  padding: 12px 14px;
  border-radius: 4px;
  background: #111620;
  border: 1px solid rgba(236, 232, 223, 0.08);
}

.it-detail-label {
  font-size: 0.72rem;
  font-weight: 600;
  color: #a3acba;
  margin-bottom: 4px;
}

.it-detail-text {
  margin: 0;
  font-size: 0.84rem;
  color: #ece8df;
  line-height: 1.55;
}

.it-modal-sec-title {
  font-size: 0.92rem;
  font-weight: 600;
  color: #ece8df;
  padding-left: 10px;
  border-left: 3px solid #c9a24b;
}

/* Stonecutter & Altar Recipe Cards */
.it-recipe-card {
  background: #090c11;
  border: 1px solid rgba(201, 162, 75, 0.28);
  border-left: 3px solid #72b8cc;
  border-radius: 4px;
  padding: 14px;
  display: grid;
  gap: 12px;
}

.it-recipe-card.is-altar {
  border-left-color: #c9a24b;
}

.it-recipe-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.it-recipe-title {
  font-size: 0.82rem;
  font-weight: 600;
  color: #ece8df;
}

.it-scut-stage {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 20px;
  padding: 6px 0;
}

.it-recipe-slot-wrap {
  display: grid;
  justify-items: center;
  gap: 6px;
}

.it-slot-cap {
  font-family: var(--font-mono);
  font-size: 0.67rem;
  color: #a3acba;
}

.it-scut-arrow {
  color: #c9a24b;
  flex-shrink: 0;
}

.it-altar-stage {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 6px 0;
}

.it-altar-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  padding: 8px;
  border-radius: 4px;
  background: #0d1118;
  border: 1px solid rgba(201, 162, 75, 0.24);
}

.it-recipe-slot {
  position: relative;
  width: 56px;
  height: 56px;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  background: #181f2c;
  border: 1px solid rgba(236, 232, 223, 0.14);
  box-shadow: inset 0 2px 0 rgba(0, 0, 0, 0.45), inset 0 -1px 0 rgba(255, 255, 255, 0.05);
}

.it-recipe-slot.is-result {
  width: 64px;
  height: 64px;
  background: #111620;
  border: 2px solid rgba(201, 162, 75, 0.68);
}

.it-slot-token {
  font-family: var(--font-mono);
  font-size: 0.56rem;
  line-height: 1.1;
  text-align: center;
  color: #ece8df;
  word-break: break-word;
}

.it-slot-qty {
  position: absolute;
  right: 3px;
  bottom: 1px;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 700;
  color: #fde68a;
  text-shadow: 0 1px 2px #000, 1px 0 0 #000;
}

.it-ing-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border-radius: 3px;
  font-size: 0.74rem;
  color: #a3acba;
  background: #111620;
  border: 1px solid rgba(236, 232, 223, 0.1);
}

.it-recipe-note {
  padding: 8px 11px;
  border-radius: 3px;
  background: #111620;
  border: 1px solid rgba(236, 232, 223, 0.08);
  font-size: 0.8rem;
  color: #a3acba;
  line-height: 1.45;
}

/* Stats Table */
.it-stats-wrap {
  border-radius: 4px;
  border: 1px solid rgba(236, 232, 223, 0.09);
  background: #111620;
}

.it-stats-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.82rem;
}

.it-stats-table th,
.it-stats-table td {
  padding: 9px 12px;
  text-align: left;
  vertical-align: top;
  border-bottom: 1px solid rgba(236, 232, 223, 0.07);
}

.it-stats-table tr:last-child th,
.it-stats-table tr:last-child td {
  border-bottom: 0;
}

.it-stats-table th {
  width: 34%;
  font-weight: 500;
  color: #a3acba;
  white-space: nowrap;
}

.it-stats-table td {
  color: #ece8df;
  font-variant-numeric: tabular-nums;
}

.pixelated {
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

@media (max-width: 640px) {
  .it-modal-backdrop {
    padding: 10px;
  }
  .it-modal-head {
    padding: 12px 14px;
  }
  .it-modal-body {
    padding: 14px;
  }
  .it-stats-table th {
    white-space: normal;
  }
}

@media (prefers-reduced-motion: reduce) {
  .it-copy-btn,
  .it-cat-pill,
  .it-input,
  .it-select,
  .it-toggle-btn,
  .it-card-shell {
    transition: none;
  }
}
</style>

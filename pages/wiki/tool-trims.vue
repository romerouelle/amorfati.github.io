<template>
  <div class="tt-page">
    <PageHeader
      :crumb="t('tt.crumbCurrent')"
      :title="t('tt.title')"
      :lead="t('tt.heroSub')"
      :eyebrow="t('tt.eyebrow')"
      parent-to="/wiki"
      :parent-label="t('tt.crumbWiki')"
    >
      <template #actions>
        <NuxtLink to="/wiki" class="btn-slate font-semibold">
          <NavIcon name="chevron-left" :size="15" />
          <span>{{ t('tt.backWiki') }}</span>
        </NuxtLink>
        <a href="#trim-simulator" class="btn-slate font-semibold">{{ t('tt.jumpSimulator') }}</a>
        <a href="#duplication-recipes" class="btn-slate font-semibold">{{ t('tt.jumpDuplication') }}</a>
        <a href="#drop-tables" class="btn-slate font-semibold">{{ t('tt.jumpDrops') }}</a>
        <a href="#official-gallery" class="btn-slate font-semibold">{{ t('tt.jumpGallery') }}</a>
        <a
          :href="credit.url"
          target="_blank"
          rel="noopener noreferrer"
          class="btn-amber font-semibold"
        >
          <span>{{ t('tt.creditCta') }}</span>
          <NavIcon name="external" :size="14" />
        </a>
      </template>
    </PageHeader>

    <div class="w-[min(1280px,calc(100%-32px))] mx-auto py-10 grid grid-cols-1 gap-10 min-w-0">
      <WikiCatalogTabs group="equipment" />

      <!-- KPI Strip + Official Creator Credit -->
      <section class="grid grid-cols-1 gap-4 min-w-0" :aria-label="t('tt.title')">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 min-w-0">
          <ChronicleFrame ornate padding-class="p-3.5 sm:p-4 min-w-0">
            <div class="tt-kpi-value">{{ templates.length }}</div>
            <div class="tt-kpi-label">{{ t('tt.kpiTemplates') }}</div>
            <div class="tt-kpi-sub">{{ t('tt.kpiTemplatesSub') }}</div>
          </ChronicleFrame>
          <ChronicleFrame ornate padding-class="p-3.5 sm:p-4 min-w-0">
            <div class="tt-kpi-value">{{ materials.length }}</div>
            <div class="tt-kpi-label">{{ t('tt.kpiMaterials') }}</div>
            <div class="tt-kpi-sub">{{ t('tt.kpiMaterialsSub') }}</div>
          </ChronicleFrame>
          <ChronicleFrame ornate padding-class="p-3.5 sm:p-4 min-w-0">
            <div class="tt-kpi-value">{{ tools.length }}</div>
            <div class="tt-kpi-label">{{ t('tt.kpiTools') }}</div>
            <div class="tt-kpi-sub">{{ t('tt.kpiToolsSub') }}</div>
          </ChronicleFrame>
          <ChronicleFrame ornate padding-class="p-3.5 sm:p-4 min-w-0">
            <div class="tt-kpi-value is-sea">{{ formatNum(meta.combinationCount) }}</div>
            <div class="tt-kpi-label">{{ t('tt.kpiCombinations') }}</div>
            <div class="tt-kpi-sub">{{ t('tt.kpiCombinationsSub') }}</div>
          </ChronicleFrame>
        </div>

        <ChronicleFrame accent-left padding-class="p-3.5 sm:p-4 min-w-0">
          <div class="flex flex-wrap items-center justify-between gap-4 min-w-0">
            <div class="grid grid-cols-1 gap-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <strong class="text-[0.9rem] text-ivory">{{ t('tt.creditHeading') }}: {{ credit.project }}</strong>
                <span class="tt-mono-pill">{{ t('tt.creditBy', { author: credit.author }) }}</span>
                <span class="tt-mono-pill">{{ t('tt.creditVersion', { version: credit.version }) }}</span>
                <span class="tt-mono-pill is-sea">{{ meta.minecraftSupport }}</span>
              </div>
              <p class="text-[0.84rem] text-mist leading-relaxed">{{ loc(credit.note) }}</p>
            </div>
            <a
              :href="credit.url"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-slate !min-h-[38px] !px-3.5 text-[0.8rem] font-semibold shrink-0"
            >
              <span>{{ t('tt.creditModrinth') }}</span>
              <NavIcon name="external" :size="13" />
            </a>
          </div>
        </ChronicleFrame>
      </section>

      <!-- Interactive ToolTrimSimulator + Paired SmithingRecipeCard -->
      <section id="trim-simulator" class="scroll-anchor grid grid-cols-1 gap-4 min-w-0">
        <div class="grid grid-cols-1 gap-1.5 min-w-0">
          <h2 class="tt-sec-heading">{{ t('tt.simHeading') }}</h2>
          <p class="tt-sec-lead">{{ t('tt.simLead') }}</p>
        </div>

        <ChronicleFrame ornate accent-left padding-class="p-3.5 sm:p-5 min-w-0">
          <div class="grid grid-cols-1 gap-4 min-w-0">
            <ToolTrimSimulator
              v-model="selection"
              :templates="templates"
              :materials="materials"
              :tools="tools"
              :key-palette-path="meta.keyPalettePath"
            />

            <!-- Selected Combination Metadata Bar -->
            <div v-if="activeTemplate && activeMaterial" class="tt-sim-meta">
              <div class="tt-meta-cell">
                <span class="tt-meta-label">{{ t('tt.simMetaTemplate') }}</span>
                <div class="tt-meta-val">
                  <img decoding="async"
                    :src="assetUrl(activeTemplate.icon)"
                    :alt="loc(activeTemplate.name)"
                    width="20"
                    height="20"
                    class="pixelated shrink-0"
                  />
                  <span>{{ loc(activeTemplate.name) }}</span>
                </div>
              </div>

              <div class="tt-meta-cell">
                <span class="tt-meta-label">{{ t('tt.simMetaBlock') }}</span>
                <div class="tt-meta-val">
                  <img decoding="async"
                    :src="assetUrl(activeTemplate.themeBlockIcon)"
                    :alt="loc(activeTemplate.themeBlockLabel)"
                    width="20"
                    height="20"
                    class="pixelated shrink-0"
                  />
                  <span>{{ loc(activeTemplate.themeBlockLabel) }}</span>
                </div>
              </div>

              <div class="tt-meta-cell">
                <span class="tt-meta-label">{{ t('tt.simMetaMaterial') }}</span>
                <div class="tt-meta-val">
                  <span
                    class="tt-swatch"
                    :style="{ backgroundColor: activeMaterial.hex }"
                    aria-hidden="true"
                  />
                  <span>{{ loc(activeMaterial.name) }}</span>
                  <code class="tt-inline-code">{{ activeMaterial.hex }}</code>
                </div>
              </div>

              <div class="tt-meta-cell">
                <span class="tt-meta-label">{{ t('tt.simMetaLootKey') }}</span>
                <div class="tt-meta-val">
                  <code class="tt-inline-code">{{ activeTemplate.lootTableKey }}</code>
                </div>
              </div>

              <div class="tt-meta-cell">
                <span class="tt-meta-label">{{ t('tt.simMetaVanilla') }}</span>
                <div class="tt-meta-val text-[0.8rem] text-mist">
                  {{ loc(activeTemplate.vanillaSources) }}
                </div>
              </div>

              <div class="tt-meta-cell">
                <span class="tt-meta-label">{{ t('tt.simMetaServerRate') }}</span>
                <div class="tt-meta-val">
                  <span class="tt-mono-pill is-gold">{{ activeTemplate.amorfatiChestRate }}</span>
                </div>
              </div>
            </div>
          </div>
        </ChronicleFrame>
      </section>

      <!-- 4 Duplication 3x3 Crafting Recipes -->
      <section id="duplication-recipes" class="scroll-anchor grid grid-cols-1 gap-4 min-w-0">
        <div class="grid grid-cols-1 gap-1.5 min-w-0">
          <h2 class="tt-sec-heading">{{ t('tt.dupHeading') }}</h2>
          <p class="tt-sec-lead">{{ t('tt.dupLead') }}</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          <div
            v-for="dup in duplicationCards"
            :key="dup.id"
            class="tt-dup-wrap"
          >
            <CraftingGrid3x3
              :recipe="dup.recipe"
              :result-icon="dup.resultIcon"
              :result-label="loc(dup.resultLabel)"
              :result-amount="dup.resultAmount"
              :title="loc(dup.title)"
              :badge-label="t('tt.dupBadgePattern', { block: dup.themeBlockName })"
              badge-tone="neutral"
            />
            <div class="tt-dup-foot">
              <div class="flex items-center gap-2 min-w-0">
                <img decoding="async"
                  v-if="dup.themeBlockIcon"
                  :src="assetUrl(dup.themeBlockIcon)"
                  :alt="dup.themeBlockName"
                  width="20"
                  height="20"
                  class="pixelated shrink-0"
                />
                <span class="text-[0.8rem] text-mist truncate">
                  {{ t('tt.dupNote', { name: loc(dup.resultLabel), block: dup.themeBlockName }) }}
                </span>
              </div>
              <span class="tt-mono-pill shrink-0">×{{ dup.resultAmount }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Drop Tables: Vanilla vs AMORFATI (Chests, Mobs & Bosses, Fishing) -->
      <section id="drop-tables" class="scroll-anchor grid grid-cols-1 gap-5 min-w-0">
        <div class="grid grid-cols-1 gap-1.5 min-w-0">
          <h2 class="tt-sec-heading">{{ t('tt.dropsHeading') }}</h2>
          <p class="tt-sec-lead">{{ t('tt.dropsLead') }}</p>
        </div>

        <!-- 1. Chests -->
        <ChronicleFrame ornate padding-class="p-3.5 sm:p-5 grid grid-cols-1 gap-4 min-w-0">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <h3 class="tt-sub-heading">{{ t('tt.dropsChestsTitle') }}</h3>
            <div class="flex flex-wrap gap-2">
              <span class="tt-mono-pill">{{ t('tt.dropsChestsMeta', { event: dropTables.amorfatiChests.event }) }}</span>
              <span v-if="dropTables.amorfatiChests.antiDoubleDrop" class="tt-mono-pill is-sea">
                {{ t('tt.dropsFlagAntiDouble') }}
              </span>
              <span v-if="dropTables.amorfatiChests.zeroPlayerChests" class="tt-mono-pill is-gold">
                {{ t('tt.dropsFlagNaturalOnly') }}
              </span>
            </div>
          </div>

          <p class="text-[0.84rem] text-mist leading-relaxed">{{ loc(dropTables.amorfatiChests.note) }}</p>

          <div class="overflow-x-auto">
            <table class="tt-table">
              <thead>
                <tr>
                  <th scope="col">{{ t('tt.dropsChestsTemplate') }}</th>
                  <th scope="col">{{ t('tt.dropsChestsVanilla') }}</th>
                  <th scope="col">{{ t('tt.dropsChestsServer') }}</th>
                  <th scope="col">{{ t('tt.dropsChestsKeywords') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in chestDropRows" :key="row.templateId">
                  <td>
                    <div class="flex items-center gap-2.5">
                      <img decoding="async"
                        :src="assetUrl(row.icon)"
                        :alt="row.name"
                        width="24"
                        height="24"
                        class="pixelated shrink-0"
                      />
                      <span class="font-semibold text-ivory whitespace-nowrap">{{ row.name }}</span>
                    </div>
                  </td>
                  <td>
                    <div class="grid gap-1">
                      <span
                        v-for="(src, idx) in row.vanillaSources"
                        :key="idx"
                        class="text-[0.8rem] text-mist whitespace-nowrap"
                      >
                        {{ loc(src.structure) }}
                        <span class="font-mono text-ivory ml-1">({{ src.chance }})</span>
                      </span>
                    </div>
                  </td>
                  <td>
                    <span class="tt-rate-val">{{ row.serverChance }}</span>
                  </td>
                  <td>
                    <div class="flex flex-wrap gap-1.5 min-w-[200px]">
                      <code
                        v-for="kw in row.keywords"
                        :key="kw"
                        class="tt-kw-chip"
                      >
                        {{ kw }}
                      </code>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </ChronicleFrame>

        <!-- 2. Mobs & Bosses + 3. Fishing -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start min-w-0">
          <!-- Mobs & Bosses -->
          <ChronicleFrame ornate padding-class="p-3.5 sm:p-5 grid grid-cols-1 gap-4 min-w-0">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="tt-sub-heading">{{ t('tt.dropsMobsTitle') }}</h3>
              <span class="tt-mono-pill">{{ t('tt.dropsMobsMeta', { event: dropTables.amorfatiMobs.event }) }}</span>
            </div>

            <div class="flex flex-wrap gap-2">
              <span class="tt-mono-pill is-gold">{{ t('tt.dropsMobsRate', { rate: dropTables.amorfatiMobs.chance }) }}</span>
              <span class="tt-mono-pill is-sea">{{ t('tt.dropsMobsCooldown', { seconds: dropTables.amorfatiMobs.cooldownSeconds }) }}</span>
              <span class="tt-mono-pill">{{ t('tt.dropsMobsDirectOnly') }}</span>
            </div>

            <p class="text-[0.84rem] text-mist leading-relaxed">{{ loc(dropTables.amorfatiMobs.note) }}</p>

            <div class="overflow-x-auto">
              <table class="tt-table">
                <thead>
                  <tr>
                    <th scope="col">{{ t('tt.dropsMobsTemplate') }}</th>
                    <th scope="col">{{ t('tt.dropsMobsRule') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="entry in mobDropRows" :key="entry.templateId">
                    <td class="align-top">
                      <div class="flex items-center gap-2 whitespace-nowrap">
                        <img decoding="async"
                          :src="assetUrl(entry.icon)"
                          :alt="entry.name"
                          width="22"
                          height="22"
                          class="pixelated shrink-0"
                        />
                        <span class="font-semibold text-ivory">{{ entry.name }}</span>
                      </div>
                    </td>
                    <td>
                      <div class="grid gap-1.5">
                        <span class="text-[0.81rem] text-mist leading-relaxed">{{ loc(entry.condition) }}</span>
                        <div class="flex flex-wrap gap-1">
                          <code v-for="mob in entry.mobs" :key="mob" class="tt-kw-chip">{{ mob }}</code>
                          <code v-for="kw in entry.nameKeywords" :key="`kw-${kw}`" class="tt-kw-chip is-gold">{{ kw }}</code>
                          <code v-if="typeof entry.maxYExclusive === 'number'" class="tt-kw-chip is-sea">Y &lt; {{ entry.maxYExclusive }}</code>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </ChronicleFrame>

          <!-- Fishing -->
          <ChronicleFrame ornate padding-class="p-3.5 sm:p-5 grid grid-cols-1 gap-4 min-w-0">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="tt-sub-heading">{{ t('tt.dropsFishTitle') }}</h3>
              <span class="tt-mono-pill">{{ t('tt.dropsFishMeta', { event: dropTables.amorfatiFishing.event }) }}</span>
            </div>

            <div class="flex flex-wrap gap-2">
              <span class="tt-mono-pill is-gold">
                {{
                  t('tt.dropsFishRateLabel', {
                    base: dropTables.amorfatiFishing.baseChance,
                    bonus: dropTables.amorfatiFishing.luckBonusPerLevel,
                    max: dropTables.amorfatiFishing.maxChance
                  })
                }}
              </span>
              <span class="tt-mono-pill is-sea">
                {{ t('tt.dropsFishCooldown', { seconds: dropTables.amorfatiFishing.cooldownSeconds }) }}
              </span>
              <span class="tt-mono-pill">
                {{ t('tt.dropsFishCompat', { modes: dropTables.amorfatiFishing.compatibleWith.join(' · ') }) }}
              </span>
            </div>

            <p class="text-[0.84rem] text-mist leading-relaxed">{{ loc(dropTables.amorfatiFishing.note) }}</p>

            <!-- Luck of the Sea Table -->
            <div class="grid grid-cols-1 gap-2 min-w-0">
              <h4 class="text-[0.8rem] font-semibold text-ivory">{{ t('tt.dropsFishLuckTitle') }}</h4>
              <div class="overflow-x-auto min-w-0 max-w-full">
                <table class="tt-table is-compact">
                  <thead>
                    <tr>
                      <th scope="col">{{ t('tt.dropsFishLuckCol') }}</th>
                      <th scope="col" v-for="row in dropTables.amorfatiFishing.luckTable" :key="row.level" class="text-center font-mono">
                        {{ row.level }}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td class="text-mist font-semibold">{{ t('tt.dropsFishChanceCol') }}</td>
                      <td
                        v-for="row in dropTables.amorfatiFishing.luckTable"
                        :key="`val-${row.level}`"
                        class="text-center font-mono text-amber-light"
                      >
                        {{ row.chance }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Biome Routing & Fallback Weights -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
              <div class="tt-sub-box">
                <h4 class="text-[0.78rem] font-semibold text-ivory mb-2">{{ t('tt.dropsFishBiomeTitle') }}</h4>
                <div class="grid gap-2">
                  <div
                    v-for="route in fishingBiomeRows"
                    :key="route.templateId"
                    class="flex items-start gap-2 text-[0.78rem]"
                  >
                    <span class="tt-mono-pill is-sea shrink-0">{{ t('tt.dropsFishPriority', { n: route.priority }) }}</span>
                    <div class="grid gap-1 min-w-0">
                      <div class="flex items-center gap-1.5">
                        <img decoding="async"
                          :src="assetUrl(route.icon)"
                          :alt="route.name"
                          width="16"
                          height="16"
                          class="pixelated shrink-0"
                        />
                        <span class="font-semibold text-ivory">{{ route.name }}</span>
                      </div>
                      <div class="flex flex-wrap gap-1">
                        <code v-for="kw in route.biomeKeywords" :key="kw" class="tt-kw-chip">{{ kw }}</code>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="tt-sub-box">
                <h4 class="text-[0.78rem] font-semibold text-ivory mb-2">{{ t('tt.dropsFishFallbackTitle') }}</h4>
                <div class="grid gap-2">
                  <div
                    v-for="fw in fishingFallbackRows"
                    :key="fw.templateId"
                    class="grid gap-1"
                  >
                    <div class="flex items-center justify-between gap-2 text-[0.78rem]">
                      <span class="flex items-center gap-1.5 text-ivory">
                        <img decoding="async"
                          :src="assetUrl(fw.icon)"
                          :alt="fw.name"
                          width="16"
                          height="16"
                          class="pixelated shrink-0"
                        />
                        <span>{{ fw.name }}</span>
                      </span>
                      <span class="font-mono text-amber-light">{{ fw.weight }}</span>
                    </div>
                    <div class="tt-bar-track">
                      <div class="tt-bar-fill" :style="{ width: `${Math.round(fw.weightValue * 100)}%` }" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ChronicleFrame>
        </div>
      </section>

      <!-- Custom Weapon Protection Guard Table -->
      <section id="weapon-guard" class="scroll-anchor grid grid-cols-1 gap-4 min-w-0">
        <div class="grid grid-cols-1 gap-1.5 min-w-0">
          <h2 class="tt-sec-heading">{{ t('tt.guardHeading') }}</h2>
          <p class="tt-sec-lead">{{ t('tt.guardLead') }}</p>
        </div>

        <ChronicleFrame accent-left padding-class="p-3.5 sm:p-5 grid grid-cols-1 gap-4 min-w-0">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <p class="text-[0.86rem] text-ivory leading-relaxed max-w-[70ch]">
              {{ loc(protectedWeapons.summary) }}
            </p>
            <span class="tt-mono-pill is-warn shrink-0">{{ t('tt.guardBadgeProtected') }}</span>
          </div>

          <div class="flex flex-wrap gap-2">
            <span class="tt-mono-pill is-gold">
              {{ t('tt.guardSafeCmd', { min: protectedWeapons.safeCmdRange.min, max: protectedWeapons.safeCmdRange.max }) }}
            </span>
            <span class="tt-mono-pill is-sea">
              {{ t('tt.guardAllowedNs', { list: protectedWeapons.allowedItemModelNamespaces.join(', ') }) }}
            </span>
            <span class="tt-mono-pill">
              {{ t('tt.guardWarnCooldown', { seconds: protectedWeapons.warningCooldownSeconds }) }}
            </span>
          </div>

          <div class="overflow-x-auto">
            <table class="tt-table">
              <thead>
                <tr>
                  <th scope="col">{{ t('tt.guardColCategory') }}</th>
                  <th scope="col">{{ t('tt.guardColExamples') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="cat in protectedWeapons.categories" :key="cat.id">
                  <td class="font-semibold text-ivory whitespace-nowrap align-top">
                    {{ loc(cat.title) }}
                  </td>
                  <td>
                    <div class="flex flex-wrap gap-1.5">
                      <code v-for="ex in cat.examples" :key="ex" class="tt-kw-chip">{{ ex }}</code>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <details class="tt-kw-details">
            <summary class="cursor-pointer text-[0.8rem] font-semibold text-tide-mist hover:text-amber-light">
              {{ t('tt.guardKeywordsSummary', { count: protectedWeapons.blockedKeywords.length }) }}
            </summary>
            <div class="flex flex-wrap gap-1.5 pt-3">
              <code
                v-for="kw in protectedWeapons.blockedKeywords"
                :key="kw"
                class="tt-kw-chip"
              >
                {{ kw }}
              </code>
            </div>
          </details>
        </ChronicleFrame>
      </section>

      <!-- Advancements + Java/Bedrock Compatibility Notes -->
      <section class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] gap-5 items-start min-w-0">
        <!-- 2 Advancements -->
        <div class="grid grid-cols-1 gap-4 min-w-0">
          <div class="grid grid-cols-1 gap-1.5 min-w-0">
            <h2 class="tt-sec-heading">{{ t('tt.advHeading') }}</h2>
            <p class="tt-sec-lead">{{ t('tt.advLead') }}</p>
          </div>

          <div class="grid grid-cols-1 gap-3 min-w-0">
            <ChronicleFrame
              v-for="adv in advancements"
              :key="adv.id"
              ornate
              padding-class="p-3.5 sm:p-4 min-w-0"
            >
              <div class="flex items-start gap-3.5">
                <div class="tt-adv-icon-box shrink-0">
                  <img decoding="async"
                    :src="assetUrl(adv.icon)"
                    :alt="loc(adv.title)"
                    width="32"
                    height="32"
                    class="pixelated"
                  />
                </div>
                <div class="grid gap-1 min-w-0">
                  <h3 class="text-[0.95rem] font-semibold text-ivory">{{ loc(adv.title) }}</h3>
                  <p class="text-[0.84rem] text-mist leading-relaxed">{{ loc(adv.description) }}</p>
                  <div class="pt-1 flex flex-wrap items-center gap-1.5 text-[0.72rem] text-muted">
                    <span>{{ t('tt.advKeyLabel') }}:</span>
                    <code class="tt-inline-code break-all">{{ adv.key }}</code>
                  </div>
                </div>
              </div>
            </ChronicleFrame>
          </div>
        </div>

        <!-- Java / Bedrock Notes & Module Summary -->
        <div class="grid grid-cols-1 gap-4 min-w-0">
          <div class="grid grid-cols-1 gap-1.5 min-w-0">
            <h2 class="tt-sec-heading">{{ t('tt.compatHeading') }}</h2>
            <p class="tt-sec-lead">{{ loc(meta.summary) }}</p>
          </div>

          <ChronicleFrame ornate padding-class="p-3.5 sm:p-5 grid grid-cols-1 gap-4 min-w-0">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
              <div class="tt-sub-box">
                <div class="text-[0.72rem] text-muted">{{ t('tt.compatMcLabel') }}</div>
                <div class="font-mono text-[0.88rem] text-ivory mt-0.5">{{ meta.minecraftSupport }}</div>
              </div>
              <div class="tt-sub-box">
                <div class="text-[0.72rem] text-muted">{{ t('tt.compatModuleLabel') }}</div>
                <div class="font-mono text-[0.82rem] text-tide-mist mt-0.5">{{ meta.serverModule }}</div>
              </div>
              <div class="tt-sub-box">
                <div class="text-[0.72rem] text-muted">{{ t('tt.compatVariantsLabel') }}</div>
                <div class="font-mono text-[0.88rem] text-amber-light mt-0.5">{{ formatNum(meta.totalTextureVariants) }}</div>
              </div>
              <div class="tt-sub-box">
                <div class="text-[0.72rem] text-muted">{{ t('tt.compatCmdRangeLabel') }}</div>
                <div class="font-mono text-[0.88rem] text-ivory mt-0.5">{{ meta.cmdRange.min }}–{{ meta.cmdRange.max }}</div>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
              <div class="tt-sub-box">
                <h3 class="text-[0.84rem] font-semibold text-ivory mb-1">{{ t('tt.compatJavaTitle') }}</h3>
                <p class="text-[0.81rem] text-mist leading-relaxed">{{ t('tt.compatJavaBody') }}</p>
              </div>
              <div class="tt-sub-box">
                <h3 class="text-[0.84rem] font-semibold text-ivory mb-1">{{ t('tt.compatBedrockTitle') }}</h3>
                <p class="text-[0.81rem] text-mist leading-relaxed">{{ loc(meta.bedrockNote) }}</p>
              </div>
            </div>

            <div class="tt-cmd-bar">
              <div class="min-w-0">
                <div class="text-[0.7rem] text-muted mb-0.5">{{ t('tt.compatAdminTitle') }}</div>
                <code class="font-mono text-[0.78rem] text-amber-light break-all">{{ meta.adminCommand }}</code>
              </div>
              <button type="button" class="tt-copy-btn shrink-0" @click="copyAdminCmd">
                <NavIcon :name="copiedCmd ? 'check' : 'copy'" :size="14" />
                <span>{{ copiedCmd ? t('tt.simCopied') : t('tt.simCopyCmd') }}</span>
              </button>
            </div>
          </ChronicleFrame>
        </div>
      </section>

      <!-- Official Modrinth Gallery -->
      <section id="official-gallery" class="scroll-anchor grid grid-cols-1 gap-4 min-w-0">
        <div class="grid grid-cols-1 gap-1.5 min-w-0">
          <h2 class="tt-sec-heading">{{ t('tt.galleryHeading') }}</h2>
          <p class="tt-sec-lead">{{ t('tt.galleryLead') }}</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 min-w-0">
          <button
            v-for="(img, idx) in gallery"
            :key="img.src"
            type="button"
            class="tt-gallery-card"
            :aria-label="t('tt.galleryOpenAria', { title: img.title })"
            @click="lightboxIndex = idx"
          >
            <span class="tt-gallery-thumb">
              <img decoding="async"
                :src="assetUrl(img.src)"
                :alt="loc(img.caption) || img.title"
                loading="lazy"
                class="w-full h-full object-cover"
              />
            </span>
            <span class="tt-gallery-body">
              <span class="flex items-center justify-between gap-2">
                <span class="text-[0.88rem] font-semibold text-ivory">{{ img.title }}</span>
                <span class="text-[0.72rem] text-tide-mist font-mono">
                  {{ idx + 1 }}/{{ gallery.length }}
                </span>
              </span>
              <span class="block text-[0.8rem] text-mist leading-relaxed text-left">{{ loc(img.caption) }}</span>
              <span class="text-[0.72rem] text-muted text-left">
                {{ t('tt.galleryCreditPrefix', { name: img.creditName }) }}
              </span>
            </span>
          </button>
        </div>
      </section>

      <!-- Cross-Links -->
      <section v-if="crossLinks.length" class="grid grid-cols-1 gap-3 min-w-0 pt-2 border-t border-[rgba(236,232,223,0.09)]">
        <h2 class="text-[0.88rem] font-semibold text-mist">{{ t('tt.crossLinksHeading') }}</h2>
        <div class="flex flex-wrap gap-2.5">
          <NuxtLink
            v-for="link in crossLinks"
            :key="link.to"
            :to="link.to"
            class="btn-slate !min-h-[40px] !px-4 text-[0.82rem] font-semibold"
          >
            <span>{{ loc(link.label) }}</span>
            <NavIcon name="arrow-right" :size="14" />
          </NuxtLink>
        </div>
      </section>
    </div>

    <WikiImageLightbox v-model="lightboxIndex" :images="galleryImages" />
  </div>
</template>

<script setup lang="ts">
import toolTrimsDb from '~/data/wiki/tool-trims-db.json'
import { localizeText } from '~/utils/encyclopediaFilters'
import type { LightboxImageItem } from '~/components/WikiImageLightbox.vue'

const { t, lang, isEn } = useI18n()
const { assetUrl } = useAssetUrl()

useHead(() => ({
  title: t('tt.metaTitle'),
  meta: [
    { name: 'description', content: t('tt.metaDescription') }
  ]
}))

const meta = toolTrimsDb.meta
const credit = toolTrimsDb.credit
const templates = toolTrimsDb.templates
const materials = toolTrimsDb.materials
const tools = toolTrimsDb.tools
const duplicationRecipes = toolTrimsDb.duplicationRecipes
const dropTables = toolTrimsDb.dropTables
const protectedWeapons = toolTrimsDb.protectedWeapons
const advancements = toolTrimsDb.advancements
const gallery = toolTrimsDb.gallery
const crossLinks = toolTrimsDb.crossLinks

const selection = ref({
  templateId: templates[0]?.id || 'linear',
  materialId: materials.find((m) => m.id === 'amethyst')?.id || materials[0]?.id || 'iron',
  toolId: tools.find((tl) => tl.id === 'diamond_sword')?.id || tools[0]?.id || 'diamond_sword'
})

const lightboxIndex = ref<number | null>(null)
const copiedCmd = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | null = null

function loc(val: string | { id: string; en: string } | null | undefined): string {
  return localizeText(val, isEn.value)
}

function formatNum(value: number): string {
  return Number(value || 0).toLocaleString(lang.value === 'en' ? 'en-US' : 'id-ID')
}

const templateById = computed(() => {
  const map = new Map<string, (typeof templates)[number]>()
  for (const tpl of templates) map.set(tpl.id, tpl)
  return map
})

const activeTemplate = computed(() =>
  templateById.value.get(selection.value.templateId) || templates[0]
)

const activeMaterial = computed(() =>
  materials.find((m) => m.id === selection.value.materialId) || materials[0]
)

const duplicationCards = computed(() =>
  duplicationRecipes.map((dup) => {
    const tpl = templateById.value.get(dup.templateId)
    return {
      ...dup,
      themeBlockName: tpl ? loc(tpl.themeBlockLabel) : '',
      themeBlockIcon: tpl?.themeBlockIcon || ''
    }
  })
)

const chestDropRows = computed(() =>
  dropTables.amorfatiChests.entries.map((entry) => {
    const tpl = templateById.value.get(entry.templateId)
    const vanilla = dropTables.vanillaDefaults.find((v) => v.templateId === entry.templateId)
    return {
      templateId: entry.templateId,
      name: tpl ? loc(tpl.name) : entry.templateId,
      icon: tpl?.icon || '',
      vanillaSources: vanilla?.sources || [],
      serverChance: entry.chance,
      keywords: entry.keywords
    }
  })
)

const mobDropRows = computed(() =>
  dropTables.amorfatiMobs.entries.map((entry) => {
    const tpl = templateById.value.get(entry.templateId)
    return {
      ...entry,
      name: tpl ? loc(tpl.name) : entry.templateId,
      icon: tpl?.icon || ''
    }
  })
)

const fishingBiomeRows = computed(() =>
  dropTables.amorfatiFishing.biomeRouting.map((entry) => {
    const tpl = templateById.value.get(entry.templateId)
    return {
      ...entry,
      name: tpl ? loc(tpl.name).replace(/\s+Tool\s+Trim$/i, '') : entry.templateId,
      icon: tpl?.icon || ''
    }
  })
)

const fishingFallbackRows = computed(() =>
  dropTables.amorfatiFishing.fallbackWeights.map((entry) => {
    const tpl = templateById.value.get(entry.templateId)
    return {
      ...entry,
      name: tpl ? loc(tpl.name).replace(/\s+Tool\s+Trim$/i, '') : entry.templateId,
      icon: tpl?.icon || ''
    }
  })
)

const galleryImages = computed<LightboxImageItem[]>(() =>
  gallery.map((img) => ({
    src: img.src,
    title: img.title,
    caption: img.caption,
    creditName: img.creditName,
    creditUrl: img.creditUrl,
    sourceUrl: img.sourceUrl
  }))
)

async function copyAdminCmd() {
  if (!import.meta.client) return
  try {
    await navigator.clipboard.writeText(meta.adminCommand)
    copiedCmd.value = true
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copiedCmd.value = false
    }, 1800)
  } catch {
    copiedCmd.value = false
  }
}

onBeforeUnmount(() => {
  if (copyTimer) clearTimeout(copyTimer)
})
</script>

<style scoped>
.tt-page {
  background: #090c11;
}

.scroll-anchor {
  scroll-margin-top: 96px;
}

.tt-kpi-value {
  font-family: var(--font-display);
  font-size: 1.75rem;
  font-weight: 600;
  line-height: 1.15;
  color: #d8b460;
  font-variant-numeric: tabular-nums;
}

.tt-kpi-value.is-sea {
  color: #72b8cc;
}

.tt-kpi-label {
  font-size: 0.84rem;
  font-weight: 600;
  color: #ece8df;
  margin-top: 4px;
}

.tt-kpi-sub {
  font-size: 0.74rem;
  color: #768092;
  margin-top: 2px;
}

.tt-sec-heading {
  font-size: clamp(1.2rem, 1rem + 0.65vw, 1.45rem);
  font-weight: 600;
  line-height: 1.25;
  color: #ece8df;
  padding-left: 14px;
  border-left: 3px solid #c9a24b;
}

.tt-sec-lead {
  font-size: 0.9rem;
  color: #a3acba;
  line-height: 1.55;
  max-width: 72ch;
}

.tt-sub-heading {
  font-size: 0.98rem;
  font-weight: 600;
  color: #ece8df;
}

.tt-mono-pill {
  font-family: var(--font-mono);
  font-size: 0.69rem;
  font-variant-numeric: tabular-nums;
  padding: 2px 8px;
  border-radius: 3px;
  color: #a3acba;
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.12);
  white-space: nowrap;
  max-width: 100%;
}

.tt-mono-pill.is-gold {
  color: #d8b460;
  border-color: rgba(201, 162, 75, 0.42);
  background: rgba(201, 162, 75, 0.1);
}

.tt-mono-pill.is-sea {
  color: #72b8cc;
  border-color: rgba(114, 184, 204, 0.38);
  background: rgba(114, 184, 204, 0.08);
}

.tt-mono-pill.is-warn {
  color: #fde68a;
  border-color: rgba(201, 162, 75, 0.55);
  background: rgba(201, 162, 75, 0.14);
}

.tt-sim-meta {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 10px;
  padding: 12px;
  border-radius: 4px;
  background: #0d1118;
  border: 1px solid rgba(236, 232, 223, 0.09);
  min-width: 0;
  max-width: 100%;
}

.tt-meta-cell {
  display: grid;
  gap: 4px;
  min-width: 0;
}

.tt-meta-label {
  font-size: 0.7rem;
  color: #768092;
}

.tt-meta-val {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 0.82rem;
  color: #ece8df;
  min-width: 0;
}

.tt-swatch {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  flex-shrink: 0;
}

.tt-inline-code {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: #d8b460;
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.1);
  border-radius: 3px;
  padding: 1px 6px;
  overflow-wrap: anywhere;
}

.tt-dup-wrap {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0;
  min-width: 0;
  max-width: 100%;
  background: #111620;
  border: 1px solid rgba(236, 232, 223, 0.09);
  border-radius: 4px;
  overflow: hidden;
}

.tt-dup-wrap :deep(.craft-card) {
  border: 0;
  border-radius: 0;
  background: #0d1118;
}

.tt-dup-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  background: #111620;
  border-top: 1px solid rgba(236, 232, 223, 0.09);
  min-width: 0;
  max-width: 100%;
}

.tt-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.82rem;
}

.tt-table th,
.tt-table td {
  text-align: left;
  padding: 10px 12px;
  border-bottom: 1px solid rgba(236, 232, 223, 0.09);
  vertical-align: top;
}

.tt-table.is-compact th,
.tt-table.is-compact td {
  padding: 7px 8px;
  font-size: 0.76rem;
}

.tt-table th {
  font-size: 0.74rem;
  font-weight: 600;
  color: #d8b460;
  background: #090c11;
  white-space: nowrap;
}

.tt-table tbody tr:last-child td {
  border-bottom: 0;
}

.tt-rate-val {
  font-family: var(--font-mono);
  font-size: 0.88rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: #d8b460;
  white-space: nowrap;
}

.tt-kw-chip {
  font-family: var(--font-mono);
  font-size: 0.69rem;
  color: #a3acba;
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.1);
  border-radius: 3px;
  padding: 1px 6px;
}

.tt-kw-chip.is-gold {
  color: #d8b460;
  border-color: rgba(201, 162, 75, 0.35);
}

.tt-kw-chip.is-sea {
  color: #72b8cc;
  border-color: rgba(114, 184, 204, 0.35);
}

.tt-sub-box {
  padding: 12px;
  border-radius: 4px;
  background: #0d1118;
  border: 1px solid rgba(236, 232, 223, 0.09);
  min-width: 0;
  max-width: 100%;
}

.tt-bar-track {
  height: 6px;
  border-radius: 3px;
  background: #090c11;
  overflow: hidden;
  border: 1px solid rgba(236, 232, 223, 0.07);
}

.tt-bar-fill {
  height: 100%;
  background: #c9a24b;
  border-radius: 2px;
}

.tt-kw-details {
  padding: 10px 12px;
  border-radius: 4px;
  background: #0d1118;
  border: 1px solid rgba(236, 232, 223, 0.09);
  min-width: 0;
  max-width: 100%;
}

.tt-adv-icon-box {
  width: 48px;
  height: 48px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #090c11;
  border: 1px solid rgba(201, 162, 75, 0.42);
}

.tt-cmd-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 4px;
  background: #090c11;
  border: 1px solid rgba(201, 162, 75, 0.3);
  min-width: 0;
  max-width: 100%;
}

.tt-copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 6px;
  border: 1.5px solid color-mix(in srgb, var(--gold-primary) 30%, rgba(5, 8, 15, 0.92));
  background: var(--bg-raised);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    inset 0 -2px 0 rgba(0, 0, 0, 0.44),
    0 2px 8px rgba(2, 6, 14, 0.36);
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  transition: filter 150ms var(--ease-tide), border-color 150ms var(--ease-tide), color 150ms var(--ease-tide), transform 90ms var(--ease-tide);
}

.tt-copy-btn:hover {
  filter: brightness(1.08);
  border-color: var(--gold-light);
  color: var(--gold-bright);
}

.tt-copy-btn:active {
  transform: translateY(1px);
}

.tt-gallery-card {
  display: grid;
  grid-template-rows: auto 1fr;
  padding: 0;
  text-align: left;
  background: #111620;
  border: 1px solid rgba(236, 232, 223, 0.09);
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
  transition: border-color 150ms ease, background-color 150ms ease;
}

.tt-gallery-card:hover {
  border-color: #c9a24b;
  background: #181f2c;
}

.tt-gallery-thumb {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #090c11;
  border-bottom: 1px solid rgba(236, 232, 223, 0.09);
  overflow: hidden;
}

.tt-gallery-body {
  padding: 12px 14px;
  display: grid;
  gap: 6px;
  align-content: start;
}

.pixelated {
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

@media (max-width: 640px) {
  .tt-mono-pill {
    white-space: normal;
    overflow-wrap: anywhere;
  }
  .tt-sim-meta {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (prefers-reduced-motion: reduce) {
  .tt-copy-btn,
  .tt-gallery-card {
    transition: none;
  }
}
</style>

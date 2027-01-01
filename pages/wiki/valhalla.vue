<template>
  <div class="vh-page">
    <PageHeader
      :crumb="t('valhalla.crumbCurrent')"
      :title="t('valhalla.title')"
      :lead="t('valhalla.heroSub')"
      :eyebrow="t('valhalla.eyebrow')"
      parent-to="/wiki"
      :parent-label="t('valhalla.crumbWiki')"
    >
      <template #actions>
        <NuxtLink to="/wiki" class="btn-slate font-semibold">
          <NavIcon name="chevron-left" :size="15" />
          <span>{{ t('valhalla.backWiki') }}</span>
        </NuxtLink>
        <a href="#overview" class="btn-slate font-semibold">{{ t('valhalla.navOverview') }}</a>
        <a href="#skills" class="btn-slate font-semibold">{{ t('valhalla.navSkills') }}</a>
        <a href="#smithing" class="btn-slate font-semibold">{{ t('valhalla.navSmithing') }}</a>
        <a href="#alchemy" class="btn-slate font-semibold">{{ t('valhalla.navAlchemy') }}</a>
        <a href="#trinkets" class="btn-amber font-semibold">
          <span>{{ t('valhalla.navTrinkets') }}</span>
          <NavIcon name="arrow-right" :size="14" />
        </a>
      </template>
    </PageHeader>

    <div class="w-[min(1280px,calc(100%-32px))] mx-auto py-10 grid grid-cols-1 gap-12 min-w-0">
      <!-- KPI Strip -->
      <section class="grid grid-cols-2 lg:grid-cols-4 gap-4 min-w-0" :aria-label="t('valhalla.title')">
        <ChronicleFrame
          v-for="(kpi, idx) in db.kpis"
          :key="idx"
          ornate
          padding-class="p-4 grid gap-1 min-w-0"
        >
          <div class="vh-kpi-val" :class="{ 'is-sea': idx % 2 === 1 }">{{ kpi.value }}</div>
          <div class="vh-kpi-lbl">{{ loc(kpi.label) }}</div>
          <div class="vh-kpi-sub">{{ loc(kpi.sub) }}</div>
        </ChronicleFrame>
      </section>

      <!-- Section 1: Overview & AMORFATI Server Updates vs Official Wiki -->
      <section id="overview" class="scroll-anchor grid gap-6 min-w-0">
        <div class="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-6 items-center">
          <div class="grid gap-3 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="vh-pill is-gold">ValhallaMMO {{ db.meta.valhallaVersion }}</span>
              <span class="vh-pill is-sea">ValhallaTrinkets {{ db.meta.trinketsVersion }}</span>
              <span class="vh-pill">{{ db.meta.resourcePackLabel }}</span>
            </div>
            <h2 class="vh-h2">{{ t('valhalla.overviewHeading') }}</h2>
            <p class="vh-lead">{{ t('valhalla.overviewLead') }}</p>

            <div class="vh-formula-box">
              <div>
                <span class="vh-formula-lbl">{{ t('valhalla.formulaCore') }}</span>
                <code class="vh-formula-code">{{ db.serverVsOfficial.expFormulas.core }}</code>
              </div>
              <div>
                <span class="vh-formula-lbl">{{ t('valhalla.formulaPower') }}</span>
                <code class="vh-formula-code">{{ db.serverVsOfficial.expFormulas.power }}</code>
              </div>
              <p class="text-[0.78rem] text-mist m-0">{{ loc(db.serverVsOfficial.expFormulas.note) }}</p>
            </div>
          </div>

          <button
            type="button"
            class="vh-art-btn"
            :aria-label="loc(db.gallery[0].title)"
            @click="openGallery(0)"
          >
            <img decoding="async"
              :src="assetUrl(db.gallery[0].src)"
              :alt="loc(db.gallery[0].title)"
              loading="lazy"
              class="vh-art-img"
            />
            <span class="vh-art-cap">{{ loc(db.gallery[0].caption) }}</span>
          </button>
        </div>

        <ChronicleFrame ornate accent-left padding-class="p-4 sm:p-5 grid gap-4 min-w-0">
          <h3 class="vh-h3">{{ t('valhalla.compareTitle') }}</h3>
          <div class="overflow-x-auto vh-table-wrap">
            <table class="vh-table">
              <thead>
                <tr>
                  <th scope="col">{{ t('valhalla.colFeature') }}</th>
                  <th scope="col">{{ t('valhalla.colOfficial') }}</th>
                  <th scope="col">{{ t('valhalla.colServer') }}</th>
                  <th scope="col">{{ t('valhalla.colStatus') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, rIdx) in db.serverVsOfficial.rows" :key="rIdx">
                  <td class="font-semibold text-ivory whitespace-nowrap">{{ loc(row.feature) }}</td>
                  <td class="text-mist min-w-[200px]">{{ loc(row.official) }}</td>
                  <td class="text-ivory min-w-[260px]">{{ loc(row.server) }}</td>
                  <td class="whitespace-nowrap">
                    <span class="vh-pill" :class="rowStatusClass(row.status)">{{ row.status }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="grid gap-2 pt-2 border-t border-[rgba(236,232,223,0.08)]">
            <span class="text-[0.76rem] font-semibold text-ivory">{{ t('valhalla.guardTitle') }}</span>
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="g in db.serverVsOfficial.excludedGuards"
                :key="g"
                class="vh-guard-chip"
              >
                {{ g }}
              </span>
            </div>
          </div>
        </ChronicleFrame>
      </section>

      <!-- Section 2: Interactive 14-Skill & LV 1000 Ascension Explorer -->
      <section id="skills" class="scroll-anchor grid gap-5 min-w-0">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div class="grid gap-1.5">
            <h2 class="vh-h2">{{ t('valhalla.skillsHeading') }}</h2>
            <p class="vh-lead">{{ t('valhalla.skillsLead') }}</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <input
              v-model="skillQuery"
              type="search"
              class="vh-input"
              :placeholder="t('valhalla.searchSkills')"
              :aria-label="t('valhalla.searchSkills')"
            />
          </div>
        </div>

        <div class="flex flex-wrap gap-2" role="group" :aria-label="t('valhalla.filterSkillsAria')">
          <button
            v-for="cat in skillCategories"
            :key="cat.id"
            type="button"
            class="vh-filter-pill"
            :class="{ 'is-active': selectedSkillCat === cat.id }"
            @click="selectedSkillCat = cat.id"
          >
            {{ cat.label }}
          </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 min-w-0">
          <article
            v-for="sk in filteredSkills"
            :key="sk.id"
            class="vh-skill-card"
          >
            <div class="flex items-start gap-3">
              <div class="vh-skill-icon">
                <img decoding="async"
                  :src="assetUrl(sk.icon)"
                  :alt="loc(sk.name)"
                  width="32"
                  height="32"
                  loading="lazy"
                  class="pixelated"
                />
              </div>
              <div class="grid gap-1 min-w-0 flex-1">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h3 class="text-[1rem] font-semibold text-ivory m-0">{{ loc(sk.name) }}</h3>
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="vh-pill is-sea">{{ sk.category }}</span>
                    <span class="vh-pill is-gold">Lv.{{ sk.maxLevel }}</span>
                  </div>
                </div>
                <p class="text-[0.81rem] text-mist leading-relaxed m-0">{{ loc(sk.overview) }}</p>
              </div>
            </div>

            <div class="vh-note-strip">{{ loc(sk.startingNote) }}</div>

            <div class="grid gap-1.5 text-[0.79rem]">
              <div><strong class="text-amber-light">{{ t('valhalla.perLevelLabel') }}:</strong> <span class="text-ivory font-mono text-[0.76rem]">{{ loc(sk.perLevel) }}</span></div>
              <div><strong class="text-tide-mist">{{ t('valhalla.milestonesLabel') }}:</strong> <span class="text-mist">{{ loc(sk.milestones) }}</span></div>
            </div>

            <div class="grid gap-1">
              <span class="text-[0.73rem] font-semibold text-ivory">{{ t('valhalla.xpSourcesLabel') }}</span>
              <ul class="vh-list">
                <li v-for="(src, sIdx) in locList(sk.xpSources)" :key="sIdx">{{ src }}</li>
              </ul>
            </div>

            <div class="grid gap-1.5">
              <div
                v-for="(pk, pIdx) in sk.officialPerks"
                :key="pIdx"
                class="vh-perk-row"
              >
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-[0.79rem] font-semibold text-ivory">{{ pk.name }}</span>
                  <span class="vh-pill !text-[0.62rem]" :class="pk.tag === 'EXCLUDED_BY_GUARD' ? 'is-warn' : pk.tag === 'AMORFATI_FIX' ? 'is-sea' : 'is-ok'">
                    {{ pk.tag }}
                  </span>
                </div>
                <p class="text-[0.75rem] text-mist m-0">{{ loc(pk.desc) }}</p>
              </div>
            </div>

            <details class="vh-details">
              <summary class="vh-summary">
                <span>{{ t('valhalla.ascensionToggle', { count: sk.ascensionNodes.length }) }}</span>
                <NavIcon name="chevron-right" :size="14" class="vh-chev" />
              </summary>
              <div class="overflow-x-auto vh-table-wrap mt-2">
                <table class="vh-table is-compact">
                  <thead>
                    <tr>
                      <th scope="col">Node</th>
                      <th scope="col">Lv</th>
                      <th scope="col">SP</th>
                      <th scope="col">{{ t('valhalla.colReward') }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="node in sk.ascensionNodes" :key="node.id">
                      <td class="text-ivory whitespace-nowrap">{{ loc(node.name) }}</td>
                      <td class="font-mono tabular-nums text-amber-light whitespace-nowrap">{{ node.requiredLv }}</td>
                      <td class="font-mono tabular-nums text-tide-mist whitespace-nowrap">{{ node.cost }}</td>
                      <td class="text-mist">{{ loc(node.reward) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </details>
          </article>
        </div>
      </section>

      <!-- Section 3: Smithing, Quality Guard & 6 Custom Weapon Classes -->
      <section id="smithing" class="scroll-anchor grid gap-6 min-w-0">
        <div class="grid gap-1.5">
          <h2 class="vh-h2">{{ t('valhalla.smithingHeading') }}</h2>
          <p class="vh-lead">{{ t('valhalla.smithingLead') }}</p>
        </div>

        <div class="grid lg:grid-cols-2 gap-4">
          <button type="button" class="vh-art-btn" @click="openGallery(1)">
            <img decoding="async" :src="assetUrl(db.gallery[1].src)" :alt="loc(db.gallery[1].title)" loading="lazy" class="vh-art-img" />
            <span class="vh-art-cap">{{ loc(db.gallery[1].caption) }}</span>
          </button>
          <button type="button" class="vh-art-btn" @click="openGallery(2)">
            <img decoding="async" :src="assetUrl(db.gallery[2].src)" :alt="loc(db.gallery[2].title)" loading="lazy" class="vh-art-img" />
            <span class="vh-art-cap">{{ loc(db.gallery[2].caption) }}</span>
          </button>
        </div>

        <div class="grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-5">
          <ChronicleFrame ornate padding-class="p-4 grid gap-3 min-w-0">
            <h3 class="vh-h3">{{ t('valhalla.qualityTableTitle') }}</h3>
            <div class="overflow-x-auto vh-table-wrap">
              <table class="vh-table is-compact">
                <thead>
                  <tr>
                    <th scope="col">Tier</th>
                    <th scope="col">Rating</th>
                    <th scope="col">Multiplier</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="q in db.craftingSystems.qualityTiers" :key="q.tier">
                    <td class="font-semibold text-ivory whitespace-nowrap">{{ q.tier }}</td>
                    <td class="font-mono text-mist whitespace-nowrap">{{ q.range }}</td>
                    <td class="font-mono text-amber-light whitespace-nowrap">{{ loc(q.mult) }}</td>
                    <td>
                      <span class="vh-pill !text-[0.62rem]" :class="q.status === 'REMOVED' ? 'is-warn' : q.status === 'CLAMPED' ? 'is-sea' : 'is-ok'">
                        {{ q.status }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </ChronicleFrame>

          <ChronicleFrame ornate padding-class="p-4 grid gap-3 min-w-0">
            <h3 class="vh-h3">{{ t('valhalla.weightClassTitle') }}</h3>
            <div class="grid gap-2.5">
              <div v-for="wc in db.craftingSystems.weightClasses" :key="wc.cls" class="vh-subcard">
                <div class="flex items-center justify-between gap-2">
                  <strong class="text-ivory text-[0.86rem]">{{ wc.cls }}</strong>
                  <span class="vh-pill is-sea !text-[0.64rem]">{{ loc(wc.skill) }}</span>
                </div>
                <p class="text-[0.78rem] text-mist m-0">{{ loc(wc.items) }}</p>
              </div>
            </div>
          </ChronicleFrame>
        </div>

        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <ChronicleFrame v-for="wf in db.craftingSystems.smithingWorkflow" :key="loc(wf.step)" padding-class="p-4 grid gap-1.5">
            <strong class="text-amber-light text-[0.86rem]">{{ loc(wf.step) }}</strong>
            <p class="text-[0.79rem] text-mist leading-relaxed m-0">{{ loc(wf.body) }}</p>
          </ChronicleFrame>
        </div>

        <div class="grid md:grid-cols-2 gap-4">
          <SmithingRecipeCard
            v-for="sc in db.craftingSystems.smithingCards"
            :key="sc.id"
            :title="loc(sc.title)"
            :badge-label="loc(sc.badge)"
            :template-icon="sc.templateIcon"
            :template-label="sc.templateLabel"
            :base-icon="sc.baseIcon"
            :base-label="sc.baseLabel"
            :material-icon="sc.materialIcon"
            :material-label="sc.materialLabel"
            :result-icon="sc.resultIcon"
            :result-label="sc.resultLabel"
          />
        </div>

        <div class="grid gap-3">
          <h3 class="vh-h3">{{ t('valhalla.customWeaponsTitle') }}</h3>
          <div class="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            <article v-for="wp in db.craftingSystems.customWeapons" :key="wp.id" class="vh-weapon-card">
              <div class="flex items-center gap-3">
                <div class="vh-skill-icon">
                  <img decoding="async" :src="assetUrl(wp.icon)" :alt="loc(wp.name)" width="32" height="32" loading="lazy" class="pixelated" />
                </div>
                <div class="grid gap-0.5 min-w-0">
                  <strong class="text-ivory text-[0.94rem]">{{ loc(wp.name) }}</strong>
                  <span class="text-[0.72rem] text-tide-mist font-mono">{{ wp.weightClass }} · {{ wp.skill }}</span>
                </div>
              </div>
              <p class="text-[0.78rem] text-mist m-0">{{ loc(wp.role) }}</p>
              <CraftingGrid3x3
                :recipe="wp.recipe"
                :result-icon="wp.icon"
                :result-label="loc(wp.name)"
                :title="`${loc(wp.name)} — ${wp.skill}`"
                badge-tone="neutral"
                compact
              />
            </article>
          </div>
        </div>
      </section>

      <!-- Section 4: Alchemy, Cauldrons, Enchanting & Cooking Lab -->
      <section id="alchemy" class="scroll-anchor grid gap-6 min-w-0">
        <div class="grid gap-1.5">
          <h2 class="vh-h2">{{ t('valhalla.alchemyHeading') }}</h2>
          <p class="vh-lead">{{ t('valhalla.alchemyLead') }}</p>
        </div>

        <div class="grid lg:grid-cols-2 gap-4">
          <button type="button" class="vh-art-btn" @click="openGallery(3)">
            <img decoding="async" :src="assetUrl(db.gallery[3].src)" :alt="loc(db.gallery[3].title)" loading="lazy" class="vh-art-img" />
            <span class="vh-art-cap">{{ loc(db.gallery[3].caption) }}</span>
          </button>
          <button type="button" class="vh-art-btn" @click="openGallery(4)">
            <img decoding="async" :src="assetUrl(db.gallery[4].src)" :alt="loc(db.gallery[4].title)" loading="lazy" class="vh-art-img" />
            <span class="vh-art-cap">{{ loc(db.gallery[4].caption) }}</span>
          </button>
        </div>

        <ChronicleFrame ornate accent-left padding-class="p-4 sm:p-5 grid gap-3 min-w-0">
          <h3 class="vh-h3">{{ t('valhalla.cauldronTitle') }}</h3>
          <ol class="vh-list-ol">
            <li v-for="(step, idx) in db.craftingSystems.alchemySteps" :key="idx">{{ loc(step) }}</li>
          </ol>
          <div class="grid md:grid-cols-2 gap-4 pt-2">
            <CraftingGrid3x3
              v-for="ar in db.craftingSystems.alchemyRecipes"
              :key="ar.recipe.id"
              :recipe="ar.recipe"
              :result-icon="ar.resultIcon"
              :result-label="ar.resultLabel"
              :title="loc(ar.title)"
              :badge-label="loc(ar.badge)"
              badge-tone="overworld"
              compact
            />
          </div>
        </ChronicleFrame>

        <div class="grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-5 items-start">
          <ChronicleFrame ornate padding-class="p-4 sm:p-5 grid gap-3 min-w-0">
            <h3 class="vh-h3">{{ t('valhalla.enchantingTitle') }}</h3>
            <p class="text-[0.83rem] text-mist leading-relaxed m-0">{{ loc(db.craftingSystems.enchantingGuide.summary) }}</p>
            <ul class="vh-list">
              <li v-for="(tip, tIdx) in locList(db.craftingSystems.enchantingGuide.tips)" :key="tIdx">{{ tip }}</li>
            </ul>
            <p class="text-[0.8rem] text-ivory bg-[rgba(114,184,204,0.08)] border border-[rgba(114,184,204,0.22)] rounded px-3 py-2 m-0">
              {{ loc(db.craftingSystems.cookingNote) }}
            </p>
          </ChronicleFrame>

          <CraftingGrid3x3
            :recipe="db.craftingSystems.enchantingGuide.recipe"
            result-icon="/wiki/assets/valhalla/icons/enchanted_book.png"
            result-label="Over-Limit Book"
            :title="t('valhalla.enchantRecipeTitle')"
            badge-tone="neutral"
            compact
          />
        </div>
      </section>

      <!-- Section 5: Races, 9 Classes & Builds -->
      <section id="races" class="scroll-anchor grid gap-5 min-w-0">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <div class="grid gap-1.5">
            <h2 class="vh-h2">{{ t('valhalla.racesHeading') }}</h2>
            <p class="vh-lead">{{ loc(db.racesAndClasses.changeCost) }}</p>
          </div>
          <code class="vh-pill is-gold">/classdisplay</code>
        </div>

        <div class="grid md:grid-cols-3 gap-4">
          <ChronicleFrame v-for="r in db.racesAndClasses.races" :key="r.name" ornate padding-class="p-4 grid gap-2">
            <div class="flex items-center gap-3">
              <img decoding="async" :src="assetUrl(r.icon)" :alt="r.name" width="28" height="28" loading="lazy" class="pixelated shrink-0" />
              <div>
                <strong class="text-ivory text-[0.95rem] block">{{ r.name }}</strong>
                <span class="text-[0.72rem] text-tide-mist">{{ loc(r.focus) }}</span>
              </div>
            </div>
            <p class="text-[0.79rem] text-ivory m-0">{{ loc(r.buffs) }}</p>
            <p class="text-[0.75rem] text-muted m-0">{{ loc(r.drawback) }}</p>
          </ChronicleFrame>
        </div>

        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div v-for="cls in db.racesAndClasses.classes" :key="cls.name" class="vh-subcard">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-ivory text-[0.86rem]">{{ cls.name }}</strong>
              <span class="text-[0.68rem] font-mono text-amber-light">{{ cls.group }}</span>
            </div>
            <p class="text-[0.78rem] text-mist m-0">{{ loc(cls.bonus) }}</p>
          </div>
        </div>

        <div class="grid md:grid-cols-2 xl:grid-cols-4 gap-3">
          <ChronicleFrame v-for="bd in db.racesAndClasses.builds" :key="loc(bd.title)" padding-class="p-3.5 grid gap-1.5">
            <strong class="text-amber-light text-[0.84rem]">{{ loc(bd.title) }}</strong>
            <div class="text-[0.75rem] text-ivory">{{ bd.combo }}</div>
            <div class="text-[0.72rem] text-tide-mist font-mono">{{ bd.skills }}</div>
            <div class="text-[0.72rem] text-mist">{{ bd.trinkets }}</div>
          </ChronicleFrame>
        </div>
      </section>

      <!-- Section 6: Complete ValhallaTrinkets Encyclopedia (53 Trinkets + 7 Slots + Upgrade Recipes) -->
      <section id="trinkets" class="scroll-anchor grid gap-6 min-w-0">
        <div class="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-6 items-center">
          <div class="grid gap-3 min-w-0">
            <div class="flex flex-wrap gap-2">
              <span class="vh-pill is-gold">53 Trinkets</span>
              <span class="vh-pill is-sea">16 Custom + 37 Official</span>
              <span class="vh-pill is-ok">Slots 1–3 Free · 4–7 Live</span>
            </div>
            <h2 class="vh-h2">{{ t('valhalla.trinketsHeading') }}</h2>
            <p class="vh-lead">{{ t('valhalla.trinketsLead') }}</p>
          </div>
          <button type="button" class="vh-art-btn" @click="openGallery(5)">
            <img decoding="async" :src="assetUrl(db.gallery[5].src)" :alt="loc(db.gallery[5].title)" loading="lazy" class="vh-art-img" />
            <span class="vh-art-cap">{{ loc(db.gallery[5].caption) }}</span>
          </button>
        </div>

        <!-- 7-Slot Unlock Progression -->
        <ChronicleFrame ornate accent-left padding-class="p-4 sm:p-5 grid gap-4 min-w-0">
          <h3 class="vh-h3">{{ t('valhalla.slotProgTitle') }}</h3>
          <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div v-for="sl in db.trinkets.slotProgression" :key="sl.slot" class="vh-subcard grid gap-2">
              <div class="flex items-center justify-between gap-2">
                <strong class="text-ivory">Slot {{ sl.slot }}</strong>
                <span class="vh-pill is-gold !text-[0.62rem]">{{ sl.permission }}</span>
              </div>
              <div class="flex items-center gap-2">
                <img decoding="async" :src="assetUrl(sl.icon)" :alt="sl.material" width="24" height="24" loading="lazy" class="pixelated shrink-0" />
                <span class="text-[0.78rem] text-ivory font-medium">{{ sl.material }}</span>
              </div>
              <div class="grid gap-0.5 text-[0.73rem] text-mist font-mono tabular-nums">
                <span class="text-amber-light">{{ sl.cost }}</span>
                <span>{{ sl.rank }}</span>
                <span class="text-tide-mist">Power Lv.{{ sl.powerLv }}</span>
              </div>
              <button type="button" class="vh-copy-cmd" @click="copyText(sl.command)">
                <code>{{ sl.command }}</code>
                <NavIcon :name="copiedKey === sl.command ? 'check' : 'copy'" :size="12" />
              </button>
            </div>
          </div>
          <ul class="vh-list pt-2 border-t border-[rgba(236,232,223,0.08)]">
            <li v-for="(fix, fIdx) in db.trinkets.abilityFixes" :key="fIdx">{{ loc(fix) }}</li>
          </ul>
        </ChronicleFrame>

        <!-- Trinket Filters -->
        <ChronicleFrame padding-class="p-4 grid gap-3 min-w-0">
          <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <input
              v-model="trinketQuery"
              type="search"
              class="vh-input"
              :placeholder="t('valhalla.searchTrinkets')"
              :aria-label="t('valhalla.searchTrinkets')"
            />
            <select v-model="trinketGroup" class="vh-select" :aria-label="t('valhalla.filterGroup')">
              <option value="all">{{ t('valhalla.groupAll') }}</option>
              <option value="amorfati_custom">{{ t('valhalla.groupCustom') }}</option>
              <option value="official_base">{{ t('valhalla.groupBase') }}</option>
              <option value="official_upgraded">{{ t('valhalla.groupUpgraded') }}</option>
            </select>
            <select v-model="trinketType" class="vh-select" :aria-label="t('valhalla.filterType')">
              <option value="all">{{ t('valhalla.typeAll') }}</option>
              <option value="relic">Relic (Custom)</option>
              <option value="necklace">Necklace</option>
              <option value="armband">Armband</option>
              <option value="ring">Ring</option>
            </select>
            <select v-model="trinketStatus" class="vh-select" :aria-label="t('valhalla.filterStatus')">
              <option value="all">{{ t('valhalla.statusAll') }}</option>
              <option value="LIVE_GACHA">Live Gacha</option>
              <option value="OFFICIAL_CATALOG_UNLISTED">Official Unlisted</option>
            </select>
          </div>
          <div class="text-[0.76rem] text-muted font-mono tabular-nums">
            {{ t('valhalla.showingTrinkets', { shown: filteredTrinkets.length, total: db.trinkets.catalog.length }) }}
          </div>
        </ChronicleFrame>

        <!-- 53 Trinkets Grid -->
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5 min-w-0">
          <article
            v-for="tk in filteredTrinkets"
            :key="tk.id"
            class="vh-trinket-card"
            :class="{ 'is-unlisted': tk.serverStatus !== 'LIVE_GACHA' }"
          >
            <div class="flex items-start gap-3">
              <div class="vh-trinket-icon">
                <img decoding="async" :src="assetUrl(tk.icon)" :alt="loc(tk.name)" width="40" height="40" loading="lazy" class="pixelated" />
              </div>
              <div class="grid gap-1 min-w-0 flex-1">
                <div class="flex flex-wrap items-center justify-between gap-1.5">
                  <strong class="text-[0.9rem] text-ivory">{{ loc(tk.name) }}</strong>
                  <span class="vh-pill !text-[0.61rem]" :class="tk.rarity === 'LEGENDARY' ? 'is-gold' : tk.rarity === 'EPIC' ? 'is-sea' : 'is-ok'">
                    {{ tk.rarity }}
                  </span>
                </div>
                <div class="flex flex-wrap items-center gap-1.5 text-[0.69rem] font-mono text-muted">
                  <span>{{ tk.group === 'amorfati_custom' ? 'AMORFATI' : tk.jewelryType }}</span>
                  <span v-if="tk.crate && tk.crate !== '—'">· {{ tk.crate }}</span>
                  <span v-if="tk.cmd">· CMD {{ tk.cmd }}</span>
                </div>
              </div>
            </div>
            <p class="text-[0.79rem] text-ivory leading-relaxed m-0">{{ loc(tk.effect) }}</p>
            <div class="flex flex-wrap items-center justify-between gap-2 text-[0.71rem] text-mist pt-1 border-t border-[rgba(236,232,223,0.07)]">
              <span>{{ loc(tk.trigger) }} · {{ loc(tk.cooldown) }}</span>
              <span class="vh-pill !text-[0.6rem]" :class="tk.serverStatus === 'LIVE_GACHA' ? 'is-ok' : 'is-warn'">
                {{ tk.serverStatus === 'LIVE_GACHA' ? 'LIVE CRATE' : 'ALT SPRITE' }}
              </span>
            </div>
            <p class="text-[0.71rem] text-muted m-0">{{ loc(tk.notes) }}</p>
          </article>
        </div>

        <!-- 18 Upgrade Pairs & Nether Star Recipe -->
        <div class="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-5 items-start">
          <ChronicleFrame ornate padding-class="p-4 grid gap-3 min-w-0">
            <h3 class="vh-h3">{{ t('valhalla.upgradeTableTitle') }}</h3>
            <div class="overflow-x-auto vh-table-wrap max-h-[420px] overflow-y-auto">
              <table class="vh-table is-compact">
                <thead>
                  <tr>
                    <th scope="col">Base</th>
                    <th scope="col">Upgraded</th>
                    <th scope="col">Scaling</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="up in db.trinkets.upgradePairs" :key="up.baseName">
                    <td class="text-mist whitespace-nowrap">{{ up.baseName }}</td>
                    <td class="font-semibold text-ivory whitespace-nowrap">{{ up.upgraded }}</td>
                    <td class="font-mono text-[0.72rem] text-amber-light">{{ up.scaling }}</td>
                    <td>
                      <span class="vh-pill !text-[0.6rem]" :class="up.status === 'LIVE_GACHA' ? 'is-ok' : up.status === 'PARTIAL_GACHA' ? 'is-sea' : 'is-warn'">
                        {{ up.status }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </ChronicleFrame>

          <div class="grid gap-3">
            <CraftingGrid3x3
              :recipe="db.trinkets.netherStarRecipe.recipe"
              :result-icon="db.trinkets.netherStarRecipe.resultIcon"
              :result-label="db.trinkets.netherStarRecipe.resultLabel"
              :title="loc(db.trinkets.netherStarRecipe.title)"
              :badge-label="loc(db.trinkets.netherStarRecipe.badge)"
              badge-tone="netherite"
              compact
            />
            <p class="text-[0.78rem] text-mist leading-relaxed m-0">{{ loc(db.trinkets.netherStarRecipe.note) }}</p>
          </div>
        </div>
      </section>

      <!-- Section 7: Commands, FAQ & Gallery -->
      <section id="commands" class="scroll-anchor grid gap-6 min-w-0">
        <div class="grid lg:grid-cols-2 gap-5 items-start">
          <ChronicleFrame ornate padding-class="p-4 sm:p-5 grid gap-3 min-w-0">
            <h2 class="vh-h3">{{ t('valhalla.commandsHeading') }}</h2>
            <div class="grid gap-2">
              <div v-for="c in db.commands" :key="c.cmd" class="vh-cmd-row">
                <button type="button" class="vh-copy-cmd !w-auto shrink-0" @click="copyText(c.cmd)">
                  <code>{{ c.cmd }}</code>
                  <NavIcon :name="copiedKey === c.cmd ? 'check' : 'copy'" :size="12" />
                </button>
                <div class="grid gap-0.5 min-w-0 flex-1">
                  <span class="text-[0.68rem] font-mono text-tide-mist">{{ c.role }}</span>
                  <span class="text-[0.77rem] text-mist">{{ loc(c.desc) }}</span>
                </div>
              </div>
            </div>
          </ChronicleFrame>

          <ChronicleFrame ornate padding-class="p-4 sm:p-5 grid gap-3 min-w-0">
            <h2 class="vh-h3">{{ t('valhalla.faqHeading') }}</h2>
            <details v-for="(item, fIdx) in db.faq" :key="fIdx" class="vh-details" :open="fIdx === 0">
              <summary class="vh-summary">
                <span>{{ loc(item.q) }}</span>
                <NavIcon name="chevron-right" :size="14" class="vh-chev" />
              </summary>
              <p class="text-[0.8rem] text-mist leading-relaxed pt-2 m-0">{{ loc(item.a) }}</p>
            </details>
          </ChronicleFrame>
        </div>

        <div class="grid gap-3">
          <h2 class="vh-h3">{{ t('valhalla.galleryHeading') }}</h2>
          <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <button
              v-for="(img, gIdx) in db.gallery"
              :key="img.src"
              type="button"
              class="vh-art-btn"
              @click="openGallery(gIdx)"
            >
              <img decoding="async" :src="assetUrl(img.src)" :alt="loc(img.title)" loading="lazy" class="vh-art-img" />
              <span class="vh-art-cap">{{ loc(img.title) }}</span>
            </button>
          </div>
        </div>
      </section>
    </div>

    <WikiImageLightbox v-model="lightboxIndex" :images="lightboxImages" />
  </div>
</template>

<script setup lang="ts">
import valhallaDb from '~/data/wiki/valhalla-db.json'
import type { LightboxImageItem } from '~/components/WikiImageLightbox.vue'

const { t, isEn } = useI18n()
const { assetUrl } = useAssetUrl()
const db = valhallaDb as any

useHead(() => ({
  title: t('valhalla.metaTitle'),
  meta: [{ name: 'description', content: t('valhalla.metaDescription') }]
}))

const skillQuery = ref('')
const selectedSkillCat = ref('all')
const trinketQuery = ref('')
const trinketGroup = ref('all')
const trinketType = ref('all')
const trinketStatus = ref('all')
const copiedKey = ref('')
const lightboxIndex = ref<number | null>(null)

const skillCategories = computed(() => [
  { id: 'all', label: t('valhalla.catAll') },
  { id: 'core', label: 'Core' },
  { id: 'combat', label: 'Combat' },
  { id: 'crafting', label: 'Crafting' },
  { id: 'gathering', label: 'Gathering' }
])

const filteredSkills = computed(() => {
  const q = skillQuery.value.trim().toLowerCase()
  return (db.skills || []).filter((sk: any) => {
    if (selectedSkillCat.value !== 'all' && sk.category !== selectedSkillCat.value) return false
    if (!q) return true
    return `${loc(sk.name)} ${loc(sk.overview)} ${loc(sk.milestones)}`.toLowerCase().includes(q)
  })
})

const filteredTrinkets = computed(() => {
  const q = trinketQuery.value.trim().toLowerCase()
  return (db.trinkets?.catalog || []).filter((tk: any) => {
    if (trinketGroup.value !== 'all' && tk.group !== trinketGroup.value) return false
    if (trinketType.value !== 'all' && tk.jewelryType !== trinketType.value) return false
    if (trinketStatus.value !== 'all' && tk.serverStatus !== trinketStatus.value) return false
    if (!q) return true
    return `${loc(tk.name)} ${tk.id} ${loc(tk.effect)} ${tk.crate || ''}`.toLowerCase().includes(q)
  })
})

const lightboxImages = computed<LightboxImageItem[]>(() =>
  (db.gallery || []).map((g: any) => ({
    src: g.src,
    title: loc(g.title),
    caption: g.caption
  }))
)

function loc(val: any): string {
  if (!val) return ''
  if (typeof val === 'string') return val
  return isEn.value ? (val.en || val.id || '') : (val.id || val.en || '')
}

function locList(val: any): string[] {
  if (!val) return []
  if (Array.isArray(val)) return val
  return isEn.value ? (val.en || val.id || []) : (val.id || val.en || [])
}

function rowStatusClass(st: string) {
  if (st === 'FIX') return 'is-sea'
  if (st === 'OFF') return 'is-warn'
  return 'is-gold'
}

function openGallery(idx: number) {
  lightboxIndex.value = idx
}

async function copyText(text: string) {
  if (!import.meta.client) return
  try {
    await navigator.clipboard.writeText(text)
    copiedKey.value = text
    setTimeout(() => {
      if (copiedKey.value === text) copiedKey.value = ''
    }, 1500)
  } catch {
    copiedKey.value = ''
  }
}
</script>

<style scoped>
.vh-page {
  min-height: 100vh;
}
.scroll-anchor {
  scroll-margin-top: 88px;
}
.vh-h2 {
  margin: 0;
  font-size: clamp(1.3rem, 2.2vw, 1.7rem);
  font-weight: 600;
  color: #ece8df;
  line-height: 1.25;
}
.vh-h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #ece8df;
}
.vh-lead {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.6;
  color: #a3acba;
  max-width: 70ch;
}
.vh-kpi-val {
  font-family: var(--font-mono);
  font-size: 1.55rem;
  font-weight: 600;
  color: #d8b460;
  font-variant-numeric: tabular-nums;
}
.vh-kpi-val.is-sea {
  color: #72b8cc;
}
.vh-kpi-lbl {
  font-size: 0.84rem;
  font-weight: 600;
  color: #ece8df;
}
.vh-kpi-sub {
  font-size: 0.74rem;
  color: #a3acba;
}
.vh-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 3px;
  font-family: var(--font-mono);
  font-size: 0.69rem;
  color: #ece8df;
  background: #141b26;
  border: 1px solid rgba(236, 232, 223, 0.14);
}
.vh-pill.is-gold {
  color: #d8b460;
  border-color: rgba(201, 162, 75, 0.42);
  background: rgba(201, 162, 75, 0.1);
}
.vh-pill.is-sea {
  color: #72b8cc;
  border-color: rgba(114, 184, 204, 0.42);
  background: rgba(114, 184, 204, 0.1);
}
.vh-pill.is-ok {
  color: #86efac;
  border-color: rgba(134, 239, 172, 0.36);
  background: rgba(134, 239, 172, 0.08);
}
.vh-pill.is-warn {
  color: #fca5a5;
  border-color: rgba(248, 113, 113, 0.36);
  background: rgba(248, 113, 113, 0.08);
}
.vh-formula-box {
  background: #0d1118;
  border: 1px solid rgba(236, 232, 223, 0.1);
  border-left: 3px solid #c9a24b;
  border-radius: 4px;
  padding: 12px 14px;
  display: grid;
  gap: 8px;
}
.vh-formula-lbl {
  display: block;
  font-size: 0.7rem;
  color: #a3acba;
}
.vh-formula-code {
  font-family: var(--font-mono);
  font-size: 0.79rem;
  color: #d8b460;
}
.vh-art-btn {
  display: grid;
  gap: 8px;
  padding: 8px;
  border-radius: 6px;
  background: #0d1118;
  border: 1px solid rgba(236, 232, 223, 0.1);
  cursor: pointer;
  text-align: left;
  transition: border-color 140ms ease;
}
.vh-art-btn:hover {
  border-color: #c9a24b;
}
.vh-art-img {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: 4px;
  display: block;
}
.vh-art-cap {
  font-size: 0.75rem;
  color: #a3acba;
  line-height: 1.4;
}
.vh-table-wrap {
  border: 1px solid rgba(236, 232, 223, 0.09);
  border-radius: 4px;
  background: #090c11;
}
.vh-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8rem;
}
.vh-table.is-compact {
  font-size: 0.75rem;
}
.vh-table th,
.vh-table td {
  padding: 9px 11px;
  text-align: left;
  border-bottom: 1px solid rgba(236, 232, 223, 0.07);
  vertical-align: top;
}
.vh-table th {
  font-size: 0.72rem;
  font-weight: 600;
  color: #a3acba;
  background: #111620;
}
.vh-guard-chip {
  padding: 3px 8px;
  border-radius: 3px;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: #fca5a5;
  background: rgba(248, 113, 113, 0.08);
  border: 1px solid rgba(248, 113, 113, 0.25);
}
.vh-input,
.vh-select {
  min-height: 38px;
  padding: 6px 11px;
  border-radius: 4px;
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.14);
  color: #ece8df;
  font-size: 0.82rem;
}
.vh-filter-pill {
  min-height: 36px;
  padding: 6px 13px;
  border-radius: 6px;
  border: 1.5px solid color-mix(in srgb, var(--gold-primary) 26%, rgba(5, 8, 15, 0.92));
  background: var(--bg-raised);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    inset 0 -2px 0 rgba(0, 0, 0, 0.44),
    0 3px 10px rgba(2, 6, 14, 0.38);
  color: var(--text-primary);
  font-size: 0.79rem;
  font-weight: 600;
  cursor: pointer;
  transition: filter 150ms var(--ease-tide), border-color 150ms var(--ease-tide), color 150ms var(--ease-tide), transform 90ms var(--ease-tide), box-shadow 120ms var(--ease-tide);
}
.vh-filter-pill:hover {
  filter: brightness(1.08);
  border-color: color-mix(in srgb, var(--gold-light) 55%, rgba(5, 8, 15, 0.9));
  color: var(--gold-bright);
}
.vh-filter-pill:active {
  transform: translateY(1px);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.1),
    inset 0 -1px 0 rgba(0, 0, 0, 0.48),
    0 1px 3px rgba(2, 6, 14, 0.38);
}
.vh-filter-pill:focus-visible {
  outline: 2px solid var(--gold-light);
  outline-offset: 2px;
}
.vh-filter-pill.is-active {
  border-color: var(--gold-light);
  color: var(--gold-bright);
  background: linear-gradient(180deg, rgba(212, 175, 55, 0.22), rgba(212, 175, 55, 0.1)), var(--bg-raised);
}
@media (prefers-reduced-motion: reduce) {
  .vh-filter-pill {
    transition: none;
  }
  .vh-filter-pill:active {
    transform: none;
  }
}
.vh-skill-card,
.vh-weapon-card,
.vh-trinket-card {
  background: #0d1118;
  border: 1px solid rgba(236, 232, 223, 0.1);
  border-radius: 6px;
  padding: 16px;
  display: grid;
  gap: 11px;
  min-width: 0;
  align-content: start;
}
.vh-trinket-card.is-unlisted {
  opacity: 0.86;
}
.vh-skill-icon,
.vh-trinket-icon {
  width: 44px;
  height: 44px;
  border-radius: 4px;
  background: #141b26;
  border: 1px solid rgba(201, 162, 75, 0.28);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.vh-trinket-icon {
  width: 52px;
  height: 52px;
}
.vh-note-strip {
  font-size: 0.76rem;
  color: #ece8df;
  background: #141b26;
  border-left: 2px solid #72b8cc;
  padding: 7px 10px;
  border-radius: 3px;
}
.vh-subcard {
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.09);
  border-radius: 4px;
  padding: 12px;
}
.vh-perk-row {
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.08);
  border-radius: 4px;
  padding: 8px 10px;
  display: grid;
  gap: 3px;
}
.vh-list {
  margin: 0;
  padding-left: 18px;
  display: grid;
  gap: 4px;
  font-size: 0.79rem;
  color: #a3acba;
}
.vh-list-ol {
  margin: 0;
  padding-left: 18px;
  display: grid;
  gap: 6px;
  font-size: 0.82rem;
  color: #ece8df;
}
.vh-details {
  border: 1px solid rgba(236, 232, 223, 0.1);
  border-radius: 4px;
  background: #090c11;
  padding: 8px 11px;
}
.vh-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: 600;
  color: #d8b460;
  list-style: none;
}
.vh-summary::-webkit-details-marker {
  display: none;
}
.vh-details[open] .vh-chev {
  transform: rotate(90deg);
}
.vh-chev {
  transition: transform 140ms ease;
}
.vh-copy-cmd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 6px 9px;
  border-radius: 4px;
  background: #141b26;
  border: 1px solid rgba(201, 162, 75, 0.3);
  color: #d8b460;
  font-family: var(--font-mono);
  font-size: 0.73rem;
  cursor: pointer;
}
.vh-copy-cmd:hover {
  border-color: #d8b460;
}
.vh-cmd-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 4px;
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.08);
}
.pixelated {
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}
</style>

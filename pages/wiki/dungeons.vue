<template>
  <div class="dg-page">
    <PageHeader
      :crumb="t('dungeons.crumbCurrent')"
      :title="t('dungeons.title')"
      :lead="t('dungeons.heroSub')"
      :eyebrow="t('dungeons.eyebrow')"
      parent-to="/wiki"
      :parent-label="t('dungeons.crumbWiki')"
    >
      <template #actions>
        <NuxtLink to="/wiki" class="btn-slate font-semibold">
          <NavIcon name="chevron-left" :size="15" />
          <span>{{ t('dungeons.backWiki') }}</span>
        </NuxtLink>
        <a href="#dungeon-finder" class="btn-slate font-semibold">{{ t('dungeons.jumpFinder') }}</a>
        <a href="#dragon-raid" class="btn-slate font-semibold">{{ t('dungeons.jumpDragon') }}</a>
        <a href="#vault-matrix" class="btn-slate font-semibold">{{ t('dungeons.jumpVaults') }}</a>
        <a href="#dungeon-rewards" class="btn-slate font-semibold">{{ t('dungeons.jumpRewards') }}</a>
        <NuxtLink to="/wiki/adventure-guild" class="btn-slate font-semibold">{{ t('dungeons.openAgGuide') }}</NuxtLink>
        <a href="#creator-credits" class="btn-slate font-semibold">{{ t('dungeons.jumpCredits') }}</a>
        <a href="#dungeon-catalog" class="btn-amber font-semibold">
          <span>{{ t('dungeons.jumpCatalog') }}</span>
          <NavIcon name="arrow-right" :size="14" />
        </a>
      </template>
    </PageHeader>

    <div class="w-[min(1280px,calc(100%-32px))] mx-auto py-10 grid grid-cols-1 gap-10 min-w-0">
      <WikiCatalogTabs group="dungeons-datapacks" />

      <!-- KPI Strip -->
      <section class="min-w-0" :aria-label="t('dungeons.title')">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 min-w-0">
          <ChronicleFrame ornate padding-class="p-3.5 sm:p-4 min-w-0">
            <div class="dg-kpi-value">{{ formatNum(meta.totalDungeons) }}</div>
            <div class="dg-kpi-label">{{ t('dungeons.kpiTotal') }}</div>
            <div class="dg-kpi-sub">
              {{ t('dungeons.kpiTotalSub', { active: meta.activeCount, locked: meta.lockedPreviewCount }) }}
            </div>
          </ChronicleFrame>
          <ChronicleFrame ornate padding-class="p-3.5 sm:p-4 min-w-0">
            <div class="dg-kpi-value is-sea">{{ formatNum(meta.totalDntKeys) }}</div>
            <div class="dg-kpi-label">{{ t('dungeons.kpiKeys') }}</div>
            <div class="dg-kpi-sub">{{ t('dungeons.kpiKeysSub') }}</div>
          </ChronicleFrame>
          <ChronicleFrame ornate padding-class="p-3.5 sm:p-4 min-w-0">
            <div class="dg-kpi-value">{{ formatNum(meta.mirroredPreviewCount) }}</div>
            <div class="dg-kpi-label">{{ t('dungeons.kpiPreviews') }}</div>
            <div class="dg-kpi-sub">{{ t('dungeons.kpiPreviewsSub') }}</div>
          </ChronicleFrame>
          <ChronicleFrame ornate padding-class="p-3.5 sm:p-4 min-w-0">
            <div class="dg-kpi-value is-sea">3.0M</div>
            <div class="dg-kpi-label">{{ t('dungeons.kpiDragonHp') }}</div>
            <div class="dg-kpi-sub">{{ t('dungeons.kpiDragonHpSub') }}</div>
          </ChronicleFrame>
        </div>
      </section>

      <!-- Spoiler-Safe Dungeon Finder -->
      <DungeonFinderPanel :dungeons="dungeons" @jump-dungeon="jumpToDungeon" />

      <!-- Complete Dungeon Clear & AG v2 Reward Tables -->
      <section id="dungeon-rewards" class="scroll-anchor grid grid-cols-1 gap-6 min-w-0">
        <div class="grid grid-cols-1 gap-1.5 min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <span class="dg-mono-pill is-gold">{{ t('dungeons.rewardEyebrow') }}</span>
            <span class="dg-mono-pill is-sea">{{ t('dungeons.rewardCountBadge', { count: dungeons.length }) }}</span>
          </div>
          <h2 class="dg-sec-heading">{{ t('dungeons.rewardHeading') }}</h2>
          <p class="dg-sec-lead">{{ t('dungeons.rewardLead') }}</p>
        </div>

        <!-- Table 1: 5-Tier Dungeon Clear Rewards Summary -->
        <ChronicleFrame ornate accent-left padding-class="p-3.5 sm:p-5 grid grid-cols-1 gap-3 min-w-0">
          <div class="grid gap-1">
            <h3 class="dg-sub-heading">{{ t('dungeons.rewardTierTitle') }}</h3>
            <p class="text-[0.8rem] text-mist m-0">{{ t('dungeons.rewardTierSub') }}</p>
          </div>
          <div class="overflow-x-auto dg-table-wrap">
            <table class="dg-table">
              <thead>
                <tr>
                  <th scope="col">{{ t('dungeons.rewardColTier') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColCount') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColBalance') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColVanillaExp') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColValhallaExp') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColMmr') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColKeys') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColCooldown') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="tr in rewardTiers" :key="tr.tier">
                  <td class="whitespace-nowrap">
                    <span class="dg-mono-pill" :class="difficultyClass(tr.tier)">{{ difficultyLabel(tr.tier) }}</span>
                  </td>
                  <td class="font-mono tabular-nums text-ivory whitespace-nowrap">{{ tr.count }}</td>
                  <td class="font-mono tabular-nums text-amber-light whitespace-nowrap">{{ tr.balance }}</td>
                  <td class="font-mono tabular-nums text-tide-mist whitespace-nowrap">{{ tr.vanillaExp }}</td>
                  <td class="font-mono tabular-nums text-ivory whitespace-nowrap">{{ tr.valhallaExp }}</td>
                  <td class="font-mono tabular-nums text-mist whitespace-nowrap">{{ tr.mmr }}</td>
                  <td class="text-[0.78rem] text-ivory min-w-[200px]">{{ loc(tr.crateKeys) }}</td>
                  <td class="font-mono text-[0.76rem] text-muted whitespace-nowrap">{{ loc(tr.cooldown) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </ChronicleFrame>

        <!-- Table 2: Story Mode & Adventure Guild Buff v2 (Anti-One-Shot) -->
        <ChronicleFrame ornate padding-class="p-3.5 sm:p-5 grid grid-cols-1 gap-3 min-w-0 border-l-[3px] border-l-[#72b8cc]">
          <div class="grid gap-1">
            <h3 class="dg-sub-heading">{{ t('dungeons.rewardAgTitle') }}</h3>
            <p class="text-[0.8rem] text-mist m-0">{{ t('dungeons.rewardAgSub') }}</p>
          </div>
          <div class="overflow-x-auto dg-table-wrap">
            <table class="dg-table is-compact">
              <thead>
                <tr>
                  <th scope="col">{{ t('dungeons.rewardAgColTier') }}</th>
                  <th scope="col">{{ t('dungeons.rewardAgColHp') }}</th>
                  <th scope="col">{{ t('dungeons.rewardAgColArmor') }}</th>
                  <th scope="col">{{ t('dungeons.rewardAgColDmg') }}</th>
                  <th scope="col">{{ t('dungeons.rewardAgColCap') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColBalance') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColVanillaExp') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColValhallaExp') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColMmr') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColCooldown') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="ag in agDungeonBuffV2" :key="ag.id">
                  <td class="font-semibold text-ivory whitespace-nowrap">{{ loc(ag.label) }}</td>
                  <td class="font-mono tabular-nums text-amber-light whitespace-nowrap">{{ ag.hp }}</td>
                  <td class="font-mono tabular-nums text-mist whitespace-nowrap">{{ ag.armor }}</td>
                  <td class="font-mono tabular-nums text-[#fca5a5] whitespace-nowrap">{{ ag.damageMult }}</td>
                  <td class="font-mono tabular-nums text-tide-mist whitespace-nowrap">{{ loc(ag.antiOneShotCap) }}</td>
                  <td class="font-mono tabular-nums text-amber-light whitespace-nowrap">{{ ag.balance }}</td>
                  <td class="font-mono tabular-nums text-ivory whitespace-nowrap">{{ ag.expLevels }}</td>
                  <td class="font-mono tabular-nums text-ivory whitespace-nowrap">{{ ag.valhallaExp }}</td>
                  <td class="font-mono tabular-nums text-mist whitespace-nowrap">{{ ag.mmr }}</td>
                  <td class="font-mono text-muted whitespace-nowrap">{{ loc(ag.cooldown) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </ChronicleFrame>

        <!-- Table 3: Full 56-Dungeon Per-Dungeon Reward Table -->
        <ChronicleFrame ornate padding-class="p-3.5 sm:p-5 grid grid-cols-1 gap-3 min-w-0">
          <div class="flex flex-wrap items-end justify-between gap-3">
            <div class="grid gap-1">
              <h3 class="dg-sub-heading">{{ t('dungeons.rewardFullTitle', { count: filteredRewardRows.length }) }}</h3>
              <p class="text-[0.8rem] text-mist m-0">{{ t('dungeons.rewardFullSub') }}</p>
            </div>
            <div class="flex flex-wrap gap-1.5" role="group" :aria-label="t('dungeons.rewardFilterAria')">
              <button
                v-for="tierKey in ['ALL', 'EARLY', 'MEDIUM', 'HARD', 'EXTREME', 'APEX']"
                :key="`rw-tier-${tierKey}`"
                type="button"
                class="dg-jump-chip"
                :class="{ 'is-active-tier': selectedRewardTier === tierKey }"
                @click="selectedRewardTier = tierKey"
              >
                {{ tierKey === 'ALL' ? t('dungeons.diffAll') : difficultyLabel(tierKey) }}
              </button>
            </div>
          </div>

          <div class="overflow-x-auto dg-table-wrap max-h-[520px] overflow-y-auto">
            <table class="dg-table is-compact">
              <thead class="sticky top-0 z-10 bg-[#0d1118]">
                <tr>
                  <th scope="col">{{ t('dungeons.rewardColDungeon') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColTier') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColTrigger') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColBalance') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColVanillaExp') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColValhallaExp') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColMmr') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColKeys') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColBonus') }}</th>
                  <th scope="col">{{ t('dungeons.rewardColCooldown') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="dg in filteredRewardRows"
                  :key="`rw-${dg.slug}`"
                  class="cursor-pointer hover:bg-[rgba(201,162,75,0.08)]"
                  @click="jumpToDungeon(dg.slug)"
                >
                  <td class="min-w-[180px]">
                    <div class="font-semibold text-ivory text-[0.78rem]">{{ loc(dg.name) }}</div>
                    <div class="text-[0.68rem] text-muted">{{ dg.sourcePack }}</div>
                  </td>
                  <td class="whitespace-nowrap">
                    <span class="dg-mono-pill !text-[0.62rem]" :class="difficultyClass(dg.rewards?.tier || dg.difficulty)">
                      {{ difficultyLabel(dg.rewards?.tier || dg.difficulty) }}
                    </span>
                  </td>
                  <td class="text-[0.74rem] text-mist whitespace-nowrap">{{ loc(dg.rewards?.trigger) }}</td>
                  <td class="font-mono tabular-nums text-amber-light whitespace-nowrap">{{ dg.rewards?.balance }}</td>
                  <td class="font-mono tabular-nums text-tide-mist whitespace-nowrap">{{ dg.rewards?.vanillaExp }}</td>
                  <td class="font-mono tabular-nums text-ivory whitespace-nowrap">{{ dg.rewards?.valhallaExp }}</td>
                  <td class="font-mono tabular-nums text-mist whitespace-nowrap">{{ dg.rewards?.mmr }}</td>
                  <td class="text-[0.73rem] text-ivory min-w-[185px]">{{ loc(dg.rewards?.crateKey) }}</td>
                  <td class="text-[0.73rem] text-mist min-w-[165px]">{{ loc(dg.rewards?.bonusItems) }}</td>
                  <td class="font-mono text-[0.72rem] text-muted whitespace-nowrap">{{ loc(dg.rewards?.cooldown) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </ChronicleFrame>
      </section>

      <!-- Featured Ender Dragon 5-Stage Apex Raid Spotlight -->
      <section
        id="dragon-raid"
        class="scroll-anchor grid grid-cols-1 gap-4 min-w-0"
        :class="{ 'dg-spotlight-highlight': highlightedSlug === 'ender-dragon-raid' }"
      >
        <div id="dg-ender-dragon-raid" class="scroll-anchor grid grid-cols-1 gap-1.5 min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <span class="dg-mono-pill is-gold">{{ t('dungeons.dragonEyebrow') }}</span>
            <span class="dg-mono-pill is-locked">{{ t('dungeons.statusLOCKED_PREVIEW') }}</span>
            <span class="dg-mono-pill is-dim-end">{{ t('dungeons.dimEnd') }}</span>
            <span class="dg-mono-pill is-apex">{{ t('dungeons.diffAPEX') }}</span>
          </div>
          <h2 class="dg-sec-heading">{{ t('dungeons.dragonHeading') }}</h2>
          <p class="dg-sec-lead">{{ t('dungeons.dragonLead') }}</p>
        </div>

        <ChronicleFrame ornate accent-left padding-class="p-3.5 sm:p-5 grid grid-cols-1 gap-6 dg-dragon-frame min-w-0">
          <!-- Lockdown Notice -->
          <div class="dg-lock-banner">
            <span class="dg-mono-pill is-locked shrink-0">{{ t('dungeons.statusLOCKED_PREVIEW') }}</span>
            <p class="text-[0.84rem] text-ivory leading-relaxed m-0">
              {{ t('dungeons.dragonLockedBanner') }}
            </p>
          </div>

          <!-- Key Authoritative Numbers Grid -->
          <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3 min-w-0">
            <div class="dg-stat-box">
              <div class="dg-stat-val is-gold">{{ formatNum(dragonRaid.maxHealth) }}</div>
              <div class="dg-stat-lbl">{{ t('dungeons.dragonStatHp') }}</div>
              <div class="dg-stat-sub">{{ t('dungeons.dragonStatHpSub') }}</div>
            </div>
            <div class="dg-stat-box">
              <div class="dg-stat-val">{{ dragonRaid.minPlayers }}+</div>
              <div class="dg-stat-lbl">{{ t('dungeons.dragonStatMinPlayers') }}</div>
              <div class="dg-stat-sub">{{ t('dungeons.dragonStatMinPlayersSub') }}</div>
            </div>
            <div class="dg-stat-box">
              <div class="dg-stat-val is-sea">{{ formatDec(dragonRaid.maxIncomingHit) }}</div>
              <div class="dg-stat-lbl">{{ t('dungeons.dragonStatMaxHit') }}</div>
              <div class="dg-stat-sub">
                {{ t('dungeons.dragonStatMaxHitSub', { solo: formatDec(dragonRaid.soloMaxIncomingHit) }) }}
              </div>
            </div>
            <div class="dg-stat-box">
              <div class="dg-stat-val is-warn">{{ formatDec(dragonRaid.soloVoidRegenPerSecond) }} HP/s</div>
              <div class="dg-stat-lbl">{{ t('dungeons.dragonStatSoloRegen') }}</div>
              <div class="dg-stat-sub">{{ t('dungeons.dragonStatSoloRegenSub') }}</div>
            </div>
            <div class="dg-stat-box">
              <div class="dg-stat-val">{{ dragonRaid.outOfCombatResetSeconds }}s</div>
              <div class="dg-stat-lbl">{{ t('dungeons.dragonStatReset') }}</div>
              <div class="dg-stat-sub">{{ t('dungeons.dragonStatResetSub') }}</div>
            </div>
            <div class="dg-stat-box">
              <div class="dg-stat-val is-plum">&le;{{ dragonRaid.enrageHpPercent }}% / &le;{{ dragonRaid.desperationHpPercent }}%</div>
              <div class="dg-stat-lbl">{{ t('dungeons.dragonStatEnrage') }}</div>
              <div class="dg-stat-sub">{{ t('dungeons.dragonStatEnrageSub') }}</div>
            </div>
          </div>

          <!-- 5-Stage Boss Bar Visual (Bright Cyan -> Azure -> Indigo -> Void Plum) -->
          <div class="dg-stage-wrap">
            <div class="grid gap-1">
              <h3 class="dg-sub-heading">{{ t('dungeons.dragonStageBarHeading') }}</h3>
              <p class="text-[0.8rem] text-muted m-0">{{ t('dungeons.dragonStageBarSub') }}</p>
            </div>

            <div class="dg-stage-rail" aria-hidden="true" />

            <div class="grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              <div
                v-for="st in dragonRaid.stages"
                :key="st.stage"
                class="dg-stage-card"
                :style="{ borderTopColor: st.barColor }"
              >
                <div class="flex items-center justify-between gap-2">
                  <span
                    class="font-mono text-[0.78rem] font-semibold"
                    :style="{ color: st.textColor }"
                  >
                    {{ t('dungeons.dragonStageLabel', { roman: st.roman }) }}
                  </span>
                  <span
                    class="dg-stage-swatch"
                    :style="{ backgroundColor: st.barColor }"
                    aria-hidden="true"
                  />
                </div>
                <div class="font-mono text-[0.72rem] text-ivory tabular-nums">
                  {{ t('dungeons.dragonStageHp', { hp: st.hpRange }) }}
                </div>
                <div class="grid gap-0.5 text-[0.71rem] text-mist font-mono tabular-nums">
                  <span>{{ t('dungeons.dragonStageDmg', { dmg: st.baseDamage }) }}</span>
                  <span>{{ t('dungeons.dragonStageMult', { mult: st.multiplierLabel }) }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Stage Table & Abilities / Party Buffs -->
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-5 items-start min-w-0">
            <div class="grid grid-cols-1 gap-3 min-w-0">
              <h3 class="dg-sub-heading">{{ t('dungeons.dragonStagesTitle') }}</h3>
              <div class="overflow-x-auto dg-table-wrap">
                <table class="dg-table">
                  <thead>
                    <tr>
                      <th scope="col">{{ t('dungeons.dragonColStage') }}</th>
                      <th scope="col">{{ t('dungeons.dragonColHpRange') }}</th>
                      <th scope="col">{{ t('dungeons.dragonColBaseDmg') }}</th>
                      <th scope="col">{{ t('dungeons.dragonColMult') }}</th>
                      <th scope="col">{{ t('dungeons.dragonColNotes') }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="st in dragonRaid.stages" :key="`tbl-${st.stage}`">
                      <td class="whitespace-nowrap">
                        <span
                          class="font-mono font-semibold"
                          :style="{ color: st.textColor }"
                        >
                          {{ t('dungeons.dragonStageLabel', { roman: st.roman }) }}
                        </span>
                      </td>
                      <td class="font-mono text-[0.78rem] whitespace-nowrap tabular-nums">{{ st.hpRange }}</td>
                      <td class="font-mono text-[0.8rem] text-amber-light whitespace-nowrap tabular-nums">{{ st.baseDamage }}</td>
                      <td class="font-mono text-[0.78rem] whitespace-nowrap tabular-nums">{{ st.multiplierLabel }}</td>
                      <td class="text-[0.79rem] text-mist min-w-[200px]">{{ loc(st.notes) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-5 min-w-0">
              <div class="grid grid-cols-1 gap-3 min-w-0">
                <h3 class="dg-sub-heading">{{ t('dungeons.dragonAbilitiesTitle') }}</h3>
                <div class="overflow-x-auto dg-table-wrap">
                  <table class="dg-table is-compact">
                    <thead>
                      <tr>
                        <th scope="col">{{ t('dungeons.dragonColAbility') }}</th>
                        <th scope="col">{{ t('dungeons.dragonColMult') }}</th>
                        <th scope="col">{{ t('dungeons.dragonColCooldown') }}</th>
                        <th scope="col">{{ t('dungeons.dragonColNotes') }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="ab in dragonRaid.abilities" :key="ab.id">
                        <td class="font-semibold text-ivory whitespace-nowrap">{{ ab.name }}</td>
                        <td class="font-mono text-amber-light whitespace-nowrap tabular-nums">{{ ab.mult }}</td>
                        <td class="font-mono text-tide-mist whitespace-nowrap">{{ ab.cooldown }}</td>
                        <td class="text-mist">{{ loc(ab.note) }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div class="grid grid-cols-1 gap-2.5 min-w-0">
                <h3 class="dg-sub-heading">{{ t('dungeons.dragonPartyTitle') }}</h3>
                <p class="text-[0.79rem] text-mist leading-relaxed m-0">
                  {{
                    t('dungeons.dragonPartyLead', {
                      radius: dragonRaid.partyRadius,
                      mmr: formatNum(dragonRaid.mmrBase),
                      active: Math.round(dragonRaid.partyMmrShareActive * 100),
                      support: Math.round(dragonRaid.partyMmrShareSupport * 100),
                      minShare: Math.round(dragonRaid.minContributorShare * 100)
                    })
                  }}
                </p>
                <div class="overflow-x-auto dg-table-wrap">
                  <table class="dg-table is-compact">
                    <thead>
                      <tr>
                        <th scope="col">{{ t('dungeons.dragonColPartySize') }}</th>
                        <th scope="col">{{ t('dungeons.dragonColDmgOut') }}</th>
                        <th scope="col">{{ t('dungeons.dragonColDefMod') }}</th>
                        <th scope="col">{{ t('dungeons.dragonColReward') }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(pb, idx) in dragonRaid.partyBuffs" :key="idx">
                        <td class="font-semibold text-ivory whitespace-nowrap">{{ loc(pb.tier) }}</td>
                        <td class="font-mono whitespace-nowrap tabular-nums">{{ pb.dmgOut }}</td>
                        <td class="font-mono whitespace-nowrap tabular-nums">{{ loc(pb.defMod) }}</td>
                        <td class="font-mono text-amber-light whitespace-nowrap tabular-nums">{{ pb.reward }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <!-- Peerless Immunity + Preparation Checklist + Official End Arena Previews -->
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-5 items-start border-t border-[rgba(236,232,223,0.09)] pt-5 min-w-0">
            <div class="grid grid-cols-1 gap-4 min-w-0">
              <div class="dg-immunity-box">
                <h3 class="dg-sub-heading !text-[#fca5a5]">{{ t('dungeons.dragonImmunityTitle') }}</h3>
                <p class="text-[0.82rem] text-ivory leading-relaxed m-0">{{ t('dungeons.dragonImmunityBody') }}</p>
                <p class="text-[0.8rem] text-mist leading-relaxed m-0">{{ t('dungeons.dragonModelBody') }}</p>
              </div>

              <div v-if="dragonEntry?.raidGuide" class="grid grid-cols-1 gap-2 min-w-0">
                <h3 class="dg-sub-heading">{{ t('dungeons.dragonPrepTitle') }}</h3>
                <ol class="dg-step-list">
                  <li v-for="(step, idx) in localizedList(dragonEntry.raidGuide.steps)" :key="idx">
                    {{ step }}
                  </li>
                </ol>
              </div>

              <div v-if="dragonEntry?.crossLinks?.length" class="grid grid-cols-1 gap-2 min-w-0">
                <h3 class="dg-sub-heading">{{ t('dungeons.dragonLinksTitle') }}</h3>
                <div class="flex flex-wrap gap-2">
                  <NuxtLink
                    v-for="link in dragonEntry.crossLinks"
                    :key="link.to"
                    :to="link.to"
                    class="btn-slate !min-h-[34px] !px-3 text-[0.76rem] font-semibold"
                  >
                    <span>{{ loc(link.label) }}</span>
                    <NavIcon name="arrow-right" :size="12" />
                  </NuxtLink>
                </div>
              </div>
            </div>

            <div v-if="dragonEntry?.previewImages?.length" class="grid grid-cols-1 gap-2.5 min-w-0">
              <div class="flex flex-wrap items-baseline justify-between gap-2">
                <h3 class="dg-sub-heading">{{ t('dungeons.dragonGalleryTitle') }}</h3>
                <span class="text-[0.73rem] text-muted">{{ t('dungeons.dragonGalleryHint') }}</span>
              </div>
              <div class="grid gap-3">
                <button
                  v-for="(preview, idx) in dragonEntry.previewImages"
                  :key="preview.src"
                  type="button"
                  class="dg-hero-thumb-btn"
                  :aria-label="t('dungeons.cardOpenLightbox', { title: loc(preview.caption) })"
                  @click="openLightboxForEntry(dragonEntry, idx)"
                >
                  <span class="dg-hero-thumb-frame">
                    <img decoding="async"
                      :src="assetUrl(preview.src)"
                      :alt="loc(preview.caption)"
                      loading="lazy"
                      class="w-full h-full object-cover"
                    />
                  </span>
                  <span class="dg-thumb-cap">{{ loc(preview.caption) }}</span>
                </button>
              </div>
            </div>
          </div>
        </ChronicleFrame>
      </section>

      <!-- Vault & 21 DnT Keys Quick Matrix -->
      <section id="vault-matrix" class="scroll-anchor grid grid-cols-1 gap-4 min-w-0">
        <div class="grid grid-cols-1 gap-1.5 min-w-0">
          <h2 class="dg-sec-heading">{{ t('dungeons.vaultHeading') }}</h2>
          <p class="dg-sec-lead">{{ t('dungeons.vaultLead') }}</p>
        </div>

        <!-- Vanilla vs AMORFATI Dungeon Key Separation Guard -->
        <ChronicleFrame ornate padding-class="p-3.5 sm:p-5 grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-4 items-center border-l-[3px] border-l-[#72b8cc] min-w-0">
          <div class="grid grid-cols-1 gap-1.5 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="dg-mono-pill is-sea">{{ t('dungeons.vaultGuardBadge') }}</span>
            </div>
            <h3 class="text-[1.02rem] font-semibold text-ivory leading-snug m-0">
              {{ t('dungeons.vaultGuardTitle') }}
            </h3>
            <p class="text-[0.82rem] text-mist leading-relaxed m-0">
              {{ t('dungeons.vaultGuardBody') }}
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
            <div class="dg-key-guard-box">
              <div class="flex items-center gap-1.5 shrink-0">
                <img decoding="async"
                  :src="assetUrl('/wiki/assets/items/vanilla/trial_key.png')"
                  alt="Vanilla Trial Key"
                  width="28"
                  height="28"
                  loading="lazy"
                  class="pixelated"
                />
                <img decoding="async"
                  :src="assetUrl('/wiki/assets/items/vanilla/ominous_trial_key.png')"
                  alt="Vanilla Ominous Trial Key"
                  width="28"
                  height="28"
                  loading="lazy"
                  class="pixelated"
                />
              </div>
              <div class="min-w-0">
                <div class="text-[0.78rem] font-semibold text-ivory">{{ t('dungeons.vaultGuardVanilla') }}</div>
                <div class="text-[0.71rem] text-muted">{{ t('dungeons.vaultGuardVanillaHint') }}</div>
              </div>
            </div>

            <div class="dg-key-guard-box is-custom">
              <img decoding="async"
                :src="assetUrl('/wiki/assets/items/keys/shrine_key.png')"
                alt="AMORFATI Shrine Key"
                width="28"
                height="28"
                loading="lazy"
                class="pixelated shrink-0"
              />
              <div class="min-w-0">
                <div class="text-[0.78rem] font-semibold text-amber-light">{{ t('dungeons.vaultGuardCustom') }}</div>
                <div class="text-[0.71rem] font-mono text-muted">{{ t('dungeons.vaultGuardCustomHint') }}</div>
              </div>
            </div>
          </div>
        </ChronicleFrame>

        <!-- 21 Keys Matrix Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 min-w-0">
          <div
            v-for="entry in vaultKeyMatrix"
            :key="entry.keyId"
            class="dg-matrix-card"
            :class="{ 'is-locked': entry.availabilityStatus === 'LOCKED_PREVIEW' }"
          >
            <div class="dg-matrix-icon">
              <img decoding="async"
                :src="assetUrl(entry.icon)"
                :alt="entry.name"
                width="28"
                height="28"
                loading="lazy"
                class="pixelated"
              />
            </div>

            <div class="grid gap-1 min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="text-[0.82rem] font-semibold text-ivory truncate">{{ entry.name }}</span>
                <span
                  v-if="entry.availabilityStatus === 'LOCKED_PREVIEW'"
                  class="dg-mono-pill is-locked !text-[0.62rem] !px-1.5 !py-0"
                >
                  {{ t('dungeons.statusLOCKED_PREVIEW') }}
                </span>
              </div>
              <div class="flex flex-wrap items-center gap-1.5 text-[0.72rem] text-muted">
                <span>{{ dimensionLabel(entry.dimension) }}</span>
                <span aria-hidden="true">·</span>
                <span class="text-mist truncate">{{ loc(entry.dungeonName) }}</span>
              </div>
              <div class="flex flex-wrap items-center gap-2 mt-1">
                <button
                  type="button"
                  class="dg-mini-link-btn"
                  @click="jumpToDungeon(entry.dungeonSlug)"
                >
                  <span>{{ t('dungeons.vaultJumpDungeon') }}</span>
                  <NavIcon name="arrow-right" :size="11" />
                </button>
                <NuxtLink :to="entry.itemLink" class="dg-mini-link-btn is-sea">
                  <span>{{ t('dungeons.vaultOpenItem') }}</span>
                  <NavIcon name="external" :size="11" />
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Filter Bar & Dungeon Catalog -->
      <section id="dungeon-catalog" class="scroll-anchor grid grid-cols-1 gap-5 min-w-0">
        <div class="flex flex-wrap items-end justify-between gap-3 min-w-0">
          <div class="grid grid-cols-1 gap-1.5 min-w-0">
            <h2 class="dg-sec-heading">{{ t('dungeons.catalogHeading') }}</h2>
            <p class="dg-sec-lead">{{ t('dungeons.catalogLead') }}</p>
          </div>
          <span class="dg-mono-pill is-gold">
            {{ t('dungeons.resultCount', { shown: filteredDungeons.length, total: dungeons.length }) }}
          </span>
        </div>

        <!-- Filter Controls -->
        <ChronicleFrame ornate padding-class="p-3.5 sm:p-4 grid grid-cols-1 gap-3.5 min-w-0">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3 min-w-0">
            <div class="md:col-span-2 lg:col-span-2">
              <div class="am-search-wrap">
                <NavIcon name="search" :size="16" class="am-search-icon" />
                <input
                  v-model="searchQuery"
                  type="search"
                  class="am-search-input !min-h-[40px]"
                  :placeholder="t('dungeons.searchPlaceholder')"
                  :aria-label="t('dungeons.searchPlaceholder')"
                />
              </div>
            </div>

            <select
              v-model="selectedDimension"
              class="dg-select"
              :aria-label="t('dungeons.filterDimension')"
            >
              <option value="all">{{ t('dungeons.dimAll') }}</option>
              <option value="overworld">{{ t('dungeons.dimOverworld') }}</option>
              <option value="nether">{{ t('dungeons.dimNether') }}</option>
              <option value="end">{{ t('dungeons.dimEnd') }}</option>
            </select>

            <select
              v-model="selectedSourcePack"
              class="dg-select"
              :aria-label="t('dungeons.filterSourcePack')"
            >
              <option value="all">{{ t('dungeons.filterAllPacks') }}</option>
              <option v-for="pack in sourcePackOptions" :key="pack" :value="pack">
                {{ pack }}
              </option>
            </select>

            <select
              v-model="selectedDifficulty"
              class="dg-select"
              :aria-label="t('dungeons.filterDifficulty')"
            >
              <option value="all">{{ t('dungeons.diffAll') }}</option>
              <option v-for="diff in difficultyOptions" :key="diff" :value="diff">
                {{ difficultyLabel(diff) }}
              </option>
            </select>

            <select
              v-model="selectedKeyType"
              class="dg-select"
              :aria-label="t('dungeons.filterKeyType')"
            >
              <option value="all">{{ t('dungeons.keyTypeAll') }}</option>
              <option value="DNT_CUSTOM">{{ t('dungeons.keyTypeDNT_CUSTOM') }}</option>
              <option value="VANILLA_TRIAL">{{ t('dungeons.keyTypeVANILLA_TRIAL') }}</option>
              <option value="NONE">{{ t('dungeons.keyTypeNONE') }}</option>
            </select>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[rgba(236,232,223,0.08)]">
            <div class="flex flex-wrap items-center gap-3">
              <select
                v-model="selectedAvailability"
                class="dg-select !min-h-[34px] !py-1 text-[0.78rem]"
                :aria-label="t('dungeons.filterAvailability')"
              >
                <option value="all">{{ t('dungeons.filterAllStatuses') }}</option>
                <option value="ACTIVE">{{ t('dungeons.statusACTIVE') }}</option>
                <option value="LOCKED_PREVIEW">{{ t('dungeons.statusLOCKED_PREVIEW') }}</option>
              </select>

              <label class="dg-toggle-label">
                <input
                  v-model="hasVaultOnly"
                  type="checkbox"
                  class="dg-checkbox"
                />
                <span>{{ t('dungeons.filterVaultOnly') }}</span>
              </label>
            </div>

            <button
              v-if="hasActiveFilters"
              type="button"
              class="btn-slate !min-h-[34px] !px-3 text-[0.76rem] font-semibold"
              @click="clearFilters"
            >
              {{ t('dungeons.clearFilters') }}
            </button>
          </div>

          <!-- Quick Jump Chips -->
          <div class="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[rgba(236,232,223,0.08)]">
            <span class="text-[0.72rem] text-muted mr-1">{{ t('dungeons.quickJumpLabel') }}</span>
            <button
              v-for="chip in quickJumpChips"
              :key="chip.slug"
              type="button"
              class="dg-jump-chip"
              @click="jumpToDungeon(chip.slug)"
            >
              {{ chip.label }}
            </button>
          </div>
        </ChronicleFrame>

        <!-- Empty State -->
        <ChronicleFrame v-if="filteredDungeons.length === 0" padding-class="p-10 text-center grid gap-3">
          <h3 class="text-[1.05rem] font-semibold text-ivory m-0">{{ t('dungeons.emptyTitle') }}</h3>
          <p class="text-[0.86rem] text-mist m-0">{{ t('dungeons.emptyBody') }}</p>
          <div class="flex justify-center">
            <button type="button" class="btn-amber !min-h-[38px] !px-4 text-[0.82rem] font-semibold" @click="clearFilters">
              {{ t('dungeons.clearFilters') }}
            </button>
          </div>
        </ChronicleFrame>

        <!-- Dungeon Cards Grid -->
        <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch min-w-0">
          <article
            v-for="dg in filteredDungeons"
            :id="dg.slug === 'ender-dragon-raid' ? undefined : `dg-${dg.slug}`"
            :key="dg.slug"
            class="dg-card scroll-anchor"
            :class="{
              'is-highlighted': highlightedSlug === dg.slug,
              'is-locked-card': dg.availabilityStatus === 'LOCKED_PREVIEW'
            }"
          >
            <!-- Hero Preview Thumbnail -->
            <div class="dg-card-media">
              <button
                type="button"
                class="dg-card-hero-btn"
                :aria-label="t('dungeons.cardOpenLightbox', { title: loc(dg.name) })"
                @click="openLightboxForEntry(dg, 0)"
              >
                <span class="dg-card-hero-aspect">
                  <img decoding="async"
                    :src="assetUrl(dg.previewImages[0].src)"
                    :alt="loc(dg.previewImages[0].caption) || loc(dg.name)"
                    loading="lazy"
                    class="w-full h-full object-cover"
                  />
                </span>
              </button>

              <div class="dg-card-badges">
                <span class="dg-mono-pill" :class="dimensionClass(dg.dimension)">
                  {{ dimensionLabel(dg.dimension) }}
                </span>
                <span class="dg-mono-pill" :class="difficultyClass(dg.difficulty)">
                  {{ difficultyLabel(dg.difficulty) }}
                </span>
                <span class="dg-mono-pill" :class="statusClass(dg.availabilityStatus)">
                  {{ statusLabel(dg.availabilityStatus) }}
                </span>
              </div>
            </div>

            <!-- Secondary Gallery Strip -->
            <div v-if="dg.previewImages.length > 1" class="dg-thumb-strip">
              <button
                v-for="(pImg, idx) in dg.previewImages.slice(0, 6)"
                :key="`${dg.slug}-thumb-${idx}`"
                type="button"
                class="dg-mini-thumb-btn"
                :aria-label="t('dungeons.cardOpenLightbox', { title: loc(pImg.caption) || loc(dg.name) })"
                @click="openLightboxForEntry(dg, idx)"
              >
                <span class="dg-mini-thumb-frame">
                  <img decoding="async"
                    :src="assetUrl(pImg.src)"
                    :alt="loc(pImg.caption) || loc(dg.name)"
                    loading="lazy"
                    class="w-full h-full object-cover"
                  />
                </span>
              </button>
              <button
                v-if="dg.previewImages.length > 6"
                type="button"
                class="dg-mini-thumb-more"
                @click="openLightboxForEntry(dg, 6)"
              >
                {{ t('dungeons.cardMoreImages', { count: dg.previewImages.length - 6 }) }}
              </button>
            </div>

            <!-- Card Body -->
            <div class="dg-card-body">
              <header class="grid gap-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="dg-mono-pill is-source">{{ dg.sourcePack }}</span>
                  <span class="font-mono text-[0.68rem] text-muted">#dg-{{ dg.slug }}</span>
                </div>
                <h3 class="dg-card-title">{{ loc(dg.name) }}</h3>
                <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.75rem] text-muted">
                  <span>{{ t('dungeons.cardCreditLabel') }} <strong class="text-mist font-medium">{{ dg.creditName }}</strong></span>
                  <a
                    :href="dg.creditUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1 text-[#72b8cc] hover:text-[#d8b460]"
                  >
                    <span>{{ t('dungeons.cardOfficialPage') }}</span>
                    <NavIcon name="external" :size="11" />
                  </a>
                </div>
              </header>

              <!-- Locked Preview Banner -->
              <div v-if="dg.availabilityStatus === 'LOCKED_PREVIEW' && dg.availabilityNote" class="dg-card-lock-note">
                {{ loc(dg.availabilityNote) }}
              </div>

              <!-- Location & Chunk Policy -->
              <div v-if="dg.location" class="dg-info-block">
                <h4 class="dg-block-title">{{ t('dungeons.cardLocationTitle') }}</h4>
                <dl class="dg-dl">
                  <div v-if="dg.location.biomes">
                    <dt>{{ t('dungeons.cardBiomes') }}</dt>
                    <dd>{{ loc(dg.location.biomes) }}</dd>
                  </div>
                  <div v-if="dg.location.yRange">
                    <dt>{{ t('dungeons.cardYRange') }}</dt>
                    <dd class="font-mono text-tide-mist">{{ dg.location.yRange }}</dd>
                  </div>
                  <div v-if="dg.location.chunkPolicy">
                    <dt>{{ t('dungeons.cardChunkPolicy') }}</dt>
                    <dd>{{ loc(dg.location.chunkPolicy) }}</dd>
                  </div>
                  <div v-if="dg.location.howToFind">
                    <dt>{{ t('dungeons.cardHowToFind') }}</dt>
                    <dd>{{ loc(dg.location.howToFind) }}</dd>
                  </div>
                </dl>
              </div>

              <!-- Mobs & Bosses -->
              <div v-if="dg.mobsAndBosses?.length" class="dg-info-block">
                <h4 class="dg-block-title">{{ t('dungeons.cardMobsTitle') }}</h4>
                <ul class="dg-mob-list">
                  <li v-for="(mob, mIdx) in dg.mobsAndBosses" :key="`${dg.slug}-mob-${mIdx}`" class="dg-mob-item">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <span class="font-semibold text-[0.82rem] text-ivory">{{ mob.name }}</span>
                      <span v-if="mob.tier" class="dg-mono-pill !text-[0.63rem]">{{ mob.tier }}</span>
                    </div>
                    <p v-if="mob.notes" class="text-[0.77rem] text-mist leading-relaxed m-0">
                      {{ loc(mob.notes) }}
                    </p>
                    <NuxtLink
                      v-if="mob.mobsLink"
                      :to="mob.mobsLink"
                      class="inline-flex items-center gap-1 text-[0.72rem] text-[#72b8cc] hover:text-[#d8b460] w-fit"
                    >
                      <span>{{ t('dungeons.cardViewMob') }}</span>
                      <NavIcon name="arrow-right" :size="11" />
                    </NuxtLink>
                  </li>
                </ul>
              </div>

              <!-- Vault & Keys -->
              <div class="dg-info-block">
                <h4 class="dg-block-title">{{ t('dungeons.cardVaultTitle') }}</h4>
                <div v-if="dg.vaultAndKeys?.keys?.length" class="flex flex-wrap gap-2">
                  <template v-for="k in dg.vaultAndKeys.keys" :key="k.id">
                    <NuxtLink
                      v-if="k.itemLink"
                      :to="k.itemLink"
                      class="dg-key-pill"
                      :title="loc(k.howToObtain)"
                    >
                      <img decoding="async"
                        v-if="k.icon"
                        :src="assetUrl(k.icon)"
                        :alt="k.name"
                        width="18"
                        height="18"
                        loading="lazy"
                        class="pixelated shrink-0"
                      />
                      <span>{{ k.name }}</span>
                    </NuxtLink>
                    <span
                      v-else
                      class="dg-key-pill is-vanilla"
                      :title="loc(k.howToObtain)"
                    >
                      <img decoding="async"
                        v-if="k.icon"
                        :src="assetUrl(k.icon)"
                        :alt="k.name"
                        width="18"
                        height="18"
                        loading="lazy"
                        class="pixelated shrink-0"
                      />
                      <span>{{ k.name }}</span>
                    </span>
                  </template>
                </div>
                <p v-else class="text-[0.77rem] text-muted m-0">{{ t('dungeons.cardNoVault') }}</p>
              </div>

              <!-- Per-Dungeon Clear Rewards Grid -->
              <div v-if="dg.rewards" class="dg-reward-box">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h4 class="dg-block-title !m-0">{{ t('dungeons.cardRewardsTitle') }}</h4>
                  <span class="dg-mono-pill !text-[0.62rem]" :class="difficultyClass(dg.rewards.tier)">
                    {{ difficultyLabel(dg.rewards.tier) }} · {{ loc(dg.rewards.cooldown) }}
                  </span>
                </div>
                <div class="dg-reward-grid">
                  <div>
                    <span class="dg-reward-k">{{ t('dungeons.rewardColBalance') }}</span>
                    <span class="dg-reward-v text-amber-light">{{ dg.rewards.balance }}</span>
                  </div>
                  <div>
                    <span class="dg-reward-k">{{ t('dungeons.rewardColVanillaExp') }}</span>
                    <span class="dg-reward-v text-tide-mist">{{ dg.rewards.vanillaExp }}</span>
                  </div>
                  <div>
                    <span class="dg-reward-k">{{ t('dungeons.rewardColValhallaExp') }}</span>
                    <span class="dg-reward-v text-ivory">{{ dg.rewards.valhallaExp }}</span>
                  </div>
                  <div>
                    <span class="dg-reward-k">{{ t('dungeons.rewardColMmr') }}</span>
                    <span class="dg-reward-v text-mist">{{ dg.rewards.mmr }}</span>
                  </div>
                </div>
                <div class="text-[0.74rem] text-mist leading-relaxed">
                  <strong class="text-ivory">{{ t('dungeons.rewardColKeys') }}:</strong> {{ loc(dg.rewards.crateKey) }}
                  <span class="text-muted mx-1.5">·</span>
                  <strong class="text-ivory">{{ t('dungeons.rewardColTrigger') }}:</strong> {{ loc(dg.rewards.trigger) }}
                </div>
              </div>

              <!-- Loot Highlights & Cross-Links -->
              <div v-if="dg.vaultAndKeys?.lootHighlights || dg.crossLinks?.length" class="dg-info-block">
                <h4 class="dg-block-title">{{ t('dungeons.cardLootTitle') }}</h4>
                <p v-if="dg.vaultAndKeys?.lootHighlights" class="text-[0.79rem] text-mist leading-relaxed m-0">
                  {{ loc(dg.vaultAndKeys.lootHighlights) }}
                </p>
                <div v-if="dg.crossLinks?.length" class="flex flex-wrap gap-1.5 mt-1">
                  <NuxtLink
                    v-for="cl in dg.crossLinks"
                    :key="`${dg.slug}-${cl.to}`"
                    :to="cl.to"
                    class="dg-cross-chip"
                  >
                    <span>{{ loc(cl.label) }}</span>
                    <NavIcon name="arrow-right" :size="10" />
                  </NuxtLink>
                </div>
              </div>

              <!-- Special Link Back to Spotlight if Dragon Raid Card -->
              <div v-if="dg.slug === 'ender-dragon-raid'">
                <button
                  type="button"
                  class="btn-amber !min-h-[36px] !px-3.5 text-[0.79rem] font-semibold"
                  @click="jumpToDungeon('ender-dragon-raid')"
                >
                  <span>{{ t('dungeons.cardViewFullRaid') }}</span>
                  <NavIcon name="arrow-right" :size="12" />
                </button>
              </div>

              <!-- Expandable Raid Guide -->
              <details
                v-if="dg.raidGuide"
                class="dg-raid-details"
                :open="expandedSlugs.has(dg.slug)"
                @toggle="onDetailsToggle(dg.slug, $event)"
              >
                <summary class="dg-raid-summary">
                  <span>{{ t('dungeons.cardRaidToggle') }}</span>
                  <NavIcon name="chevron-right" :size="14" class="dg-summary-chev" />
                </summary>
                <div class="dg-raid-content">
                  <p v-if="dg.raidGuide.recommendedPower" class="text-[0.78rem] text-ivory m-0">
                    <strong class="text-amber-light">{{ t('dungeons.cardPower') }}</strong>
                    {{ dg.raidGuide.recommendedPower }}
                  </p>
                  <p v-if="dg.raidGuide.partyAdvice" class="text-[0.78rem] text-mist m-0">
                    <strong class="text-ivory">{{ t('dungeons.cardPartyAdvice') }}</strong>
                    {{ loc(dg.raidGuide.partyAdvice) }}
                  </p>

                  <div v-if="localizedList(dg.raidGuide.steps).length" class="grid gap-1.5">
                    <span class="text-[0.72rem] font-semibold text-amber-light">{{ t('dungeons.cardSteps') }}</span>
                    <ol class="dg-step-list">
                      <li v-for="(st, sIdx) in localizedList(dg.raidGuide.steps)" :key="sIdx">{{ st }}</li>
                    </ol>
                  </div>

                  <div v-if="localizedList(dg.raidGuide.hazards).length" class="grid gap-1.5">
                    <span class="text-[0.72rem] font-semibold text-[#fca5a5]">{{ t('dungeons.cardHazards') }}</span>
                    <ul class="dg-hazard-list">
                      <li v-for="(hz, hIdx) in localizedList(dg.raidGuide.hazards)" :key="hIdx">{{ hz }}</li>
                    </ul>
                  </div>
                </div>
              </details>
            </div>
          </article>
        </div>
      </section>

      <!-- Mandatory Creator Credits Section -->
      <section id="creator-credits" class="scroll-anchor grid grid-cols-1 gap-4 min-w-0">
        <div class="grid grid-cols-1 gap-1.5 min-w-0">
          <h2 class="dg-sec-heading">{{ t('dungeons.creditsHeading') }}</h2>
          <p class="dg-sec-lead">{{ t('dungeons.creditsLead') }}</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 min-w-0">
          <ChronicleFrame
            v-for="credit in creatorCredits"
            :key="credit.name"
            padding-class="p-4 grid grid-cols-1 gap-2.5 content-between min-w-0"
          >
            <div class="grid gap-1">
              <strong class="text-[0.94rem] text-ivory">{{ credit.name }}</strong>
              <p class="text-[0.78rem] text-mist leading-relaxed m-0">
                <span class="text-muted">{{ t('dungeons.creditsPackLabel') }}</span> {{ credit.packs }}
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <a
                :href="credit.url"
                target="_blank"
                rel="noopener noreferrer"
                class="dg-credit-link is-primary"
              >
                <span>{{ t('dungeons.creditsOpenBtn') }}</span>
                <NavIcon name="external" :size="12" />
              </a>
              <a
                v-for="extra in credit.extraUrls"
                :key="extra.url"
                :href="extra.url"
                target="_blank"
                rel="noopener noreferrer"
                class="dg-credit-link"
              >
                <span>{{ extra.label }}</span>
                <NavIcon name="external" :size="11" />
              </a>
            </div>
          </ChronicleFrame>
        </div>
      </section>
    </div>

    <!-- Image Lightbox (receives RAW img.src — WikiImageLightbox wraps assetUrl() internally!) -->
    <WikiImageLightbox v-model="lightboxIndex" :images="lightboxImages" />
  </div>
</template>

<script setup lang="ts">
import dungeonsDb from '~/data/wiki/dungeons-db.json'
import {
  filterDungeons,
  localizeText,
  type AvailabilityStatus,
  type DungeonEntry,
  type LocalizedText
} from '~/utils/encyclopediaFilters'
import type { LightboxImageItem } from '~/components/WikiImageLightbox.vue'

const { t, lang, isEn } = useI18n()
const { assetUrl } = useAssetUrl()
const route = useRoute()

useHead(() => ({
  title: t('dungeons.metaTitle'),
  meta: [
    { name: 'description', content: t('dungeons.metaDescription') }
  ]
}))

const meta = dungeonsDb.meta
const dragonRaid = dungeonsDb.dragonRaid
const creatorCredits = dungeonsDb.creatorCredits
const vaultKeyMatrix = dungeonsDb.vaultKeyMatrix
const rewardTiers = (dungeonsDb as any).rewardTiers || []
const agDungeonBuffV2 = (dungeonsDb as any).agDungeonBuffV2 || []
const dungeons = dungeonsDb.dungeons as unknown as Array<DungeonEntry & { rewards?: any }>

const selectedRewardTier = ref('ALL')
const filteredRewardRows = computed(() => {
  if (selectedRewardTier.value === 'ALL') return dungeons
  return dungeons.filter((d) => (d.rewards?.tier || d.difficulty) === selectedRewardTier.value)
})

const dragonEntry = computed(() =>
  dungeons.find((d) => d.slug === 'ender-dragon-raid') || null
)

const searchQuery = ref('')
const selectedDimension = ref('all')
const selectedSourcePack = ref('all')
const selectedDifficulty = ref('all')
const selectedKeyType = ref('all')
const selectedAvailability = ref('all')
const hasVaultOnly = ref(false)
const highlightedSlug = ref<string | null>(null)
const expandedSlugs = ref<Set<string>>(new Set())

const lightboxImages = ref<LightboxImageItem[]>([])
const lightboxIndex = ref<number | null>(null)

let highlightTimer: ReturnType<typeof setTimeout> | null = null

const sourcePackOptions = computed(() => {
  const unique = new Set<string>()
  for (const d of dungeons) unique.add(d.sourcePack)
  return [...unique].sort((a, b) => a.localeCompare(b))
})

const difficultyOptions = ['EASY', 'MEDIUM', 'HARD', 'EXTREME', 'APEX']

const quickJumpChips = computed(() => [
  { slug: 'ender-dragon-raid', label: 'Ender Dragon Raid' },
  { slug: 'ancient-city-overhaul', label: 'Ancient City' },
  { slug: 'ocean-monument-overhaul', label: 'Ocean Monument' },
  { slug: 'lone-citadel', label: 'Lone Citadel' },
  { slug: 'toxic-lair', label: 'Toxic Lair' },
  { slug: 'sealing-halls', label: 'Sealing Halls' },
  { slug: 'elite-shrines', label: 'Elite Shrines' },
  { slug: 'modular-dungeons', label: 'Modular Dungeons' },
  { slug: 'forbidden-castle', label: 'Forbidden Castle' },
  { slug: 'sanctum', label: 'Sanctum' },
  { slug: 'infernal-altar', label: 'Infernal Altar' },
  { slug: 'altar-of-the-accursed', label: 'Altar of the Accursed' },
  { slug: 'vanilla-trial-chambers', label: 'Vanilla Trial Chambers' }
])

const hasActiveFilters = computed(() =>
  searchQuery.value.trim().length > 0 ||
  selectedDimension.value !== 'all' ||
  selectedSourcePack.value !== 'all' ||
  selectedDifficulty.value !== 'all' ||
  selectedKeyType.value !== 'all' ||
  selectedAvailability.value !== 'all' ||
  hasVaultOnly.value
)

const filteredDungeons = computed(() => {
  const base = filterDungeons(
    dungeons,
    {
      search: searchQuery.value,
      dimension: selectedDimension.value,
      sourcePack: selectedSourcePack.value,
      difficulty: selectedDifficulty.value,
      vaultKeyType: selectedKeyType.value,
      availability: selectedAvailability.value
    },
    isEn.value
  )
  if (!hasVaultOnly.value) return base
  return base.filter((d) => d.vaultAndKeys?.hasVault === true)
})

function loc(val: LocalizedText | string | null | undefined): string {
  return localizeText(val, isEn.value)
}

function localizedList(val: { id: string[]; en: string[] } | string[] | undefined): string[] {
  if (!val) return []
  if (Array.isArray(val)) return val
  return isEn.value ? (val.en || val.id || []) : (val.id || val.en || [])
}

function formatNum(num: number): string {
  return new Intl.NumberFormat(lang.value === 'en' ? 'en-US' : 'id-ID').format(num)
}

function formatDec(num: number): string {
  return new Intl.NumberFormat(lang.value === 'en' ? 'en-US' : 'id-ID', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  }).format(num)
}

function dimensionLabel(dim: string): string {
  if (dim === 'overworld') return t('dungeons.dimOverworld')
  if (dim === 'nether') return t('dungeons.dimNether')
  if (dim === 'end') return t('dungeons.dimEnd')
  return dim
}

function dimensionClass(dim: string): string {
  if (dim === 'nether') return 'is-dim-nether'
  if (dim === 'end') return 'is-dim-end'
  return 'is-dim-overworld'
}

function difficultyLabel(diff: string): string {
  const key = `dungeons.diff${diff}`
  return t(key)
}

function difficultyClass(diff: string): string {
  if (diff === 'APEX') return 'is-apex'
  if (diff === 'EXTREME') return 'is-extreme'
  if (diff === 'HARD') return 'is-hard'
  if (diff === 'MEDIUM') return 'is-gold'
  return 'is-sea'
}

function statusLabel(status: AvailabilityStatus): string {
  return t(`dungeons.status${status}`)
}

function statusClass(status: AvailabilityStatus): string {
  if (status === 'LOCKED_PREVIEW') return 'is-locked'
  if (status === 'TEMPORARILY_DISABLED' || status === 'ADMIN_ONLY') return 'is-warn'
  return 'is-active'
}

function clearFilters() {
  searchQuery.value = ''
  selectedDimension.value = 'all'
  selectedSourcePack.value = 'all'
  selectedDifficulty.value = 'all'
  selectedKeyType.value = 'all'
  selectedAvailability.value = 'all'
  hasVaultOnly.value = false
}

function openLightboxForEntry(entry: DungeonEntry, index: number) {
  lightboxImages.value = entry.previewImages.map((img) => ({
    src: img.src,
    title: loc(entry.name),
    caption: img.caption,
    creditName: entry.creditName,
    creditUrl: entry.creditUrl,
    sourceUrl: img.sourceUrl
  }))
  lightboxIndex.value = index
}

function onDetailsToggle(slug: string, event: Event) {
  const detailsEl = event.target as HTMLDetailsElement | null
  if (!detailsEl) return
  const next = new Set(expandedSlugs.value)
  if (detailsEl.open) next.add(slug)
  else next.delete(slug)
  expandedSlugs.value = next
}

async function jumpToDungeon(slug: string) {
  const target = dungeons.find((d) => d.slug === slug)
  if (!target) return

  if (slug !== 'ender-dragon-raid') {
    const visible = filteredDungeons.value.some((d) => d.slug === slug)
    if (!visible) clearFilters()
    const next = new Set(expandedSlugs.value)
    next.add(slug)
    expandedSlugs.value = next
  }

  highlightedSlug.value = slug
  if (highlightTimer) clearTimeout(highlightTimer)
  highlightTimer = setTimeout(() => {
    if (highlightedSlug.value === slug) highlightedSlug.value = null
  }, 3600)

  await nextTick()
  const el = document.getElementById(`dg-${slug}`)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

function handleHash(rawHash: string | undefined) {
  if (!rawHash || typeof rawHash !== 'string') return
  const cleaned = rawHash.trim()
  const match = cleaned.match(/^#dg-([a-z0-9_-]+)$/i)
  if (!match) return
  const slug = match[1].toLowerCase()
  const exists = dungeons.some((d) => d.slug.toLowerCase() === slug)
  if (!exists) return
  const exact = dungeons.find((d) => d.slug.toLowerCase() === slug)!
  jumpToDungeon(exact.slug)
}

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
  if (highlightTimer) clearTimeout(highlightTimer)
})
</script>

<style scoped>
.dg-page {
  background: #090c11;
}

.scroll-anchor {
  scroll-margin-top: 96px;
}

.dg-kpi-value {
  font-family: var(--font-display);
  font-size: 1.75rem;
  font-weight: 600;
  line-height: 1.15;
  color: #d8b460;
  font-variant-numeric: tabular-nums;
}

.dg-kpi-value.is-sea {
  color: #72b8cc;
}

.dg-kpi-label {
  font-size: 0.84rem;
  font-weight: 600;
  color: #ece8df;
  margin-top: 4px;
}

.dg-kpi-sub {
  font-size: 0.74rem;
  color: #768092;
  margin-top: 2px;
}

.dg-sec-heading {
  font-size: clamp(1.2rem, 1rem + 0.65vw, 1.48rem);
  font-weight: 600;
  line-height: 1.25;
  color: #ece8df;
  padding-left: 14px;
  border-left: 3px solid #c9a24b;
  margin: 0;
}

.dg-sub-heading {
  font-size: 0.94rem;
  font-weight: 600;
  color: #ece8df;
  margin: 0;
}

.dg-sec-lead {
  font-size: 0.9rem;
  color: #a3acba;
  line-height: 1.55;
  max-width: 76ch;
  margin: 0;
}

/* Status, Dimension & Difficulty Pills */
.dg-mono-pill {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-variant-numeric: tabular-nums;
  padding: 2px 8px;
  border-radius: 3px;
  color: #a3acba;
  background: rgba(9, 12, 17, 0.92);
  border: 1px solid rgba(236, 232, 223, 0.14);
  white-space: nowrap;
  max-width: 100%;
}

.dg-mono-pill.is-gold {
  color: #d8b460;
  border-color: rgba(201, 162, 75, 0.45);
  background: rgba(201, 162, 75, 0.12);
}

.dg-mono-pill.is-sea {
  color: #72b8cc;
  border-color: rgba(114, 184, 204, 0.4);
  background: rgba(114, 184, 204, 0.1);
}

.dg-mono-pill.is-active {
  color: #6ee7b7;
  border-color: rgba(52, 211, 153, 0.42);
  background: rgba(9, 28, 22, 0.92);
}

.dg-mono-pill.is-locked {
  color: #d8b4fe;
  border-color: rgba(192, 132, 252, 0.46);
  background: rgba(34, 16, 48, 0.92);
}

.dg-mono-pill.is-warn {
  color: #fde68a;
  border-color: rgba(251, 191, 36, 0.45);
  background: rgba(42, 30, 8, 0.92);
}

.dg-mono-pill.is-dim-overworld {
  color: #93c5fd;
  border-color: rgba(96, 165, 250, 0.42);
  background: rgba(10, 22, 42, 0.92);
}

.dg-mono-pill.is-dim-nether {
  color: #fdba74;
  border-color: rgba(251, 146, 60, 0.46);
  background: rgba(42, 18, 10, 0.92);
}

.dg-mono-pill.is-dim-end {
  color: #e879f9;
  border-color: rgba(217, 70, 239, 0.46);
  background: rgba(34, 10, 42, 0.92);
}

.dg-mono-pill.is-apex {
  color: #76fbff;
  border-color: rgba(118, 251, 255, 0.48);
  background: rgba(8, 28, 36, 0.92);
}

.dg-mono-pill.is-extreme {
  color: #fca5a5;
  border-color: rgba(248, 113, 113, 0.45);
  background: rgba(42, 12, 16, 0.92);
}

.dg-mono-pill.is-hard {
  color: #fcd34d;
  border-color: rgba(251, 191, 36, 0.44);
  background: rgba(38, 26, 8, 0.92);
}

.dg-mono-pill.is-source {
  color: #d8b460;
  border-color: rgba(201, 162, 75, 0.34);
  background: #090c11;
}

/* Dragon Raid Spotlight */
.dg-spotlight-highlight .dg-dragon-frame {
  box-shadow: 0 0 0 2px #d8b460, 0 18px 42px rgba(2, 6, 14, 0.7);
}

.dg-lock-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
  padding: 12px 14px;
  border-radius: 4px;
  background: rgba(59, 18, 82, 0.28);
  border: 1px solid rgba(192, 132, 252, 0.42);
  min-width: 0;
  max-width: 100%;
}

.dg-stat-box {
  padding: 12px;
  border-radius: 4px;
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.09);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 3px;
  min-width: 0;
  max-width: 100%;
}

.dg-stat-val {
  font-family: var(--font-mono);
  font-size: 1.05rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: #ece8df;
  line-height: 1.25;
}

.dg-stat-val.is-gold { color: #d8b460; }
.dg-stat-val.is-sea { color: #72b8cc; }
.dg-stat-val.is-warn { color: #fdba74; }
.dg-stat-val.is-plum { color: #e879f9; }

.dg-stat-lbl {
  font-size: 0.74rem;
  font-weight: 600;
  color: #ece8df;
}

.dg-stat-sub {
  font-size: 0.69rem;
  color: #768092;
}

.dg-stage-wrap {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 14px;
  border-radius: 4px;
  background: #0d1118;
  border: 1px solid rgba(236, 232, 223, 0.09);
  min-width: 0;
  max-width: 100%;
}

.dg-stage-rail {
  height: 14px;
  border-radius: 4px;
  background: linear-gradient(90deg, #76fbff 0%, #1ec8ea 25%, #187fd1 50%, #4b2ead 75%, #59125a 100%);
  border: 1px solid rgba(236, 232, 223, 0.25);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 18px rgba(30, 200, 234, 0.22);
}

.dg-stage-card {
  padding: 10px 11px;
  border-radius: 4px;
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.09);
  border-top: 3px solid #76fbff;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 5px;
  min-width: 0;
}

.dg-stage-swatch {
  width: 11px;
  height: 11px;
  border-radius: 2px;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.dg-table-wrap {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow-x: auto;
  border-radius: 4px;
  border: 1px solid rgba(236, 232, 223, 0.1);
  background: #090c11;
}

.dg-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8rem;
}

.dg-table th,
.dg-table td {
  padding: 9px 11px;
  text-align: left;
  border-bottom: 1px solid rgba(236, 232, 223, 0.08);
  vertical-align: top;
}

.dg-table.is-compact th,
.dg-table.is-compact td {
  padding: 7px 9px;
  font-size: 0.75rem;
}

.dg-table th {
  font-size: 0.72rem;
  font-weight: 600;
  color: #d8b460;
  background: #111620;
  white-space: nowrap;
}

.dg-table tbody tr:last-child td {
  border-bottom: 0;
}

.dg-immunity-box {
  padding: 13px 15px;
  border-radius: 4px;
  background: rgba(68, 18, 28, 0.22);
  border: 1px solid rgba(248, 113, 113, 0.36);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 7px;
  min-width: 0;
  max-width: 100%;
  overflow-wrap: anywhere;
}

.dg-hero-thumb-btn {
  display: grid;
  padding: 0;
  text-align: left;
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.12);
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
  transition: border-color 150ms ease;
}

.dg-hero-thumb-btn:hover {
  border-color: #c9a24b;
}

.dg-hero-thumb-frame {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: #0d1118;
}

.dg-thumb-cap {
  display: block;
  padding: 8px 10px;
  font-size: 0.74rem;
  color: #a3acba;
  line-height: 1.4;
}

/* Vault & 21-Key Matrix */
.dg-key-guard-box {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 4px;
  background: #090c11;
  border: 1px solid rgba(114, 184, 204, 0.3);
  min-width: 0;
  max-width: 100%;
}

.dg-key-guard-box.is-custom {
  border-color: rgba(201, 162, 75, 0.38);
}

.dg-matrix-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  border-radius: 4px;
  background: #111620;
  border: 1px solid rgba(236, 232, 223, 0.09);
  min-width: 0;
  max-width: 100%;
  transition: border-color 150ms ease, background-color 150ms ease;
}

.dg-matrix-card:hover {
  border-color: rgba(201, 162, 75, 0.5);
  background: #181f2c;
}

.dg-matrix-card.is-locked {
  border-color: rgba(192, 132, 252, 0.28);
}

.dg-matrix-icon {
  width: 42px;
  height: 42px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #090c11;
  border: 1px solid rgba(201, 162, 75, 0.34);
  flex-shrink: 0;
}

.dg-mini-link-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 9px;
  border-radius: 6px;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-primary);
  background: var(--bg-raised);
  border: 1.5px solid color-mix(in srgb, var(--gold-primary) 30%, rgba(5, 8, 15, 0.92));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    inset 0 -2px 0 rgba(0, 0, 0, 0.44),
    0 2px 8px rgba(2, 6, 14, 0.36);
  cursor: pointer;
  transition: filter 150ms var(--ease-tide), border-color 150ms var(--ease-tide), color 150ms var(--ease-tide), transform 90ms var(--ease-tide);
}

.dg-mini-link-btn:hover {
  filter: brightness(1.08);
  border-color: var(--gold-light);
  color: var(--gold-bright);
}

.dg-mini-link-btn:active {
  transform: translateY(1px);
}

.dg-mini-link-btn.is-sea {
  color: #72b8cc;
  border-color: rgba(114, 184, 204, 0.34);
}

.dg-mini-link-btn.is-sea:hover {
  border-color: #72b8cc;
  background: rgba(114, 184, 204, 0.14);
}

/* Filter Toolbar */
.dg-select {
  width: 100%;
  min-width: 0;
  max-width: 100%;
  min-height: 40px;
  padding: 6px 10px;
  border-radius: 5px;
  border: 1px solid rgba(201, 162, 75, 0.26);
  background: #090c11;
  color: #ece8df;
  font-family: var(--font-sans);
  font-size: 0.82rem;
}

.dg-toggle-label {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 0.8rem;
  color: #ece8df;
  cursor: pointer;
  user-select: none;
}

.dg-checkbox {
  width: 15px;
  height: 15px;
  accent-color: #c9a24b;
  cursor: pointer;
}

.dg-jump-chip {
  padding: 5px 11px;
  border-radius: 6px;
  font-size: 0.74rem;
  font-weight: 600;
  color: var(--text-primary);
  background: var(--bg-raised);
  border: 1.5px solid color-mix(in srgb, var(--gold-primary) 26%, rgba(5, 8, 15, 0.92));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    inset 0 -2px 0 rgba(0, 0, 0, 0.44),
    0 2px 8px rgba(2, 6, 14, 0.36);
  cursor: pointer;
  transition: filter 150ms var(--ease-tide), color 150ms var(--ease-tide), border-color 150ms var(--ease-tide), transform 90ms var(--ease-tide);
}

.dg-jump-chip:hover {
  filter: brightness(1.08);
  color: var(--gold-bright);
  border-color: color-mix(in srgb, var(--gold-light) 55%, rgba(5, 8, 15, 0.9));
}

.dg-jump-chip:active {
  transform: translateY(1px);
}

/* Dungeon Cards */
.dg-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-width: 0;
  max-width: 100%;
  background: #111620;
  border: 1px solid rgba(236, 232, 223, 0.1);
  border-radius: 6px;
  overflow: hidden;
  transition: border-color 160ms ease, box-shadow 180ms ease;
}

.dg-card:hover {
  border-color: rgba(201, 162, 75, 0.48);
}

.dg-card.is-locked-card {
  border-color: rgba(192, 132, 252, 0.34);
}

.dg-card.is-highlighted {
  border-color: #d8b460;
  box-shadow: 0 0 0 2px rgba(216, 180, 96, 0.72), 0 18px 36px rgba(2, 6, 14, 0.65);
}

.dg-card-media {
  position: relative;
  background: #090c11;
  border-bottom: 1px solid rgba(236, 232, 223, 0.08);
}

.dg-card-hero-btn {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}

.dg-card-hero-aspect {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
}

.dg-card-badges {
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  pointer-events: none;
}

.dg-thumb-strip {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px;
  background: #0d1118;
  border-bottom: 1px solid rgba(236, 232, 223, 0.08);
  overflow-x: auto;
}

.dg-mini-thumb-btn {
  padding: 0;
  border: 1px solid rgba(236, 232, 223, 0.14);
  border-radius: 3px;
  background: #090c11;
  cursor: pointer;
  flex-shrink: 0;
  overflow: hidden;
}

.dg-mini-thumb-btn:hover {
  border-color: #c9a24b;
}

.dg-mini-thumb-frame {
  display: block;
  width: 68px;
  height: 40px;
  overflow: hidden;
}

.dg-mini-thumb-more {
  padding: 0 10px;
  height: 42px;
  border-radius: 3px;
  border: 1px solid rgba(201, 162, 75, 0.36);
  background: #090c11;
  color: #d8b460;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  white-space: nowrap;
  cursor: pointer;
  flex-shrink: 0;
}

.dg-card-body {
  flex: 1;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  max-width: 100%;
}

.dg-card-title {
  font-size: 1.08rem;
  font-weight: 600;
  color: #ece8df;
  line-height: 1.3;
  margin: 0;
  overflow-wrap: anywhere;
}

.dg-card-lock-note {
  padding: 8px 11px;
  border-radius: 4px;
  background: rgba(59, 18, 82, 0.25);
  border: 1px solid rgba(192, 132, 252, 0.38);
  font-size: 0.77rem;
  color: #e9d5ff;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.dg-info-block {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 6px;
  padding-top: 10px;
  border-top: 1px solid rgba(236, 232, 223, 0.08);
  min-width: 0;
  overflow-wrap: anywhere;
}

.dg-block-title {
  font-size: 0.74rem;
  font-weight: 600;
  color: #d8b460;
  margin: 0;
}

.dg-dl {
  margin: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 5px;
  font-size: 0.78rem;
  min-width: 0;
}

.dg-dl > div {
  display: grid;
  grid-template-columns: 106px minmax(0, 1fr);
  gap: 8px;
  min-width: 0;
}

.dg-dl dt {
  color: #768092;
}

.dg-dl dd {
  margin: 0;
  color: #ece8df;
  line-height: 1.45;
  min-width: 0;
  overflow-wrap: anywhere;
}

.dg-mob-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 7px;
  min-width: 0;
}

.dg-mob-item {
  padding: 8px 10px;
  border-radius: 4px;
  background: #0d1118;
  border: 1px solid rgba(236, 232, 223, 0.08);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 3px;
  min-width: 0;
  overflow-wrap: anywhere;
}

.dg-key-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 9px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  color: #d8b460;
  background: #090c11;
  border: 1px solid rgba(201, 162, 75, 0.42);
}

.dg-key-pill:hover {
  background: #181f2c;
  border-color: #d8b460;
}

.dg-key-pill.is-vanilla {
  color: #72b8cc;
  border-color: rgba(114, 184, 204, 0.42);
}

.dg-cross-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: 3px;
  font-size: 0.71rem;
  font-weight: 500;
  color: #72b8cc;
  background: #090c11;
  border: 1px solid rgba(114, 184, 204, 0.3);
}

.dg-cross-chip:hover {
  color: #d8b460;
  border-color: rgba(201, 162, 75, 0.5);
}

/* Collapsible Raid Guide */
.dg-raid-details {
  margin-top: auto;
  border-radius: 4px;
  background: #0d1118;
  border: 1px solid rgba(201, 162, 75, 0.28);
  overflow: hidden;
}

.dg-raid-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 12px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #d8b460;
  cursor: pointer;
  list-style: none;
}

.dg-raid-summary::-webkit-details-marker {
  display: none;
}

.dg-raid-details[open] .dg-summary-chev {
  transform: rotate(90deg);
}

.dg-raid-content {
  padding: 10px 12px 12px;
  border-top: 1px solid rgba(236, 232, 223, 0.08);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 9px;
  min-width: 0;
  overflow-wrap: anywhere;
}

.dg-step-list,
.dg-hazard-list {
  margin: 0;
  padding-left: 18px;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 5px;
  font-size: 0.78rem;
  color: #a3acba;
  line-height: 1.5;
  min-width: 0;
  overflow-wrap: anywhere;
}

.dg-hazard-list {
  color: #fecaca;
}

/* Creator Credits */
.dg-credit-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 9px;
  border-radius: 3px;
  font-size: 0.72rem;
  font-weight: 500;
  color: #72b8cc;
  background: #090c11;
  border: 1px solid rgba(114, 184, 204, 0.3);
}

.dg-credit-link:hover {
  color: #d8b460;
  border-color: #c9a24b;
}

.dg-credit-link.is-primary {
  color: #d8b460;
  border-color: rgba(201, 162, 75, 0.45);
}

.dg-reward-box {
  background: rgba(9, 12, 17, 0.72);
  border: 1px solid rgba(201, 162, 75, 0.22);
  border-radius: 4px;
  padding: 10px 12px;
  display: grid;
  gap: 8px;
}

.dg-reward-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px 10px;
}

@media (min-width: 640px) {
  .dg-reward-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.dg-reward-k {
  display: block;
  font-size: 0.65rem;
  color: #a3acba;
}

.dg-reward-v {
  display: block;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.dg-jump-chip.is-active-tier {
  border-color: #c9a24b;
  color: #d8b460;
  background: rgba(201, 162, 75, 0.14);
}

.pixelated {
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

@media (max-width: 640px) {
  .dg-mono-pill {
    white-space: normal;
    overflow-wrap: anywhere;
  }
  .dg-stat-val {
    font-size: 0.92rem;
    overflow-wrap: anywhere;
  }
}

@media (max-width: 520px) {
  .dg-dl > div {
    grid-template-columns: minmax(0, 1fr);
    gap: 2px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dg-hero-thumb-btn,
  .dg-matrix-card,
  .dg-jump-chip,
  .dg-card {
    transition: none;
  }
}
</style>

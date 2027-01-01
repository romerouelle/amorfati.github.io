<template>
  <div>
    <PageHeader
      :crumb="t('armors.crumbCurrent')"
      :title="`${t('armors.titleAccent')} & ${t('armors.titleRest')}`"
      :lead="t('armors.heroSub')"
      :eyebrow="t('armors.eyebrow')"
      parent-to="/wiki"
      :parent-label="isEn ? 'Wiki' : 'Wiki'"
    >
      <template #actions>
        <NuxtLink to="/wiki" class="btn-slate font-semibold">
          <NavIcon name="chevron-left" :size="15" />
          <span>{{ t('armors.backWiki') }}</span>
        </NuxtLink>
        <NuxtLink to="/wiki/items" class="btn-slate font-semibold">
          <span>{{ isEn ? 'Items & Recipes' : 'Item & Resep' }}</span>
          <NavIcon name="arrow-right" :size="14" />
        </NuxtLink>
        <NuxtLink to="/wiki/tool-trims" class="btn-slate font-semibold">
          <span>Tool Trims</span>
          <NavIcon name="arrow-right" :size="14" />
        </NuxtLink>
        <NuxtLink to="/wiki/dungeons" class="btn-slate font-semibold">
          <span>{{ isEn ? 'Dungeons & Raids' : 'Dungeon & Raid' }}</span>
          <NavIcon name="arrow-right" :size="14" />
        </NuxtLink>
        <a href="#forge-upgrades" class="btn-slate font-semibold">{{ t('armors.jumpForge') }}</a>
        <a href="#preview-sheets" class="btn-amber font-semibold">{{ t('armors.jumpGallery') }}</a>
      </template>
    </PageHeader>

    <div class="w-[min(1280px,calc(100%-32px))] mx-auto py-10 grid gap-8">
      <WikiCatalogTabs group="equipment" />

      <!-- KPIs -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">
            {{ meta.fullSets }} + {{ meta.standaloneRelics }}
          </div>
          <div class="text-[0.8rem] text-mist">{{ isEn ? 'Full Sets + Standalone Relics' : 'Full Set + Relic Tunggal' }}</div>
        </ChronicleFrame>
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">{{ meta.totalPieces }}</div>
          <div class="text-[0.8rem] text-mist">{{ isEn ? 'Craftable Armor Pieces' : 'Potongan Armor Craftable' }}</div>
        </ChronicleFrame>
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-amber-light">{{ meta.totalRecipes }}</div>
          <div class="text-[0.8rem] text-mist">{{ isEn ? 'Day-1 3×3 Recipes' : 'Resep 3×3 Siap Craft' }}</div>
        </ChronicleFrame>
        <ChronicleFrame ornate padding-class="p-4">
          <div class="font-display text-[1.45rem] font-semibold text-tide-mist">
            {{ meta.maxCap.armor }} / {{ meta.maxCap.toughness }}
          </div>
          <div class="text-[0.8rem] text-mist">{{ isEn ? 'Max Armor / Toughness Cap' : 'Batas Maks Armor / Toughness' }}</div>
        </ChronicleFrame>
      </div>

      <!-- Interactive 3D Armory Showcase -->
      <section id="showcase-3d" class="scroll-anchor">
        <h2 class="sec-heading">{{ isEn ? 'Interactive 3D Armor Showcase' : 'Preview 3D Armor Interaktif' }}</h2>
        <ChronicleFrame ornate accent-left padding-class="p-5">
          <div class="grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] gap-6 items-start">
            <Armor3DViewer :entry="featuredEntry" />

            <div class="grid gap-4 min-w-0">
              <!-- Selector Strip -->
              <div class="flex flex-wrap gap-1.5" role="tablist" :aria-label="isEn ? 'Select armor to preview' : 'Pilih armor untuk preview'">
                <button
                  v-for="e in allEntries"
                  :key="e.id"
                  type="button"
                  role="tab"
                  :aria-selected="featuredId === e.id"
                  class="sel-pill"
                  :class="{ active: featuredId === e.id }"
                  @click="featuredId = e.id"
                >
                  <img decoding="async"
                    v-if="e.textures?.helmIcon"
                    :src="assetUrl(e.textures.helmIcon)"
                    :alt="e.displayName"
                    width="18"
                    height="18"
                    class="pixelated shrink-0"
                  />
                  <span>{{ e.displayName.replace(' Armor', '') }}</span>
                </button>
              </div>

              <!-- Selected Header -->
              <div class="border-t border-[rgba(212,175,55,0.16)] pt-3">
                <div class="flex flex-wrap items-center gap-2 mb-1.5">
                  <span
                    class="badge-rarity"
                    :style="{ color: featuredEntry.rarityColor, borderColor: `${featuredEntry.rarityColor}66`, background: `${featuredEntry.rarityColor}14` }"
                  >
                    {{ featuredEntry.rarity }}
                  </span>
                  <span class="font-mono text-[0.7rem] text-tide-mist px-2 py-0.5 rounded-[3px] border border-[rgba(114,184,204,0.34)]">
                    {{ locText(featuredEntry.role) }}
                  </span>
                  <span v-if="!featuredEntry.mendable" class="badge-warn">
                    {{ isEn ? 'MENDING LOCKED' : 'MENDING DIKUNCI' }}
                  </span>
                  <span v-if="featuredEntry.fireResistant" class="badge-fire">
                    {{ isEn ? 'Fireproof' : 'Tahan Api' }}
                  </span>
                </div>
                <h3 class="font-display text-[1.35rem] font-semibold text-ivory">{{ featuredEntry.displayName }}</h3>
                <p class="text-[0.88rem] text-mist mt-1 leading-relaxed">{{ locText(featuredEntry.summary) }}</p>
              </div>

              <!-- Stat Bars vs Vanilla Netherite -->
              <div class="grid gap-2.5 p-3.5 rounded-[4px] bg-[rgba(7,13,23,0.75)] border border-[rgba(212,175,55,0.18)]">
                <div class="text-[0.74rem] text-muted flex items-center justify-between">
                  <span>{{ isEn ? 'Base Stats vs Vanilla Netherite' : 'Statistik Dasar vs Vanilla Netherite' }}</span>
                  <span class="font-mono text-amber-light/90">Neth: 20 / 12 / 40%</span>
                </div>

                <div class="stat-row">
                  <span class="stat-name">Armor</span>
                  <div class="stat-track">
                    <div class="stat-fill is-armor" :style="{ width: `${Math.min(100, (featuredEntry.totals.armor / 30) * 100)}%` }" />
                    <div class="stat-marker" :style="{ left: `${(20 / 30) * 100}%` }" title="Vanilla Netherite: 20" />
                  </div>
                  <span class="stat-val font-mono">{{ featuredEntry.totals.armor }}</span>
                </div>

                <div class="stat-row">
                  <span class="stat-name">Toughness</span>
                  <div class="stat-track">
                    <div class="stat-fill is-tough" :style="{ width: `${Math.min(100, (featuredEntry.totals.toughness / 20) * 100)}%` }" />
                    <div class="stat-marker" :style="{ left: `${(12 / 20) * 100}%` }" title="Vanilla Netherite: 12" />
                  </div>
                  <span class="stat-val font-mono">{{ featuredEntry.totals.toughness }}</span>
                </div>

                <div class="stat-row">
                  <span class="stat-name">KB Res</span>
                  <div class="stat-track">
                    <div class="stat-fill is-kb" :style="{ width: `${Math.max(0, Math.min(100, (featuredEntry.totals.kbRes + (featuredEntry.id === 'metal' ? 0.20 : 0)) * 100))}%` }" />
                    <div class="stat-marker" style="left: 40%" title="Vanilla Netherite: 40%" />
                  </div>
                  <span class="stat-val font-mono">{{ kbLabel(featuredEntry) }}</span>
                </div>

                <div v-if="featuredEntry.totals.speedPct !== 0 || featuredEntry.totals.jumpPct !== 0 || featuredEntry.totals.waterMoveEff !== 0" class="flex flex-wrap gap-2 pt-1 text-[0.76rem] font-mono">
                  <span v-if="featuredEntry.totals.speedPct !== 0" :class="featuredEntry.totals.speedPct > 0 ? 'text-[#34D399]' : 'text-[#FCA5A5]'">
                    Speed {{ featuredEntry.totals.speedPct > 0 ? '+' : '' }}{{ Math.round(featuredEntry.totals.speedPct * 100) }}%
                  </span>
                  <span v-if="featuredEntry.totals.jumpPct !== 0" class="text-[#34D399]">
                    Jump +{{ Math.round(featuredEntry.totals.jumpPct * 100) }}%
                  </span>
                  <span v-if="featuredEntry.totals.waterMoveEff !== 0" class="text-tide-mist">
                    Depth Strider +{{ featuredEntry.totals.waterMoveEff.toFixed(2) }}
                  </span>
                </div>
              </div>

              <!-- Active Ability Card -->
              <div class="p-3.5 rounded-[4px] bg-[rgba(13,22,36,0.85)] border border-[rgba(85,199,217,0.28)]">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <strong class="text-[0.84rem] text-tide-mist">{{ locText(featuredEntry.abilityLabel) }}</strong>
                  <span v-if="featuredEntry.activeAbility" class="font-mono text-[0.72rem] text-amber-light">
                    CD {{ featuredEntry.activeAbility.cooldownSec }}s
                  </span>
                </div>
                <p class="text-[0.82rem] text-mist leading-relaxed">{{ locText(featuredEntry.abilityDesc) }}</p>
              </div>

              <div class="flex flex-wrap gap-2">
                <a :href="`#armor-${featuredEntry.id}`" class="btn-amber !min-h-[40px] !px-4 text-[0.82rem] font-semibold" @click="openAndScroll(featuredEntry.id)">
                  {{ isEn ? 'View Full Specs & Recipes' : 'Lihat Spek & Resep Lengkap' }}
                </a>
              </div>
            </div>
          </div>
        </ChronicleFrame>
      </section>

      <!-- Filters -->
      <ChronicleFrame ornate padding-class="p-4">
        <div class="grid md:grid-cols-[1fr_200px_170px_auto] gap-3">
          <div class="am-search-wrap">
            <NavIcon name="search" :size="16" class="am-search-icon" />
            <input
              v-model="query"
              type="search"
              class="am-search-input"
              :placeholder="t('armors.searchPlaceholder')"
              autocomplete="off"
            />
          </div>
          <select v-model="selectedKind" class="am-select" aria-label="Filter armor type">
            <option value="all">{{ t('armors.kindAll') }}</option>
            <option value="set">{{ t('armors.kindSet') }}</option>
            <option value="standalone">{{ t('armors.kindStandalone') }}</option>
          </select>
          <select v-model="selectedRarity" class="am-select" aria-label="Filter armor rarity">
            <option value="all">{{ t('armors.rarityAll') }}</option>
            <option value="MASTERWORK">MASTERWORK</option>
            <option value="RARE">RARE</option>
            <option value="UNCOMMON">UNCOMMON</option>
          </select>
          <button type="button" class="btn-slate font-semibold" @click="resetFilters">{{ t('armors.resetBtn') }}</button>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 mt-3 text-[0.8rem] text-muted">
          <span>
            {{ isEn ? `Showing ${filtered.length} of ${allEntries.length} armor entries` : `Menampilkan ${filtered.length} dari ${allEntries.length} entri armor` }}
          </span>
          <div class="flex gap-2">
            <button type="button" class="link-btn" @click="expandAll">{{ t('armors.expandAll') }}</button>
            <span>·</span>
            <button type="button" class="link-btn" @click="collapseAll">{{ t('armors.collapseAll') }}</button>
          </div>
        </div>
      </ChronicleFrame>

      <!-- Jump Chips -->
      <div v-if="filtered.length" class="flex flex-wrap gap-2">
        <a
          v-for="e in filtered"
          :key="`chip-${e.id}`"
          :href="`#armor-${e.id}`"
          class="ar-chip"
          @click="openOne(e.id)"
        >
          {{ e.displayName }}
        </a>
      </div>

      <ChronicleFrame v-if="!filtered.length" class="text-center py-10">
        <p class="text-ivory mb-4">{{ t('armors.emptyTitle') }}</p>
        <button type="button" class="btn-slate font-semibold" @click="resetFilters">{{ t('armors.resetBtn') }}</button>
      </ChronicleFrame>

      <!-- Armor Encyclopedia Cards -->
      <div class="grid gap-4">
        <details
          v-for="e in filtered"
          :id="`armor-${e.id}`"
          :key="e.id"
          :open="openIds.has(e.id)"
          class="chronicle-panel p-5 scroll-anchor"
          @toggle="onToggle(e.id, $event)"
        >
          <summary class="cursor-pointer list-none flex flex-wrap items-start justify-between gap-4">
            <div class="flex items-start gap-3.5 min-w-0 flex-1">
              <div class="piece-icon-strip shrink-0">
                <img decoding="async"
                  v-for="p in e.pieces"
                  :key="p.id"
                  :src="assetUrl(p.icon)"
                  :alt="p.displayName"
                  width="30"
                  height="30"
                  class="pixelated"
                  :title="p.displayName"
                />
              </div>
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-1.5 mb-1">
                  <span
                    class="badge-rarity"
                    :style="{ color: e.rarityColor, borderColor: `${e.rarityColor}66`, background: `${e.rarityColor}14` }"
                  >
                    {{ e.rarity }}
                  </span>
                  <span class="font-mono text-[0.68rem] px-2 py-0.5 rounded-[3px] border border-[rgba(114,184,204,0.32)] text-tide-mist">
                    {{ e.kind === 'set' ? (isEn ? 'Full Set (4/4)' : 'Full Set (4/4)') : (isEn ? 'Standalone Relic' : 'Relic Tunggal') }}
                  </span>
                  <span class="font-mono text-[0.68rem] px-2 py-0.5 rounded-[3px] border border-[rgba(212,175,55,0.28)] text-amber-light">
                    {{ e.totals.armor }}A / {{ e.totals.toughness }}T / {{ kbLabel(e) }} KB
                  </span>
                  <span v-if="e.allowNetheriteRecipe" class="badge-fire">Netherite Exception</span>
                  <span v-if="!e.mendable" class="badge-warn">{{ isEn ? 'No Mending' : 'Tanpa Mending' }}</span>
                </div>
                <h3 class="font-display text-[1.15rem] font-semibold text-ivory">{{ e.displayName }}</h3>
                <p class="text-[0.86rem] text-mist mt-1 leading-relaxed">{{ locText(e.summary) }}</p>
              </div>
            </div>

            <span class="btn-slate !min-h-[38px] !px-3 text-[0.78rem] font-semibold shrink-0">
              {{ openIds.has(e.id) ? (isEn ? 'Collapse' : 'Tutup') : (isEn ? 'Expand' : 'Buka') }}
            </span>
          </summary>

          <div class="mt-4 pt-4 border-t border-[rgba(212,175,55,0.16)] grid gap-5">
            <!-- Strengths / Weaknesses / Bonus Tiers -->
            <div class="grid md:grid-cols-3 gap-3">
              <div class="info-box is-plus">
                <h4>{{ isEn ? 'Strengths & Perks' : 'Kelebihan & Efek' }}</h4>
                <ul>
                  <li v-for="(s, i) in locList(e.strengths)" :key="i">{{ s }}</li>
                </ul>
              </div>
              <div class="info-box is-minus">
                <h4>{{ isEn ? 'Trade-Offs & Weaknesses' : 'Penyeimbang & Kelemahan' }}</h4>
                <ul>
                  <li v-for="(w, i) in locList(e.weaknesses)" :key="i">{{ w }}</li>
                </ul>
              </div>
              <div class="info-box is-neutral">
                <h4>{{ isEn ? 'Set Bonuses & Repair' : 'Bonus Set & Repair Anvil' }}</h4>
                <ul v-if="e.bonusTiers?.length">
                  <li v-for="bt in e.bonusTiers" :key="bt.piecesRequired">
                    <strong class="font-mono text-amber-light">{{ bt.piecesRequired }}/4</strong> — {{ bt.label }}
                  </li>
                </ul>
                <p v-else class="text-[0.8rem] text-mist">{{ locText(e.counterNote) }}</p>
                <div class="mt-2 pt-2 border-t border-[rgba(212,175,55,0.12)] text-[0.78rem] text-mist flex flex-wrap items-center gap-x-2 gap-y-1">
                  <strong class="text-ivory">Repair:</strong>
                  <span
                    v-for="(r, rIdx) in e.repairRules"
                    :key="r.material"
                    class="inline-flex items-center gap-1"
                  >
                    <img decoding="async"
                      v-if="r.icon"
                      :src="assetUrl(r.icon)"
                      :alt="r.label"
                      width="16"
                      height="16"
                      class="pixelated shrink-0"
                    />
                    <span>{{ r.label }} ({{ r.restorePct }}%)<span v-if="rIdx < e.repairRules.length - 1"> /</span></span>
                  </span>
                </div>
              </div>
            </div>

            <!-- Per-Piece Spec Table -->
            <div class="overflow-x-auto">
              <table class="spec-table">
                <thead>
                  <tr>
                    <th scope="col">{{ isEn ? 'Piece' : 'Bagian' }}</th>
                    <th scope="col">Slot</th>
                    <th scope="col">Armor</th>
                    <th scope="col">Toughness</th>
                    <th scope="col">KB Res</th>
                    <th scope="col">{{ isEn ? 'Mobility' : 'Mobilitas' }}</th>
                    <th scope="col">{{ isEn ? 'Durability' : 'Durabilitas' }}</th>
                    <th scope="col">ID</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="p in e.pieces" :key="p.id">
                    <td>
                      <div class="flex items-center gap-2">
                        <img decoding="async" v-if="p.icon" :src="assetUrl(p.icon)" :alt="p.displayName" width="24" height="24" class="pixelated shrink-0" />
                        <span class="font-semibold text-ivory">{{ p.displayName }}</span>
                      </div>
                    </td>
                    <td class="font-mono text-[0.75rem] text-tide-mist">{{ p.slot }}</td>
                    <td class="font-mono text-amber-light">{{ p.stats.armor }}</td>
                    <td class="font-mono">{{ p.stats.toughness }}</td>
                    <td class="font-mono">{{ Math.round(p.stats.kbRes * 100) }}%</td>
                    <td class="font-mono text-[0.75rem]">{{ mobilityLabel(p.stats) }}</td>
                    <td class="font-mono">{{ p.stats.maxDurability }}</td>
                    <td class="font-mono text-[0.72rem] text-muted">{{ p.id }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Interactive Recipe Tabs -->
            <div class="grid gap-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h4 class="text-[0.9rem] font-semibold text-ivory">
                  {{ isEn ? '3×3 Crafting Recipes (Day-1 Craftable)' : 'Resep Crafting 3×3 (Siap Craft Day-1)' }}
                </h4>
                <button
                  type="button"
                  class="link-btn text-[0.78rem]"
                  @click="featuredId = e.id; scrollToShowcase()"
                >
                  {{ isEn ? 'Open in 3D Viewer ↑' : 'Buka di Preview 3D ↑' }}
                </button>
              </div>

              <div class="flex flex-wrap gap-1.5">
                <button
                  v-for="p in e.pieces"
                  :key="`rtab-${p.id}`"
                  type="button"
                  class="sel-pill"
                  :class="{ active: getActiveRecipeTab(e) === p.id }"
                  @click="setRecipeTab(e.id, p.id)"
                >
                  <img decoding="async" v-if="p.icon" :src="assetUrl(p.icon)" :alt="p.displayName" width="16" height="16" class="pixelated" />
                  <span>{{ p.slot }}</span>
                </button>
                <button
                  v-if="e.shard?.recipe"
                  type="button"
                  class="sel-pill is-shard"
                  :class="{ active: getActiveRecipeTab(e) === e.shard.id }"
                  @click="setRecipeTab(e.id, e.shard.id)"
                >
                  <img decoding="async" v-if="e.shard.icon" :src="assetUrl(e.shard.icon)" :alt="e.shard.displayName" width="16" height="16" class="pixelated" />
                  <span>{{ isEn ? 'Adv. Shard' : 'Adv. Shard' }}</span>
                </button>
              </div>

              <CraftingGrid3x3
                v-if="getActiveRecipeObj(e)"
                :recipe="getActiveRecipeObj(e).recipe"
                :result-icon="getActiveRecipeObj(e).icon"
                :result-label="getActiveRecipeObj(e).label"
                :title="getActiveRecipeObj(e).label"
              />
            </div>
          </div>
        </details>
      </div>

      <!-- Forge, Crystals & Overworld Materials -->
      <section id="forge-upgrades" class="scroll-anchor grid gap-6">
        <div>
          <h2 class="sec-heading">{{ isEn ? 'Forge Lv 0→5, Crystals & Overworld Materials' : 'Forge Lv 0→5, Crystal & Material Overworld' }}</h2>
          <p class="text-mist text-[0.9rem]">
            {{ isEn
              ? 'Total max stack per piece: Forge (+0.50A/+0.25T/+3%KB) + Abyssal Sovereign Crystal (+0.40A/+0.15T/+3%KB) + Advancement Shard (+0.35A/+0.10T). Full Metal hits exact 30.0 / 20.0 cap.'
              : 'Total bonus maksimal per bagian: Forge (+0.50A/+0.25T/+3%KB) + Crystal Abyssal Sovereign (+0.40A/+0.15T/+3%KB) + Advancement Shard (+0.35A/+0.10T). Full Metal tepat menyentuh batas 30.0 / 20.0.' }}
          </p>
        </div>

        <ChronicleFrame ornate padding-class="p-5 overflow-x-auto">
          <table class="spec-table">
            <thead>
              <tr>
                <th scope="col">Level</th>
                <th scope="col">Delta / {{ isEn ? 'Piece' : 'Bagian' }}</th>
                <th scope="col">{{ isEn ? 'Success' : 'Peluang' }}</th>
                <th scope="col">Pity</th>
                <th scope="col">{{ isEn ? 'Materials' : 'Material Wajib' }}</th>
                <th scope="col">MASTERWORK</th>
                <th scope="col">RARE</th>
                <th scope="col">UNCOMMON</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="lv in forgeLevels" :key="lv.level">
                <td class="font-mono font-semibold text-amber-light">+{{ lv.level }}</td>
                <td class="font-mono text-[0.76rem]">
                  +{{ lv.armor.toFixed(2) }}A / +{{ lv.toughness.toFixed(2) }}T<span v-if="lv.kbRes > 0"> / +{{ Math.round(lv.kbRes * 100) }}%KB</span>
                </td>
                <td class="font-mono text-[#34D399]">{{ lv.successRatePct }}%</td>
                <td class="font-mono">{{ lv.pityAfter }}×</td>
                <td class="text-[0.78rem]">
                  <span class="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span v-for="m in lv.materials" :key="m.id" class="inline-flex items-center gap-1">
                      <img decoding="async"
                        v-if="m.icon"
                        :src="assetUrl(m.icon)"
                        :alt="m.label"
                        width="16"
                        height="16"
                        class="pixelated shrink-0"
                      />
                      <span class="font-mono text-amber-light">{{ m.amount }}×</span>
                      <span>{{ m.label }}</span>
                    </span>
                  </span>
                </td>
                <td class="font-mono">${{ formatNum(vaultCosts.MASTERWORK[lv.level - 1]) }}</td>
                <td class="font-mono">${{ formatNum(vaultCosts.RARE[lv.level - 1]) }}</td>
                <td class="font-mono">${{ formatNum(vaultCosts.UNCOMMON[lv.level - 1]) }}</td>
              </tr>
            </tbody>
          </table>
        </ChronicleFrame>

        <!-- 3 Upgrade Crystals Recipes -->
        <div>
          <h3 class="font-display text-[1.1rem] font-semibold text-ivory mb-3">
            {{ isEn ? '3 Replacement Upgrade Crystals (Non-Stacking)' : '3 Upgrade Crystal (Sistem Replace, Tidak Stack)' }}
          </h3>
          <div class="grid lg:grid-cols-3 gap-4">
            <CraftingGrid3x3
              v-for="c in crystals"
              :key="c.id"
              :recipe="c.recipe"
              :result-icon="c.icon"
              :result-label="c.displayName"
              :title="`${c.displayName}${c.prerequisite ? ' → ' + c.prerequisite : ''}`"
              :compact="true"
            />
          </div>
        </div>

        <!-- 4 Custom Overworld Materials -->
        <div>
          <h3 class="font-display text-[1.1rem] font-semibold text-ivory mb-3">
            {{ isEn ? '4 Custom Overworld Materials (Zero Netherite)' : '4 Material Kustom Overworld (Tanpa Netherite)' }}
          </h3>
          <div class="grid md:grid-cols-2 gap-4">
            <CraftingGrid3x3
              v-for="m in materials"
              :key="m.id"
              :recipe="m.recipe"
              :result-icon="m.icon"
              :result-label="m.displayName"
              :title="m.displayName"
            />
          </div>
        </div>
      </section>

      <!-- Counter Triangle vs Vanilla Netherite -->
      <section>
        <h2 class="sec-heading">{{ isEn ? 'Trio Dragon Counter System vs Vanilla Netherite' : 'Peta Penyeimbang Trio Dragon vs Vanilla Netherite' }}</h2>
        <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          <ChronicleFrame v-for="ct in counterTriangle" :key="ct.id" ornate padding-class="p-4 flex flex-col gap-2">
            <div class="flex flex-wrap items-center gap-1.5 text-[0.76rem] font-semibold" :style="{ color: ct.color }">
              <span>{{ ct.winner }}</span>
              <span class="text-muted">→</span>
              <span class="text-ivory">{{ ct.loser }}</span>
            </div>
            <p class="text-[0.82rem] text-mist leading-relaxed">{{ locText(ct.summary) }}</p>
          </ChronicleFrame>
        </div>
      </section>

      <!-- Preview Sheets Gallery -->
      <section id="preview-sheets" class="scroll-anchor">
        <h2 class="sec-heading">{{ isEn ? 'Official RP v4.4.0 Visual Reference Sheets' : 'Lembar Referensi Visual Resmi RP v4.4.0' }}</h2>
        <div class="grid md:grid-cols-3 gap-4">
          <ChronicleFrame v-for="pv in previews" :key="pv.id" ornate padding-class="p-3 grid gap-2">
            <button
              type="button"
              class="preview-img-btn"
              @click="lightboxSrc = assetUrl(pv.src); lightboxTitle = locText(pv.title)"
            >
              <img decoding="async" :src="assetUrl(pv.src)" :alt="locText(pv.title)" loading="lazy" class="w-full h-48 object-cover rounded-[3px] pixelated" />
            </button>
            <div class="text-[0.8rem] font-semibold text-ivory text-center">{{ locText(pv.title) }}</div>
          </ChronicleFrame>
        </div>
      </section>
    </div>

    <!-- Lightbox -->
    <Transition name="fade-fast">
      <div
        v-if="lightboxSrc"
        class="fixed inset-0 z-[100] bg-[rgba(3,7,14,0.88)] backdrop-blur-sm flex items-center justify-center p-4"
        @click.self="lightboxSrc = ''"
      >
        <div class="max-w-5xl w-full chronicle-panel p-4 grid gap-3">
          <div class="flex items-center justify-between gap-2">
            <strong class="text-ivory text-[0.95rem]">{{ lightboxTitle }}</strong>
            <button type="button" class="btn-slate !min-h-[36px] !px-3 text-[0.8rem]" @click="lightboxSrc = ''">
              {{ isEn ? 'Close' : 'Tutup' }}
            </button>
          </div>
          <img decoding="async" :src="lightboxSrc" :alt="lightboxTitle" class="w-full max-h-[78vh] object-contain rounded-[3px] bg-[#070d17]" />
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
const { t, lang, isEn } = useI18n()
const { armorsDb } = useWikiData()
const { assetUrl } = useAssetUrl()

useHead({ title: 'Custom Armor & 3D Armory: AMORFATI Wiki' })

const meta = computed(() => armorsDb.meta)
const allEntries = computed<any[]>(() => armorsDb.entries || [])
const materials = computed<any[]>(() => armorsDb.materials || [])
const crystals = computed<any[]>(() => armorsDb.crystals || [])
const forgeLevels = computed<any[]>(() => armorsDb.forge?.levels || [])
const vaultCosts = computed<any>(() => armorsDb.forge?.vaultCosts || {})
const counterTriangle = computed<any[]>(() => armorsDb.counterTriangle || [])
const previews = computed<any[]>(() => armorsDb.previews || [])

const featuredId = ref('ignis_dragon')
const featuredEntry = computed(() => allEntries.value.find((e) => e.id === featuredId.value) || allEntries.value[0])

const query = ref('')
const selectedKind = ref('all')
const selectedRarity = ref('all')
const openIds = ref<Set<string>>(new Set(['metal', 'ignis_dragon']))
const recipeTabs = reactive<Record<string, string>>({})

const lightboxSrc = ref('')
const lightboxTitle = ref('')

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return allEntries.value.filter((e) => {
    if (selectedKind.value !== 'all' && e.kind !== selectedKind.value) return false
    if (selectedRarity.value !== 'all' && e.rarity !== selectedRarity.value) return false
    if (!q) return true
    return JSON.stringify({
      id: e.id,
      name: e.displayName,
      role: e.role,
      summary: e.summary,
      ability: e.abilityLabel,
      abilityDesc: e.abilityDesc,
      repair: e.repairRules?.map((r: any) => r.label)
    }).toLowerCase().includes(q)
  })
})

function locText(val: any): string {
  if (!val) return ''
  if (typeof val === 'string') return val
  return val[lang.value] || val.id || val.en || ''
}

function locList(val: any): string[] {
  if (!val) return []
  return val[lang.value] || val.id || val.en || []
}

function kbLabel(e: any): string {
  const base = Math.round((e.totals?.kbRes || 0) * 100)
  return e.id === 'metal' ? `${base}→100%` : `${base}%`
}

function mobilityLabel(st: any): string {
  const parts: string[] = []
  if (st.speedPct) parts.push(`SPD ${st.speedPct > 0 ? '+' : ''}${Math.round(st.speedPct * 100)}%`)
  if (st.jumpPct) parts.push(`JMP +${Math.round(st.jumpPct * 100)}%`)
  if (st.waterMoveEff) parts.push(`WTR +${st.waterMoveEff.toFixed(2)}`)
  return parts.length ? parts.join(' · ') : '—'
}

function formatNum(v: number) {
  return Number(v || 0).toLocaleString(lang.value === 'en' ? 'en-US' : 'id-ID')
}

function getActiveRecipeTab(e: any): string {
  return recipeTabs[e.id] || e.pieces?.[0]?.id || ''
}

function setRecipeTab(entryId: string, tabId: string) {
  recipeTabs[entryId] = tabId
}

function getActiveRecipeObj(e: any) {
  const tab = getActiveRecipeTab(e)
  if (e.shard && tab === e.shard.id && e.shard.recipe) {
    return { recipe: e.shard.recipe, icon: e.shard.icon, label: e.shard.displayName }
  }
  const p = (e.pieces || []).find((x: any) => x.id === tab) || e.pieces?.[0]
  if (!p?.recipe) return null
  return { recipe: p.recipe, icon: p.icon, label: p.displayName }
}

function openOne(id: string) {
  const next = new Set(openIds.value)
  next.add(id)
  openIds.value = next
}

function openAndScroll(id: string) {
  openOne(id)
}

function scrollToShowcase() {
  if (!import.meta.client) return
  document.getElementById('showcase-3d')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function expandAll() {
  openIds.value = new Set(filtered.value.map((e) => e.id))
}

function collapseAll() {
  openIds.value = new Set()
}

function resetFilters() {
  query.value = ''
  selectedKind.value = 'all'
  selectedRarity.value = 'all'
}

function onToggle(id: string, ev: Event) {
  const el = ev.target as HTMLDetailsElement
  const next = new Set(openIds.value)
  if (el.open) next.add(id)
  else next.delete(id)
  openIds.value = next
}
</script>

<style scoped>
.scroll-anchor {
  scroll-margin-top: 96px;
}
.sec-heading {
  font-family: var(--font-display);
  font-size: clamp(1.25rem, 1rem + 1vw, 1.5rem);
  font-weight: 500;
  color: var(--text-primary);
  padding-left: 14px;
  border-left: 3px solid var(--gold-primary);
  margin-bottom: 12px;
}
.sel-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 11px;
  border-radius: 6px;
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  color: var(--text-primary);
  background: var(--bg-raised);
  border: 1.5px solid color-mix(in srgb, var(--gold-primary) 26%, rgba(5, 8, 15, 0.92));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    inset 0 -2px 0 rgba(0, 0, 0, 0.44),
    0 3px 10px rgba(2, 6, 14, 0.38);
  transition: filter 150ms var(--ease-tide), border-color 150ms var(--ease-tide), color 150ms var(--ease-tide), transform 90ms var(--ease-tide), box-shadow 120ms var(--ease-tide);
}
.sel-pill:hover {
  filter: brightness(1.08);
  border-color: color-mix(in srgb, var(--gold-light) 55%, rgba(5, 8, 15, 0.9));
  color: var(--gold-bright);
}
.sel-pill:active {
  transform: translateY(1px);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.1),
    inset 0 -1px 0 rgba(0, 0, 0, 0.48),
    0 1px 3px rgba(2, 6, 14, 0.38);
}
.sel-pill:focus-visible {
  outline: 2px solid var(--gold-light);
  outline-offset: 2px;
}
.sel-pill.active {
  background: linear-gradient(180deg, rgba(212, 175, 55, 0.22), rgba(212, 175, 55, 0.1)), var(--bg-raised);
  border-color: var(--gold-light);
  color: var(--gold-bright);
}
@media (prefers-reduced-motion: reduce) {
  .sel-pill {
    transition: none;
  }
  .sel-pill:active {
    transform: none;
  }
}
.sel-pill.is-shard.active {
  background: rgba(146, 116, 200, 0.24);
  border-color: #c4b5fd;
  color: #ddd6fe;
}
.ar-chip {
  padding: 5px 10px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.22);
  background: rgba(10, 18, 30, 0.8);
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--text-secondary);
}
.ar-chip:hover {
  border-color: var(--gold-light);
  color: var(--gold-light);
}
.badge-rarity {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 3px;
  border: 1px solid;
}
.badge-warn {
  font-family: var(--font-mono);
  font-size: 0.67rem;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 3px;
  color: #fde68a;
  border: 1px solid rgba(245, 158, 11, 0.45);
  background: rgba(245, 158, 11, 0.12);
}
.badge-fire {
  font-family: var(--font-mono);
  font-size: 0.67rem;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 3px;
  color: #fdba74;
  border: 1px solid rgba(249, 115, 22, 0.45);
  background: rgba(249, 115, 22, 0.12);
}
.stat-row {
  display: grid;
  grid-template-columns: 76px 1fr 68px;
  align-items: center;
  gap: 10px;
}
.stat-name {
  font-size: 0.78rem;
  color: var(--text-secondary);
}
.stat-track {
  position: relative;
  height: 10px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.06);
  overflow: hidden;
}
.stat-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 260ms var(--ease-tide);
}
.stat-fill.is-armor {
  background: linear-gradient(90deg, #55c7d9, #72b8cc);
}
.stat-fill.is-tough {
  background: linear-gradient(90deg, #9274c8, #c4b5fd);
}
.stat-fill.is-kb {
  background: linear-gradient(90deg, #c9a24b, #fde68a);
}
.stat-marker {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  background: rgba(243, 235, 221, 0.85);
}
.stat-val {
  text-align: right;
  font-size: 0.78rem;
  color: var(--text-primary);
}
.piece-icon-strip {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 5px;
  border-radius: 4px;
  background: rgba(7, 13, 23, 0.85);
  border: 1px solid rgba(212, 175, 55, 0.22);
}
.info-box {
  padding: 12px 14px;
  border-radius: 4px;
  background: rgba(7, 13, 23, 0.74);
  border: 1px solid rgba(212, 175, 55, 0.16);
}
.info-box.is-plus {
  border-color: rgba(52, 211, 153, 0.3);
}
.info-box.is-minus {
  border-color: rgba(248, 113, 113, 0.3);
}
.info-box h4 {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--gold-light);
  margin-bottom: 6px;
}
.info-box.is-plus h4 {
  color: #6ee7b7;
}
.info-box.is-minus h4 {
  color: #fca5a5;
}
.info-box ul {
  margin: 0;
  padding-left: 16px;
  display: grid;
  gap: 4px;
  font-size: 0.8rem;
  color: var(--text-secondary);
  line-height: 1.45;
}
.spec-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.82rem;
}
.spec-table th,
.spec-table td {
  text-align: left;
  padding: 8px 10px;
  border-bottom: 1px solid rgba(212, 175, 55, 0.14);
  white-space: nowrap;
}
.spec-table th {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--gold-light);
  background: rgba(7, 13, 23, 0.65);
}
.spec-table td {
  color: var(--text-secondary);
}
.preview-img-btn {
  padding: 0;
  border: 1px solid rgba(212, 175, 55, 0.2);
  border-radius: 3px;
  overflow: hidden;
  background: #070d17;
  cursor: pointer;
}
.preview-img-btn:hover {
  border-color: var(--gold-light);
}
.link-btn {
  background: transparent;
  border: 0;
  padding: 0;
  color: var(--tide-mist);
  cursor: pointer;
  font-weight: 600;
}
.link-btn:hover {
  color: var(--gold-light);
}
.am-select {
  min-height: 44px;
  padding: 0 14px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.24);
  background: #070D17;
  color: var(--text-primary);
  font-size: 0.88rem;
  width: 100%;
}
.pixelated {
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}
</style>

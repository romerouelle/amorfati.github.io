<template>
  <div ref="updatesRootRef">
    <PageHeader
      :crumb="t('updates.crumb')"
      :title="t('updates.title')"
      :lead="t('updates.lead')"
      eyebrow="Chronicles Archive"
    />

    <div class="w-[min(1180px,calc(100%-40px))] mx-auto py-10">
      <!-- Category Filter Bar -->
      <div class="flex flex-wrap gap-2 mb-7" role="group" :aria-label="t('updates.filterAria')">
        <button
          v-for="cat in categories"
          :key="cat.id"
          type="button"
          class="filter-pill"
          :class="{ active: activeCat === cat.id }"
          :aria-pressed="activeCat === cat.id ? 'true' : 'false'"
          @click="activeCat = cat.id"
        >
          {{ t(cat.key) }}
        </button>
      </div>

      <div class="grid gap-5">
        <ChronicleFrame
          v-for="patch in filteredPatches"
          :key="patch.id"
          tag="article"
          ornate
          :accent-left="patch.featured"
        >
          <div class="flex flex-wrap items-start justify-between gap-3 mb-4">
            <div class="min-w-0">
              <h2 class="text-[1.08rem] font-semibold text-ivory leading-snug">
                {{ patch.rawTitle ? patch.rawTitle : t(patch.titleKey!) }}
              </h2>
              <div class="font-mono text-[0.76rem] text-muted mt-1">
                {{ patch.rawMeta ? patch.rawMeta : t(patch.metaKey!) }}
              </div>
            </div>
            <span class="status-dot status-ok whitespace-nowrap">
              {{ patch.rawBadge ? patch.rawBadge : t(patch.badgeKey!) }}
            </span>
          </div>

          <ul class="clean-list text-[0.91rem]">
            <template v-if="patch.rawItems">
              <li v-for="(html, i) in patch.rawItems" :key="i" v-html="fixLinks(html)" />
            </template>
            <template v-else>
              <li v-for="(item, i) in patch.items" :key="i" v-html="fixLinks(t(item.key))" />
            </template>
          </ul>
        </ChronicleFrame>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
const { baseUrl } = useAssetUrl()

useHead({ title: 'Updates & Patch Notes: AMORFATI' })

// Header entrance only; filtered patch cards stay instant to avoid opacity:0 bugs on filter change.
const updatesRootRef = ref<HTMLElement | null>(null)
useChronicleMotion(updatesRootRef)

type CatId = 'all' | 'economy' | 'combat' | 'visual' | 'bugfix'

const activeCat = ref<CatId>('all')

const categories: { id: CatId; key: string }[] = [
  { id: 'all', key: 'updates.catAll' },
  { id: 'economy', key: 'updates.catEconomy' },
  { id: 'combat', key: 'updates.catCombat' },
  { id: 'visual', key: 'updates.catVisual' },
  { id: 'bugfix', key: 'updates.catBugfix' }
]

interface PatchEntry {
  id: string
  cats: CatId[]
  featured?: boolean
  rawTitle?: string
  rawMeta?: string
  rawBadge?: string
  rawItems?: string[]
  titleKey?: string
  metaKey?: string
  badgeKey?: string
  items?: { key: string }[]
}

const patches: PatchEntry[] = [
  {
    id: 'c38',
    featured: true,
    cats: ['combat', 'economy', 'bugfix'],
    rawTitle: 'Chronicles // 38: Economy v4 Parity, 3.0M HP Dragon, Warden 60m CD, Story Mode Priority & OW/Nether Nerf',
    rawMeta: '2027-01-02 • Paper 26.3 • Economy v4 • AmorfatiCore v2027-01-02 • World Border 47k/20k',
    rawBadge: 'Staged / Restart Ready',
    rawItems: [
      '<strong>Economy v4 Parity Buff:</strong> Rasio dasar <code>/sell</code> tetap <strong>40%</strong>, sedangkan <strong>Farming 3,5×</strong> (1,40), <strong>Mob Drops 4,5×</strong> (1,80), <strong>Fishing 6,0×</strong> (2,40), dan <strong>Ore 40% × 7×</strong> (<code>buy: -1</code>) dengan proteksi anti-exploit <code>buy &gt;= 2,50 × sell</code> tersinkronisasi penuh ke EconomyShopGUI &amp; Essentials <code>worth.yml</code>.',
      '<strong>Final Boss Ender Dragon 3.000.000 HP (5 Stage):</strong> Total HP kembali ke <strong>3.000.000 HP</strong> (5 stage × <code>600.000 HP</code>; Enrage <code>&lt;=40%</code> = <code>1.200.000 HP</code>, Desperation <code>&lt;=15%</code> = <code>450.000 HP</code>). Cap hit masuk <code>1.275</code> / Solo <code>640</code> &amp; reward (<code>$1,5M</code>, <code>+100 Lv</code>, <code>120K Val</code>, <code>500K MMR</code>, <code>2× Leg + 2× Destiny Key v2</code>) utuh; The End tetap <strong>TERKUNCI</strong>.',
      '<strong>Warden 60m CD &amp; Rebalance 100k-an:</strong> Normal/Apex Warden <strong>85K–120K HP</strong> (<code>$85K–$110K</code>, <code>85K–105K MMR</code>, <code>+18 Lv</code>, CD <strong>60 menit</strong>), <em>AbyssalWardenBoss</em> <strong>65K HP</strong> (<code>$115K</code>, <code>115K MMR</code>, CD 60m), dan clear <code>ancient-city-overhaul</code> <strong>$20K–$30K</strong> (<code>Lumina Key v2 40%</code> • <code>Destiny Key v2 20%</code>, CD 60m).',
      '<strong>Push-to-Story-Mode (/em) Priority:</strong> Grind hostile di dalam <code>/em</code> <strong>UNLIMITED</strong> (<code>100%</code> MMR, <code>100%</code> Valhalla Combat XP, <code>100%</code> Vanilla XP &amp; <code>1,0×</code> clear bonus). Di luar <code>/em</code>: batas <strong>15 kill / 15 menit (900d)</strong>, <strong>25% MMR</strong>, <strong>25% Combat Skill XP</strong>, dan <strong>35% Vanilla XP</strong> (skill non-combat tetap <code>100%</code>).',
      '<strong>Overworld/Nether Nerf &amp; Mild Boss Trim:</strong> Overworld max <strong>220 HP</strong> (Zombie 48, Ravager 220), Nether <strong>1,80× base HP</strong> (min 36, <code>3,0× DMG/Ability</code>, <code>1,20× speed</code>, Brute 210), Enderman End <strong>40–75 HP</strong>, Infernal <strong>1K–10K HP</strong>, Natural Elite <strong>150–3,2K HP</strong>. Boss di-trim ringan <code>-14%</code> s/d <code>-16%</code>; seluruh reward boss non-Dragon <strong>&lt; Story Mode Endgame</strong> (<code>$400K</code> / <code>&lt;= 155K MMR</code>) &amp; 46 dungeon non-Story memakai clear bonus <strong>0,45×</strong>.',
      '<strong>Bugfix, /em Auto-Cleanup &amp; Gacha Key v2:</strong> Perbaikan BUG Mati (Java &amp; Bedrock), pembersihan otomatis BossBar &amp; Scoreboard Quest <code>/em</code> saat keluar dunia dungeon, serta seluruh drop kunci crate boss/clear/vote wajib ID <code>*_v2</code>.'
    ]
  },
  {
    id: 'c37',
    featured: false,
    cats: ['combat', 'economy', 'visual', 'bugfix'],
    rawTitle: 'Chronicles // 37: Ultra Hard, Party Raid Buff, World Border +12K/+5K, Armor 3D & Cross-Play v4.5.3',
    rawMeta: '2026-12-31 • Paper 26.3 • Java v4.5.3 & Bedrock v4.5.2 • Geyser 2.13.0 • World Border 47k/20k',
    rawBadge: 'Live Sekarang',
    rawItems: [
      '<strong>World Border Permanen (+12K / +5K):</strong> Overworld diperluas dari 35.000 menjadi <strong>47.000 blok</strong> dan Nether dari 15.000 menjadi <strong>20.000 blok</strong> secara permanen lintas restart.',
      '<strong>Ultra Hard Difficulty &amp; 4-Hit Normal Mob:</strong> Kesulitan server dinaikkan ke <strong>Ultra Hard</strong> (<code>1.35×</code> damage normal) dengan konversi <strong>100% Villager &rarr; Zombie Villager</strong> untuk trading hall. Mob normal terkalibrasi mati pada <strong>hit ke-4</strong> sesuai target, sementara Elite &amp; Infernal tetap tangguh.',
      '<strong>All-Boss Party Raid Buff &amp; MMR Share:</strong> Seluruh pertarungan boss kini memberikan buff party otomatis: <strong>+15% DMG &amp; +15% Pertahanan</strong> (1 rekan party) atau <strong>+30% DMG &amp; +30% Pertahanan</strong> (2+ rekan party) untuk semua anggota party, disertai pembagian MMR raid.',
      '<strong>Custom Armor 3D (AmorfatiArmor v4.4.0) &amp; Bugfix:</strong> 9 set armor kustom penuh (36 bagian) + 2 relic standalone (<em>Abyss Lantern Goggles</em> &amp; <em>Zephyr Strider Greaves</em>), 6 jubah beranimasi 3-segmen, halaman ensiklopedia <a href="../wiki/armors/">/wiki/armors</a> (preview 3D &amp; resep 3&times;3), perbaikan desain <em>Zephyr Strider Greaves</em> &amp; <em>Trio Dragon Armor</em>, serta fix <code>NoSuchMethodError</code> <code>Biome.getKeyOrNull</code> pada <code>InventoryCloseEvent</code>.',
      '<strong>Smart AH Global Broadcast &amp; Small Caps:</strong> Setiap listing baru dan restock gabungan di <code>/ah</code> kini diumumkan di chat global (cooldown 5 detik, tanpa nama penjual). Seluruh pengumuman &amp; pesan maintenance server juga diseragamkan ke tipografi <strong>Small Caps</strong>.',
      '<strong>Cross-Play &amp; Resource Pack (Java v4.5.3 / Bedrock v4.5.2):</strong> Upgrade <strong>Geyser 2.13.0-b1359</strong>, <strong>ViaVersion/ViaBackwards 5.13.3-SNAPSHOT</strong>, &amp; <strong>ResourcePackManager 2.5.0</strong>; perbaikan pengiriman <code>/pack</code> &amp; <code>/packs</code> pasca-<code>/login</code> AuthMe (fix tombol <em>Yes/Accept</em> Java &amp; auto-delivery Bedrock); 4 perbaikan Incendium &amp; <code>.png.mcmeta</code> (<code>46</code> Lite / <code>48</code> Full); serta perbaikan font atlas <code>&lt;= 256 px</code> bebas kotak putih <code>[]</code>.'
    ]
  },
  {
    id: 'c33',
    featured: false,
    cats: ['combat', 'visual', 'economy', 'bugfix'],
    rawTitle: 'Chronicles // 33: Custom GUI v4, Tool Trims v3.0.8, Mob Rework, Sharpness+Smite & Party MMR',
    rawMeta: '2026-12-28 • Paper 26.3 • Java & Bedrock • RP v4.0.0 • Tool Trims by JoeFly',
    rawBadge: 'Live Sekarang',
    rawItems: [
      '<strong>Custom GUI Suite v4.0.0 (176&times;224 Native Pixel-Art):</strong> 26 skin DeluxeMenus &amp; AmorfatiCore (pixel art 16-bit midnight navy &amp; double filigree emas antik, 100% bebas kotak tofu <code>[]</code> di Java), <strong>32 ikon</strong> termasuk <strong>5 model kunci crate berbeda</strong> (Wave, Amber, Echo, Lumina, Destiny), menu Warp bersih (<code>Lobby</code>, <code>Home</code> picker, <code>Back</code>), NPC <strong>Quest Master</strong> &amp; <strong>Battle Pass</strong> terhubung ke <code>battlepass_hub</code>, serta dukungan <strong>Bedrock Floodgate Forms</strong>.',
      '<strong>Tool Trims v3.0.8 (kredit <a href="https://modrinth.com/datapack/tool-trims" target="_blank" rel="noopener">JoeFly</a>):</strong> 4 Smithing Template kosmetik (<em>Linear</em>, <em>Tracks</em>, <em>Charge</em>, <em>Frost</em>) untuk 46 senjata/tool vanilla di Smithing Table dengan 11 warna material. Aktif di <strong>chunk baru maupun chunk lama</strong> lewat chest struktur natural, drop mob/boss tematik non-spawner, dan memancing (<em>Luck of the Sea</em>). Senjata kustom AMORFATI dilindungi agar modelnya tetap aman.',
      '<strong>Complete Mob Rework (109 Spec) &amp; Boss Progression:</strong> Pendekatan Damage-First dengan 20 ability unik, proteksi Anti-Cage aman klaim, Wyvern Swarm <strong>5–7 ekor/pack</strong> (maks 15 global), Ancient Blue Dragon <strong>350.000 HP</strong>, Tidebreaker Leviathan <strong>320.000 HP</strong>, Flagship Shrine <strong>350.000 HP</strong>, 50 Shrine Miniboss <strong>90k–135k HP</strong>, serta Final Boss Ender Dragon <strong>1.500.000 HP</strong> + Anti-Vanish Watchdog (The End tetap <strong>TERKUNCI</strong>).',
      '<strong>Sharpness + Smite LIVE, Party Boss MMR Share &amp; RP v4.0.0:</strong> Kombinasi legal <strong>Sharpness + Smite</strong> kini aktif penuh di Anvil, Bedrock Chest Anvil, Drag &amp; Drop, dan <code>/alchemist</code>. Ditambah pembagian MMR boss otomatis untuk anggota <code>/party</code> dalam radius 48 blok (<strong>65% killer / 35% party</strong>), pemilih multi-home klik (<code>/amorfati homegui</code>), serta <strong>Resource Pack v4.0.0</strong> (Java &amp; Bedrock, <code>3.830</code> mapping) tersinkronisasi di Wiki &amp; Google Drive.'
    ]
  },
  {
    id: 'c32',
    featured: false,
    cats: ['combat', 'economy', 'bugfix', 'visual'],
    rawTitle: 'Chronicles // 32: Chief MMR -80%, Sell 40% + Ore 7×, BUG-006, Wither Skull & Bedrock Audit',
    rawMeta: '2026-12-27 • MT 15:30 WIB • End Restored (LOCKED) • ValhallaMMO Lv.1000 • World Border 35k/15k',
    rawBadge: 'Live Sekarang',
    rawItems: [
      '<strong>Chief V+ MMR -80% &amp; BUG-006 Fix:</strong> Mulai rank <strong>Chief V (330.000+ poin)</strong> hingga Conqueror, MMR kill mob berkurang <strong>80%</strong> (batas 25 hostile mob / cooldown 10 menit tetap aktif). Prioritas MMR Legendary diperbaiki (<strong>Zelvadia 1.000 MMR</strong>, <strong>Stormrake 1.500 MMR</strong>, <strong>Blue Dragon 500k MMR</strong>).',
      '<strong>Rebalance Ekonomi 40% + Ore 7&times;:</strong> Rasio jual global diturunkan dari 70% ke <strong>40%</strong> (dihitung bersih dari baseline 100%, 0 exploit, <code>buy: -1</code> untuk ore), sinkron 100% di <code>/marketinfo</code>, <code>/checksell</code>, <code>/sell</code>, <code>/sellhand</code>, <code>/sellall</code> &amp; <code>/sellgui</code>.',
      '<strong>Drop Wither Skeleton Skull:</strong> <strong>5%</strong> (Looting 0–5), <strong>7%–13%</strong> (Looting 6–9), dan <strong>15%</strong> (Looting 10+).',
      '<strong>Audit &amp; Fix Cross-Play Bedrock + Visual:</strong> Fix double-open &amp; preview Chest Anvil Bedrock, drag/shift-click/updateInventory di <code>/enchanter</code>/<code>/tinkerer</code>/<code>/alchemist</code>, offhand Shield <strong>Hoe + Shovel + Axe</strong>, fix leak multi-jump Bedrock, carrier Ghast non-emissive (hapus siluet Phantom), &amp; skala Armor 3D <code>0.565</code>.',
      '<strong>The End Restored (TETAP TERKUNCI):</strong> Dragon Fight State dipulihkan (awalnya 3.000.000 HP, lalu disetel ke <strong>1.500.000 HP</strong> pada Complete Mob Rework Chronicles // 33; kebal Peerless kecuali senjata admin), akses tetap terkunci penuh.',
      '<strong>Sharpness + Smite (Sekarang LIVE di Chronicles // 33):</strong> Koeksistensi legal <strong>Sharpness + Smite</strong> yang disiapkan pada C32 kini sudah aktif penuh di Anvil, Bedrock Chest Anvil, Drag &amp; Drop, dan <code>/alchemist</code>.'
    ]
  },
  {
    id: 'c30',
    cats: ['economy', 'combat', 'visual', 'bugfix'],
    titleKey: 'updates.pC30Title',
    metaKey: 'updates.pC30Meta',
    badgeKey: 'updates.badgeLiveNow',
    items: [
      { key: 'updates.pC30Li1Html' },
      { key: 'updates.pC30Li2Html' },
      { key: 'updates.pC30Li3Html' },
      { key: 'updates.pC30Li4Html' }
    ]
  },
  {
    id: 'c29',
    cats: ['economy', 'combat', 'visual', 'bugfix'],
    titleKey: 'updates.pC29Title',
    metaKey: 'updates.pC29Meta',
    badgeKey: 'updates.badgeLiveNow',
    items: [
      { key: 'updates.pC29Li1Html' },
      { key: 'updates.pC29Li2Html' },
      { key: 'updates.pC29Li3Html' },
      { key: 'updates.pC29Li4Html' }
    ]
  },
  {
    id: 'c28',
    cats: ['economy', 'combat', 'visual', 'bugfix'],
    titleKey: 'updates.pC28Title',
    metaKey: 'updates.pC28Meta',
    badgeKey: 'updates.badgeLiveNow',
    items: [
      { key: 'updates.pC28Li1Html' },
      { key: 'updates.pC28Li2Html' },
      { key: 'updates.pC28Li3Html' },
      { key: 'updates.pC28Li4Html' }
    ]
  },
  {
    id: 'c25',
    cats: ['economy', 'combat', 'visual', 'bugfix'],
    titleKey: 'updates.pC25Title',
    metaKey: 'updates.pC25Meta',
    badgeKey: 'updates.badgeLiveNow',
    items: [
      { key: 'updates.pC25Li1Html' },
      { key: 'updates.pC25Li2Html' },
      { key: 'updates.pC25Li3Html' },
      { key: 'updates.pC25Li4Html' }
    ]
  },
  {
    id: 'c24',
    cats: ['economy', 'combat', 'visual', 'bugfix'],
    titleKey: 'updates.pC24Title',
    metaKey: 'updates.pC24Meta',
    badgeKey: 'updates.badgeLiveNow',
    items: [
      { key: 'updates.pC24Li1Html' },
      { key: 'updates.pC24Li2Html' },
      { key: 'updates.pC24Li3Html' },
      { key: 'updates.pC24Li4Html' }
    ]
  },
  {
    id: 'c23',
    cats: ['economy', 'combat', 'visual', 'bugfix'],
    titleKey: 'updates.pC23Title',
    metaKey: 'updates.pC23Meta',
    badgeKey: 'updates.badgeLiveNow',
    items: [
      { key: 'updates.pC23Li1Html' },
      { key: 'updates.pC23Li2Html' },
      { key: 'updates.pC23Li3Html' },
      { key: 'updates.pC23Li4Html' }
    ]
  },
  {
    id: 'c21',
    cats: ['combat', 'bugfix'],
    titleKey: 'updates.pC21Title',
    metaKey: 'updates.pC21Meta',
    badgeKey: 'updates.badgeLiveNow',
    items: [
      { key: 'updates.pC21Li1Html' },
      { key: 'updates.pC21Li2Html' },
      { key: 'updates.pC21Li3Html' },
      { key: 'updates.pC21Li4Html' }
    ]
  },
  {
    id: 'c20',
    cats: ['economy', 'combat', 'bugfix'],
    titleKey: 'updates.pC20Title',
    metaKey: 'updates.pC20Meta',
    badgeKey: 'updates.badgeLiveNow',
    items: [
      { key: 'updates.pC20Li1Html' },
      { key: 'updates.pC20Li2Html' },
      { key: 'updates.pC20Li3Html' },
      { key: 'updates.pC20Li4Html' }
    ]
  },
  {
    id: 'c19',
    cats: ['economy', 'combat', 'bugfix'],
    titleKey: 'updates.pC19Title',
    metaKey: 'updates.pC19Meta',
    badgeKey: 'updates.badgeLiveNow',
    items: [
      { key: 'updates.pC19Li1Html' },
      { key: 'updates.pC19Li2Html' },
      { key: 'updates.pC19Li3Html' }
    ]
  },
  {
    id: 'c17',
    cats: ['economy', 'combat', 'visual', 'bugfix'],
    titleKey: 'updates.p0Title',
    metaKey: 'updates.p0Meta',
    badgeKey: 'updates.badgeLiveNow',
    items: [
      { key: 'updates.p0Li1Html' },
      { key: 'updates.p0Li2Html' },
      { key: 'updates.p0Li3Html' },
      { key: 'updates.p0Li4Html' }
    ]
  },
  {
    id: 'c15',
    cats: ['economy', 'combat', 'bugfix'],
    titleKey: 'updates.p1Title',
    metaKey: 'updates.p1Meta',
    badgeKey: 'updates.badgeLiveNow',
    items: [
      { key: 'updates.p1Li1Html' },
      { key: 'updates.p1Li2Html' },
      { key: 'updates.p1Li3Html' }
    ]
  },
  {
    id: 'c15m',
    cats: ['economy', 'visual', 'bugfix'],
    titleKey: 'updates.p2Title',
    metaKey: 'updates.p2Meta',
    badgeKey: 'updates.badgeLiveNow',
    items: [
      { key: 'updates.p2Li1Html' },
      { key: 'updates.p2Li2Html' },
      { key: 'updates.p2Li3Html' },
      { key: 'updates.p2Li4Html' }
    ]
  },
  {
    id: 'c14',
    cats: ['visual', 'bugfix'],
    titleKey: 'updates.p3Title',
    metaKey: 'updates.p3Meta',
    badgeKey: 'updates.badgeLive',
    items: [
      { key: 'updates.p3Li1Html' },
      { key: 'updates.p3Li2Html' }
    ]
  },
  {
    id: 'c13',
    cats: ['economy', 'combat', 'bugfix'],
    titleKey: 'updates.p4Title',
    metaKey: 'updates.p4Meta',
    badgeKey: 'updates.badgeAvailable',
    items: [
      { key: 'updates.p4Li1Html' },
      { key: 'updates.p4Li2' }
    ]
  },
  {
    id: 'c11',
    cats: ['visual', 'combat', 'bugfix'],
    titleKey: 'updates.p5Title',
    metaKey: 'updates.p5Meta',
    badgeKey: 'updates.badgeAvailable',
    items: [
      { key: 'updates.p5Li1' },
      { key: 'updates.p5Li2Html' }
    ]
  }
]

const filteredPatches = computed(() =>
  activeCat.value === 'all'
    ? patches
    : patches.filter((p) => p.cats.includes(activeCat.value))
)

function fixLinks(html: string): string {
  return html.replace(/href="\.\.\/wiki\//g, `href="${baseUrl.value}/wiki/`)
}
</script>

<style scoped>
.filter-pill {
  min-height: 44px;
  padding: 0 18px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.22);
  background: rgba(10, 18, 30, 0.82);
  color: var(--text-secondary);
  font-size: 0.86rem;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 160ms var(--ease-tide), color 160ms var(--ease-tide), background-color 160ms var(--ease-tide);
}
.filter-pill:hover {
  border-color: rgba(212, 175, 55, 0.48);
  color: var(--text-primary);
}
.filter-pill.active {
  border-color: var(--gold-primary);
  background: rgba(212, 175, 55, 0.14);
  color: var(--gold-light);
}
</style>

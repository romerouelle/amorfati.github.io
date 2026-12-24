#!/usr/bin/env node
/**
 * AMORFATI Enchantment Master Database Generator (Read-Only Verified Audit)
 * Parses live server extracts & exact-size-matched datapack JSONs into:
 *   - wiki/enchantments/data/enchantments-db.json
 *   - wiki/enchantments/data/enchantments-db.js
 *
 * ZERO server modifications. ZERO fabricated enchantments.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WIKI_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.join(WIKI_DIR, 'enchantments', 'data');
const EXTRACT_DIR = 'C:\\Users\\ASUS\\.gemini\\antigravity\\brain\\cdf83cb3-74d7-4b96-b30f-54481d469d37\\scratch\\ench_audit_extract';

function readText(p) {
  return fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '');
}
function readJson(p) {
  return JSON.parse(readText(p));
}
function stripTags(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, '')
    .replace(/&[0-9a-fk-or]/gi, '')
    .replace(/§[0-9a-fk-or]/gi, '')
    .replace(/%lv_roman%|%lv_number%/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}
function titleCaseId(s) {
  return String(s || '')
    .replace(/^.*:/, '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
function toRoman(n) {
  const num = Number(n) || 1;
  const map = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let rem = num;
  let out = '';
  for (const [v, sym] of map) {
    while (rem >= v) { out += sym; rem -= v; }
  }
  return out || 'I';
}
function humanizeTrigger(raw, lang) {
  const mapEn = {
    attack: 'On Melee Hit',
    take_damage: 'On Taking Damage',
    low_health: 'When Dropping Below 30% HP',
    passive: 'Passive (While Equipped/Held)',
    projectile_hit: 'On Projectile Hit',
    shoot: 'On Firing Projectile',
    kill: 'On Killing a Mob/Player',
    block_break: 'On Breaking a Block',
    block_drop: 'On Block Drop',
    block_place: 'On Placing a Block',
    start_mining: 'On Starting to Mine',
    right_click: 'On Right-Click',
    shield_block: 'On Shield Block',
    fish: 'On Fishing Catch',
    fish_bite: 'On Fish Bite',
    sneak: 'On Sneaking',
    sneak_hold: 'While Holding Sneak',
    sprint: 'On Starting Sprint',
    consume: 'On Eating Food',
    land: 'On Landing',
    trample: 'When Stepping on Farmland/Eggs',
    death: 'On Death',
    respawn: 'On Respawn',
    totem: 'On Totem of Undying Save',
    item_damage: 'When Item Takes Durability Damage',
    item_swap: 'On Swapping to Item',
    xp_pickup: 'On Picking Up XP Orb',
    targeted: 'When Targeted by a Hostile Mob',
    firework_boost: 'On Firework Boost (Elytra)'
  };
  const mapId = {
    attack: 'Saat Serangan Melee',
    take_damage: 'Saat Menerima Damage',
    low_health: 'Saat HP Turun di Bawah 30%',
    passive: 'Pasif (Saat Dipakai/Dipegang)',
    projectile_hit: 'Saat Proyektil Mengenai Target',
    shoot: 'Saat Menembakkan Proyektil',
    kill: 'Saat Membunuh Mob/Pemain',
    block_break: 'Saat Menghancurkan Blok',
    block_drop: 'Saat Blok Menjatuhkan Item',
    block_place: 'Saat Memasang Blok',
    start_mining: 'Saat Mulai Menambang',
    right_click: 'Saat Klik Kanan',
    shield_block: 'Saat Menahan Serangan (Shield)',
    fish: 'Saat Mendapatkan Ikan',
    fish_bite: 'Saat Kail Digigit Ikan',
    sneak: 'Saat Sneak',
    sneak_hold: 'Saat Menahan Sneak',
    sprint: 'Saat Mulai Sprint',
    consume: 'Saat Memakan Makanan',
    land: 'Saat Mendarat',
    trample: 'Saat Menginjak Lahan/Telur',
    death: 'Saat Mati',
    respawn: 'Saat Respawn',
    totem: 'Saat Diselamatkan Totem of Undying',
    item_damage: 'Saat Durability Item Berkurang',
    item_swap: 'Saat Mengganti ke Item Ini',
    xp_pickup: 'Saat Mengambil Orb XP',
    targeted: 'Saat Ditarget Mob Hostile',
    firework_boost: 'Saat Boost Firework (Elytra)'
  };
  const dict = lang === 'en' ? mapEn : mapId;
  const parts = String(raw || '').split(',').map((x) => x.trim()).filter(Boolean);
  if (!parts.length) return lang === 'en' ? 'Active / Special' : 'Aktif / Khusus';
  return parts.map((p) => dict[p] || titleCaseId(p)).join(' / ');
}

function normEquipCat(itemsStr, catHint = '') {
  const s = `${itemsStr} ${catHint}`.toLowerCase();
  if (s.includes('fishing') || s.includes('rod')) return 'fishing';
  if (s.includes('elytra') || s.includes('harness')) return 'special';
  if (s.includes('bow') || s.includes('crossbow') || s.includes('ranged')) return 'ranged';
  if (s.includes('sword') || s.includes('axe') || s.includes('mace') || s.includes('trident') || s.includes('spear') || s.includes('weapon') || s.includes('sharp_weapon') || s.includes('melee') || s.includes('combat')) {
    if (s.includes('pickaxe') || s.includes('shovel') || s.includes('hoe')) return 'tool';
    return 'weapon';
  }
  if (s.includes('helmet') || s.includes('chest') || s.includes('leg') || s.includes('boot') || s.includes('armor') || s.includes('head') || s.includes('feet') || s.includes('shield')) return 'armor';
  if (s.includes('pickaxe') || s.includes('shovel') || s.includes('hoe') || s.includes('tool')) return 'tool';
  return 'special';
}

function parseInlineList(val) {
  if (!val) return [];
  const t = val.trim();
  if (t.startsWith('[') && t.endsWith(']')) {
    return t.slice(1, -1).split(',').map((x) => x.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
  }
  return [t.replace(/^["']|["']$/g, '')].filter(Boolean);
}

function parseSeYaml(id, raw) {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  let name = titleCaseId(id);
  const descLines = [];
  let category = '';
  let maxLevel = 1;
  let items = [];
  let slots = [];
  let conflicts = [];
  let weight = null;
  let anvilCost = null;
  const sources = { table: false, villager: false, loot: false, mob: false, treasure: false, curse: false };
  const triggers = [];
  let cooldown = '';
  let section = '';
  let sub = '';

  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    if (/^\s*#/.test(ln) || !ln.trim()) continue;
    if (/^name:\s*(.+)$/.test(ln)) {
      name = stripTags(RegExp.$1.trim().replace(/^["']|["']$/g, ''));
      section = '';
      continue;
    }
    if (/^description:\s*$/.test(ln)) { section = 'description'; continue; }
    if (/^category:\s*(.+)$/.test(ln)) { category = RegExp.$1.trim(); section = ''; continue; }
    if (/^enchantment:\s*$/.test(ln)) { section = 'enchantment'; sub = ''; continue; }
    if (/^sources:\s*$/.test(ln)) { section = 'sources'; sub = ''; continue; }
    if (/^effects:\s*$/.test(ln)) { section = 'effects'; sub = ''; continue; }
    if (/^[a-zA-Z0-9_-]+:/.test(ln)) { section = ''; continue; }

    if (section === 'description' && /^\s*-\s*(.+)$/.test(ln)) {
      descLines.push(stripTags(RegExp.$1.trim().replace(/^["']|["']$/g, '')));
    } else if (section === 'enchantment') {
      if (/^  max-level:\s*(\d+)/.test(ln)) maxLevel = Number(RegExp.$1);
      else if (/^  weight:\s*(\d+)/.test(ln)) weight = Number(RegExp.$1);
      else if (/^  anvil-cost:\s*(\d+)/.test(ln)) anvilCost = Number(RegExp.$1);
      else if (/^  items:\s*(.+)$/.test(ln)) items = parseInlineList(RegExp.$1);
      else if (/^  items:\s*$/.test(ln)) sub = 'items';
      else if (/^  slots:\s*(.+)$/.test(ln)) slots = parseInlineList(RegExp.$1);
      else if (/^  conflicts:\s*(.+)$/.test(ln)) conflicts = parseInlineList(RegExp.$1);
      else if (/^  conflicts:\s*$/.test(ln)) sub = 'conflicts';
      else if (/^    -\s*(.+)$/.test(ln)) {
        const v = RegExp.$1.trim().replace(/^["']|["']$/g, '');
        if (sub === 'items') items.push(v);
        else if (sub === 'conflicts') conflicts.push(v);
      } else if (/^  [a-z-]+:/.test(ln)) sub = '';
    } else if (section === 'sources') {
      if (/^  enchanting-table:\s*(true|false)/.test(ln)) sources.table = RegExp.$1 === 'true';
      else if (/^  villager-trades:\s*(true|false)/.test(ln)) sources.villager = RegExp.$1 === 'true';
      else if (/^  loot:\s*(true|false)/.test(ln)) sources.loot = RegExp.$1 === 'true';
      else if (/^  mob-equipment:\s*(true|false)/.test(ln)) sources.mob = RegExp.$1 === 'true';
      else if (/^  treasure:\s*(true|false)/.test(ln)) sources.treasure = RegExp.$1 === 'true';
      else if (/^  curse:\s*(true|false)/.test(ln)) sources.curse = RegExp.$1 === 'true';
    } else if (section === 'effects') {
      if (/^\s*(?:-\s*)?trigger:\s*(.+)$/.test(ln)) triggers.push(RegExp.$1.trim());
      else if (/^\s*(?:-\s*)?triggers:\s*(.+)$/.test(ln)) triggers.push(...parseInlineList(RegExp.$1));
      else if (/^\s*cooldown:\s*(.+)$/.test(ln) && !cooldown) cooldown = RegExp.$1.trim().replace(/^["']|["']$/g, '');
    }
  }

  const desc = descLines.join(' ').replace(/\{=\s*([^}]+)\}/g, '$1').trim();
  const hasLevelVar = raw.includes('effects:') && /\blevel\b/.test(raw.slice(raw.indexOf('effects:')));
  return { id, name, desc, category, maxLevel, items, slots, conflicts, weight, anvilCost, sources, triggers: [...new Set(triggers)], cooldown, hasLevelVar };
}

function fmtSeSources(src, disabled, lang) {
  if (disabled) return lang === 'en' ? 'Disabled (blocked in Anvil & loot)' : 'Dinonaktifkan (diblokir di Anvil & loot)';
  const out = [];
  if (src.table) out.push(lang === 'en' ? 'Enchanting Table' : 'Meja Enchant');
  if (src.villager) out.push(lang === 'en' ? 'Librarian Trade (35%)' : 'Trade Librarian (35%)');
  if (src.loot) out.push(lang === 'en' ? 'Chest Loot (30%)' : 'Loot Chest (30%)');
  if (src.mob) out.push(lang === 'en' ? 'Mob Equipment' : 'Equipment Mob');
  out.push('/enchanter');
  return out.join(', ');
}

const SE_DISABLED = new Set([
  'ascend', 'blastoff', 'critical', 'detonate', 'explosive', 'homing',
  'jetpack', 'skyward', 'slipstream', 'soulbound', 'teleport', 'thanos'
]);

const SE_DISABLE_REASON = {
  ascend: { id: 'Dapat melesat ke udara secara bebas dengan klik kanan (risiko anti-cheat).', en: 'Allows instant vertical launch on right-click (anti-cheat risk).' },
  blastoff: { id: 'Melontarkan pemain ke udara saat HP rendah dan terkena hit (memicu konflik gerak).', en: 'Launches players skyward when hit at low HP (movement conflict).' },
  critical: { id: 'Mengubah semua pukulan menjadi critical hit (+25% damage permanen tanpa syarat).', en: 'Turns every hit into an unconditional critical strike.' },
  detonate: { id: 'Ledakan panah berisiko grief dan beban performa server.', en: 'Explosive arrow impacts pose grief and server load risks.' },
  explosive: { id: 'Ledakan saat sneak berpotensi spam/lag.', en: 'Sneak-triggered explosion carries spam and lag risk.' },
  homing: { id: 'Auto-aim panah merusak keseimbangan PvP.', en: 'Auto-aim homing arrows break PvP balance.' },
  jetpack: { id: 'Terbang bebas seperti /fly dengan menahan sneak (risiko anti-cheat).', en: 'Allows free upward flight by holding sneak (anti-cheat risk).' },
  skyward: { id: 'Boost roket Elytra ekstra (Elytra dibatasi di server).', en: 'Extra Elytra firework boost (Elytra is restricted server-wide).' },
  slipstream: { id: 'Melaju dengan Elytra tanpa roket (Elytra dibatasi di server).', en: 'Rocketless Elytra boost while sneaking (Elytra is restricted server-wide).' },
  soulbound: { id: 'Server sudah menggunakan /keepinv dan PayForDeath.', en: 'Server already uses /keepinv and PayForDeath.' },
  teleport: { id: 'Teleport pedang berisiko menembus claim dan batas arena PvP.', en: 'Right-click sword blink risks bypassing claims and PvP arena walls.' },
  thanos: { id: 'Peluang memangkas 50% darah lawan atau boss dalam satu pukulan.', en: 'Chance to halve target or boss health in a single hit.' }
};

// Indonesian translation helper for short SuperEnchants descriptions (keeps exact mechanics)
const SE_ID_DESC = {
  abiding: 'Membuat item tidak dapat rusak (unbreakable).',
  adrenaline: 'Memberikan damage lebih besar saat darah berada di 2 hati atau kurang.',
  aftershock: 'Serangan smash memicu gelombang kejut kedua setelah jeda singkat.',
  airwalker: 'Memungkinkan pemain terbang saat berada di dimensi The End.',
  anchor: 'Meningkatkan ketahanan terhadap knockback.',
  angler: 'Memberikan XP vanilla lebih banyak saat memancing.',
  aquabound: 'Bernapas di air dan berenang lebih cepat saat memegang trident.',
  archer: 'Meningkatkan damage serangan panah.',
  arrowstorm: 'Menjatuhkan hujan panah ke arah lawan setelah mengenai target.',
  ascend: 'Melesat tinggi ke langit saat klik kanan.',
  autoreel: 'Menarik kail secara otomatis saat ikan menggigit.',
  autosmelt: 'Langsung melebur ore yang ditambang menjadi ingot.',
  backstabber: 'Damage ekstra pada serangan pertama saat keluar dari pertarungan.',
  bait: 'Peluang memperoleh hasil pancingan ganda.',
  berserk: 'Memberikan efek Strength saat menerima damage.',
  blastoff: 'Peluang terlontar ke udara saat HP rendah dan terkena serangan.',
  bleed: 'Menyebabkan target terkena efek pendarahan (damage berkala).',
  blindness: 'Membutakan target sesaat ketika terkena pukulan.',
  bloodlust: 'Memberikan Strength, Regeneration, dan Speed saat membunuh pemain.',
  bloodpact: 'Trade-off Volatile: meningkatkan kekuatan serangan dengan pengorbanan HP/pertahanan.',
  bounding: 'Memberikan Jump Boost sesaat ketika mulai berlari (sprint).',
  cavalier: 'Tunggangannya mendapat efek Speed sesuai level saat dikendarai.',
  chain_lightning: 'Peluang petir menyambar target lain di dekat musuh (10 + 5×level%).',
  concussion: 'Membuat target kehilangan orientasi akibat pukulan berat.',
  confusion: 'Memberikan efek pusing/bingung (Nausea) pada target.',
  consume: 'Memulihkan setengah bar lapar setiap 5 detik.',
  coward: 'Peluang mendapat efek Speed ketika menerima serangan.',
  critical: 'Mengubah seluruh pukulan menjadi critical hit.',
  cubism: 'Memberikan damage lebih besar ke mob berbentuk kubus (Slime, Magma Cube).',
  dash: 'Meluncur cepat menjauh dari lawan saat klik kanan.',
  decapitation: 'Peluang kecil menjatuhkan kepala pemain saat terbunuh.',
  deflecting: 'Peluang panah memantul kembali dari armor.',
  detonate: 'Membuat panah meledak ketika mengenai target atau blok.',
  disarm: 'Peluang menjatuhkan/melucuti senjata lawan.',
  dismantle: 'Peluang merusak durability armor lawan lebih cepat.',
  dodge: 'Peluang menghindari serangan masuk sepenuhnya.',
  doublestrike: 'Peluang menghasilkan dua kali lipat damage pada serangan.',
  dragonhunter: 'Memberikan damage lebih besar ke Ender Dragon.',
  enderaura: 'Meningkatkan jumlah Ender Pearl yang dijatuhkan Enderman.',
  enlightened: 'Memberikan XP tambahan saat menambang ore.',
  entangle: 'Memperlambat target secara drastis saat terkena panah.',
  eruption: 'Memicu ledakan kecil di lokasi musuh yang baru dibunuh.',
  excavator: 'Menambang area 3×3 (hingga 5×5 dan 7×7 di level tinggi).',
  executioner: 'Damage tambahan (+10×level%) pada target berdarah rendah.',
  explosive: 'Memicu ledakan di sekitar kaki saat menekan sneak.',
  famine: 'Memberikan efek Hunger ke lawan saat dipukul.',
  farmer: 'Menanam ulang benih otomatis saat memanen tanaman.',
  feast: 'Peluang mencuri hunger point dari lawan saat menyerang.',
  featherweight: 'Trade-off Volatile: gerak lebih ringan dengan pengurangan ketahanan.',
  flippers: 'Meningkatkan kecepatan berenang di air.',
  fortify: 'Memberikan efek Resistance saat menerima serangan.',
  fortress: 'Memberikan Absorption saat berhasil menangkis dengan shield.',
  freeze: 'Membekukan pergerakan target sesaat saat terkena pukulan.',
  frostbite: 'Memperlambat target saat terkena serangan.',
  glass_cannon: 'Trade-off Volatile: damage jauh lebih tinggi namun HP berkurang.',
  gravity: 'Menarik musuh ke arahmu dengan klik kanan.',
  greenstride: 'Mencegah terinjaknya lahan pertanian dan telur penyu.',
  growth: 'Menambahkan Max HP permanen saat dipakai.',
  harvester: 'Peluang mendapatkan hasil panen tanaman lebih banyak.',
  headshot: 'Memberikan damage tambahan saat panah mengenai kepala.',
  healthsteal: 'Menyerap HP dari target saat menyerang.',
  heavy: 'Menambah Max HP (+4 + 2×level) namun memperlambat kecepatan gerak.',
  hellhunter: 'Damage ekstra terhadap mob di dimensi Nether.',
  homing: 'Panah otomatis melengkung menuju target terdekat.',
  hook: 'Menarik entitas mendekat saat menggulung pancing.',
  hunters_mark: 'Menandai target selama 6 detik untuk bonus damage lanjutan.',
  ignite: 'Membakar target ketika terkena serangan panah.',
  inflame: 'Membakar mob atau pemain di sekitarmu dengan klik kanan.',
  ironclad: 'Meningkatkan atribut Armor Toughness.',
  janitor: 'Hasil tambang/blok langsung masuk ke inventory pemain.',
  jetpack: 'Terbang ke atas seperti jetpack dengan menahan sneak.',
  last_stand: 'Memberi buff penyelamatan saat serangan menurunkan HP di bawah 30%.',
  lavawalker: 'Memungkinkan berjalan di atas lava dengan membekukan permukaannya.',
  leap: 'Meningkatkan tinggi lompatan pemain.',
  lifeline: 'Menyelamatkan pemain dari serangan mematikan dengan sisa setengah hati.',
  lightning: 'Menyambar petir saat memukul entitas atau klik kanan.',
  lightweight: 'Bergerak lebih cepat namun Max HP berkurang.',
  magnet: 'Menarik item di sekitar pemain secara otomatis.',
  martyrdom: 'Meledak saat mati untuk melukai penyerang.',
  mason: 'Memberikan efek Haste sesaat setelah memasang blok.',
  missile: 'Mengubah tembakan panah menjadi proyektil bola api.',
  momentum: 'Setiap serangan penuh menambah bonus damage beruntun (+0.5 + 0.5×level).',
  nightowl: 'Memberikan damage lebih tinggi saat malam hari.',
  ninja: 'Memberikan damage lebih besar saat menyerang sambil sneak.',
  nourished: 'Memakan makanan memicu efek Regeneration singkat.',
  overload: 'Memberikan hati Absorption secara pasif saat dipakai.',
  packleader: 'Membunuh target memanggil serigala tempur selama 15 detik.',
  phalanx: 'Saat sneak memegang spear, mengurangi damage masuk (10 + 10×level%).',
  pogo: 'Memantul seperti slime block saat mendarat dari ketinggian.',
  predator: 'Membuat target yang dipukul bercahaya (Glowing) sesaat.',
  quick_draw: 'Mengganti ke senjata ini memberikan bonus Speed sesaat.',
  quickstep: 'Meluncur mundur otomatis saat terkena serangan musuh.',
  rampage: 'Membunuh beruntun memberikan lonjakan buff tempur makin kuat.',
  rampart: 'Menangkis dengan shield memunculkan dinding batu pelindung sementara.',
  rebirth: 'Respawn dengan efek Strength dan Regeneration.',
  recoil: 'Trade-off Volatile: pukulan mace amat kuat dengan efek recoil balik.',
  rejuvenation: 'Memulihkan darah (Regeneration) secara pasif saat chestplate dipakai.',
  resilience: 'Peluang mengabaikan damage saat HP berada di 2 hati atau kurang.',
  retaliation: 'Memantulkan sebagian damage balik ke penyerang saat menangkis dengan shield.',
  shatter: 'Peluang (10×level%) memecahkan stone/deepslate lebih cepat.',
  shockwave: 'Mengirim gelombang dorong ke pemain di sekitar saat klik kanan.',
  siphon: 'Memulihkan HP saat mengambil orb XP.',
  skewer: 'Menyerang sambil sprint menambah (+1 + level) damage dan Slowness II.',
  skullcrusher: 'Memberikan damage lebih tinggi terhadap Skeleton.',
  skyward: 'Firework memberi dorongan terbang ekstra saat memakai Elytra.',
  slaughter: 'Memberikan damage lebih besar ke mob pasif.',
  slipstream: 'Sneak saat gliding Elytra memberi hentakan kecepatan.',
  soulbound: 'Menyimpan item tetap di inventory saat mati.',
  speed: 'Meningkatkan kecepatan gerak pemain.',
  spiritlink: 'Memberikan hati Absorption saat membunuh target.',
  spotlight: 'Memberikan Night Vision agar dapat melihat di tempat gelap.',
  stalker: 'Menghilang sesaat dan mendapat Speed setelah membunuh target.',
  stealth: 'Mob hostile mengabaikanmu saat berjalan sambil sneak.',
  swapper: 'Menukar posisi dengan target saat memukul.',
  teleport: 'Klik kanan dengan pedang untuk teleportasi ke depan.',
  tempest: 'Menyambar petir di lokasi musuh yang dibunuh.',
  thanos: 'Peluang memangkas 50% darah lawan dalam satu serangan.',
  tiller: 'Mencangkul area tanah lebih luas dalam satu klik kanan.',
  timber: 'Menebang seluruh batang pohon secara instan.',
  undertow: 'Trident yang dilempar menarik target ke arahmu.',
  undying: 'Memberikan buff tambahan ketika diselamatkan Totem of Undying.',
  updraft: 'Peluang melontarkan penyerang ke udara saat terkena pukulan.',
  vampiric: 'Menyerap HP dari target yang terkena panah.',
  vanish: 'Peluang menjadi tidak terlihat (Invisibility) saat menerima serangan.',
  veinminer: 'Menambang seluruh urat ore sekaligus dalam satu kali pecah.',
  venom: 'Meracuni target dengan Poison saat menyerang.',
  warlord: 'Memberikan hati Absorption setelah mendapatkan kill.',
  weaken: 'Peluang memberi efek Weakness kepada target.',
  windrunner: 'Memberikan efek Speed sesaat ketika mulai berlari (sprint).',
  withering: 'Peluang memberi efek Wither kepada lawan saat menyerang.',
  xpboost: 'Meningkatkan perolehan XP saat membunuh mob atau pemain.'
};

// ES live translations & concise ID/EN effect notes
function parseEsConfig(cfgText) {
  const out = {};
  const lines = cfgText.replace(/\r\n/g, '\n').split('\n');
  let inCfg = false;
  let cur = null;
  let subList = '';
  for (const raw of lines) {
    if (/^enchantment_configuration:\s*$/.test(raw)) { inCfg = true; continue; }
    if (inCfg && /^[a-zA-Z0-9_]+:/.test(raw) && !raw.startsWith(' ')) { break; }
    if (!inCfg) continue;
    if (/^  ([a-z0-9_]+):\s*$/.test(raw)) {
      const key = RegExp.$1;
      cur = {
        key, enabled: true, maxLevel: 1, maxLevelTable: 1, weight: 0,
        name: titleCaseId(key), description: '', bookOnly: false, tradeEnabled: true,
        isTreasure: false, compatible: [], incompatCustom: [], incompatVanilla: []
      };
      out[key] = cur;
      subList = '';
      continue;
    }
    if (!cur) continue;
    if (/^    enabled:\s*(true|false)/.test(raw)) cur.enabled = RegExp.$1 === 'true';
    else if (/^    max_level:\s*(\d+)/.test(raw)) cur.maxLevel = Number(RegExp.$1);
    else if (/^    max_level_table:\s*(\d+)/.test(raw)) cur.maxLevelTable = Number(RegExp.$1);
    else if (/^    weight:\s*(\d+)/.test(raw)) cur.weight = Number(RegExp.$1);
    else if (/^    book_only:\s*(true|false)/.test(raw)) cur.bookOnly = RegExp.$1 === 'true';
    else if (/^    trade_enabled:\s*(true|false)/.test(raw)) cur.tradeEnabled = RegExp.$1 === 'true';
    else if (/^    is_treasure:\s*(true|false)/.test(raw)) cur.isTreasure = RegExp.$1 === 'true';
    else if (/^    enchant_name:\s*(.+)$/.test(raw)) {
      const v = RegExp.$1.replace(/\s+#.*$/, '').trim().replace(/^["']|["']$/g, '');
      cur.name = stripTags(v);
    } else if (/^    description:\s*(.+)$/.test(raw)) {
      const v = RegExp.$1.replace(/\s+#.*$/, '').trim().replace(/^["']|["']$/g, '');
      cur.description = stripTags(v).replace(/^>\s*/, '').trim();
    } else if (/^    compatible_with:\s*$/.test(raw)) subList = 'compatible';
    else if (/^    incompatible_custom_enchantments:\s*$/.test(raw)) subList = 'incompatCustom';
    else if (/^    incompatible_vanilla_enchantments:\s*$/.test(raw)) subList = 'incompatVanilla';
    else if (/^      -\s*(.+)$/.test(raw) && subList) {
      cur[subList].push(RegExp.$1.replace(/\s+#.*$/, '').trim().replace(/^["']|["']$/g, ''));
    } else if (/^    [a-z_]+:/.test(raw)) subList = '';
  }
  return out;
}

function parseEsValhallaConfig(txt) {
  const out = [];
  const lines = txt.replace(/\r\n/g, '\n').split('\n');
  let cur = null;
  let sub = '';
  for (const raw of lines) {
    if (/^  ([a-z0-9_]+):\s*$/.test(raw)) {
      cur = { key: RegExp.$1, id: 0, name: '', desc: '', enabled: true, maxLevel: 3, weight: 20, compatible: [], stats: {} };
      out.push(cur);
      sub = '';
      continue;
    }
    if (!cur) continue;
    if (/^    id:\s*(\d+)/.test(raw)) cur.id = Number(RegExp.$1);
    else if (/^    enchant_name:\s*(.+)$/.test(raw)) cur.name = stripTags(RegExp.$1.trim().replace(/^["']|["']$/g, ''));
    else if (/^    description:\s*(.+)$/.test(raw)) cur.desc = stripTags(RegExp.$1.trim().replace(/^["']|["']$/g, '')).replace(/^>\s*/, '');
    else if (/^    enabled:\s*(true|false)/.test(raw)) cur.enabled = RegExp.$1 === 'true';
    else if (/^    max_level:\s*(\d+)/.test(raw)) cur.maxLevel = Number(RegExp.$1);
    else if (/^    weight:\s*(\d+)/.test(raw)) cur.weight = Number(RegExp.$1);
    else if (/^    compatible_with:\s*$/.test(raw)) sub = 'compat';
    else if (/^    stats:\s*$/.test(raw)) sub = 'stats';
    else if (/^      -\s*(.+)$/.test(raw) && sub === 'compat') cur.compatible.push(RegExp.$1.trim());
  }
  return out;
}

function esTriggerFromMeta(meta, lang) {
  if (!meta) return lang === 'en' ? 'Passive / Event' : 'Pasif / Event';
  const s = `${meta.pkg} ${meta.implements}`.toLowerCase();
  const out = [];
  if (s.includes('on_attacked') || s.includes('triggeronattacked')) out.push(lang === 'en' ? 'When Attacked' : 'Saat Diserang');
  else if (s.includes('on_attack') || s.includes('triggeronattack')) out.push(lang === 'en' ? 'On Attack Hit' : 'Saat Menyerang');
  if (s.includes('on_block_break') || s.includes('blockbreak')) out.push(lang === 'en' ? 'On Block Break' : 'Saat Memecahkan Blok');
  if (s.includes('on_damaged') || s.includes('damaged')) out.push(lang === 'en' ? 'On Taking Damage' : 'Saat Menerima Damage');
  if (s.includes('on_death') || s.includes('death')) out.push(lang === 'en' ? 'On Kill / Death' : 'Saat Kill / Mati');
  if (s.includes('on_fishing') || s.includes('fishing')) out.push(lang === 'en' ? 'On Fishing' : 'Saat Memancing');
  if (s.includes('on_heal') || s.includes('regained')) out.push(lang === 'en' ? 'On Health Regen' : 'Saat Memulihkan HP');
  if (s.includes('on_interact') || s.includes('interact')) out.push(lang === 'en' ? 'On Right-Click / Interact' : 'Saat Klik Kanan / Interaksi');
  if (s.includes('on_item_damage') || s.includes('itemdamage')) out.push(lang === 'en' ? 'On Item Durability Loss' : 'Saat Durability Berkurang');
  if (s.includes('on_potion') || s.includes('potioneffect')) out.push(lang === 'en' ? 'On Potion Effect' : 'Saat Efek Potion Aktif');
  if (s.includes('on_shoot') || s.includes('projectile')) out.push(lang === 'en' ? 'On Shooting Projectile' : 'Saat Menembakkan Proyektil');
  if (s.includes('regular_interval')) out.push(lang === 'en' ? 'Passive Interval (Equipped)' : 'Interval Pasif (Dipakai)');
  return out.length ? [...new Set(out)].join(' / ') : (lang === 'en' ? 'Passive / Special' : 'Pasif / Khusus');
}

const ES_ID_DESC = {
  aoe_arrows: 'Panah menghasilkan damage area (splash) saat mengenai entitas.',
  auto_replant: 'Menanam ulang benih secara otomatis saat memanen tanaman matang.',
  beheading: 'Memberikan peluang menjatuhkan kepala mob atau pemain saat terbunuh.',
  blinding: 'Peluang membutakan target (Blindness) saat menyerang.',
  block_reach: 'Menambah jangkauan interaksi dan penempatan blok.',
  chemical_shield: 'Melindungi dari efek potion negatif yang dilemparkan.',
  crushing: 'Memberikan bonus damage terhadap target ber-armor berat.',
  curse_berserk: 'Pact: meningkatkan damage saat HP rendah dengan risiko ekstra.',
  curse_brittle: 'Kutukan: durability item berkurang jauh lebih cepat.',
  curse_heavy: 'Kutukan: memperlambat kecepatan gerak pemain saat dipakai.',
  curse_hunger: 'Kutukan: meningkatkan konsumsi lapar saat digunakan.',
  damage_reduction: 'Mengurangi damage masuk secara persentase saat armor dipakai.',
  excavation: 'Menambang area ekstra (konfigurasi live maks Lv.1 = 2 blok vertikal; tahan sneak untuk mematikan).',
  exploding: 'Memicu ledakan api di lokasi target yang dibunuh (berbeda dari SE Explosive).',
  fire_resistance: 'Memberikan efek tahan api (Fire Resistance) saat dipakai.',
  flight: 'Memungkinkan terbang bebas di mode survival (DINONAKTIFKAN karena duplikat SE Jetpack).',
  grappling: 'Menarik pemain atau entitas saat menggunakan pancing/grappling.',
  ground_stomping: 'Mendarat dari ketinggian memicu gelombang kejut ke sekitar.',
  haste: 'Memberikan efek Haste pasif saat item dipakai atau dipegang.',
  illuminated: 'Memasang obor otomatis dengan klik kanan pada area gelap.',
  jump_boost: 'Memberikan efek Jump Boost pasif saat dipakai.',
  kinship: 'Memulihkan durability tool saat menambang blok yang sesuai materialnya.',
  lava_walker: 'Mengubah lava menjadi obsidian sementara saat berjalan di atasnya.',
  lightning: 'Peluang menyambar petir ke target saat menyerang.',
  luck: 'Memberikan efek Luck pasif untuk peluang loot lebih baik.',
  metabolism: 'Memperlambat penurunan hunger dan memulihkan saturasi.',
  nausea: 'Peluang memberi efek pusing (Nausea) ke lawan saat memukul.',
  night_vision: 'Memberikan Night Vision pasif selama helm dipakai.',
  perforating: 'Memberikan bonus damage terhadap target ber-armor ringan atau tanpa armor.',
  poisoning: 'Peluang memberi efek Poison saat menyerang.',
  potion_potency_buff: 'Meningkatkan kekuatan (amplifier) efek potion yang diterima.',
  pulling: 'Panah menarik target mendekat ke arah penembak.',
  rapid_shot: 'Menembakkan beberapa panah cepat berturut-turut.',
  reinforced_plating: 'Menambah nilai Armor ekstra saat dipakai.',
  rejuvenation: 'Memulihkan durability item secara perlahan seiring waktu.',
  sapping: 'Meningkatkan perolehan XP saat membunuh mob.',
  scale: 'Pact: mengecilkan ukuran tubuh pemain saat dipakai.',
  scale2: 'Pact: memperbesar ukuran tubuh pemain saat dipakai.',
  shield_downer: 'Peluang lebih besar menonaktifkan shield lawan lebih lama.',
  shielding: 'Memberikan pengurangan damage atau efek pelindung saat menangkis.',
  shockwave: 'Mendorong mundur musuh di sekitar saat terkena serangan.',
  slowness: 'Peluang memperlambat gerak target saat menyerang.',
  soulbound: 'Menjaga item tetap di inventory saat mati (DINONAKTIFKAN karena duplikat SE Soulbound).',
  speed_boost: 'Memberikan efek Speed pasif saat dipakai.',
  steady: 'Meningkatkan ketahanan terhadap knockback.',
  step_height: 'Memungkinkan melangkah naik blok 1 tinggi tanpa melompat.',
  strength: 'Memberikan efek Strength pasif saat dipakai.',
  stunning: 'Peluang membuat target berhenti/terkejut sesaat saat dipukul.',
  sunforged: 'Melebur hasil tambang secara otomatis saat memecahkan blok.',
  telekinesis: 'Hasil blok dan drop langsung masuk ke inventory pemain.',
  toxic: 'Mengurangi efisiensi penyembuhan (healing) pada target yang terkena hit.',
  tree_feller: 'Menebang satu pohon utuh sekaligus saat memotong batang bawah.',
  trident_sharpness: 'Menambah damage dasar lemparan dan tusukan Trident.',
  vampiric: 'Menyerap 5%–10% damage menjadi HP (maks 2 HP/hit) dan memulihkan HP+lapar saat kill.',
  vigorous: 'Menambahkan Max HP ekstra saat armor dipakai.',
  vitality: 'Meningkatkan efektivitas semua pemulihan HP yang diterima.',
  water_breathing: 'Memberikan efek bernapas di dalam air secara pasif.',
  weakening: 'Peluang memberikan efek Weakness kepada lawan saat menyerang.',
  withering: 'Peluang memberikan efek Wither kepada lawan saat menyerang.',
  brewing: 'Meningkatkan kecepatan meracik potion (50%–100%) dan kualitas potion (20%–50%).',
  smithing: 'Meningkatkan kualitas hasil tempaan Smithing ValhallaMMO sebesar 20–50 poin.',
  bleeding: 'Meningkatkan damage pendarahan sebesar 1–2 poin dengan peluang 10%.',
  reach: 'Menambah jangkauan serangan melee sebesar 0.5–1.5 blok.',
  dodge: 'Menambah peluang menghindar dari serangan (Dodge) sebesar 5%–15%.'
};

const VANILLA_ENCHANTS = [
  // Sword & Melee
  { id: 'sharpness', name: 'Sharpness', cat: 'weapon', sub: 'Sword / Axe', max: 5, items: 'Sword, Axe', conflict: 'Smite, Bane of Arthropods, Density, Breach', descEn: 'Increases melee attack damage against all targets.', descId: 'Meningkatkan damage serangan melee terhadap semua target.', effEn: '+0.5 + 0.5×level bonus melee damage (Java).', effId: 'Bonus +0.5 + 0.5×level damage melee (Java).', trig: 'On Melee Hit', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'smite', name: 'Smite', cat: 'weapon', sub: 'Sword / Axe / Mace', max: 5, items: 'Sword, Axe, Mace', conflict: 'Sharpness, Bane of Arthropods, Density, Breach', descEn: 'Increases damage against undead mobs.', descId: 'Meningkatkan damage terhadap mob undead.', effEn: '+2.5×level bonus damage vs undead.', effId: 'Bonus +2.5×level damage terhadap undead.', trig: 'On Melee Hit', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'bane_of_arthropods', name: 'Bane of Arthropods', cat: 'weapon', sub: 'Sword / Axe / Mace', max: 5, items: 'Sword, Axe, Mace', conflict: 'Sharpness, Smite, Density, Breach', descEn: 'Increases damage and applies Slowness IV to arthropods.', descId: 'Meningkatkan damage dan memberi Slowness IV pada serangga/arthropoda.', effEn: '+2.5×level damage vs spiders, silverfish, bees, endermites.', effId: 'Bonus +2.5×level damage vs laba-laba, silverfish, lebah, endermite.', trig: 'On Melee Hit', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'fire_aspect', name: 'Fire Aspect', cat: 'weapon', sub: 'Sword / Mace', max: 2, items: 'Sword, Mace', conflict: 'Stellarity Daybroken / Infernal Infusion / Soul Harvest', descEn: 'Sets targets on fire on melee hit.', descId: 'Membakar target saat terkena pukulan melee.', effEn: 'Ignites target for 4×level seconds.', effId: 'Membakar target selama 4×level detik.', trig: 'On Melee Hit', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'knockback', name: 'Knockback', cat: 'weapon', sub: 'Sword', max: 2, items: 'Sword', conflict: 'None', descEn: 'Increases melee knockback distance.', descId: 'Meningkatkan jarak lemparan (knockback) serangan.', effEn: '+3 blocks knockback impulse per level.', effId: 'Tambahan dorongan knockback sekitar +3 blok per level.', trig: 'On Melee Hit', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'looting', name: 'Looting', cat: 'weapon', sub: 'Sword', max: 3, items: 'Sword', conflict: 'None', descEn: 'Increases mob loot drops and rare drop chances.', descId: 'Meningkatkan jumlah dan peluang drop langka dari mob.', effEn: '+level max drops and +level% rare drop chance.', effId: 'Menambah maks drop (+level) dan peluang drop langka (+level%).', trig: 'On Mob Kill', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'sweeping_edge', name: 'Sweeping Edge', cat: 'weapon', sub: 'Sword', max: 3, items: 'Sword', conflict: 'None', descEn: 'Increases sweep attack AoE damage (Java Edition).', descId: 'Meningkatkan damage serangan sapuan area (Java Edition).', effEn: 'Sweep ratio increases to level/(level+1) of base hit.', effId: 'Rasio damage sapuan naik ke level/(level+1) dari hit dasar.', trig: 'On Sweep Attack', obtain: 'Table, Anvil, Villager, Loot', valhalla: true, noteEn: 'Java-specific sweep mechanic; Bedrock lacks vanilla sweep attacks.', noteId: 'Mekanik sapuan khusus Java; Bedrock tidak memiliki sweep attack vanilla.' },
  // Mace
  { id: 'density', name: 'Density', cat: 'weapon', sub: 'Mace', max: 5, items: 'Mace', conflict: 'Breach, Smite, Bane of Arthropods', descEn: 'Boosts Mace smash damage per block fallen.', descId: 'Meningkatkan damage smash Mace per blok jatuh.', effEn: '+0.5×level extra damage per block fallen.', effId: 'Bonus +0.5×level damage per blok jatuh.', trig: 'On Mace Smash', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'breach', name: 'Breach', cat: 'weapon', sub: 'Mace', max: 4, items: 'Mace', conflict: 'Density, Smite, Bane of Arthropods', descEn: 'Reduces effectiveness of the target’s armor.', descId: 'Mengurangi efektivitas armor lawan saat menyerang.', effEn: 'Bypasses 15%×level of armor mitigation.', effId: 'Menembus 15%×level pengurangan damage armor.', trig: 'On Melee Hit', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'wind_burst', name: 'Wind Burst', cat: 'weapon', sub: 'Mace', max: 3, items: 'Mace', conflict: 'None', descEn: 'Launches the attacker upward after a Mace smash.', descId: 'Melontarkan penyerang ke atas setelah smash Mace berhasil.', effEn: 'Creates upward wind burst scaling with level.', effId: 'Memicu hentakan angin vertikal sesuai level.', trig: 'On Mace Smash', obtain: 'Trial Chambers Ominous Vault', valhalla: true },
  // Spear (26.3 / 1.21.11)
  { id: 'lunge', name: 'Lunge', cat: 'weapon', sub: 'Spear (26.3)', max: 3, items: 'Spear', conflict: 'None', descEn: 'Grants a forward lunge dash impulse when jabbing with a Spear.', descId: 'Memberikan dorongan dash ke depan saat menyerang dengan Spear.', effEn: 'Forward momentum surge scaling with level I–III (consumes hunger/durability per vanilla 1.21.11+/26.3).', effId: 'Lonjakan momentum ke depan skala level I–III (mengikuti mekanik vanilla 1.21.11+/26.3).', trig: 'On Spear Jab', obtain: 'Table, Anvil, Villager, Loot', valhalla: false, statusOverride: 'NOT TESTED', noteEn: 'Verified present in live Paper 26.3 / EliteMobs vanilla enchantment registry; not live-tested in combat this session.', noteId: 'Terverifikasi ada di registry vanilla Paper 26.3 / EliteMobs; belum diuji langsung dalam combat sesi ini.' },
  // Bow
  { id: 'power', name: 'Power', cat: 'ranged', sub: 'Bow', max: 5, items: 'Bow', conflict: 'None', descEn: 'Increases arrow damage.', descId: 'Meningkatkan damage anak panah.', effEn: '+25%×(level+1) rounded bonus arrow damage.', effId: 'Bonus damage panah +25%×(level+1) dibulatkan.', trig: 'On Arrow Hit', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'punch', name: 'Punch', cat: 'ranged', sub: 'Bow', max: 2, items: 'Bow', conflict: 'None', descEn: 'Increases arrow knockback.', descId: 'Meningkatkan knockback dari anak panah.', effEn: 'Extra horizontal knockback per level.', effId: 'Tambahan dorongan knockback horizontal per level.', trig: 'On Arrow Hit', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'flame', name: 'Flame', cat: 'ranged', sub: 'Bow', max: 1, items: 'Bow', conflict: 'Stellarity Daybroken / Infernal Infusion / Soul Harvest', descEn: 'Shoots flaming arrows that ignite targets.', descId: 'Menembakkan panah api yang membakar target.', effEn: 'Sets hit target on fire for 5 seconds.', effId: 'Membakar target selama 5 detik saat terkena panah.', trig: 'On Arrow Hit', obtain: 'Table, Anvil, Villager, Loot', valhalla: false },
  { id: 'infinity', name: 'Infinity', cat: 'ranged', sub: 'Bow', max: 1, items: 'Bow', conflict: 'Mending', descEn: 'Shooting regular arrows consumes no arrow ammo.', descId: 'Menembakkan panah biasa tanpa menghabiskan stok panah.', effEn: 'Requires at least 1 regular arrow in inventory.', effId: 'Membutuhkan minimal 1 panah biasa di inventory.', trig: 'On Bow Shoot', obtain: 'Table, Anvil, Villager, Loot', valhalla: false },
  // Crossbow
  { id: 'multishot', name: 'Multishot', cat: 'ranged', sub: 'Crossbow', max: 1, items: 'Crossbow', conflict: 'Piercing', descEn: 'Fires 3 arrows or fireworks in a spread for 1 ammo.', descId: 'Menembakkan 3 proyektil sekaligus hanya memakai 1 amunisi.', effEn: 'Spawns 2 extra side projectiles at ±10° spread.', effId: 'Memunculkan 2 proyektil tambahan di sudut ±10°.', trig: 'On Crossbow Shoot', obtain: 'Table, Anvil, Villager, Loot', valhalla: false },
  { id: 'piercing', name: 'Piercing', cat: 'ranged', sub: 'Crossbow', max: 4, items: 'Crossbow', conflict: 'Multishot', descEn: 'Arrows pierce through entities and shields.', descId: 'Panah menembus entitas dan perisai (shield).', effEn: 'Pierces through level+1 targets.', effId: 'Menembus hingga level+1 target.', trig: 'On Arrow Hit', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'quick_charge', name: 'Quick Charge', cat: 'ranged', sub: 'Crossbow', max: 3, items: 'Crossbow', conflict: 'None', descEn: 'Reduces crossbow loading time.', descId: 'Mempercepat waktu pengisian crossbow.', effEn: '−0.25s load time per level (ValhallaMMO caps total at Lv.V to prevent reload lock).', effId: '−0.25 detik waktu isi per level (ValhallaMMO membatasi maks Lv.V agar reload tidak macet).', trig: 'On Crossbow Load', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  // Trident
  { id: 'impaling', name: 'Impaling', cat: 'weapon', sub: 'Trident', max: 5, items: 'Trident', conflict: 'None', descEn: 'Deals extra damage to aquatic mobs (or wet targets on Bedrock).', descId: 'Damage ekstra terhadap mob air (atau target basah di Bedrock).', effEn: '+2.5×level bonus damage.', effId: 'Bonus damage +2.5×level.', trig: 'On Trident Hit', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'loyalty', name: 'Loyalty', cat: 'weapon', sub: 'Trident', max: 3, items: 'Trident', conflict: 'Riptide, Stellarity Mighty Wind', descEn: 'Thrown trident automatically returns to the owner.', descId: 'Trident yang dilempar kembali otomatis ke pemain.', effEn: 'Faster return velocity at higher levels.', effId: 'Kecepatan kembali makin tinggi tiap level.', trig: 'After Trident Lands', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'channeling', name: 'Channeling', cat: 'weapon', sub: 'Trident', max: 1, items: 'Trident', conflict: 'Riptide, Stellarity Mighty Wind', descEn: 'Strikes lightning during thunderstorms.', descId: 'Menyambar petir saat cuaca badai petir (thunderstorm).', effEn: 'Summons lightning on open-sky hit during thunder.', effId: 'Memanggil petir pada target di ruang terbuka saat badai.', trig: 'On Thrown Trident Hit', obtain: 'Table, Anvil, Villager, Loot', valhalla: false },
  { id: 'riptide', name: 'Riptide', cat: 'weapon', sub: 'Trident', max: 3, items: 'Trident', conflict: 'Loyalty, Channeling, Stellarity Mighty Wind', descEn: 'Propels the player forward in water or rain.', descId: 'Melontarkan pemain saat di dalam air atau hujan.', effEn: 'High-speed lunge burst scaling with level.', effId: 'Lonjakan gerak berkecepatan tinggi sesuai level.', trig: 'On Release in Water/Rain', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  // Armor
  { id: 'protection', name: 'Protection', cat: 'armor', sub: 'Armor (All)', max: 4, items: 'Helmet, Chestplate, Leggings, Boots', conflict: 'Fire/Blast/Projectile Protection', descEn: 'Reduces most types of incoming damage.', descId: 'Mengurangi sebagian besar jenis damage masuk.', effEn: '+1 EPF per level (4% mitigation per level up to 80% cap).', effId: '+1 EPF per level (reduksi 4% per level, batas 80%).', trig: 'On Taking Damage', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'fire_protection', name: 'Fire Protection', cat: 'armor', sub: 'Armor (All)', max: 4, items: 'Helmet, Chestplate, Leggings, Boots', conflict: 'Protection, Blast/Projectile Protection', descEn: 'Reduces fire damage and burn duration.', descId: 'Mengurangi damage api dan durasi terbakar.', effEn: '+2 fire EPF per level and −15% burn duration/level.', effId: '+2 EPF api per level dan −15% durasi terbakar/level.', trig: 'On Fire/Lava Damage', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'blast_protection', name: 'Blast Protection', cat: 'armor', sub: 'Armor (All)', max: 4, items: 'Helmet, Chestplate, Leggings, Boots', conflict: 'Protection, Fire/Projectile Protection', descEn: 'Reduces explosion damage and blast knockback.', descId: 'Mengurangi damage ledakan serta knockback ledakan.', effEn: '+2 blast EPF per level and −15% blast knockback/level.', effId: '+2 EPF ledakan per level dan −15% knockback/level.', trig: 'On Explosion Damage', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'projectile_protection', name: 'Projectile Protection', cat: 'armor', sub: 'Armor (All)', max: 4, items: 'Helmet, Chestplate, Leggings, Boots', conflict: 'Protection, Fire/Blast Protection', descEn: 'Reduces projectile damage.', descId: 'Mengurangi damage proyektil (panah, trident, fireball).', effEn: '+2 projectile EPF per level.', effId: '+2 EPF proyektil per level.', trig: 'On Projectile Damage', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'thorns', name: 'Thorns', cat: 'armor', sub: 'Armor (All)', max: 3, items: 'Helmet, Chestplate, Leggings, Boots', conflict: 'None', descEn: 'Chance to reflect damage back at attackers.', descId: 'Peluang memantulkan damage ke penyerang.', effEn: '15%×level chance to deal 1–4 damage (costs extra durability).', effId: 'Peluang 15%×level memberi 1–4 damage balik (durability lebih boros).', trig: 'On Taking Damage', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'respiration', name: 'Respiration', cat: 'armor', sub: 'Helmet', max: 3, items: 'Helmet, Turtle Shell', conflict: 'None', descEn: 'Extends underwater breathing time and water visibility.', descId: 'Memperpanjang napas di dalam air dan jarak pandang.', effEn: '+15s oxygen per level.', effId: '+15 detik oksigen per level.', trig: 'Passive Underwater', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'aqua_affinity', name: 'Aqua Affinity', cat: 'armor', sub: 'Helmet', max: 1, items: 'Helmet, Turtle Shell', conflict: 'None', descEn: 'Removes underwater mining speed penalty.', descId: 'Menghilangkan penalti kecepatan menambang di dalam air.', effEn: 'Normal mining speed underwater (while standing).', effId: 'Kecepatan menambang normal di air (saat berpijak).', trig: 'Passive Mining Underwater', obtain: 'Table, Anvil, Villager, Loot', valhalla: false },
  { id: 'swift_sneak', name: 'Swift Sneak', cat: 'armor', sub: 'Leggings', max: 3, items: 'Leggings', conflict: 'None', descEn: 'Increases movement speed while sneaking.', descId: 'Meningkatkan kecepatan berjalan saat sneak.', effEn: '+15% sneak speed per level (up to 75% walk speed).', effId: '+15% kecepatan sneak per level (hingga 75% jalan normal).', trig: 'Passive While Sneaking', obtain: 'Ancient City Chest Loot', valhalla: true },
  { id: 'feather_falling', name: 'Feather Falling', cat: 'armor', sub: 'Boots', max: 4, items: 'Boots', conflict: 'None', descEn: 'Reduces fall damage and Ender Pearl landing damage.', descId: 'Mengurangi fall damage dan damage teleport Ender Pearl.', effEn: '+3 fall EPF per level (up to 80% cap).', effId: '+3 EPF jatuh per level (batas 80%).', trig: 'On Fall Damage', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'depth_strider', name: 'Depth Strider', cat: 'armor', sub: 'Boots', max: 3, items: 'Boots', conflict: 'Frost Walker', descEn: 'Increases underwater movement speed.', descId: 'Meningkatkan kecepatan gerak di dalam air.', effEn: 'Removes 1/3 water drag per level (full speed at Lv.III).', effId: 'Menghapus 1/3 hambatan air per level (penuh di Lv.III).', trig: 'Passive Underwater', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'frost_walker', name: 'Frost Walker', cat: 'armor', sub: 'Boots', max: 2, items: 'Boots', conflict: 'Depth Strider', descEn: 'Freezes water beneath you into frosted ice and prevents magma burn.', descId: 'Membekukan air di bawah kaki menjadi frosted ice & kebal blok magma.', effEn: 'Creates frosted ice radius 2+level blocks.', effId: 'Membekukan air dalam radius 2+level blok.', trig: 'On Moving Near Water', obtain: 'Treasure Loot / Villager', valhalla: true },
  { id: 'soul_speed', name: 'Soul Speed', cat: 'armor', sub: 'Boots', max: 3, items: 'Boots', conflict: 'Stellarity Dune Speed', descEn: 'Increases speed on Soul Sand and Soul Soil.', descId: 'Meningkatkan kecepatan lari di atas Soul Sand dan Soul Soil.', effEn: '+(30% + 10.5%×level) speed on soul blocks.', effId: 'Bonus +(30% + 10.5%×level) kecepatan di blok jiwa.', trig: 'On Walking on Soul Blocks', obtain: 'Bastion Loot / Piglin Barter', valhalla: true },
  // Tools & Fishing
  { id: 'efficiency', name: 'Efficiency', cat: 'tool', sub: 'Tools', max: 5, items: 'Pickaxe, Shovel, Axe, Hoe, Shears', conflict: 'None', descEn: 'Increases block mining speed.', descId: 'Meningkatkan kecepatan menghancurkan blok.', effEn: '+(level² + 1) mining speed bonus.', effId: 'Bonus kecepatan tambang +(level² + 1).', trig: 'On Mining Block', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'fortune', name: 'Fortune', cat: 'tool', sub: 'Tools', max: 3, items: 'Pickaxe, Shovel, Axe, Hoe', conflict: 'Silk Touch', descEn: 'Increases block drop quantities.', descId: 'Meningkatkan jumlah hasil drop ore/blok.', effEn: 'Multiplies drops up to level+1 multiplier.', effId: 'Mengalikan drop hingga batas level+1.', trig: 'On Breaking Block', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'silk_touch', name: 'Silk Touch', cat: 'tool', sub: 'Tools', max: 1, items: 'Pickaxe, Shovel, Axe, Hoe, Shears', conflict: 'Fortune', descEn: 'Drops mined blocks intact instead of raw resources.', descId: 'Menjatuhkan blok asli secara utuh (mis. Ore, Glass).', effEn: 'Preserves block form on break.', effId: 'Mempertahankan bentuk asli blok saat dipecahkan.', trig: 'On Breaking Block', obtain: 'Table, Anvil, Villager, Loot', valhalla: false },
  { id: 'lure', name: 'Lure', cat: 'fishing', sub: 'Fishing Rod', max: 3, items: 'Fishing Rod', conflict: 'None', descEn: 'Reduces waiting time before a fish bites.', descId: 'Mempercepat waktu tunggu hingga ikan menggigit.', effEn: '−5s max wait time per level.', effId: '−5 detik waktu tunggu maksimum per level.', trig: 'On Fishing Cast', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'luck_of_the_sea', name: 'Luck of the Sea', cat: 'fishing', sub: 'Fishing Rod', max: 3, items: 'Fishing Rod', conflict: 'None', descEn: 'Increases treasure catch chance and reduces junk.', descId: 'Meningkatkan peluang harta karun dan mengurangi sampah pancingan.', effEn: '+~2.1% treasure chance per level.', effId: 'Sekitar +2.1% peluang treasure per level.', trig: 'On Fishing Catch', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  // Universal & Curses
  { id: 'unbreaking', name: 'Unbreaking', cat: 'tool', sub: 'Universal / Shield', max: 3, items: 'All Durable Gear & Shields', conflict: 'None', descEn: 'Chance to ignore durability damage when used.', descId: 'Peluang mencegah durability berkurang saat digunakan.', effEn: '100/(level+1)% chance to consume durability (different formula on armor).', effId: 'Peluang 100/(level+1)% memakai durability (beda rumus untuk armor).', trig: 'On Durability Loss', obtain: 'Table, Anvil, Villager, Loot', valhalla: true },
  { id: 'mending', name: 'Mending', cat: 'tool', sub: 'Universal / Shield', max: 1, items: 'All Durable Gear & Shields', conflict: 'Infinity, DnT Photosynthesis', descEn: 'Repairs equipped item using collected XP orbs.', descId: 'Memperbaiki item yang dipakai menggunakan orb XP.', effEn: 'Restores 2 durability per 1 XP point.', effId: 'Memulihkan 2 durability untuk tiap 1 poin XP.', trig: 'On XP Orb Pickup', obtain: 'Treasure Loot / Villager', valhalla: false },
  { id: 'binding_curse', name: 'Curse of Binding', cat: 'armor', sub: 'Curse (Armor)', max: 1, items: 'Wearable Armor, Elytra, Pumpkins/Heads', conflict: 'None', descEn: 'Prevents removing the cursed armor until death or break.', descId: 'Mencegah armor dilepas hingga hancur atau pemain mati.', effEn: 'Locks item in armor slot in Survival.', effId: 'Mengunci item di slot armor pada mode Survival.', trig: 'Passive Equipped', obtain: 'Treasure Loot / Villager', valhalla: false },
  { id: 'vanishing_curse', name: 'Curse of Vanishing', cat: 'special', sub: 'Curse (Universal)', max: 1, items: 'All Durable Gear & Shields', conflict: 'None', descEn: 'Destroys the item on death if dropped.', descId: 'Menghancurkan item secara permanen saat pemain mati jika terjatuh.', effEn: 'Item vanishes instead of dropping on death (note: /keepinv prevents dropping).', effId: 'Item lenyap alih-alih jatuh saat mati (catatan: /keepinv mencegah drop).', trig: 'On Death Drop', obtain: 'Treasure Loot / Villager', valhalla: false }
];

// Parse EliteMobs custom enchants
const EM_DESCRIPTIONS = {
  critical_strikes: {
    en: 'Increases critical hit chance across equipped gear (10% × total level).',
    id: 'Meningkatkan peluang critical hit dari total level gear yang dipakai (10% × level).',
    trigEn: 'On Attack (sum_equipped_levels)', trigId: 'Saat Menyerang (sum_equipped_levels)'
  },
  drilling: {
    en: 'Breaks extra surrounding blocks in cross/plane/depth shapes (sneak to disable).',
    id: 'Menambang blok sekitar dalam pola silang/bidang/dalam (tahan sneak untuk menonaktifkan).',
    trigEn: 'On Block Break (mainhand)', trigId: 'Saat Memecahkan Blok (mainhand)'
  },
  earthquake: {
    en: 'Triggers a ground shockwave on landing (2-minute cooldown). Conflicts with Plasma Boots.',
    id: 'Memicu gelombang gempa saat mendarat (cooldown 2 menit). Konflik dengan Plasma Boots.',
    trigEn: 'On Landing (armor)', trigId: 'Saat Mendarat (armor)'
  },
  flamethrower: {
    en: 'Projects a stream of flames forward (3-minute cooldown).',
    id: 'Menyemburkan semprotan api ke depan (cooldown 3 menit).',
    trigEn: 'On Right-Click (mainhand)', trigId: 'Saat Klik Kanan (mainhand)'
  },
  grappling_hook: {
    en: 'Pulls player or entity along hook trajectory on EliteMobs gear.',
    id: 'Menarik pemain atau entitas mengikuti arah kail khusus gear EliteMobs.',
    trigEn: 'On Use / Fish', trigId: 'Saat Dipakai / Memancing'
  },
  hunter: {
    en: 'Increases Elite mob spawn bonus around the wearer (+5% per level).',
    id: 'Meningkatkan bonus spawn mob Elite di sekitar pemakai (+5% per level).',
    trigEn: 'Passive Equipped (sum_equipped_levels)', trigId: 'Pasif Saat Dipakai (sum_equipped_levels)'
  },
  ice_breaker: {
    en: 'Clears extra adjacent ice blocks in one break.',
    id: 'Memecahkan blok es di sekitar sekaligus.',
    trigEn: 'On Block Break (mainhand)', trigId: 'Saat Memecahkan Blok (mainhand)'
  },
  lightning: {
    en: 'Small chance (level² / 1000) to strike Elite targets with lightning + AoE (2-min CD).',
    id: 'Peluang kecil (level² / 1000) menyambar petir AoE ke mob Elite (CD 2 menit).',
    trigEn: 'On Attack vs Elite (mainhand)', trigId: 'Saat Menyerang Mob Elite (mainhand)'
  },
  loud_strikes: {
    en: 'Increases threat generation against Elite bosses (level / 3 bonus).',
    id: 'Meningkatkan threat/aggro terhadap boss Elite (bonus level / 3).',
    trigEn: 'On Attack (sum_equipped_levels)', trigId: 'Saat Menyerang (sum_equipped_levels)'
  },
  meteor_shower: {
    en: 'Single-use consumable scroll enchantment raining meteors around the player (~10s).',
    id: 'Enchant sekali pakai yang memanggil hujan meteor di sekitar pemain (~10 detik).',
    trigEn: 'On Right-Click (consumed)', trigId: 'Saat Klik Kanan (habis pakai)'
  },
  plasma_boots: {
    en: 'Launches radial plasma projectile rings on landing (2-min CD). Conflicts with Earthquake & Railboots.',
    id: 'Meluncurkan cincin proyektil plasma saat mendarat (CD 2 menit). Konflik dengan Earthquake & Railboots.',
    trigEn: 'On Landing (boots)', trigId: 'Saat Mendarat (boots)'
  },
  rail_boots: {
    en: 'Double-tap sneak on rails to ride a packet-only minecart down the track.',
    id: 'Tekan sneak dua kali di atas rel untuk meluncur memakai minecart paket virtual.',
    trigEn: 'On Double-Sneak on Rails (boots)', trigId: 'Sneak Ganda di Atas Rel (boots)'
  },
  summon_merchant: {
    en: 'Single-use scroll calling a Travelling Merchant NPC ("Jeeves!", 60s CD).',
    id: 'Scroll sekali pakai untuk memanggil NPC Travelling Merchant ("Jeeves!", CD 60 detik).',
    trigEn: 'On Use / Chat (consumed)', trigId: 'Saat Dipakai / Chat (habis pakai)'
  },
  summon_wolf: {
    en: 'Single-use scroll summoning a tamed combat wolf scaled to your Elite tier (60s CD).',
    id: 'Scroll sekali pakai yang memanggil serigala tempur sesuai tier Elite (CD 60 detik).',
    trigEn: 'On Right-Click (consumed)', trigId: 'Saat Klik Kanan (habis pakai)'
  },
  soulbind: {
    en: 'Native EliteMobs binding linking an Elite item owner (lore: "Soulbound to <player>").',
    id: 'Sistem ikat bawaan EliteMobs yang menandai pemilik item Elite ("Soulbound to <player>").',
    trigEn: 'On Loot Drop / Equip', trigId: 'Saat Loot Drop / Dipakai'
  },
  blast_radius: {
    en: 'Native MagmaCore/EliteMobs enchantment increasing explosion blast radius on compatible custom gear.',
    id: 'Enchant bawaan MagmaCore/EliteMobs yang memperluas radius ledakan pada gear custom.',
    trigEn: 'On Custom Weapon Hit/Use', trigId: 'Saat Pakai/Serang Senjata Custom'
  },
  ignition: {
    en: 'Native MagmaCore/EliteMobs enchantment igniting targets on compatible custom gear.',
    id: 'Enchant bawaan MagmaCore/EliteMobs yang membakar target pada gear custom.',
    trigEn: 'On Custom Weapon Hit/Use', trigId: 'Saat Pakai/Serang Senjata Custom'
  },
  multicast: {
    en: 'Native MagmaCore/EliteMobs enchantment firing multiple casts on compatible custom staves/wands.',
    id: 'Enchant bawaan MagmaCore/EliteMobs yang menggandakan proyektil/cast pada wand/staff.',
    trigEn: 'On Custom Staff/Wand Cast', trigId: 'Saat Cast Staff/Wand Custom'
  }
};

// FreeMinecraftModels 14 unique Lua enchants (deduped against EliteMobs blast_radius, ignition, multicast)
const FMM_UNIQUE = [
  { id: 'aqua_prodder', name: 'Aqua Prodder', cat: 'weapon', max: 1, items: 'Spear (FMM item)', en: 'Sneak + right-click underwater builds a temporary air-filled glass dome (live YAML confirmed: isEnabled=true, maxLevel=1, SPEAR, MAINHAND).', idText: 'Sneak + klik kanan di dasar air membangun kubah kaca berisi udara sementara (YAML live: isEnabled=true, maxLevel=1, SPEAR, MAINHAND).' },
  { id: 'aquatic_relocator', name: 'Aquatic Relocator', cat: 'fishing', max: 1, items: 'Fishing Rod (FMM item)', en: 'MagmaCore/FMM fishing-rod utility enchantment (exact live parameters not downloaded; unverified runtime).', idText: 'Enchant utilitas pancing bawaan FMM/MagmaCore (detail parameter internal belum diunduh; belum diuji runtime).' },
  { id: 'arboreal_terminator', name: 'Arboreal Terminator', cat: 'tool', max: 1, items: 'Axe (FMM item)', en: 'MagmaCore/FMM tree-felling axe enchantment with automatic sapling replanting.', idText: 'Enchant kapak penebang pohon otomatis dengan penanaman bibit ulang bawaan FMM/MagmaCore.' },
  { id: 'brrrpack', name: 'Brrrpack', cat: 'special', max: 1, items: 'FMM Custom Gear', en: 'Seasonal/utility FMM Lua enchantment script present in /plugins/FreeMinecraftModels/enchantments/.', idText: 'Skrip enchant Lua FMM di /plugins/FreeMinecraftModels/enchantments/ (detail efek belum diverifikasi in-game).' },
  { id: 'cave_compendium', name: 'Cave Compendium', cat: 'tool', max: 1, items: 'FMM Custom Tool', en: 'Mining/cave utility FMM Lua enchantment script present in /plugins/FreeMinecraftModels/enchantments/.', idText: 'Skrip enchant Lua utilitas tambang/gua FMM di /plugins/FreeMinecraftModels/enchantments/.' },
  { id: 'chicken_staff', name: 'Chicken Staff', cat: 'special', max: 1, items: 'FMM Custom Staff', en: 'Custom FMM staff Lua enchantment script present in /plugins/FreeMinecraftModels/enchantments/.', idText: 'Skrip enchant Lua staff custom FMM di /plugins/FreeMinecraftModels/enchantments/.' },
  { id: 'entropy_scythe', name: 'Entropy Scythe', cat: 'weapon', max: 1, items: 'FMM Custom Scythe', en: 'Custom FMM scythe Lua enchantment script present in /plugins/FreeMinecraftModels/enchantments/.', idText: 'Skrip enchant Lua senjata scythe custom FMM di /plugins/FreeMinecraftModels/enchantments/.' },
  { id: 'formula_7', name: 'Formula 7', cat: 'special', max: 1, items: 'FMM Custom Item', en: 'Custom FMM Lua enchantment script present in /plugins/FreeMinecraftModels/enchantments/.', idText: 'Skrip enchant Lua item custom FMM di /plugins/FreeMinecraftModels/enchantments/.' },
  { id: 'inertial_persuader', name: 'Inertial Persuader', cat: 'weapon', max: 1, items: 'FMM Custom Weapon', en: 'Momentum/knockback FMM Lua enchantment script present in /plugins/FreeMinecraftModels/enchantments/.', idText: 'Skrip enchant Lua berbasis momentum/knockback FMM di /plugins/FreeMinecraftModels/enchantments/.' },
  { id: 'sediment_surveyor', name: 'Sediment Surveyor', cat: 'tool', max: 1, items: 'Shovel (FMM item)', en: 'MagmaCore/FMM shovel enchantment excavating multiple rows of soft terrain on sneak + right-click.', idText: 'Enchant sekop FMM/MagmaCore untuk menggali beberapa baris tanah lunak sekaligus saat sneak + klik kanan.' },
  { id: 'snowball_throw', name: 'Snowball Throw', cat: 'ranged', max: 1, items: 'FMM Custom Item', en: 'Snowball-launching FMM Lua enchantment script present in /plugins/FreeMinecraftModels/enchantments/.', idText: 'Skrip enchant Lua pelontar bola salju FMM di /plugins/FreeMinecraftModels/enchantments/.' },
  { id: 'super_hunters_bow', name: 'Super Hunter\'s Bow', cat: 'ranged', max: 1, items: 'Bow (FMM item)', en: 'Custom FMM bow Lua enchantment script present in /plugins/FreeMinecraftModels/enchantments/.', idText: 'Skrip enchant Lua busur custom FMM di /plugins/FreeMinecraftModels/enchantments/.' },
  { id: 'velocity_enhancer_mk1', name: 'Velocity Enhancer Mk1', cat: 'special', max: 1, items: 'FMM Custom Gear', en: 'Velocity/movement boost FMM Lua enchantment script (Mk1 tier).', idText: 'Skrip enchant Lua pendorong kecepatan gerak FMM (tier Mk1).' },
  { id: 'velocity_enhancer_mk2', name: 'Velocity Enhancer Mk2', cat: 'special', max: 1, items: 'FMM Custom Gear', en: 'Velocity/movement boost FMM Lua enchantment script (Mk2 tier).', idText: 'Skrip enchant Lua pendorong kecepatan gerak FMM (tier Mk2).' }
];

// Datapack human metadata (exact verified IDs & mechanics from datapack_enchants.json)
const DP_META = {
  // Incendium (1)
  'incendium:poison_protection': {
    name: 'Poison Protection', technical: false, cat: 'armor',
    descEn: 'Grants immunity to poison damage: 20% per armor piece, or 100% with all 4 pieces equipped.',
    descId: 'Memberi kekebalan terhadap damage Poison: 20% per potong armor, atau 100% jika memakai 4 potong.',
    effEn: 'damage_immunity vs #incendium:poison (full set 100%, partial 20% chance).',
    effId: 'damage_immunity vs #incendium:poison (set penuh 100%, parsial peluang 20%).',
    obtainEn: 'Incendium Hazmat Suit (Reactor/Lab structures in Nether)', obtainId: 'Hazmat Suit Incendium (struktur Reactor/Lab di Nether)',
    status: 'NOT TESTED'
  },
  // Stellarity player (8)
  'stellarity:ambush': {
    name: 'Ambush', technical: false, cat: 'weapon',
    descEn: 'Deals massive bonus damage to non-player mobs that are not currently targeting a player.',
    descId: 'Damage bonus besar terhadap mob non-pemain yang belum menarget pemain.',
    effEn: 'Multiplies damage by 1.5x / 2.0x / 2.5x against unaware mobs (non-player, non-NoAI).',
    effId: 'Mengalikan damage 1.5x / 2.0x / 2.5x pada mob yang belum waspada (bukan pemain/NoAI).',
    obtainEn: 'End / Stellarity Loot & Enchanting Table (non-treasure)', obtainId: 'Loot End / Stellarity & Meja Enchant (non-treasure)',
    status: 'NOT TESTED'
  },
  'stellarity:critical_strike': {
    name: 'Critical Strike', technical: false, cat: 'weapon',
    descEn: 'Chance to empower your next direct melee attack for 2× damage (10% / 20% / 30%).',
    descId: 'Peluang memperkuat pukulan melee berikutnya menjadi 2× damage (10% / 20% / 30%).',
    effEn: 'On proc sets next-attack crit flag multiplying damage ×2. Conflicts with #minecraft:exclusive_set/damage.',
    effId: 'Saat aktif menandai serangan berikutnya ×2 damage. Konflik dengan #minecraft:exclusive_set/damage.',
    obtainEn: 'Stellarity Treasure Loot (The End — currently locked)', obtainId: 'Loot Treasure Stellarity (The End — sementara terkunci)',
    status: 'WARNING',
    noteEn: 'The End dimension is currently locked by DimensionalLock; acquisition requires unlock or admin command.',
    noteId: 'Dimensi The End sementara ditutup oleh DimensionalLock; perolehan menunggu pembukaan atau command admin.'
  },
  'stellarity:dune_speed': {
    name: 'Dune Speed', technical: false, cat: 'armor',
    descEn: 'Boosts movement speed on sand/red-sand/dune blocks (+0.025 + 0.009×(lv−1) speed).',
    descId: 'Meningkatkan kecepatan jalan di atas blok pasir/dune (+0.025 + 0.009×(lv−1) speed).',
    effEn: 'Adds movement speed on #stellarity:dune_speed_procs_speed_bonus; 4%×lv durability cost chance. Conflicts with Soul Speed.',
    effId: 'Menambah speed di blok #stellarity:dune_speed_procs_speed_bonus; peluang 4%×lv kurangi durability. Konflik Soul Speed.',
    obtainEn: 'Stellarity Treasure Loot (The End — currently locked)', obtainId: 'Loot Treasure Stellarity (The End — sementara terkunci)',
    status: 'WARNING',
    noteEn: 'The End dimension is currently locked by DimensionalLock.',
    noteId: 'Dimensi The End sementara ditutup oleh DimensionalLock.'
  },
  'stellarity:levitation_shot': {
    name: 'Levitation Shot', technical: false, cat: 'ranged',
    descEn: 'Arrows have a chance to inflict Levitation I on hit targets.',
    descId: 'Panah memiliki peluang memberi efek Levitation I kepada target.',
    effEn: 'Applies Levitation I (4–7s + 0.5s/lv), chance (15+10×(lv−1))/(100+12×(lv−1)).',
    effId: 'Memberi Levitation I (4–7d + 0.5d/lv), peluang (15+10×(lv−1))/(100+12×(lv−1)).',
    obtainEn: 'Enchanting Table / Stellarity Non-Treasure', obtainId: 'Meja Enchant / Stellarity Non-Treasure',
    status: 'NOT TESTED'
  },
  'stellarity:plated': {
    name: 'Plated', technical: false, cat: 'special',
    descEn: 'Adds Armor (+2/+3/+4/+5), Toughness (0/0/1/1), and gravity (+4%/+7%/+10%/+13%) to Elytra.',
    descId: 'Menambah Armor (+2/+3/+4/+5), Toughness (0/0/1/1), dan gravitasi (+4% s/d +13%) pada Elytra.',
    effEn: 'Attribute boost on Elytra. Conflicts with Soaring.',
    effId: 'Bonus atribut pada Elytra. Konflik dengan Soaring.',
    obtainEn: 'Enchanting Table / Stellarity Non-Treasure', obtainId: 'Meja Enchant / Stellarity Non-Treasure',
    status: 'WARNING',
    noteEn: 'Elytra usage is restricted on AMORFATI (ElytraControlModule).',
    noteId: 'Penggunaan Elytra dibatasi di AMORFATI (ElytraControlModule).'
  },
  'stellarity:soaring': {
    name: 'Soaring', technical: false, cat: 'special',
    descEn: 'Reduces gravity (−5% per level) while wearing Elytra.',
    descId: 'Mengurangi gravitasi (−5% per level) saat mengenakan Elytra.',
    effEn: 'Adds negative gravity multiplier (−5%×level) on Elytra.',
    effId: 'Pengali gravitasi negatif (−5%×level) pada Elytra.',
    obtainEn: 'Enchanting Table / Stellarity Non-Treasure', obtainId: 'Meja Enchant / Stellarity Non-Treasure',
    status: 'WARNING',
    noteEn: 'Elytra usage is restricted on AMORFATI (ElytraControlModule).',
    noteId: 'Penggunaan Elytra dibatasi di AMORFATI (ElytraControlModule).'
  },
  'stellarity:void_shot': {
    name: 'Void Shot', technical: false, cat: 'ranged',
    descEn: 'Tagged Curse treasure enchant: arrows inflict Voided status (and shrapnel on Call of the Void bow).',
    descId: 'Enchant treasure ber-tag Curse: panah memberi status Voided (serta shrapnel pada busur Call of the Void).',
    effEn: 'Runs stellarity:mechanic/enchantments/void_shot/apply_voided on arrow hits.',
    effId: 'Menjalankan fungsi apply_voided saat panah mengenai target.',
    obtainEn: 'Stellarity End Treasure (The End — currently locked)', obtainId: 'Treasure End Stellarity (The End — sementara terkunci)',
    status: 'WARNING',
    noteEn: 'Tagged minecraft:curse; The End is currently locked by DimensionalLock.',
    noteId: 'Ber-tag minecraft:curse; dimensi The End sementara ditutup oleh DimensionalLock.'
  },
  'stellarity:void_strike': {
    name: 'Void Strike', technical: false, cat: 'weapon',
    descEn: 'Tagged Curse treasure enchant: direct melee hits inflict Voided status.',
    descId: 'Enchant treasure ber-tag Curse: serangan melee langsung memberi status Voided.',
    effEn: 'Runs stellarity:mechanic/enchantments/void_strike/apply_voided on melee hits.',
    effId: 'Menjalankan fungsi apply_voided pada serangan melee langsung.',
    obtainEn: 'Stellarity End Treasure (The End — currently locked)', obtainId: 'Treasure End Stellarity (The End — sementara terkunci)',
    status: 'WARNING',
    noteEn: 'Tagged minecraft:curse; The End is currently locked by DimensionalLock.',
    noteId: 'Ber-tag minecraft:curse; dimensi The End sementara ditutup oleh DimensionalLock.'
  },
  // Stellarity technical (6 weapon-bound + 9 void pendant)
  'stellarity:_technical/daybroken': { name: 'Daybroken (Kaleidoscope)', technical: true, cat: 'weapon', descEn: 'Internal weapon-bound enchant driving Kaleidoscope custom sword attacks.', descId: 'Enchant teknis bawaan senjata khusus Kaleidoscope.', effEn: 'Runs stellarity:item/kaleidoscope/attack on direct melee hit.', effId: 'Menjalankan fungsi stellarity:item/kaleidoscope/attack saat hit melee.', obtainEn: 'Pre-bound on Kaleidoscope only', obtainId: 'Terkunci pada item Kaleidoscope', status: 'NOT TESTED' },
  'stellarity:_technical/draconic': { name: 'Draconic (Dragonblade)', technical: true, cat: 'weapon', descEn: 'Internal enchant driving Dragonblade stack mechanic and ×1.75 boss damage.', descId: 'Enchant teknis bawaan Dragonblade untuk tumpukan serangan & ×1.75 damage boss.', effEn: 'Applies Dragonblade stacks; ×1.75 damage against Stellarity/Kohara bosses.', effId: 'Menumpuk stack Dragonblade; ×1.75 damage terhadap boss Stellarity/Kohara.', obtainEn: 'Pre-bound on Dragonblade only', obtainId: 'Terkunci pada item Dragonblade', status: 'NOT TESTED' },
  'stellarity:_technical/infernal_infusion': { name: 'Infernal Infusion', technical: true, cat: 'weapon', descEn: 'Internal enchant triggering Prismatic Inferno & auto-smelt on Prismember/Slayer Crossbow.', descId: 'Enchant teknis pemicu Prismatic Inferno & auto-smelt pada Prismember/Slayer Crossbow.', effEn: 'In #minecraft:smelts_loot; runs apply_prismatic_inferno.', effId: 'Masuk #minecraft:smelts_loot; menjalankan apply_prismatic_inferno.', obtainEn: 'Pre-bound on Stellarity flame weapons', obtainId: 'Terkunci pada senjata api Stellarity', status: 'NOT TESTED' },
  'stellarity:_technical/mighty_wind': { name: 'Mighty Wind (Sandstorm Trident)', technical: true, cat: 'weapon', descEn: 'Internal enchant accelerating Sandstorm Trident return (+3) and wind throw logic.', descId: 'Enchant teknis pengembali cepat (+3) & logika lempar Sandstorm Trident.', effEn: 'Adds +3 trident_return_acceleration and runs sandstorm_trident/thrown.', effId: 'Menambah +3 percepatan kembali trident dan fungsi sandstorm_trident/thrown.', obtainEn: 'Pre-bound on Sandstorm Trident only', obtainId: 'Terkunci pada Sandstorm Trident', status: 'NOT TESTED' },
  'stellarity:_technical/prismatic_pearl_return': { name: 'Prismatic Pearl Return', technical: true, cat: 'special', descEn: 'Internal marker returning Prismatic Pearl throws via datapack function.', descId: 'Penanda teknis pengembalian lemparan Prismatic Pearl.', effEn: 'Runs stellarity:item/prismatic_pearl/throw on pearl throw.', effId: 'Menjalankan fungsi prismatic_pearl/throw saat melempar pearl.', obtainEn: 'Pre-bound on Prismatic Pearl only', obtainId: 'Terkunci pada Prismatic Pearl', status: 'NOT TESTED' },
  'stellarity:_technical/soul_harvest': { name: 'Soul Harvest (Harvester)', technical: true, cat: 'weapon', descEn: 'Internal enchant powering Harvester scythe soul collection.', descId: 'Enchant teknis penggerak pengumpulan jiwa pada senjata Harvester.', effEn: 'Runs harvester/pre_attack and harvester/attack on melee hit.', effId: 'Menjalankan harvester/pre_attack dan harvester/attack saat hit melee.', obtainEn: 'Pre-bound on Harvester only', obtainId: 'Terkunci pada senjata Harvester', status: 'NOT TESTED' },
  // Dungeons & Taverns (17 player + 2 technical)
  'nova_structures:aerials_bane': { name: "Aerial's Bane", technical: false, cat: 'weapon', descEn: 'Bonus melee damage against airborne and flying enemies.', descId: 'Bonus damage melee terhadap musuh terbang atau di udara.', effEn: 'Scales damage up to Lv.V vs non-grounded/flying targets (non-bow/crossbow).', effId: 'Skala damage hingga Lv.V vs target di udara (selain bow/crossbow).', obtainEn: 'DnT Structure Treasure Loot', obtainId: 'Loot Treasure Struktur DnT', status: 'NOT TESTED' },
  'nova_structures:antidote': { name: 'Antidote', technical: false, cat: 'armor', descEn: 'Grants immunity against Poison and Wither magic damage on chestplate.', descId: 'Memberi kekebalan terhadap damage magis Poison/Wither pada chestplate.', effEn: 'damage_immunity vs #nova_structures:magic while Poison/Wither active.', effId: 'damage_immunity vs #nova_structures:magic saat terkena Poison/Wither.', obtainEn: 'DnT Structure Treasure Loot', obtainId: 'Loot Treasure Struktur DnT', status: 'NOT TESTED' },
  'nova_structures:conductivity_curse': { name: 'Curse of Conductivity', technical: false, cat: 'special', descEn: 'Metal equipment attracts lightning bolts during thunderstorms under open sky.', descId: 'Gear logam memancing sambaran petir saat badai di bawah langit terbuka.', effEn: '10% chance per periodic check (20t) during thunder to summon lightning bolt.', effId: 'Peluang 10% tiap cek berkala saat badai untuk memanggil petir.', obtainEn: 'DnT Curse Treasure Loot', obtainId: 'Loot Treasure Kutukan DnT', status: 'NOT TESTED' },
  'nova_structures:ghasted': { name: 'Ghasted', technical: false, cat: 'ranged', descEn: 'Crossbow arrows spawn Ghast-style fireballs (replaces arrow flight).', descId: 'Crossbow menembakkan proyektil fireball ala Ghast.', effEn: 'Runs nova_structures:enchantment/ghasted_fireball_*; adjusts charge time.', effId: 'Menjalankan fungsi ghasted_fireball_* dan menyesuaikan waktu reload.', obtainEn: 'DnT Nether Structure Treasure Loot', obtainId: 'Loot Treasure Struktur Nether DnT', status: 'NOT TESTED' },
  'nova_structures:gravity': { name: 'Gravity', technical: false, cat: 'ranged', descEn: 'Crossbow shots trigger an imploding vortex pulling nearby entities inward.', descId: 'Tembakan crossbow memicu pusaran implosi yang menarik entitas ke tengah.', effEn: 'Radius-6 zero-block-damage implosion (negative knockback −0.75 − 0.25×(lv−1)).', effId: 'Implosi radius 6 tanpa merusak blok (knockback negatif −0.75 − 0.25×(lv−1)).', obtainEn: 'DnT Structure Treasure Loot', obtainId: 'Loot Treasure Struktur DnT', status: 'NOT TESTED' },
  'nova_structures:hydro_veil': { name: 'Hydro Veil', technical: false, cat: 'special', descEn: 'Provides water-related protection & speed buffs on Happy Ghast Harnesses.', descId: 'Memberi perlindungan dan buff air pada Harness Happy Ghast.', effEn: 'Tick/attribute/damage_protection buffs on #minecraft:harnesses.', effId: 'Buff tick/atribut/perlindungan pada #minecraft:harnesses.', obtainEn: 'DnT Structure Treasure Loot', obtainId: 'Loot Treasure Struktur DnT', status: 'NOT TESTED' },
  'nova_structures:illagers_bane': { name: 'Illagers Bane', technical: false, cat: 'weapon', descEn: 'Deals extra damage against Illager mobs (Pillagers, Vindicators, Evokers, etc.).', descId: 'Damage ekstra terhadap mob Illager (Pillager, Vindicator, Evoker, dll.).', effEn: '+2.5×level damage vs #nova_structures:illager. Conflicts with #minecraft:exclusive_set/damage.', effId: 'Bonus +2.5×level damage vs #nova_structures:illager. Konflik Sharpness/Smite/BoA.', obtainEn: 'DnT Woodland/Outpost Treasure Loot', obtainId: 'Loot Treasure Mansion/Outpost DnT', status: 'NOT TESTED' },
  'nova_structures:multishot': { name: 'Tri-Shot', technical: false, cat: 'ranged', descEn: 'Fires 3 arrows in a spread from a regular Bow (Bow equivalent of Multishot).', descId: 'Menembakkan 3 anak panah sekaligus dari Bow biasa.', effEn: '+2 projectile_count and +10° projectile_spread.', effId: '+2 projectile_count dan +10° projectile_spread.', obtainEn: 'DnT Structure Treasure Loot', obtainId: 'Loot Treasure Struktur DnT', status: 'NOT TESTED' },
  'nova_structures:outreach': { name: 'Outreach', technical: false, cat: 'armor', descEn: 'Increases block interaction reach (+0.5 per level, up to +2.0 blocks) on chestplate.', descId: 'Menambah jangkauan interaksi blok (+0.5 per level, maks +2.0 blok) pada chestplate.', effEn: '+0.5×level block_interaction_range attribute.', effId: 'Bonus atribut +0.5×level block_interaction_range.', obtainEn: 'DnT Structure Treasure Loot', obtainId: 'Loot Treasure Struktur DnT', status: 'NOT TESTED' },
  'nova_structures:photosynthesis': { name: 'Photosynthesis', technical: false, cat: 'tool', descEn: 'Slowly repairs gear durability in direct sunlight (conflicts with Mending).', descId: 'Memperbaiki durability item perlahan di bawah sinar matahari (konflik dengan Mending).', effEn: 'Passive daylight durability repair under open sky in Overworld.', effId: 'Perbaikan durability pasif siang hari di langit terbuka Overworld.', obtainEn: 'DnT Structure Treasure Loot', obtainId: 'Loot Treasure Struktur DnT', status: 'NOT TESTED' },
  'nova_structures:piercing': { name: 'Blowthrough', technical: false, cat: 'ranged', descEn: 'Bow arrows pierce through multiple targets (Bow equivalent of Piercing).', descId: 'Panah Bow menembus beberapa target sekaligus.', effEn: '+1.0×level projectile_piercing.', effId: '+1.0×level projectile_piercing.', obtainEn: 'DnT Structure Treasure Loot', obtainId: 'Loot Treasure Struktur DnT', status: 'NOT TESTED' },
  'nova_structures:power': { name: 'Might', technical: false, cat: 'ranged', descEn: 'Increases Crossbow arrow damage (Crossbow equivalent of Power).', descId: 'Meningkatkan damage anak panah pada Crossbow.', effEn: '+1 + 0.5×(level−1) arrow damage.', effId: 'Bonus +1 + 0.5×(level−1) damage panah.', obtainEn: 'DnT Structure Treasure Loot', obtainId: 'Loot Treasure Struktur DnT', status: 'NOT TESTED' },
  'nova_structures:spiteful': { name: 'Spiteful', technical: false, cat: 'weapon', descEn: 'Deals extra damage when attacker is at low HP (dnt_health <= 5) and grants brief Strength.', descId: 'Bonus damage saat HP penyerang rendah (dnt_health <= 5) & memberi Strength singkat.', effEn: '+2×level bonus damage while low HP; brief Strength I trigger.', effId: '+2×level bonus damage saat HP rendah; pemicu Strength I singkat.', obtainEn: 'DnT Structure Treasure Loot', obtainId: 'Loot Treasure Struktur DnT', status: 'NOT TESTED' },
  'nova_structures:swift_soar': { name: 'Swift Soar', technical: false, cat: 'special', descEn: 'Boosts Happy Ghast flying speed and camera distance on Harnesses.', descId: 'Meningkatkan kecepatan terbang dan jarak kamera pada Harness Happy Ghast.', effEn: 'Adds flying_speed & camera_distance (+0.33/lv) on #minecraft:harnesses.', effId: 'Menambah flying_speed & jarak kamera (+0.33/lv) pada #minecraft:harnesses.', obtainEn: 'DnT Structure Treasure Loot', obtainId: 'Loot Treasure Struktur DnT', status: 'NOT TESTED' },
  'nova_structures:traveler': { name: 'Traveler', technical: false, cat: 'armor', descEn: 'Increases step height (+0.5 + 0.1×(lv−1)) on boots for effortless terrain climbing.', descId: 'Meningkatkan tinggi langkah (+0.5 + 0.1×(lv−1)) pada sepatu agar mudah menaiki blok.', effEn: 'Attribute step_height boost on boots outside restricted blocks.', effId: 'Bonus atribut step_height pada sepatu di luar blok terlarang.', obtainEn: 'DnT Structure Treasure Loot', obtainId: 'Loot Treasure Struktur DnT', status: 'NOT TESTED' },
  'nova_structures:wax_wings': { name: 'Wax Wings', technical: false, cat: 'special', descEn: 'Prevents Elytra durability loss while taking rapid damage if misused / over-worn.', descId: 'Mencegah pengurangan durability Elytra dengan mekanik risiko keausan khusus.', effEn: 'Adjusts Elytra item_damage (−1 on hit, +3 tick check when moving damaged).', effId: 'Mengatur item_damage Elytra (−1 per pakai, +3 tick saat bergerak rusak).', obtainEn: 'DnT Structure Treasure Loot', obtainId: 'Loot Treasure Struktur DnT', status: 'WARNING', noteEn: 'Elytra usage is restricted on AMORFATI (ElytraControlModule).', noteId: 'Penggunaan Elytra dibatasi di AMORFATI (ElytraControlModule).' },
  'nova_structures:wither_coated': { name: 'Wither Coated', technical: false, cat: 'weapon', descEn: 'Applies Wither on direct melee hit at the cost of +1 extra durability loss per strike.', descId: 'Memberi efek Wither saat hit melee langsung dengan tambahan +1 kehilangan durability.', effEn: 'Wither I/II/III for 12s/6s/3s (skips Wither Skeletons); +1 item_damage.', effId: 'Wither I/II/III selama 12d/6d/3d (kecuali Wither Skeleton); +1 item_damage.', obtainEn: 'DnT Fortress/Nether Treasure Loot', obtainId: 'Loot Treasure Fortress/Nether DnT', status: 'NOT TESTED' },
  'nova_structures:function_only': { name: 'Bug Enchant (Technical)', technical: true, cat: 'special', descEn: 'Internal DnT mob-spawner trigger marker bound to stick/flint.', descId: 'Penanda teknis internal DnT pada stick/flint untuk spawner mob.', effEn: 'Prevents drop and triggers internal DnT structure functions.', effId: 'Mencegah drop dan menjalankan fungsi internal struktur DnT.', obtainEn: 'Internal DnT only (non-obtainable)', obtainId: 'Internal DnT saja (bukan item pemain)', status: 'NOT TESTED' },
  'nova_structures:mansion_function_only': { name: 'Fire Enchant (Technical)', technical: true, cat: 'special', descEn: 'Internal DnT Woodland Mansion Overhaul marker spawning chicken jockeys.', descId: 'Penanda teknis internal Woodland Mansion Overhaul untuk spawn chicken jockey.', effEn: 'Runs nova_structures:jockey/chicken_mansion_spawn on tagged armor stands.', effId: 'Menjalankan chicken_mansion_spawn pada armor stand ber-tag.', obtainEn: 'Internal DnT Mansion only (non-obtainable)', obtainId: 'Internal Mansion DnT saja (bukan item pemain)', status: 'NOT TESTED' }
};

function main() {
  const enchantments = [];

  // 1. SUPERENCHANTS (131: 119 active + 12 disabled)
  const seAll = readJson(path.join(EXTRACT_DIR, 'se_all_ymls.json'));
  const seLive = readJson(path.join(EXTRACT_DIR, 'se_live_overrides.json'));
  const liveById = {};
  for (const [fullPath, yml] of Object.entries(seLive)) {
    const m = fullPath.match(/\/([^/]+)\.yml$/);
    if (m && m[1] !== 'config') liveById[m[1]] = yml;
  }

  for (const id of Object.keys(seAll).sort()) {
    const raw = liveById[id] || seAll[id];
    const p = parseSeYaml(id, raw);
    const disabled = SE_DISABLED.has(id);
    let status = disabled ? 'DISABLED' : 'NOT TESTED';
    let intendedEn = p.desc || titleCaseId(id);
    let intendedId = SE_ID_DESC[id] || intendedEn;
    let actualEn = intendedEn;
    let actualId = intendedId;
    let noteEn = '';
    let noteId = '';

    if (disabled) {
      noteEn = SE_DISABLE_REASON[id]?.en || 'Disabled in /plugins/SuperEnchants/enchants/disabled/.';
      noteId = SE_DISABLE_REASON[id]?.id || 'Dinonaktifkan di /plugins/SuperEnchants/enchants/disabled/.';
      actualEn = 'Disabled on live server (blocked in Anvil & loot).';
      actualId = 'Dinonaktifkan di server live (diblokir di Anvil & loot).';
    } else if (id === 'autoreel') {
      status = 'FAILED';
      intendedEn = 'Automatically reels in fish when biting and grants normal Fishing Skill XP.';
      intendedId = 'Menarik kail otomatis saat ikan menggigit dan tetap memberi XP Skill Fishing normal.';
      actualEn = 'UtilityActions$AUTO_REEL bypasses PlayerFishEvent(CAUGHT_FISH), awarding 0 ValhallaMMO Fishing Skill Points! Fix (AutoreelSkillFixModule) is compiled and staged for the next Maintenance.';
      actualId = 'Bytecode UtilityActions$AUTO_REEL melewati PlayerFishEvent(CAUGHT_FISH) sehingga memberi 0 Poin Skill Fishing ValhallaMMO! Perbaikan (AutoreelSkillFixModule) sudah terkompilasi dan siap pada Maintenance berikutnya.';
      noteEn = 'High-priority bug verified via bytecode inspection. Pending MT deployment.';
      noteId = 'Bug prioritas tinggi terverifikasi lewat inspeksi bytecode. Menunggu jadwal MT.';
    } else if (['consume', 'lightning', 'overload', 'rejuvenation'].includes(id)) {
      status = 'WARNING';
      actualEn = `${intendedEn} However, YAML max-level is ${p.maxLevel} while effects never reference 'level', so Lv. I–${toRoman(p.maxLevel)} produce identical strength.`;
      actualId = `${intendedId} Namun YAML max-level bernilai ${p.maxLevel} sementara blok effects tidak memakai variabel 'level', sehingga Lv. I–${toRoman(p.maxLevel)} menghasilkan kekuatan identik.`;
      noteEn = 'Non-scaling YAML anomaly detected during static audit of SuperEnchants-5.0.2.jar.';
      noteId = 'Anomali YAML tanpa scaling level ditemukan saat audit statis SuperEnchants-5.0.2.jar.';
    } else if (id === 'airwalker') {
      status = 'WARNING';
      actualEn = 'Grants flight only inside world_the_end / environment: the_end, which is currently locked by DimensionalLock.';
      actualId = 'Memberi izin terbang hanya di world_the_end / environment: the_end yang sementara ditutup DimensionalLock.';
      noteEn = 'Confirmed live YAML condition restricts effect to The End.';
      noteId = 'Kondisi YAML live membatasi efek hanya pada dimensi The End.';
    } else if (id === 'deflecting') {
      status = 'WARNING';
      actualEn = `${intendedEn} Known zero-length vector normalize crash is guarded live by AmorfatiCore SuperEnchantsNullLootFixModule.`;
      actualId = `${intendedId} Bug crash vektor nol (x not finite) ditangani secara live oleh SuperEnchantsNullLootFixModule di AmorfatiCore.`;
      noteEn = 'Runtime crash mitigated; normal deflection works.';
      noteId = 'Crash runtime telah ditangani; pantulan proyektil berjalan normal.';
    } else if (['excavator', 'timber', 'veinminer', 'tiller'].includes(id)) {
      noteEn = 'Note: SuperEnchants config sets griefprevention hook to false; relies on simulated-events: true for claim protection.';
      noteId = 'Catatan: hook griefprevention di config SuperEnchants bernilai false; perlindungan klaim mengandalkan simulated-events: true.';
    } else if (['abiding', 'autosmelt', 'janitor', 'excavator', 'timber', 'veinminer', 'growth', 'heavy', 'magnet', 'nightowl', 'phalanx', 'skewer', 'chain_lightning', 'doublestrike', 'executioner', 'healthsteal', 'dragonhunter', 'hellhunter', 'skullcrusher', 'withering', 'frostbite', 'bloodlust', 'momentum'].includes(id)) {
      status = 'PASS';
      noteEn = 'Core live enchantment verified registered in SuperEnchants/enchants/default/ and AmorfatiCore registry.';
      noteId = 'Enchant inti live terverifikasi terdaftar di SuperEnchants/enchants/default/ dan registry AmorfatiCore.';
    }

    if (liveById[id] && ['heavy', 'rejuvenation', 'magnet', 'nightowl'].includes(id)) {
      const ovMsgEn = `Live display name override: "${p.name}" (YAML id: ${id}).`;
      const ovMsgId = `Override nama live: "${p.name}" (ID YAML: ${id}).`;
      noteEn = noteEn ? `${ovMsgEn} ${noteEn}` : ovMsgEn;
      noteId = noteId ? `${ovMsgId} ${noteId}` : ovMsgId;
    }

    enchantments.push({
      internalId: `superenchants:${id}`,
      name: p.name,
      source: 'superenchants',
      category: normEquipCat(p.items.join(' '), p.category),
      subCategory: titleCaseId(p.category || 'general'),
      maxLevel: p.maxLevel,
      status,
      isTechnical: false,
      weight: p.weight,
      anvilCost: p.anvilCost,
      en: {
        description: intendedEn,
        effect: actualEn,
        intendedEffect: intendedEn,
        actualEffect: actualEn,
        trigger: humanizeTrigger(p.triggers.join(','), 'en') + (p.cooldown ? ` (CD: ${p.cooldown})` : ''),
        compatibleItems: p.items.length ? p.items.map(titleCaseId).join(', ') : (p.slots.join(', ') || 'See YAML'),
        conflicts: p.conflicts.length ? p.conflicts.map(titleCaseId).join(', ') : 'None listed',
        obtainingMethod: fmtSeSources(p.sources, disabled, 'en'),
        notes: noteEn || 'Parsed directly from SuperEnchants-5.0.2.jar YAML.'
      },
      id: {
        description: intendedId,
        effect: actualId,
        intendedEffect: intendedId,
        actualEffect: actualId,
        trigger: humanizeTrigger(p.triggers.join(','), 'id') + (p.cooldown ? ` (CD: ${p.cooldown})` : ''),
        compatibleItems: p.items.length ? p.items.map(titleCaseId).join(', ') : (p.slots.join(', ') || 'Lihat YAML'),
        conflicts: p.conflicts.length ? p.conflicts.map(titleCaseId).join(', ') : 'Tidak tercatat',
        obtainingMethod: fmtSeSources(p.sources, disabled, 'id'),
        notes: noteId || 'Diekstrak langsung dari YAML SuperEnchants-5.0.2.jar.'
      }
    });
  }

  // 2. ENCHANTS SQUARED CORE (60: 58 active + 2 disabled)
  const esCfg = parseEsConfig(readText(path.join(EXTRACT_DIR, 'es_live_config.yml')));
  const esJavaMeta = readJson(path.join(EXTRACT_DIR, 'es_java_meta.json'));
  const esMetaByKey = {};
  for (const m of esJavaMeta) esMetaByKey[m.configKey] = m;

  for (const key of Object.keys(esCfg).sort()) {
    const c = esCfg[key];
    const meta = esMetaByKey[key];
    const disabled = !c.enabled;
    const confl = [...c.incompatCustom.map((x) => `ES:${titleCaseId(x)}`), ...c.incompatVanilla.map((x) => `Vanilla:${titleCaseId(x)}`)];
    const srcEn = disabled ? 'Disabled (exact duplicate of disabled SuperEnchants)' :
      [c.bookOnly ? 'Books Only' : 'Enchanting Table (Lv.30+, 50% rate)', c.tradeEnabled ? 'Librarian Trade (33%)' : null, c.isTreasure ? 'Treasure / Loot / Fishing' : 'Loot & Fishing'].filter(Boolean).join(', ');
    const srcId = disabled ? 'Dinonaktifkan (duplikat efek SuperEnchants nonaktif)' :
      [c.bookOnly ? 'Khusus Buku' : 'Meja Enchant (Lv.30+, peluang 50%)', c.tradeEnabled ? 'Trade Librarian (33%)' : null, c.isTreasure ? 'Treasure / Loot / Fishing' : 'Loot & Fishing'].filter(Boolean).join(', ');
    const descEn = c.description || titleCaseId(key);
    const descId = ES_ID_DESC[key] || descEn;
    let status = disabled ? 'DISABLED' : 'NOT TESTED';
    let noteEn = `Weight: ${c.weight}, Max Table Lv: ${c.maxLevelTable}, Perm: es.enchant.${key}.`;
    let noteId = `Bobot: ${c.weight}, Maks Lv Meja: ${c.maxLevelTable}, Izin: es.enchant.${key}.`;

    if (disabled) {
      noteEn = key === 'flight'
        ? 'Disabled in live EnchantsSquared/config.yml (same survival armor flight as disabled SuperEnchants:jetpack).'
        : 'Disabled in live EnchantsSquared/config.yml (same keep-item-on-death effect as disabled SuperEnchants:soulbound).';
      noteId = key === 'flight'
        ? 'Dinonaktifkan di EnchantsSquared/config.yml live (efek terbang identik dengan SuperEnchants:jetpack yang nonaktif).'
        : 'Dinonaktifkan di EnchantsSquared/config.yml live (efek simpan item saat mati identik dengan SuperEnchants:soulbound yang nonaktif).';
    } else if (key === 'excavation') {
      status = 'WARNING';
      noteEn = 'Live max_level is set to 1 (mines 2 blocks vertical with area_leveling: true), weaker than SuperEnchants Excavator (3x3+).';
      noteId = 'max_level live bernilai 1 (menambang 2 blok vertikal dengan area_leveling: true), lebih kecil dari SuperEnchants Excavator (3x3+).';
    } else if (['exploding', 'aoe_arrows'].includes(key)) {
      status = 'PASS';
      noteEn = 'Kept active because mechanics differ from disabled SE:explosive / SE:detonate.';
      noteId = 'Tetap diaktifkan karena mekanismenya berbeda dari SE:explosive / SE:detonate yang nonaktif.';
    } else if (['telekinesis', 'tree_feller', 'auto_replant', 'sunforged', 'vampiric', 'vigorous', 'reinforced_plating'].includes(key)) {
      status = 'PASS';
    }

    enchantments.push({
      internalId: `enchantssquared:${key}`,
      name: c.name,
      source: 'enchantssquared',
      category: normEquipCat(c.compatible.join(' '), key),
      subCategory: disabled ? 'Disabled Duplicate' : (c.isTreasure ? 'Treasure' : 'Core ES'),
      maxLevel: c.maxLevel,
      status,
      isTechnical: false,
      weight: c.weight,
      anvilCost: 2,
      en: {
        description: descEn,
        effect: disabled ? 'Disabled on live server.' : descEn,
        intendedEffect: descEn,
        actualEffect: disabled ? 'Disabled on live server.' : descEn,
        trigger: esTriggerFromMeta(meta, 'en'),
        compatibleItems: c.compatible.length ? c.compatible.map(titleCaseId).join(', ') : 'All / Books',
        conflicts: confl.length ? confl.join(', ') : 'None listed',
        obtainingMethod: srcEn,
        notes: noteEn
      },
      id: {
        description: descId,
        effect: disabled ? 'Dinonaktifkan di server live.' : descId,
        intendedEffect: descId,
        actualEffect: disabled ? 'Dinonaktifkan di server live.' : descId,
        trigger: esTriggerFromMeta(meta, 'id'),
        compatibleItems: c.compatible.length ? c.compatible.map(titleCaseId).join(', ') : 'Semua / Buku',
        conflicts: confl.length ? confl.join(', ') : 'Tidak tercatat',
        obtainingMethod: srcId,
        notes: noteId
      }
    });
  }

  // 3. VALHALLAMMO-ES (5 active bridge enchantments — counted ONCE here, never double-counted)
  const valEs = parseEsValhallaConfig(readText(path.join(EXTRACT_DIR, 'es_live_valhalla.yml')));
  for (const v of valEs) {
    const descId = ES_ID_DESC[v.key] || v.desc;
    enchantments.push({
      internalId: `valhalla_es:${v.key}`,
      name: v.name,
      source: 'valhalla_es',
      category: normEquipCat(v.compatible.join(' '), v.key),
      subCategory: 'ValhallaMMO Bridge',
      maxLevel: v.maxLevel,
      status: v.enabled ? 'PASS' : 'DISABLED',
      isTechnical: false,
      weight: v.weight,
      anvilCost: 4,
      en: {
        description: v.desc,
        effect: v.desc,
        intendedEffect: v.desc,
        actualEffect: v.desc,
        trigger: v.key === 'dodge' ? 'On Taking Damage (Passive)' : v.key === 'bleeding' || v.key === 'reach' ? 'On Attack (Equipped)' : 'Passive (ValhallaMMO Skill Action)',
        compatibleItems: v.compatible.map(titleCaseId).join(', '),
        conflicts: 'None listed',
        obtainingMethod: 'Enchanting Table (Lv.30+), Librarian Trade, Loot',
        notes: `Registered by EnchantsSquared ValhallaHook (id=${v.id}) from live config_valhallammo.yml.`
      },
      id: {
        description: descId,
        effect: descId,
        intendedEffect: descId,
        actualEffect: descId,
        trigger: v.key === 'dodge' ? 'Saat Menerima Damage (Pasif)' : v.key === 'bleeding' || v.key === 'reach' ? 'Saat Menyerang (Dipakai)' : 'Pasif (Aksi Skill ValhallaMMO)',
        compatibleItems: v.compatible.map(titleCaseId).join(', '),
        conflicts: 'Tidak tercatat',
        obtainingMethod: 'Meja Enchant (Lv.30+), Trade Librarian, Loot',
        notes: `Didaftarkan oleh EnchantsSquared ValhallaHook (id=${v.id}) dari config_valhallammo.yml live.`
      }
    });
  }

  // 4. VANILLA MINECRAFT 26.3 (43 verified enchantments)
  const valScalingRaw = readText(path.join(EXTRACT_DIR, 'valhalla_enchanting.yml'));
  const valScalings = [];
  let inSc = false;
  for (const ln of valScalingRaw.replace(/\r\n/g, '\n').split('\n')) {
    if (/^scalings:\s*$/.test(ln)) { inSc = true; continue; }
    if (inSc && /^  ([a-z0-9_]+):\s*(.+)$/.test(ln)) {
      const k = RegExp.$1;
      const expr = RegExp.$2.replace(/\s+#.*$/, '').trim();
      const cap = expr.split(',')[3];
      valScalings.push({ id: k, formula: expr, extraCap: cap && cap !== 'none' ? `+${cap} max` : 'Uncapped formula' });
    }
  }
  for (const v of VANILLA_ENCHANTS) {
    const valScale = v.valhalla ? valScalings.find((x) => x.id === v.id || (v.id === 'sweeping_edge' && x.id === 'sweeping') || (v.id === 'luck_of_the_sea' && x.id === 'luck')) : null;
    const notePartsEn = [];
    const notePartsId = [];
    if (v.noteEn) notePartsEn.push(v.noteEn);
    if (v.noteId) notePartsId.push(v.noteId);
    if (valScale) {
      notePartsEn.push(`ValhallaMMO Enchanting Skill amplifies this beyond Vanilla cap (${valScale.extraCap}).`);
      notePartsId.push(`Skill Enchanting ValhallaMMO dapat mengangkat level di atas batas Vanilla (${valScale.extraCap}).`);
    }
    if (['sharpness', 'smite', 'bane_of_arthropods', 'power', 'impaling', 'protection'].includes(v.id)) {
      notePartsEn.push('Subject to live AmorfatiCore EnchantBalanceModule (0–25% combat bonus reduction for top progression).');
      notePartsId.push('Tunduk pada EnchantBalanceModule live AmorfatiCore (reduksi bonus tempur 0–25% bagi progres tertinggi).');
    }
    enchantments.push({
      internalId: `minecraft:${v.id}`,
      name: v.name,
      source: 'vanilla',
      category: v.cat,
      subCategory: v.sub,
      maxLevel: v.max,
      status: v.statusOverride || 'PASS',
      isTechnical: false,
      weight: null,
      anvilCost: null,
      en: {
        description: v.descEn,
        effect: v.effEn,
        intendedEffect: v.effEn,
        actualEffect: v.effEn,
        trigger: v.trig,
        compatibleItems: v.items,
        conflicts: v.conflict,
        obtainingMethod: v.obtain,
        notes: notePartsEn.join(' ') || 'Verified in live Paper 26.3 registry.'
      },
      id: {
        description: v.descId,
        effect: v.effId,
        intendedEffect: v.effId,
        actualEffect: v.effId,
        trigger: v.trig,
        compatibleItems: v.items,
        conflicts: v.conflict === 'None' ? 'Tidak ada' : v.conflict,
        obtainingMethod: v.obtain,
        notes: notePartsId.join(' ') || 'Terverifikasi pada registry Paper 26.3 live.'
      }
    });
  }

  // 5. DATAPACKS (Incendium 1, Stellarity 8+15, DnT 17+2 = 43 exact JSONs)
  const dpAll = readJson(path.join(EXTRACT_DIR, 'datapack_enchants.json'));
  for (const [entryPath, wrap] of Object.entries(dpAll).sort()) {
    const m = entryPath.match(/^data\/([^/]+)\/enchantment\/(.+)\.json$/);
    if (!m) continue;
    const ns = m[1];
    const relKey = m[2];
    const fullId = `${ns}:${relKey}`;
    const d = wrap.data;

    let source = 'dnt';
    if (ns === 'incendium') source = 'incendium';
    else if (ns === 'stellarity') source = 'stellarity';

    const meta = DP_META[fullId];
    const isVoidPendant = relKey.startsWith('_technical/void_pendant/');
    const gemName = isVoidPendant ? titleCaseId(relKey.split('/').pop()) : '';
    const supp = Array.isArray(d.supported_items) ? d.supported_items.join(', ') : (d.supported_items || 'None');
    const excl = !d.exclusive_set ? 'None' : (Array.isArray(d.exclusive_set) ? d.exclusive_set.join(', ') : d.exclusive_set);
    const effTypes = d.effects ? Object.keys(d.effects).map((k) => k.replace(/^minecraft:/, '')).join(', ') : 'none (marker only)';

    enchantments.push({
      internalId: fullId,
      name: meta ? meta.name : (isVoidPendant ? `Void Pendant: ${gemName}` : titleCaseId(relKey)),
      source,
      category: meta ? meta.cat : (isVoidPendant ? 'special' : normEquipCat(supp)),
      subCategory: meta?.technical || isVoidPendant ? 'Technical Marker' : (source === 'incendium' ? 'Incendium Armor' : source === 'stellarity' ? 'Stellarity' : 'Dungeons & Taverns'),
      maxLevel: Number(d.max_level || 1),
      status: meta ? meta.status : 'NOT TESTED',
      isTechnical: Boolean(meta?.technical || isVoidPendant),
      weight: Number(d.weight ?? 0),
      anvilCost: Number(d.anvil_cost ?? 0),
      en: {
        description: meta ? meta.descEn : (isVoidPendant ? `Internal Stellarity marker recording ${gemName} infusion on Void Pendant.` : `Datapack enchantment from ${wrap.pack}.`),
        effect: meta ? meta.effEn : (isVoidPendant ? 'Visual/state marker only (no direct enchantment effect).' : `Effect types: ${effTypes}.`),
        intendedEffect: meta ? meta.effEn : `Effect types: ${effTypes}.`,
        actualEffect: meta ? meta.effEn : `Effect types: ${effTypes}.`,
        trigger: isVoidPendant ? 'Internal Marker (Always Present on Variant)' : effTypes,
        compatibleItems: supp.replace(/#?minecraft:|#?nova_structures:|#?stellarity:|#?incendium:/g, '') || 'Internal Only',
        conflicts: excl.replace(/#?minecraft:|#?nova_structures:|#?stellarity:|#?incendium:/g, '') || 'None',
        obtainingMethod: meta ? meta.obtainEn : (isVoidPendant ? 'Pre-bound on Void Pendant variant' : wrap.pack),
        notes: meta?.noteEn || `Verified from exact-size Modrinth datapack ${wrap.pack}.`
      },
      id: {
        description: meta ? meta.descId : (isVoidPendant ? `Penanda teknis internal Stellarity untuk varian ${gemName} pada Void Pendant.` : `Enchantment datapack dari ${wrap.pack}.`),
        effect: meta ? meta.effId : (isVoidPendant ? 'Penanda visual/status saja (tanpa efek enchant langsung).' : `Tipe efek: ${effTypes}.`),
        intendedEffect: meta ? meta.effId : `Tipe efek: ${effTypes}.`,
        actualEffect: meta ? meta.effId : `Tipe efek: ${effTypes}.`,
        trigger: isVoidPendant ? 'Penanda Internal (Menempel pada Varian)' : effTypes,
        compatibleItems: supp.replace(/#?minecraft:|#?nova_structures:|#?stellarity:|#?incendium:/g, '') || 'Khusus Internal',
        conflicts: excl.replace(/#?minecraft:|#?nova_structures:|#?stellarity:|#?incendium:/g, '') || 'Tidak ada',
        obtainingMethod: meta ? meta.obtainId : (isVoidPendant ? 'Menempel pada varian Void Pendant' : wrap.pack),
        notes: meta?.noteId || `Terverifikasi dari datapack Modrinth ukuran identik ${wrap.pack}.`
      }
    });
  }

  // 6. ELITEMOBS (18: 14 Lua + 4 native)
  const emFiles = readJson(path.join(EXTRACT_DIR, 'em_all_files.json'));
  const emNativeFallback = {
    soulbind: { name: 'Soulbind', max: 1, slots: 'All Elite Items', conflicts: 'None' },
    blast_radius: { name: 'Blast Radius', max: 3, slots: 'Elite Custom Weapons', conflicts: 'None' },
    ignition: { name: 'Ignition', max: 3, slots: 'Elite Custom Weapons', conflicts: 'None' },
    multicast: { name: 'Multicast', max: 3, slots: 'Elite Staves / Wands', conflicts: 'None' }
  };
  for (const key of Object.keys(EM_DESCRIPTIONS).sort()) {
    const yml = emFiles[`${key}.yml`] || '';
    const name = yml.match(/^name:\s*(.+)$/m)?.[1]?.trim() || emNativeFallback[key]?.name || titleCaseId(key);
    const maxLevel = Number(yml.match(/^maxLevel:\s*(\d+)/m)?.[1] || emNativeFallback[key]?.max || 1);
    const slots = yml.match(/^validSlots:\s*\[([^\]]+)\]/m)?.[1]?.trim() || emNativeFallback[key]?.slots || 'Elite Gear';
    const confl = yml.match(/^conflicts:\s*\[([^\]]+)\]/m)?.[1]?.replace(/elitemobs:/g, '').trim() || emNativeFallback[key]?.conflicts || 'None';
    const d = EM_DESCRIPTIONS[key];
    const isSoulbind = key === 'soulbind';
    enchantments.push({
      internalId: `elitemobs:${key}`,
      name,
      source: 'elitemobs',
      category: ['plasma_boots', 'rail_boots', 'earthquake', 'hunter'].includes(key) ? 'armor' :
        ['drilling', 'ice_breaker'].includes(key) ? 'tool' :
          ['summon_merchant', 'summon_wolf', 'meteor_shower', 'grappling_hook', 'soulbind'].includes(key) ? 'special' : 'weapon',
      subCategory: emNativeFallback[key] ? 'EliteMobs Native' : 'EliteMobs Lua',
      maxLevel,
      status: isSoulbind ? 'WARNING' : 'NOT TESTED',
      isTechnical: false,
      weight: null,
      anvilCost: null,
      en: {
        description: d.en,
        effect: d.en,
        intendedEffect: d.en,
        actualEffect: d.en,
        trigger: d.trigEn,
        compatibleItems: slots,
        conflicts: confl,
        obtainingMethod: 'EliteMobs procedural drops (50% custom chance) & dungeon rewards',
        notes: isSoulbind
          ? 'Policy discrepancy: EliteMobs Soulbind is enabled while SuperEnchants & EnchantsSquared Soulbound are disabled (server uses /keepinv).'
          : 'EliteMobs-gear-only (preventEliteItemEnchantment: true blocks Vanilla enchanting on Elite items).'
      },
      id: {
        description: d.id,
        effect: d.id,
        intendedEffect: d.id,
        actualEffect: d.id,
        trigger: d.trigId,
        compatibleItems: slots,
        conflicts: confl === 'None' ? 'Tidak ada' : confl,
        obtainingMethod: 'Drop prosedural EliteMobs (peluang custom 50%) & hadiah dungeon',
        notes: isSoulbind
          ? 'Catatan kebijakan: Soulbind EliteMobs tetap menyala padahal Soulbound di SuperEnchants & EnchantsSquared dimatikan (server memakai /keepinv).'
          : 'Khusus gear EliteMobs (preventEliteItemEnchantment: true memblokir enchant Vanilla pada item Elite).'
      }
    });
  }

  // 7. FREEMINECRAFTMODELS (14 unique Lua — 3 shared MagmaCore IDs deduped under EliteMobs!)
  for (const f of FMM_UNIQUE) {
    enchantments.push({
      internalId: `freeminecraftmodels:${f.id}`,
      name: f.name,
      source: 'fmm',
      category: f.cat,
      subCategory: 'FMM MagmaCore Lua',
      maxLevel: f.max,
      status: 'NOT TESTED',
      isTechnical: false,
      weight: null,
      anvilCost: null,
      en: {
        description: f.en,
        effect: f.en,
        intendedEffect: f.en,
        actualEffect: f.en,
        trigger: 'Custom FMM Item Script',
        compatibleItems: f.items,
        conflicts: 'None listed',
        obtainingMethod: 'FreeMinecraftModels custom items / workbench',
        notes: 'Deduped against EliteMobs: blast_radius, ignition, and multicast share MagmaCore IDs and are counted under EliteMobs only.'
      },
      id: {
        description: f.idText,
        effect: f.idText,
        intendedEffect: f.idText,
        actualEffect: f.idText,
        trigger: 'Skrip Item Custom FMM',
        compatibleItems: f.items,
        conflicts: 'Tidak tercatat',
        obtainingMethod: 'Item custom / workbench FreeMinecraftModels',
        notes: 'Sudah dideduplikasi terhadap EliteMobs: blast_radius, ignition, dan multicast memakai ID MagmaCore sama sehingga hanya dihitung di EliteMobs.'
      }
    });
  }

  // Deduplication & sanity assertions
  const idSet = new Set();
  const dups = [];
  for (const e of enchantments) {
    if (idSet.has(e.internalId)) dups.push(e.internalId);
    idSet.add(e.internalId);
  }
  if (dups.length) throw new Error(`Duplicate internalIds found: ${dups.join(', ')}`);

  // Compute stats automatically
  const bySource = {};
  const byStatus = { PASS: 0, WARNING: 0, FAILED: 0, DISABLED: 0, 'NOT TESTED': 0 };
  const byCategory = {};
  let playerFacing = 0;
  let technicalCount = 0;
  for (const e of enchantments) {
    bySource[e.source] = (bySource[e.source] || 0) + 1;
    byStatus[e.status] = (byStatus[e.status] || 0) + 1;
    byCategory[e.category] = (byCategory[e.category] || 0) + 1;
    if (e.isTechnical) technicalCount++;
    else playerFacing++;
  }

  const db = {
    meta: {
      generatedAt: '2026-12-24',
      serverVersion: 'Paper 26.3-277',
      auditMode: 'READ-ONLY LIVE + EXACT MATCHED ARCHIVES',
      totalRegistered: enchantments.length,
      playerFacing,
      technicalMarkers: technicalCount,
      bySource,
      byStatus,
      byCategory
    },
    sources: [
      { id: 'superenchants', name: 'SuperEnchants', version: '5.0.2', type: 'Plugin', status: 'ACTIVE', playerCount: 131, techCount: 0, noteEn: '119 active in default/ + 12 disabled in disabled/. 4 live name overrides.', noteId: '119 aktif di default/ + 12 dinonaktifkan di disabled/. 4 override nama live.' },
      { id: 'enchantssquared', name: 'Enchants Squared', version: '2.5.20-AMORFATI-26.3', type: 'Plugin', status: 'ACTIVE', playerCount: 60, techCount: 0, noteEn: '58 enabled + 2 disabled (flight, soulbound). Live audit reported 62 loaded vs 63 configured (core+Valhalla).', noteId: '58 aktif + 2 dinonaktifkan (flight, soulbound). Audit live mencatat 62 termuat vs 63 terkonfigurasi (core+Valhalla).' },
      { id: 'valhalla_es', name: 'ValhallaMMO-ES Bridge', version: 'ValhallaMMO 1.10.5', type: 'Plugin Bridge', status: 'ACTIVE', playerCount: 5, techCount: 0, noteEn: '5 Valhalla stat enchants loaded through EnchantsSquared config_valhallammo.yml. Counted once.', noteId: '5 enchant stat Valhalla dimuat lewat EnchantsSquared config_valhallammo.yml. Dihitung sekali.' },
      { id: 'vanilla', name: 'Vanilla Minecraft', version: '26.3 (1.21.11+)', type: 'Built-in', status: 'ACTIVE', playerCount: 43, techCount: 0, noteEn: 'Includes Lunge (Spear) & Mace trio. 33 enchants amplified by ValhallaMMO Enchanting Skill.', noteId: 'Termasuk Lunge (Spear) & trio Mace. 33 enchant diperkuat Skill Enchanting ValhallaMMO.' },
      { id: 'incendium', name: 'Incendium Legacy', version: 'v5.5.4+26.3', type: 'Datapack', status: 'ACTIVE', playerCount: 1, techCount: 0, noteEn: '1 true enchantment (poison_protection). Custom weapons/shields listed separately.', noteId: '1 enchant asli (poison_protection). Senjata/shield custom dipisahkan tersendiri.' },
      { id: 'stellarity', name: 'Stellarity', version: '6.0.1', type: 'Datapack', status: 'ACTIVE', playerCount: 8, techCount: 15, noteEn: '8 player enchants + 6 weapon-bound technical + 9 Void Pendant markers. The End currently locked.', noteId: '8 enchant pemain + 6 teknis senjata + 9 penanda Void Pendant. The End sementara dikunci.' },
      { id: 'dnt', name: 'Dungeons & Taverns + Mansion Overhaul', version: 'v6.2.0 / 2.2.1', type: 'Datapack', status: 'ACTIVE', playerCount: 17, techCount: 2, noteEn: '17 treasure enchants (nova_structures) + 2 technical mob-spawner markers.', noteId: '17 enchant treasure (nova_structures) + 2 penanda teknis spawner mob.' },
      { id: 'elitemobs', name: 'EliteMobs', version: 'Live JAR (15.3 MB)', type: 'Plugin', status: 'ACTIVE', playerCount: 18, techCount: 0, noteEn: '14 Lua + 4 native (blast_radius, ignition, multicast, soulbind). Elite-gear-only.', noteId: '14 Lua + 4 native (blast_radius, ignition, multicast, soulbind). Khusus gear Elite.' },
      { id: 'fmm', name: 'FreeMinecraftModels (MagmaCore)', version: 'Live JAR', type: 'Plugin', status: 'ACTIVE', playerCount: 14, techCount: 0, noteEn: '17 files minus 3 shared MagmaCore IDs deduped under EliteMobs = 14 unique.', noteId: '17 file dikurangi 3 ID MagmaCore sama yang dideduplikasi ke EliteMobs = 14 unik.' },
      { id: 'amorfati', name: 'AmorfatiCore', version: '1.0.0', type: 'Custom Plugin', status: 'ACTIVE', playerCount: 0, techCount: 0, noteEn: '0 standalone custom enchant IDs. Provides 8 enchantment management/economy/fix systems.', noteId: '0 ID enchant custom mandiri. Menyediakan 8 sistem manajemen/ekonomi/perbaikan enchant.' }
    ],
    zeroEnchantSources: [
      { name: 'Decubed Dungeons', version: 'V1.13.1 [26.3]', kind: 'Datapack', noteEn: '3 loot tables, 2 functions, 0 enchantment definitions.', noteId: '3 loot table, 2 fungsi, 0 definisi enchantment.' },
      { name: 'DnT Ancient City Overhaul', version: 'v4', kind: 'Datapack', noteEn: '15 loot tables, 2 tag overlays, 0 new enchantment definitions.', noteId: '15 loot table, 2 tag overlay, 0 definisi enchantment baru.' },
      { name: 'Explorify', version: 'v1.6.6', kind: 'Datapack', noteEn: '3 loot tables, 0 enchantments.', noteId: '3 loot table, 0 enchantment.' },
      { name: 'Grim Kingdoms Vanilla', version: '1.21+26+', kind: 'Datapack', noteEn: 'Pure structure generation, 0 enchantments.', noteId: 'Murni generasi struktur, 0 enchantment.' },
      { name: 'Terralith', version: 'v2.6.5+26.3', kind: 'Datapack', noteEn: 'Biome & terrain generator, 0 enchantments.', noteId: 'Generator biome & terrain, 0 enchantment.' },
      { name: 'Trek', version: '26.3 B0.6.2.1', kind: 'Datapack', noteEn: '104 loot tables, 0 enchantments.', noteId: '104 loot table, 0 enchantment.' },
      { name: 'Deadly Deadly Dungeon', version: 'v1.0.6-MC-26.3', kind: 'Datapack', noteEn: '78 loot tables, 3 functions, 0 enchantments.', noteId: '78 loot table, 3 fungsi, 0 enchantment.' },
      { name: 'Towns and Towers', version: '26.3', kind: 'Datapack', noteEn: '16 loot tables, 0 enchantments.', noteId: '16 loot table, 0 enchantment.' },
      { name: 'Tidal Towns', version: '2.0', kind: 'Datapack', noteEn: 'Ocean structures, 0 enchantments.', noteId: 'Struktur laut, 0 enchantment.' },
      { name: 'Tru.e-Ending', version: '1.1.4d', kind: 'Datapack', noteEn: 'Boss/End rework, 141 functions, 0 enchantments.', noteId: 'Rework boss/End, 141 fungsi, 0 enchantment.' },
      { name: 'lobby_antivoid / no-build-limit / sleep', version: 'Built-in / Plugin', kind: 'Datapack', noteEn: 'Utility packs, 0 enchantments.', noteId: 'Pack utilitas, 0 enchantment.' },
      { name: 'LevelTools', version: '2.2.0', kind: 'Plugin', noteEn: 'Tool XP leveling progression only, 0 enchantments.', noteId: 'Progresi XP level alat saja, 0 enchantment.' },
      { name: 'MoreSwords', version: '1.0', kind: 'Plugin', noteEn: '64 custom sword items & abilities, 0 enchantments.', noteId: '64 item pedang custom & ability, 0 enchantment.' },
      { name: 'ValhallaTrinkets', version: '2.9.1', kind: 'Plugin', noteEn: 'Trinket equipment & passive stats, 0 enchantments.', noteId: 'Perlengkapan trinket & stat pasif, 0 enchantment.' },
      { name: 'InfernalMobsPlus / MythicMobs / LevelledMobs', version: '1.5.0 / 5.14.0 / 4.5.3.2', kind: 'Plugin', noteEn: 'Mob difficulty & boss engines, 0 player enchantments.', noteId: 'Sistem kesulitan mob & boss, 0 enchantment pemain.' }
    ],
    valhallaScalings: valScalings,
    nonEnchantmentItems: {
      incendium: [
        { category: 'Weapons (11)', items: 'Blazing Hatchet, Chilling Blade, Firestorm, Greatsword of Sacrifice, Multiplex Crossbow, Ragnarok, Scarlet Dagger, Sentry\'s Wrath, Trailblazer, Voltaic Trident, Withersbane', noteEn: 'Artifact weapons with custom abilities (not enchantments).', noteId: 'Senjata artefak ber-ability custom (bukan enchantment).' },
        { category: 'Shields (3)', items: 'Necrotic Shield, Prismatic Shield, Radiation Shield', noteEn: 'Custom attribute/effect shields.', noteId: 'Perisai dengan atribut/efek custom.' },
        { category: 'Armor, Tools & Relics', items: 'Hazmat Suit (carries poison_protection), Hefty Pickaxe, Infernal Wings (Elytra restricted), Daybreaker, Holy Wrath, Scout\'s Battle Helm, Scroll of Returning, Warping Witherblade, Torch of Lunacy, Unstable Powder', noteEn: 'Special loot items & consumables separated from true enchantments.', noteId: 'Item loot khusus & konsumsi yang dipisahkan dari enchantment asli.' }
      ],
      stellarity: [
        { category: 'Weapons (16)', items: 'Ancient Wooden Sword, Call of the Void, Dragonblade, Fluffy Hammer, Harvester, Kaleidoscope, Prismatic Punch, Prismember, Sandstorm Trident, Sharanga, Slayer Crossbow, Spectral Fury, Starless Scythe, Stellar Striker, Tamaris, The Beginning and the End', noteEn: 'Custom End weapons; several use hidden _technical/* enchants for abilities.', noteId: 'Senjata custom End; beberapa memakai enchant teknis _technical/* untuk ability.' },
        { category: 'Spellbooks (6)', items: 'Book of Conveyance, Book of Jinx, Book of Light, Book of Obstruct, Book of Return, Book of Updraft', noteEn: 'Active spellbook items (not enchantments).', noteId: 'Buku sihir aktif (bukan enchantment).' },
        { category: 'Tools (7)', items: 'Fisher of Voids, Shulker Axe, Shulker Hoe, Shulker Pickaxe, Shulker Shovel, Shulker Spear, Shulker Sword', noteEn: 'Custom End-tier tools.', noteId: 'Perkakas tier End custom.' },
        { category: 'Trinkets (14)', items: 'Bell Flower, Copper Elektra Shield, Crest of the End, Decayed Clover, Duskberry, Enderman Hand, Life Crystal, Prismatic Pearl, Prismatic Shield, Radiant Jewel, Satchel of Voids, Soaring Insignia, Starstruck Shield, Void Pendant (9 gem variants)', noteEn: 'Passive/active relics; Void Pendant uses marker enchants only.', noteId: 'Relik pasif/aktif; Void Pendant hanya memakai enchant penanda.' }
      ],
      amorfati: [
        { category: 'Mythic Weapon', items: 'Sword of Abyssal (Abyssal Rift: +25% Cleave, Wither & Slowness, 5s CD)', noteEn: 'Custom PDC weapon ability (also carries Vanilla Lv.10 + top SE enchants).', noteId: 'Ability senjata PDC custom (sekaligus membawa enchant Vanilla Lv.10 + SE terbaik).' },
        { category: 'Oceanic Armor Sets (5)', items: 'Tidewatcher, Ambercrest, Abyssal, Lumina, Destiny Sovereign (2pc/4pc set bonuses)', noteEn: 'Armor set bonus engine (ArmorSetAbilityModule), not enchantments.', noteId: 'Bonus set armor 2pc/4pc (ArmorSetAbilityModule), bukan enchantment.' },
        { category: 'Custom Trinkets (16)', items: 'AMORFATI Relic Trinkets integrated with ValhallaTrinkets', noteEn: 'Passive/active slot relics, separate from enchantments.', noteId: 'Relik slot pasif/aktif, terpisah dari enchantment.' }
      ]
    },
    amorfatiSystems: [
      { name: '/enchanter', status: 'LIVE', descEn: '6-tier Mystery Enchantment Book shop using XP levels (Simple 15, Unique 25, Elite 40, Ultimate 60, Legendary 85, Fabled 120).', descId: 'Toko Mystery Book 6 tier memakai level XP (Simple 15, Unique 25, Elite 40, Ultimate 60, Legendary 85, Fabled 120).' },
      { name: '/tinkerer', status: 'LIVE', descEn: 'Recycles unwanted Enchanted Books into XP levels and Magic Dust (+Success Rate %).', descId: 'Mendaur ulang buku enchant tak terpakai menjadi level XP dan Magic Dust (+Success Rate %).' },
      { name: '/alchemist', status: 'LIVE', descEn: 'Applies Magic Dust onto Enchanted Books (up to 100%) or merges 2 identical books to level + 1.', descId: 'Menggabungkan Magic Dust ke buku enchant (maks 100%) atau menyatukan 2 buku kembar ke level + 1.' },
      { name: 'EnchantDragDropModule (/applyenchant)', status: 'LIVE', descEn: 'Drag-and-drop book application (Java) and /applyenchant (Bedrock). Weapons/armor are 100% safe on fail; only the book burns.', descId: 'Pasang buku drag-and-drop (Java) dan /applyenchant (Bedrock). Senjata/armor selalu 100% aman jika gagal; hanya buku yang hangus.' },
      { name: 'AnvilCostManagerModule', status: 'LIVE', descEn: 'Resets Prior Work Penalty and curves heavy anvil repair costs <= 35 levels (eliminates Vanilla "Too Expensive!").', descId: 'Mereset Prior Work Penalty dan meratakan biaya anvil berat <= 35 level (menghapus "Too Expensive!" Vanilla).' },
      { name: 'GrindstoneBookCleanupModule', status: 'LIVE', descEn: 'Replaces disenchanted books with clean stackable Vanilla books (zero leftover Success/Destroy Rate lore or PDC).', descId: 'Mengganti buku hasil grindstone menjadi buku Vanilla bersih yang dapat ditumpuk tanpa sisa lore/PDC.' },
      { name: 'EnchantBalanceModule', status: 'LIVE', descEn: 'Live (dry-run: false): scales combat enchant bonuses down by 0%–25% cap based on AlonsoLeagues rank (40%), ValhallaMMO power (35%), and balance (25%).', descId: 'Aktif live (dry-run: false): memangkas bonus enchant tempur 0%–25% berdasarkan rank (40%), skill ValhallaMMO (35%), dan saldo (25%).' },
      { name: 'SuperEnchantsNullLootFixModule', status: 'LIVE', descEn: 'Prevents null LootTable crashes and Deflecting zero-vector crashes on Paper 26.3.', descId: 'Mencegah crash LootTable null dan crash vektor nol Deflecting pada Paper 26.3.' },
      { name: 'AutoreelSkillFixModule', status: 'STAGED', descEn: 'Compiled & staged in c29_staged (pending next Maintenance) to make SuperEnchants Auto Reel fire real PlayerFishEvent(CAUGHT_FISH) for ValhallaMMO XP.', descId: 'Terkompilasi di c29_staged (menunggu jadwal MT) agar Auto Reel memicu PlayerFishEvent(CAUGHT_FISH) asli bagi XP ValhallaMMO.' }
    ],
    compatibilityMatrix: {
      weapon: [
        { pair: 'Sharpness vs Smite / BoA / Density / Breach', rule: 'CONFLICT', en: 'Mutually exclusive in Vanilla. Sword of Abyssal holds unsafe mythic overrides.', id: 'Saling bertentangan di Vanilla. Sword of Abyssal memakai override mythic khusus.' },
        { pair: 'Stellarity Critical Strike vs Vanilla Damage Set', rule: 'CONFLICT', en: 'Conflicts with #minecraft:exclusive_set/damage (Sharpness/Smite/BoA).', id: 'Konflik dengan #minecraft:exclusive_set/damage (Sharpness/Smite/BoA).' },
        { pair: 'DnT Illagers Bane vs Vanilla Damage Set', rule: 'CONFLICT', en: 'Conflicts with #minecraft:exclusive_set/damage.', id: 'Konflik dengan #minecraft:exclusive_set/damage.' },
        { pair: 'Mace Density vs Breach', rule: 'CONFLICT', en: 'Vanilla forbids combining Density and Breach on the same Mace.', id: 'Vanilla melarang penggabungan Density dan Breach pada satu Mace.' },
        { pair: 'SuperEnchants + Enchants Squared (Weapons)', rule: 'STACKING', en: 'Stored separately (Registry vs PDC); max 5 ES enchants per item, unlimited SE subject to anvil/drag-drop rules.', id: 'Disimpan terpisah (Registry vs PDC); maks 5 ES per item, SE mengikuti aturan drag-drop/anvil.' },
        { pair: 'Java Sweeping Edge vs Bedrock', rule: 'PLATFORM', en: 'Sweeping Edge only applies AoE sweep on Java; Bedrock clients do not execute vanilla sweep attacks.', id: 'Sweeping Edge hanya aktif di Java; Bedrock tidak memiliki serangan sapuan vanilla.' }
      ],
      armor: [
        { pair: 'Protection vs Fire / Blast / Projectile Protection', rule: 'CONFLICT', en: 'Mutually exclusive per piece; combine different armor pieces to diversify EPF up to 80% cap.', id: 'Saling bertentangan per potong armor; kombinasikan antar-slot hingga batas 80% EPF.' },
        { pair: 'Depth Strider vs Frost Walker', rule: 'CONFLICT', en: 'Vanilla boots conflict.', id: 'Konflik sepatu Vanilla.' },
        { pair: 'Stellarity Dune Speed vs Soul Speed', rule: 'CONFLICT', en: 'Explicitly listed in Dune Speed exclusive_set.', id: 'Tercatat eksplisit pada exclusive_set Dune Speed.' },
        { pair: 'SE Heavy (Titan Guard) vs Lightweight', rule: 'CONFLICT', en: 'Explicitly conflicting in live SuperEnchants YAML.', id: 'Tercatat eksplisit konflik pada YAML live SuperEnchants.' },
        { pair: 'SE Blood Mend / Overload / Growth + ES Vigorous', rule: 'STACKING', en: 'Different attribute/effect engines; passive Regen/Absorption/HP stack, but SE Blood Mend & Overload do not scale above Lv.I.', id: 'Engine berbeda sehingga efek menumpuk, namun Blood Mend & Overload SE tidak naik di atas Lv.I.' },
        { pair: 'EliteMobs Earthquake vs Plasma Boots vs Railboots', rule: 'CONFLICT', en: 'Explicit conflicts in EliteMobs Lua YAML (boots slot).', id: 'Konflik eksplisit pada YAML EliteMobs (slot boots).' }
      ],
      tool: [
        { pair: 'Fortune vs Silk Touch', rule: 'CONFLICT', en: 'Mutually exclusive on all Vanilla tools.', id: 'Saling bertentangan pada semua perkakas Vanilla.' },
        { pair: 'ES Excavation vs ES Tree Feller (Deforestation)', rule: 'CONFLICT', en: 'Explicitly listed in live ES config.yml.', id: 'Tercatat eksplisit di config.yml ES live.' },
        { pair: 'DnT Photosynthesis vs Mending', rule: 'CONFLICT', en: 'Both sit inside #minecraft:exclusive_set/repair.', id: 'Keduanya berada di dalam #minecraft:exclusive_set/repair.' },
        { pair: 'SE Excavator vs ES Excavation', rule: 'SIMILAR', en: 'SE Excavator mines 3x3–7x7; ES Excavation live max_level=1 mines 2 blocks vertical. Avoid stacking both on one pickaxe.', id: 'SE Excavator menambang 3x3–7x7; ES Excavation live max_level=1 hanya 2 blok vertikal. Hindari menumpuk keduanya.' },
        { pair: 'Grindstone Disenchanting', rule: 'SAFE', en: 'GrindstoneBookCleanupModule outputs clean stackable Vanilla books (Java & Bedrock).', id: 'GrindstoneBookCleanupModule menghasilkan buku Vanilla bersih yang dapat ditumpuk (Java & Bedrock).' }
      ],
      fishing: [
        { pair: 'Lure + Luck of the Sea + SE Angler + SE Bait', rule: 'STACKING', en: 'Compatible on Fishing Rods; normal catches trigger ValhallaMMO Fishing XP once.', id: 'Kompatibel pada pancing; tangkapan normal memicu XP Fishing ValhallaMMO satu kali.' },
        { pair: 'SE Auto Reel + ValhallaMMO Fishing', rule: 'FAILED', en: 'Live Auto Reel bypasses PlayerFishEvent(CAUGHT_FISH) -> 0 Fishing Skill XP. Pending fix in c29_staged.', id: 'Auto Reel live melewati PlayerFishEvent(CAUGHT_FISH) -> 0 XP Skill Fishing. Menunggu perbaikan MT.' },
        { pair: 'Bedrock Fishing Mechanics', rule: 'PLATFORM', en: 'Supported with BedrockFishingFixModule; use /applyenchant (Main Hand rod, Offhand book) to apply books on touch devices.', id: 'Didukung oleh BedrockFishingFixModule; pakai /applyenchant (pancing di Main Hand, buku di Offhand) untuk memasang buku di HP.' }
      ],
      custom_equipment: [
        { pair: 'EliteMobs Gear + Vanilla/SE Anvil', rule: 'CONFLICT', en: 'preventEliteItemEnchantment: true and preventEliteItemDisenchantment: true lock Elite gear from vanilla enchanting.', id: 'preventEliteItemEnchantment: true dan preventEliteItemDisenchantment: true mengunci gear Elite dari enchant vanilla.' },
        { pair: 'Stellarity Weapons + _technical/* Enchants', rule: 'LOCKED', en: 'Pre-bound weapon abilities (Draconic, Daybroken, Soul Harvest) conflict with Fire Aspect/Sharpness as defined in JSON.', id: 'Ability senjata bawaan (Draconic, Daybroken, Soul Harvest) berkonflik dengan Fire Aspect/Sharpness sesuai JSON.' },
        { pair: 'Elytra Enchants (Plated, Soaring, Wax Wings)', rule: 'RESTRICTED', en: 'Skyward & Slipstream disabled; Elytra flight restricted by ElytraControlModule.', id: 'Skyward & Slipstream nonaktif; penggunaan Elytra dibatasi oleh ElytraControlModule.' },
        { pair: 'ValhallaMMO Over-Level Scaling (33 Vanilla)', rule: 'STACKING', en: 'High Enchanting skill boosts Vanilla enchants above max (Quick Charge capped at Lv.V).', id: 'Skill Enchanting tinggi mengangkat level enchant Vanilla di atas batas normal (Quick Charge dibatasi Lv.V).' }
      ],
      trinkets: [
        { pair: 'ValhallaTrinkets + Enchantments', rule: 'STACKING', en: 'Trinkets live in separate accessory slots (3 default unlocked) and never consume the 5-ES or anvil item limits.', id: 'Trinkets berada di slot aksesori terpisah (3 slot default terbuka) dan tidak memakan batas 5 ES maupun slot anvil.' },
        { pair: 'EnchantDragDropModule Safety Guard', rule: 'SAFE', en: 'Automatically skips ValhallaTrinkets/AMORFATI Enchanted-Book-base trinkets (CMD >= 7780000) so trinkets cannot be consumed as enchant books.', id: 'Otomatis melewati trinket berbahan dasar Enchanted Book (CMD >= 7780000) agar tidak terpakai sebagai buku enchant.' },
        { pair: 'Grindstone Trinket Protection', rule: 'SAFE', en: 'GrindstoneBookCleanupModule blocks disenchanting any Trinket item.', id: 'GrindstoneBookCleanupModule memblokir proses disenchant pada item Trinket.' }
      ]
    },
    duplicateAudit: [
      { effect: 'Survival Flight / Jetpack', pair: 'SE:jetpack vs ES:flight', type: 'incompatible', en: 'Both disabled live to prevent free survival flight and anti-cheat triggers.', id: 'Keduanya dinonaktifkan di server live untuk mencegah terbang bebas dan pemicu anti-cheat.' },
      { effect: 'Keep Item On Death', pair: 'SE:soulbound vs ES:soulbound vs EM:soulbind', type: 'incompatible', en: 'SE & ES disabled (server uses /keepinv + PayForDeath); EM:soulbind remains active on Elite drops only (review recommended).', id: 'SE & ES nonaktif (server memakai /keepinv + PayForDeath); EM:soulbind masih menyala khusus drop Elite (perlu ditinjau).' },
      { effect: 'Auto-Smelt Ores', pair: 'SE:autosmelt vs ES:sunforged', type: 'single_active', en: 'Both auto-smelt mined ores via separate block-break listeners; avoid stacking both on one pickaxe.', id: 'Keduanya melebur ore lewat listener terpisah; hindari menumpuk keduanya pada satu pickaxe.' },
      { effect: 'Tree Felling', pair: 'SE:timber vs ES:tree_feller vs FMM:arboreal_terminator', type: 'single_active', en: 'Three separate tree-fellers; single active enchant per axe recommended to avoid duplicate break events.', id: 'Tiga sistem penebang pohon terpisah; disarankan satu per kapak agar tidak memicu event pecah ganda.' },
      { effect: 'Area Mining', pair: 'SE:excavator vs ES:excavation vs EM:drilling', type: 'replacing', en: 'SE Excavator mines 3x3–7x7, ES Excavation live max Lv.1 mines 2 blocks, EM Drilling is Elite-tool only.', id: 'SE Excavator 3x3–7x7, ES Excavation live maks Lv.1 hanya 2 blok, EM Drilling khusus alat Elite.' },
      { effect: 'Telekinesis / Direct Pickup', pair: 'SE:janitor vs ES:telekinesis', type: 'single_active', en: 'Both move drops directly into inventory; harmless together but redundant.', id: 'Keduanya memindahkan drop langsung ke inventory; aman bersama tetapi redundan.' },
      { effect: 'Lightning Strike', pair: 'SE:lightning vs ES:lightning (Ionizing) vs EM:lightning', type: 'stacking', en: 'Independent chance/cooldown procs (SE 6s CD + right-click, ES attack proc, EM vs Elite only).', id: 'Pemicu peluang/cooldown independen (SE CD 6d + klik kanan, ES hit, EM khusus Elite).' },
      { effect: 'Lifesteal', pair: 'SE:healthsteal vs SE:vampiric vs ES:vampiric (Soul Eater)', type: 'stacking', en: 'SE Healthsteal is melee, SE Vampiric is bow/arrow, ES Soul Eater is melee + kill heal (capped 2 HP/hit).', id: 'SE Healthsteal untuk melee, SE Vampiric untuk panah, ES Soul Eater untuk melee + heal saat kill (maks 2 HP/hit).' },
      { effect: 'Wither On Hit', pair: 'SE:withering vs ES:withering vs DnT:wither_coated', type: 'stacking', en: 'All apply Wither from separate sources; Vanilla refreshes duration/takes strongest amplifier.', id: 'Semua memberi Wither dari sumber terpisah; Minecraft menimpa durasi/memilih amplifier terkuat.' },
      { effect: 'Poison Protection / Immunity', pair: 'Incendium:poison_protection vs DnT:antidote', type: 'replacing', en: 'Incendium covers Poison (20%/piece, 100% full set); DnT Antidote covers #nova_structures:magic on chestplate.', id: 'Incendium melindungi Poison (20%/potong, 100% set penuh); DnT Antidote melindungi magic pada chestplate.' },
      { effect: 'Step Height Boost', pair: 'ES:step_height (Strider) vs DnT:traveler', type: 'replacing', en: 'Both modify minecraft:step_height attribute; highest modifier applies cleanly.', id: 'Keduanya mengubah atribut minecraft:step_height; nilai tertinggi berlaku bersih.' },
      { effect: 'Critical Hit Chance', pair: 'SE:critical (OFF) vs Stellarity:critical_strike vs EM:critical_strikes', type: 'single_active', en: 'SE Critical is disabled; Stellarity (2× next hit) & EM (Elite gear sum) operate on separate rules.', id: 'SE Critical nonaktif; Stellarity (×2 hit berikutnya) & EM (khusus gear Elite) berjalan dengan aturan terpisah.' },
      { effect: 'MagmaCore Shared IDs', pair: 'EM:{blast_radius,ignition,multicast} vs FMM same IDs', type: 'single_active', en: 'Identical MagmaCore namespace engine — deduplicated once under EliteMobs in master totals.', id: 'Mesin namespace MagmaCore identik — dideduplikasi sekali di bawah EliteMobs pada total master.' },
      { effect: 'Explosive On Kill vs Sneak', pair: 'SE:explosive (OFF) / SE:detonate (OFF) vs ES:exploding (ON)', type: 'single_active', en: 'SE explosive/detonate disabled; ES Exploding triggers a kill-death flame pulse only.', id: 'SE explosive/detonate nonaktif; ES Exploding hanya memicu ledakan api saat kill.' }
    ],
    knownIssues: [
      { id: 'superenchants:autoreel', severity: 'FAILED', titleEn: 'Auto Reel — 0 Fishing Skill Points (ValhallaMMO)', titleId: 'Auto Reel — 0 Poin Skill Fishing (ValhallaMMO)', detailEn: 'SuperEnchants UtilityActions$AUTO_REEL bypasses PlayerFishEvent(CAUGHT_FISH). Fix compiled in AutoreelSkillFixModule (staged in c29_staged for next Maintenance).', detailId: 'UtilityActions$AUTO_REEL melewati PlayerFishEvent(CAUGHT_FISH). Perbaikan AutoreelSkillFixModule sudah terkompilasi di c29_staged menunggu jadwal MT.' },
      { id: 'superenchants:scaling_4', severity: 'WARNING', titleEn: '4 Non-Scaling SuperEnchants YAMLs (consume, lightning, overload, rejuvenation)', titleId: '4 YAML SuperEnchants Tanpa Scaling Level (consume, lightning, overload, rejuvenation)', detailEn: 'Configured max-level is 3, but YAML effects blocks never reference `level`, making Lv. I–III identical.', detailId: 'max-level bernilai 3, tetapi blok effects YAML tidak memakai `level` sehingga Lv. I–III sama kuat.' },
      { id: 'enchantssquared:count_mismatch', severity: 'WARNING', titleEn: 'Enchants Squared Live Count (62 loaded vs 63 configured)', titleId: 'Selisih Jumlah Live Enchants Squared (62 termuat vs 63 terkonfigurasi)', detailEn: '`amorfati enchant audit` printed `[Live ES loaded=62]` while configs enable 58 core + 5 ValhallaMMO-ES = 63. Investigate plugin load order/startup logs during next Maintenance.', detailId: '`amorfati enchant audit` menampilkan `[Live ES loaded=62]` sementara config mengaktifkan 58 core + 5 ValhallaMMO-ES = 63. Perlu cek log startup saat MT.' },
      { id: 'superenchants:airwalker', severity: 'WARNING', titleEn: 'Airwalker & Stellarity End Treasures — Locked Dimension', titleId: 'Airwalker & Treasure End Stellarity — Dimensi Terkunci', detailEn: 'The End is locked via DimensionalLock, preventing normal access to Airwalker flight and Stellarity End treasure loot (Critical Strike, Dune Speed, Void Shot, Void Strike).', detailId: 'Dimensi The End ditutup oleh DimensionalLock sehingga akses Airwalker serta loot End Stellarity (Critical Strike, Dune Speed, Void Shot, Void Strike) tertahan.' },
      { id: 'elytra:restricted', severity: 'WARNING', titleEn: 'Elytra Enchantments (Plated, Soaring, Wax Wings)', titleId: 'Enchantment Elytra (Plated, Soaring, Wax Wings)', detailEn: 'Skyward & Slipstream are disabled, and Elytra usage is restricted server-wide by ElytraControlModule.', detailId: 'Skyward & Slipstream dinonaktifkan, sementara penggunaan Elytra dibatasi oleh ElytraControlModule.' },
      { id: 'superenchants:deflecting', severity: 'WARNING', titleEn: 'Deflecting Zero-Vector Crash (Mitigated Live)', titleId: 'Crash Vektor Nol Deflecting (Tertangani Live)', detailEn: 'Same-position shooter/victim throws IllegalArgumentException ("x not finite"); safely caught by AmorfatiCore SuperEnchantsNullLootFixModule.', detailId: 'Posisi penembak/korban identik memicu IllegalArgumentException ("x not finite"); ditangani aman oleh SuperEnchantsNullLootFixModule.' },
      { id: 'elitemobs:soulbind', severity: 'WARNING', titleEn: 'EliteMobs Soulbind Enabled vs Disabled SE/ES Soulbound', titleId: 'Soulbind EliteMobs Aktif vs Soulbound SE/ES Nonaktif', detailEn: 'Server keeps /keepinv and disabled SE/ES Soulbound, but EliteMobs native soulbind.yml remains enabled on Elite items.', detailId: 'Server memakai /keepinv dan mematikan Soulbound SE/ES, namun soulbind.yml bawaan EliteMobs tetap menyala pada item Elite.' },
      { id: 'kattersstructures:light', severity: 'WARNING', titleEn: 'Orphaned Datapack Error: kattersstructures:light', titleId: 'Error Sisa Datapack Lama: kattersstructures:light', detailEn: 'Live console logged chiseled_bookshelf serialization error for `kattersstructures:light` (Lv.1/2) from a removed datapack.', detailId: 'Console live mencatat error serialisasi chiseled_bookshelf untuk `kattersstructures:light` (Lv.1/2) dari datapack yang sudah dihapus.' },
      { id: 'disabled:14', severity: 'DISABLED', titleEn: '14 Intentionally Disabled Enchantments (12 SE + 2 ES)', titleId: '14 Enchantment Sengaja Dinonaktifkan (12 SE + 2 ES)', detailEn: 'SE: ascend, blastoff, critical, detonate, explosive, homing, jetpack, skyward, slipstream, soulbound, teleport, thanos. ES: flight, soulbound. Existing player items are never auto-stripped.', detailId: 'SE: ascend, blastoff, critical, detonate, explosive, homing, jetpack, skyward, slipstream, soulbound, teleport, thanos. ES: flight, soulbound. Item pemain lama tidak pernah dihapus otomatis.' }
    ],
    enchantments
  };

  // Validate zero Indonesian leaks in EN strings & zero empty fields
  const ID_LEAK_RE = /\b(dengan|untuk|sebagai|atau|tidak|yang|bisa|pemain|panduan|halaman|seluruh|sebelum|sesudah|saat|jika|hanya|akan|telah|sudah|dapatkan|gunakan|melalui|berlaku|harga|fitur|sistem|adalah|kamu|mereka|semua|setiap|lainnya|masih|belum|wajib|khusus|tanpa|karena|agar|supaya|seperti|termasuk|terdapat|tersedia|unduh|buka|tutup|pilih|kirim|salin|disalin|terbaru|lengkap|resmi|gratis|biaya|hadiah|poin|tingkat|ubah|bahasa|berhasil|gagal|simpan|hapus|aktif|nonaktif)\b/gi;
  const leaks = [];
  for (const e of enchantments) {
    for (const field of ['description', 'effect', 'intendedEffect', 'actualEffect', 'trigger', 'compatibleItems', 'conflicts', 'obtainingMethod', 'notes']) {
      if (!e.en[field] || !e.id[field]) {
        throw new Error(`Empty localized field ${field} on ${e.internalId}`);
      }
      const cleaned = e.en[field].replace(/\/[a-z][a-z0-9_-]*/gi, ' ').replace(/`[^`]+`/g, ' ');
      const m = [...cleaned.matchAll(ID_LEAK_RE)].map((x) => x[0]);
      if (m.length) leaks.push(`${e.internalId}.en.${field}: [${m.join(',')}] -> ${e.en[field]}`);
    }
  }
  if (leaks.length) {
    console.error('EN LEAKS FOUND:', leaks.slice(0, 20));
    process.exit(1);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'enchantments-db.json'), JSON.stringify(db, null, 2) + '\n', 'utf8');
  fs.writeFileSync(
    path.join(OUT_DIR, 'enchantments-db.js'),
    `/* Auto-generated by wiki/scripts/build-enchantments-db.mjs — do not edit manually */\nwindow.AMORFATI_ENCHANTS_DB = ${JSON.stringify(db)};\n`,
    'utf8'
  );

  console.log('=== ENCHANTMENTS MASTER DB GENERATED ===');
  console.log(`Total Registered: ${db.meta.totalRegistered}`);
  console.log(`Player-Facing:    ${db.meta.playerFacing}`);
  console.log(`Technical:        ${db.meta.technicalMarkers}`);
  console.log('By Source:', JSON.stringify(db.meta.bySource));
  console.log('By Status:', JSON.stringify(db.meta.byStatus));
  console.log('Valhalla Scalings:', db.valhallaScalings.length);
  console.log('EN leak hits: 0 | Duplicate IDs: 0');
}

main();

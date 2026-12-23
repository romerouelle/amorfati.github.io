#!/usr/bin/env node
/**
 * Generates wiki/data/server-data.en.json by cloning wiki/data/server-data.json
 * and overlaying complete, natural English translations for every user-facing field.
 * Preserves all numeric stats, IPs, ports, URLs, SHA-256 checksums, commands, ranks, and item IDs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const srcPath = path.join(rootDir, 'data', 'server-data.json');
const outPath = path.join(rootDir, 'data', 'server-data.en.json');

const en = JSON.parse(fs.readFileSync(srcPath, 'utf8'));

// Meta & Worlds
en.meta.language = 'en-US';
en.meta.server.worlds = [
  { id: 'minecraft:fishing', label: 'Lobby (Harbor)', desc: 'Central hub featuring RPG NPCs, Gacha Crates, and Leaderboard boards.' },
  { id: 'minecraft:overworld', label: 'Survival Overworld', desc: 'Main adventure realm with persistent Last Location and Terralith/T&T generation.' },
  { id: 'minecraft:the_nether', label: 'The Nether', desc: 'Realm of fire and Netherite (Incendium Legacy) with naturally spawned mobs buffed to 3x.' },
  { id: 'minecraft:the_end', label: 'The End', desc: 'Ender Dragon arena, Stellarity biomes, and Tru.e-Ending content.' }
];

// Statuses
en.statuses = {
  AVAILABLE: { label: 'Available', tone: 'available' },
  STAGED: { label: 'Staged (Next Maintenance)', tone: 'staged' },
  DISABLED: { label: 'Temporarily Disabled', tone: 'disabled' },
  DEV: { label: 'Under Development', tone: 'dev' }
};

// Resource Packs
en.resourcePacks.autoUpdateNote = 'The server delivers Resource Packs automatically when you join AMORFATI. However, if you install the manual ZIP packages from this page, future version updates will require re-downloading and reinstalling manually from this Wiki.';
en.resourcePacks.packages[0].contents = [
  '46 Square Classic Pixel v2.0 icons (31 AlonsoLeagues ranks, 3 Races, 10 Classes, VIP, Admin)',
  '5 C17 v5 Full 3D Armor Sets (5 helmets 2D in GUI / 3D on head + 5 lightweight 3D torso/pauldron/wing attachments via /armor3d)',
  '16 Gacha Relic Trinket icons + 96 enchanted_book.json Custom Model mappings',
  'Live server asset bundle (Stellarity, MoreSwords, ValhallaMMO, Fantasy Weapons)'
];
en.resourcePacks.packages[0].steps = [
  'Download AMORFATI-Java-ResourcePack.zip using the button above.',
  'Open Minecraft Java Edition -> Options -> Resource Packs -> Open Pack Folder.',
  'Copy or move the ZIP archive directly into your resourcepacks folder (do NOT extract it).',
  'Enable AMORFATI Resource Pack on the Selected (right) side, place it at the top, and click Done.'
];
en.resourcePacks.packages[1].contents = [
  '2048x2048 glyph_E8.png font sprite at native 1x scale (9px tall — never oversized on mobile)',
  'All 46 Classic Pixel Square icons for Ranks, Classes, Races, VIP & Admin',
  '5 C17 v5 Full 3D Armor Sets (20 native bone-rigged .geo.json attachables) & 16 Relic Trinket icons + manifest.json v3.2.0'
];
en.resourcePacks.packages[1].steps = [
  'Android / iOS: Download the .mcpack to auto-import when opened with Minecraft, OR download AMORFATI-Bedrock-ResourcePack.zip and extract its folder into Android/data/com.mojang.minecraftpe/files/games/com.mojang/resource_packs/AMORFATI_v3/ (using ZArchiver/Files).',
  'Windows 10/11: Download the .mcpack and double-click to import automatically, OR extract the ZIP into %LocalAppData%\\Packages\\Microsoft.MinecraftUWP_8wekyb3d8bbwe\\LocalState\\games\\com.mojang\\resource_packs\\AMORFATI_v3\\.',
  'Go to Settings -> Global Resources -> My Packs -> Activate AMORFATI Resource Pack (Bedrock).',
  'If old icons or armor textures persist from cache, delete the old AMORFATI pack under Cached Data -> Resource Packs, then re-activate version 3.2.0.'
];
en.resourcePacks.changelog = [
  {
    version: '3.2.0',
    date: '2026-12-21',
    notes: [
      'Upgraded to C17 v5 Full 3D Armor (Java & Bedrock) matching all 5 armor icons closely: Tidewatcher, Ambercrest, Abyssal, Lumina, and Destiny Sovereign.',
      'Java Edition: added 5 lightweight 3D torso/pauldron/wing attachments (1 ItemDisplay entity per chestplate wearer) with /armor3d <on|off|self>, automatically hidden from Bedrock viewers and 1st-person camera.',
      'Bedrock Edition: added 20 native bone-rigged .geo.json geometries (format_version 1.12.0) covering every armor slot (head, chest, legs, feet) with native walking/punching/sneaking animation.',
      'Closed the rear band of Destiny Sovereign Helm with a split Cyan/Gold obsidian crown plate and central gold spine crystal for a clean 360° silhouette.'
    ]
  },
  {
    version: '3.1.0',
    date: '2026-12-21',
    notes: [
      'Repainted all 5 C17 v4 64x32 worn armor UVs to match item icons (Abyssal deep purple, Lumina pearl white + sapphire blue, Tidewatcher vibrant teal, Ambercrest burnished gold, Destiny split Cyan/Gold).',
      'Fixed Destiny Sovereign 3D helmet left/right split orientation to match both the icon and chestplate.',
      'Added minecraft:select display_context dispatch to all 5 Java helmets: crisp 2D icon in GUI/Crates/SimpleRoll and sculpted 3D model when worn on head.'
    ]
  },
  {
    version: '3.0.0',
    date: '2026-12-20',
    notes: [
      'Merged Resource Pack v2.0.0 (46 9px Square Classic Pixel icons) with Chronicles // 17 v3 assets.',
      'Added 5 C17 v3 3D Armor Sets (Tidewatcher, Ambercrest, Abyssal, Lumina, Destiny Sovereign) — 20 armor icons, 5 Java 3D helmets, and repainted 64x32 UVs for Java & Bedrock.',
      'Added 16 Gacha Relic Trinket icons and expanded Java enchanted_book.json to 96 Custom Model entries.',
      'Preserved original Bedrock UUIDs so upgrading to v3.0.0 replaces v2.0.0 cleanly.'
    ]
  },
  {
    version: '2.0.0',
    date: '2026-12-19',
    notes: [
      'Redesigned all 46 Rank, Class, Race, VIP & Admin icons using the Classic Pixel font with sharp square borders.',
      'Rescaled Bedrock glyph_E8.png to 9px (1x) so badges align cleanly in mobile chat and TAB without overlapping.',
      'Distinguished Warrior (Deep Ocean Blue) vs Barbarian (Crimson Iron) alongside classic gold Conqueror styling.',
      'Added manual download distribution for AMORFATI-Java-ResourcePack.zip, AMORFATI-Bedrock-ResourcePack.zip, .mcpack, and setup guides.'
    ]
  },
  {
    version: '1.0.2',
    date: '2026-12-18',
    notes: [
      'Fixed POSIX / path separators in the Geyser Bedrock archive so Linux/Android clients validate cleanly.',
      'Integrated automatic hosting via ResourcePackManager for Java & Bedrock.'
    ]
  }
];

// Races
en.dataTables.races = [
  {
    name: 'Human',
    iconCode: '\\\\uE820',
    focus: 'Balanced & Fast Leveling',
    buffs: ['+10% All Skill EXP', '+10% Damage Resistance', '+20% Cooldown Reduction'],
    drawbacks: 'No drawbacks!',
    recommendedFor: 'Newcomers and all-rounders looking to level every skill faster.'
  },
  {
    name: 'Dwarf',
    iconCode: '\\\\uE822',
    focus: 'Tank, Mining & Smithing',
    buffs: ['+20% Mining EXP', '+20% Smithing EXP', '+20% Heavy Weapons EXP', '+40% Explosion Resistance', '+15% Melee Resistance', '+4 Max HP (2 hearts)'],
    drawbacks: '-15% Movement Speed',
    recommendedFor: 'Miners, Blacksmiths, and sturdy melee tanks.'
  },
  {
    name: 'Elf',
    iconCode: '\\\\uE821',
    focus: 'Agile, Archery & Enchanting',
    buffs: ['+20% Enchanting EXP', '+20% Archery EXP', '+20% Light Weapons EXP', '+25% Magic Resistance', '+50% Falling Resistance', '+10% Movement Speed'],
    drawbacks: '-4 Max HP (2 hearts)',
    recommendedFor: 'Archers, Enchanters, and fast mobility-focused fighters.'
  }
];

// Classes
const classBonusesEn = {
  Warrior: '+5% Melee Damage, +10% Armor Effectiveness (no drawbacks)',
  Barbarian: '+10% Melee Damage, +20% Knockback Resistance (no drawbacks)',
  Ranger: '+10% Ranged Damage, -2 Ranged Inaccuracy / tighter aim (no drawbacks)',
  Alchemist: '+25 Alchemy Quality, +50% Brewing Speed (no drawbacks)',
  Enchanter: '+25 Enchanting Quality, +20% Vanilla EXP from Enchanting (no drawbacks)',
  Blacksmith: '+25 Smithing Quality, -20% Durability Loss / longer-lasting gear (no drawbacks)',
  Miner: '+10% Mining Drops, +30% Mining Speed (no drawbacks)',
  'Farmer-Fisherman': '+3 Fishing Luck, +20% Fishing Speed, +30% Farming Drops (no drawbacks)',
  Terraformer: '+50% Woodcutting Drops, +30% Woodcutting Speed, +30% Digging Speed (no drawbacks)'
};
en.dataTables.classes.forEach((c) => {
  if (classBonusesEn[c.name]) c.bonuses = classBonusesEn[c.name];
});

// VIP Benefits
en.dataTables.vipBenefits = [
  { feature: 'ValhallaMMO Progress EXP', normal: '100%', vip: '+20% (120%)', mechanism: 'LuckPerms VIP: valhalla.exp.all.20', status: 'AVAILABLE' },
  { feature: 'Battle Pass XP (UltimateQuest)', normal: '1.0x', vip: '1.5x Boost', mechanism: 'UltimateQuest permission-boosters.vip', status: 'AVAILABLE' },
  { feature: 'Shop Sell Prices (/shop)', normal: '100%', vip: '+15% Sell Bonus', mechanism: 'EconomyShopGUI sell-multipliers', status: 'AVAILABLE' },
  { feature: 'Gacha Key Prices', normal: '$20k – $100k', vip: '10% Off ($18k – $90k)', mechanism: 'DeluxeMenus VIP check (%luckperms_in_group_vip%)', status: 'AVAILABLE' },
  { feature: '/home & /back Cost', normal: '$750 & $500', vip: '5% Off ($712.50 & $475)', mechanism: 'AmorfatiCore cashback after successful teleport', status: 'AVAILABLE' },
  { feature: 'Race / Class Reset', normal: '$50,000 each', vip: '$45,000 each', mechanism: 'Character Changer NPC (DeluxeMenus)', status: 'AVAILABLE' },
  { feature: 'Sethome Limit (/sethome)', normal: '5 Homes', vip: '15 Homes', mechanism: 'Essentials sethome-multiple', status: 'AVAILABLE' }
];

// Crates
const crateNotesEn = {
  wave: 'Entry-level tier ($20,000 | VIP $18,000) featuring 10 starter custom swords, 6 core Trinkets, 4 Custom Enchantment books, 2 Tidewatcher/Coralstrider armor pieces, starter minerals, Balance, Skill EXP & Rank Points.',
  amber: 'Adventurer tier ($40,000 | VIP $36,000) featuring 10 mid-tier swords, 7 combat Trinkets, 5 Custom Enchantment books, 2 Ambercrest/Galebound armor pieces, Quartz/Amethyst/Diamond, Balance & EXP.',
  echo: 'Advanced tier ($60,000 | VIP $54,000) featuring 10 mid-to-high DPS swords, 7 offensive/utility Trinkets, 4 Custom Enchantment books, 2 Abyssal/Deepwalker armor pieces, Ancient Debris, Balance & EXP.',
  lumina: 'Elite tier ($80,000 | VIP $72,000) featuring 10 top-tier swords, 8 high-end Trinkets (Artemis, Athena, Narya, Magnus), 4 Custom Enchantment books, 2 Lumina/Tempest armor pieces, Netherite materials & +130 Rank Points.',
  destiny: 'Pinnacle tier ($100,000 | VIP $90,000) featuring the 10 strongest swords (Omega, Cataclysm, Twilight), 8 god-tier Trinkets (Fury, Kratos, Hermes, Erinle, Juggernaut, Deathbringer), 4 top Custom Enchantment books, 2 Destiny/Tide & Amber Crown armor pieces, Netherite & +200 Rank Points.'
};
const utilityEn = {
  wave: [
    '📖 [Auto Reel] Automatically reels in your rod the moment a fish bites',
    '📖 [Harvester II] Chance to harvest extra crops at once',
    '📖 [Magnet II] Pulls nearby item drops straight into your inventory',
    '📖 [Autosmelt] Automatically smelts mined ores into ingots',
    "24x Bottle o' Enchanting"
  ],
  amber: [
    '📖 [Timber] Fells an entire tree trunk in a single chop',
    '📖 [Veinminer II] Mines connected ore veins at once (up to 24 blocks)',
    '📖 [Frostbite II] Slows targets struck by your attacks',
    '📖 [Venom II] Inflicts deadly poison on hit',
    '4x Golden Apple',
    "32x Bottle o' Enchanting"
  ],
  echo: [
    '📖 [Veinminer III] Mines connected ore veins at once (up to 32 blocks)',
    '📖 [Bleed II] Inflicts lingering bleed damage on struck targets',
    '📖 [Dash II] Lunges forward quickly to chase or evade foes',
    '📖 [Siphon III] Absorbs collected XP into HP during combat',
    '6x Golden Apple',
    '12x Ender Pearl'
  ],
  lumina: [
    '📖 [Healthsteal II] Drains enemy HP with every hit',
    '📖 [Vampiric II] Restores HP when landing arrow or trident hits',
    '📖 [Berserk III] Grants Strength when taking damage',
    '📖 [Rejuvenation III] Passive HP regeneration from armor',
    '8x Golden Apple'
  ],
  destiny: [
    '📖 [Last Stand III] Triggers Absorption & Resistance shield at HP <= 30%',
    '📖 [Healthsteal III] Maximum HP lifesteal on every strike',
    '📖 [Chain Lightning III] Arcs lightning across multiple nearby enemies',
    '📖 [Lifeline] Saves you from a fatal blow (Cooldown)',
    '1x Enchanted Golden Apple'
  ]
};
en.dataTables.crates.forEach((c) => {
  if (crateNotesEn[c.id]) c.note = crateNotesEn[c.id];
  if (utilityEn[c.id]) c.categories.utility = utilityEn[c.id];
});

// Commands
const cmdEn = [
  ['/spawn', 'Return to the active world spawn point.', 'Free', 'All Players'],
  ['/warp lobby', 'Teleport to the AMORFATI Lobby (fishing world).', 'Free', 'All Players'],
  ['/sethome <name>', 'Save a personal home location (max 5, VIP 15).', 'Free', 'All Players'],
  ['/home <name>', 'Teleport to one of your saved homes.', '$750 (VIP $712.50)', 'All Players'],
  ['/back', 'Return to your previous position before a teleport or death.', '$500 (VIP $475.00)', 'All Players'],
  ['/bal /pay', 'Check your balance and transfer money to other players.', 'Free', 'All Players'],
  ['/shop', 'Open the main EconomyShopGUI buy/sell market.', 'VIP +15% Sell', 'All Players'],
  ['/ah', 'Open the Smart Auction House (One Seller, One Stall — auto-merges identical listings, partial buy 1x–64x/All, Claim Stash).', '5% Sale Tax', 'amorfati.ah (Default)'],
  ['/bounty', 'Open the bounty board to place or claim rewards (NotBounties).', 'Custom stake', 'All Players'],
  ['/skills', 'Open your ValhallaMMO skill tree, recipes, and stats.', 'Free', 'All Players'],
  ['/party', 'Create or manage a ValhallaMMO adventure party.', 'Free', 'All Players'],
  ['/classdisplay', 'Choose which Class badge shows in Chat/TAB (alias /gelar).', 'Free', 'All Players'],
  ['/swords', 'Browse the catalog of 64 custom MoreSwords weapons.', 'Free (View)', 'All Players'],
  ['/codex', 'Open the AMORFATI discovery journal and lore Codex.', 'Free', 'All Players'],
  ['/guide', 'Claim the latest copy of the Player Guidebook (v2.0) — aliases /panduan, /wiki.', 'Free', 'All Players (Staged Maintenance)'],
  ['/keepinv', 'Toggle your personal Keep Inventory setting on or off.', 'Free', 'All Players'],
  ['@sophy <question>', 'Ask the Sophy AI assistant (Gemini) right inside chat.', 'Free', 'All Players'],
  ['/sit /lay /crawl', 'Interactive sitting, lying, and crawling poses (GSit).', 'Free', 'All Players'],
  ['Active VIP Perks', '+20% Valhalla EXP, +15% Sell, -10% Key, -5% Home/Back, $45k Reset, 1.5x BP.', 'VIP Rank', 'group.vip / amorfati.vip.*'],
  ['/amorfati <subcmd>', 'Manage guidebook, Elytra toggle (disable/enable), dragon config & reload.', '-', 'amorfati.admin (Staff)'],
  ['/lp /maintenance /invsee', 'Manage permissions, maintenance mode, and player inventory checks.', '-', 'Operator / Admin'],
  ['/trinkets', 'Open the 9-slot Trinket menu to equip exclusive accessories.', 'Free', 'All Players (default true)'],
  ['/sebooks', 'Open the Custom Enchantment book vault when your inventory is full.', 'Free', 'All Players'],
  ['/party create <name>', 'Create a new adventure Party (2–32 chars, 24h cooldown).', 'Free', 'All Players'],
  ['/party shareitem <player>', 'Send your main-hand item to a party mate (Lv 3+: 50 / 150 / Infinite at Lv 5, 1h CD).', 'Free', 'Officer+ / Leader'],
  ['/party expsharing / itemsharing', 'Toggle EXP Sharing (Lv 1+) and Item Sharing (Lv 3+) for your party.', 'Free', 'Inner Circle / Leader'],
  ['/pc <message>', 'Send a private chat message to all online party members.', 'Free', 'All Party Members'],
  ['/givetrinket <player> <id> [amt]', 'Grant a specific Trinket to a player (also supports /give <player> trinket_<id>).', 'Staff Only', 'amorfati.givetrinket'],
  ['/trinketcheck [player]', 'Inspect and resync a player\'s active Trinket attributes (available after maintenance).', 'Staff Only', 'amorfati.trinketcheck'],
  ['/ah sell <price>', 'List the item in your main hand on the Smart Auction House (auto-merges if item & unit price match).', 'Listing $0 / 5% Sale', 'amorfati.ah (Default)'],
  ['/ah my', 'Manage your active stalls, reclaim items, or update stall pricing.', 'Free', 'amorfati.ah (Default)'],
  ['/ah stash', 'Claim expired, cancelled, or overflow purchased items safely.', 'Free', 'amorfati.ah (Default)'],
  ['/applyenchant', 'Apply a pure custom-only enchanted book onto gear (Main Hand: gear, Offhand: book) — required for Bedrock clients.', '1 Book', 'All Players'],
  ['/checksell [item]', 'GUI comparing 100% normal price, Market Info price, and 20% /sell payout with [▲ NAIK], [▼ TURUN], [● STABIL] badges.', 'Free', 'amorfati.checksell'],
  ['/amorfati claim', 'Claim queued offline or overflow-inventory items and enchant books safely (atomic single claim).', 'Free', 'amorfati.claim'],
  ['/amorfati give <player> <ENCHANT|ITEM>', 'Unified OP/Admin distribution for items & custom enchant books with 1%–100% rate (also supports /es give & /se give RATE).', '-', 'amorfati.admin.give']
];
en.dataTables.commands.forEach((c, i) => {
  if (!cmdEn[i]) return;
  c.cmd = cmdEn[i][0];
  c.desc = cmdEn[i][1];
  c.cost = cmdEn[i][2];
  c.perm = cmdEn[i][3];
});

// 14 Skills
en.dataTables.skills = [
  { name: 'Power', category: 'Core', maxLv: 256, whatItDoes: 'Your master level that rises automatically as you train any other skill. Grants Skill Points to unlock perks across any tree.', startEffect: 'Starts with 3 Skill Points, +50% Crit Damage, +2 Bleed Damage (4s), and basic one-shot protection (10%).', perLevel: '+1 Skill Point per level', example: 'Lv.50: 53 SP • Lv.100: 103 SP • Lv.256: 259 SP total' },
  { name: 'Heavy Weapons', category: 'Combat', maxLv: 100, whatItDoes: 'Heavy weapons (axes, greathammers, etc.) — harder hits that shred armor, though slower to parry.', startEffect: '-30% Damage & -30% Attack Speed at Lv.0', perLevel: '+0.5% Damage & +0.5% Attack Speed per level', example: 'Lv.60: back to normal (0%) • Lv.100: +20% Damage & +20% Attack Speed' },
  { name: 'Light Weapons', category: 'Combat', maxLv: 100, whatItDoes: 'Swords and agile blades — faster swings, shorter enemy immunity frames (+20%), and unlockable parry/deflect.', startEffect: '-30% Damage & -30% Knockback at Lv.0', perLevel: '+0.5% Damage & +0.5% Attack Speed per level', example: 'Lv.60: normal Damage (0%) • Lv.100: +20% Damage & +50% Attack Speed' },
  { name: 'Archery', category: 'Combat', maxLv: 100, whatItDoes: 'Boosts bow damage and ranged accuracy. One of the strongest combat trees at high levels.', startEffect: '-20% Bow Damage, +5 Inaccuracy, -30% Infinity Damage', perLevel: '+0.4% Bow Damage per level', example: 'Lv.50: back to normal (0%) • Lv.100: +20% Bow Damage' },
  { name: 'Heavy Armor', category: 'Combat', maxLv: 100, whatItDoes: 'Maximizes heavy armor defense (iron/diamond/netherite) to soak massive hits at the cost of mobility.', startEffect: '-30% Armor Multiplier, -5% Speed/piece, +3 Archery Inaccuracy', perLevel: '+0.5% Armor Multiplier per level', example: 'Lv.60: back to normal (0%) • Lv.100: +20% Armor Multiplier' },
  { name: 'Light Armor', category: 'Combat', maxLv: 100, whatItDoes: 'Light armor (leather/chain/gold) — built around dodging attacks and keeping high movement speed.', startEffect: '-30% Armor Multiplier, -2.5% Speed/piece, +2.5% Dodge/piece', perLevel: '+0.5% Armor Multiplier per level', example: 'Lv.60: back to normal (0%) • Lv.100: +20% Armor Multiplier' },
  { name: 'Smithing', category: 'Crafting', maxLv: 100, whatItDoes: 'Forge weapons, tools, and armor with stats and durability far surpassing vanilla gear.', startEffect: 'Early forging EXP penalty: Stone/Iron/Gold/Diamond/Netherite (-50% to -100%)', perLevel: '+1.5 Crafting Skill per level', example: 'Lv.50: +75 Crafting Skill • Lv.100: +150 Crafting Skill' },
  { name: 'Enchanting', category: 'Crafting', maxLv: 100, whatItDoes: 'Empowers your Enchanting Table and Anvil so enchantments can exceed vanilla level caps.', startEffect: '-30% Essence Multiplier, +1% Refund & +1% Amplification Chance', perLevel: '+1 Enchanting Skill & +1 Anvil Skill per level', example: 'Lv.50: +50 Enchant/Anvil Skill • Lv.100: +100 Enchant/Anvil Skill' },
  { name: 'Alchemy', category: 'Crafting', maxLv: 100, whatItDoes: 'Brew potent potions and poisons while unlocking material transmutation recipes.', startEffect: 'No starter penalty', perLevel: '+1.5 Brewing Skill per level', example: 'Lv.50: +75 Brewing Skill • Lv.100: +150 Brewing Skill' },
  { name: 'Mining', category: 'Gathering', maxLv: 100, whatItDoes: 'Increases ore yields, blast-mining returns, and rare mineral chances for high-tier crafting.', startEffect: '-15% Mining Drops at Lv.0', perLevel: '+1% Mining Drops & +1% Blast Mining Drops per level', example: 'Lv.15: back to normal (0%) • Lv.100: +85% Mining Drops & +100% Blast Drops' },
  { name: 'Woodcutting', category: 'Gathering', maxLv: 100, whatItDoes: 'Boosts chopping speed and timber yields for building and crafting.', startEffect: 'No starter penalty', perLevel: '+1% Wood Drops & +0.5% Woodcutting Speed per level', example: 'Lv.50: +50% Drops & +25% Speed • Lv.100: +100% Drops & +50% Speed' },
  { name: 'Digging', category: 'Gathering', maxLv: 100, whatItDoes: 'Improves dirt/sand/gravel yields, archaeology treasure odds, and rare material sifting.', startEffect: 'No starter penalty', perLevel: '+1% Digging Drops & +0.5% Digging Speed per level', example: 'Lv.50: +50% Drops & +25% Speed • Lv.100: +100% Drops & +50% Speed' },
  { name: 'Farming', category: 'Gathering', maxLv: 100, whatItDoes: 'Multiplies crop and livestock harvests, enables safe honey collection, and yields rare botanicals.', startEffect: 'No starter penalty', perLevel: '+1% Farming Drops per level', example: 'Lv.50: +50% Drops • Lv.100: +100% Drops' },
  { name: 'Fishing', category: 'Gathering', maxLv: 100, whatItDoes: 'Speeds up catches, boosts fish hauls, and raises sunken treasure chances (pair with Valhalla bait for rare loot).', startEffect: 'No starter penalty', perLevel: '+2% Fishing Speed & +2% Fishing Drops per level', example: 'Lv.50: +100% Speed & +100% Drops • Lv.100: +200% Speed & +200% Drops' }
];

// All 182 Active Custom Enchants (119 SuperEnchants + 58 Enchants Squared + 5 ValhallaMMO-ES)
const enchEn = {
  'Shielding': 'Grants passive Resistance while wearing armor.',
  'Steady': 'Reduces incoming knockback during combat.',
  'Vigorous': 'Increases maximum HP while armor is worn.',
  'Speed Boost': 'Passively boosts movement speed while equipped.',
  'Jump Boost': 'Passively increases jump height while equipped.',
  'Miniaturized': 'Shrinks player scale while worn.',
  'Giant': 'Enlarges player scale while worn.',
  'Night Vision': 'Grants passive Night Vision while wearing the helmet.',
  'Strength': 'Grants passive Strength while equipped.',
  'Withering (ES)': 'Inflicts Wither on hit (Enchants Squared).',
  'Poisoning': 'Inflicts Poison on hit.',
  'Lightning (ES)': 'Chance to strike targets with lightning on hit (Enchants Squared).',
  'Weakening': 'Inflicts Weakness on hit.',
  'Stunning': 'Chance to briefly stun and disrupt targets on hit.',
  'Slowing': 'Inflicts Slowness on hit.',
  'Blinding': 'Briefly blinds targets on hit.',
  'Nausea': 'Temporarily inflicts Nausea on hit.',
  'Exploding (Death Pulse)': 'Triggers a safe flame pulse on entity kill (distinct from disabled SE Explosive sneak-boom).',
  'Sapping': 'Drains energy to restore durability or weaken foes on action.',
  'Vampiric (ES)': 'Restores a portion of melee damage dealt as health (Enchants Squared).',
  'Beheading': 'Increases chance to drop mob heads upon kill.',
  'Shockwave (ES)': 'Releases a knockback shockwave against nearby foes when hit (Enchants Squared).',
  'Damage Reduction': 'Reduces incoming damage by a percentage while worn.',
  'Abiding': 'Preserves gear integrity under heavy use (restored SuperEnchant).',
  'Airwalker': 'Grants brief footing across air gaps when stepping off ledges.',
  'AutoSmelt': 'Automatically smelts mined ores and sand into ingots or glass.',
  'Bleed': 'Inflicts bleeding damage over time on struck targets.',
  'Consume': 'Chance to restore hunger when defeating mobs or breaking blocks.',
  'Dodge': 'Chance to completely evade an incoming melee hit.',
  'Excavator': 'Mines a wider area of blocks in a single swing (scaling with level).',
  'Farmer': 'Streamlines crop harvesting and replanting across farmland.',
  'Feast': 'Improves food saturation and periodically replenishes hunger.',
  'Janitor': 'Collects and tidies dropped loot while mining or fighting.',
  'LavaWalker': 'Solidifies lava surfaces into temporary obsidian for safe crossing.',
  'Lifeline': 'Triggers emergency survival protection when HP drops critically low.',
  'Siphon': 'Siphons vital energy in combat to aid recovery.',
  'Swapper': 'Tactically swaps positions with a struck target when triggered.',
  'Timber': 'Fells an entire connected tree trunk in a single chop.',
  'Updraft': 'Provides an upward gust boost for terrain traversal.',
  'Vanish': 'Grants brief invisibility when danger triggers.',
  Adrenaline: 'Deals increased damage when your health is <= 2 hearts.',
  Aftershock: 'Smash attacks trigger a second shockwave ({1 + lv} AoE damage).',
  'Alchemic Fortitude': 'Passively boosts your ValhallaMMO Alchemy skill bonus while worn.',
  Anchor: 'Increases knockback resistance.',
  Angler: 'Increases XP gained while fishing.',
  Aquabound: 'Breathe underwater and swim with dolphins while holding your trident.',
  Archer: 'Increases arrow damage.',
  ArrowStorm: 'Rains a volley of arrows down on your target.',
  'Aspect of the Enderman': 'Extends block interaction reach by +2 to +6 blocks.',
  'Auto Reel': 'Automatically reels in your fishing line the instant a fish bites.',
  Backstabber: 'Deals bonus damage on the opening hit from outside combat.',
  Bait: 'Chance to reel in double fishing catches.',
  'Basalt Skin': 'Grants Fire Resistance while equipped (with slight slowness while burning).',
  Berserk: 'Grants Strength when you take damage.',
  Blessing: 'Grants +1 to +3 Luck attribute while worn or held.',
  Blindness: 'Briefly blinds targets on hit.',
  'Blood Mend': 'Passively restores health over time while wearing armor.',
  Bloodletting: 'Inflicts ValhallaMMO bleed damage over time upon striking enemies.',
  Bloodlust: 'Grants Strength, Regeneration, and Speed after defeating a player.',
  Bloodpact: 'Attack damage +{25 + 15*(lv-1)}%, but -{lv} Max HP hearts.',
  Bounding: 'Grants Jump Boost when you begin sprinting.',
  Brittle: 'CURSE: Causes item durability to degrade 2–4x faster.',
  Burden: 'CURSE: Slows wearer movement speed by 10–20% while equipped or held.',
  Cavalier: 'Your mount receives Speed {lv} and heals {lv} hearts when ridden.',
  'Chain Lightning': '{10 + 5*lv}% chance for lightning to arc across {1 + lv} nearby mobs.',
  Concussion: 'Disorients targets with a heavy concussive strike.',
  Confusion: 'Afflicts targets with dizziness and nausea.',
  Coward: 'Chance to gain Speed when struck.',
  Crushing: 'Deals bonus damage for each heavy armor piece (Iron/Gold/Netherite) worn by the target.',
  Cubism: 'Deals bonus damage to cube-shaped mobs (Slimes/Magma Cubes).',
  Dash: 'Quickly vaults forward or away from enemies.',
  Decapitation: 'Small chance to drop a player head on kill.',
  Deflecting: 'Chance to deflect incoming arrows off your armor.',
  Deforestation: 'Chops down an entire tree while sneaking without breaking Woodcutting XP.',
  Detonate: 'Makes fired arrows detonate on impact.',
  Disarm: 'Chance to knock an opponent\'s weapon out of their hand.',
  Dismantle: 'Chance to damage an opponent\'s armor durability.',
  Doublestrike: 'Chance to land double damage on hit.',
  'Dragon Hunter': 'Deals bonus damage specifically against the Ender Dragon.',
  EnderAura: 'Increases Ender Pearl drops from Endermen.',
  Enlightened: 'Grants extra XP when breaking ores.',
  Entangle: 'Heavily slows targets struck by your arrows.',
  Eruption: 'Kills trigger a small blast at the target\'s location.',
  Excavation: 'Mines 2x1 / + / 3x3 areas (sneak to mine 1 block) while feeding ValhallaMMO Skill XP.',
  Executioner: '+{10*lv}% damage against targets below 30% health.',
  Explosive: 'Press sneak to trigger a tactical explosion around your feet.',
  Famine: 'Inflicts hunger on hit.',
  Featherweight: 'Movement speed +{5 + 10*lv}%, but -{1 + lv} Max HP hearts.',
  Flippers: 'Increases swimming speed underwater.',
  Forgemaster: 'Passively increases your ValhallaMMO Smithing skill quality while worn.',
  Fortify: 'Grants Resistance when struck.',
  Fortress: 'Grants Absorption after successfully blocking with a shield.',
  Freeze: 'Briefly freezes players struck by your attack.',
  Frostbite: 'Slows struck targets down with frost.',
  Gills: 'Grants continuous Water Breathing while worn.',
  'Glass Cannon': 'Attack damage +{10 + 10*lv}%, but armor -{5 + 10*lv}%.',
  Grappling: 'Turns Fishing Rods into grappling hooks when latched onto a surface.',
  Gravity: 'Pulls players toward you on right-click.',
  Greenstride: 'Prevents trampling farmland, turtle eggs, and dripleaf.',
  Growth: 'Adds extra Max HP.',
  Harpooning: 'Increases Trident attack damage by +0.75 up to +3.75 across levels.',
  Harvester: 'Chance to yield extra crops when harvesting.',
  Harvesting: 'Right-click mature crops with a hoe to harvest and automatically replant them.',
  Headshot: 'Bonus damage when an arrow strikes the target\'s head.',
  Healthsteal: 'Drains health from your target on every strike.',
  'Hell Hunter': 'Deals bonus damage to all mobs in the Nether.',
  Hook: 'Pulls entities toward you when reeling in your fishing rod.',
  'Hunter\'s Mark': 'Marks your target for 6s; +{5*lv}% damage against marked foes.',
  Ignite: 'Sets targets ablaze on hit.',
  Illuminated: 'Shift-right-click an empty surface with a pickaxe to place a torch using durability.',
  Inflame: 'Ignites nearby mobs and players around you.',
  Ironclad: 'Increases armor toughness.',
  'Item Pull': 'Periodically pulls nearby dropped items toward you.',
  Kinship: 'Restores pickaxe durability when tool material matches the mined ore tier.',
  'Last Stand': 'Grants Absorption & Resistance when HP <= 30% ({70 - 10*lv}s cooldown).',
  'Lava Walker': 'Temporarily freezes surrounding lava into safe walkable magma blocks.',
  Leap: 'Increases jump height.',
  Lightning: 'Calls down lightning on hit or right-click.',
  Lightweight: 'Faster movement speed at the cost of slightly lower HP.',
  Longsword: 'Extends melee attack reach via ValhallaMMO attributes.',
  Martyrdom: 'Detonates on death to strike back at your killer.',
  Mason: 'Placing blocks grants brief Haste.',
  Mass: 'Grants fall damage immunity and unleashes an impact shockwave on hard landings.',
  Metabolism: 'Slowly restores hunger bars while moving.',
  Missile: 'Turns fired arrows into fiery explosive bolts.',
  Momentum: 'Full-charge hits stack +{0.5 + 0.5*lv} bonus damage (max 3 stacks).',
  Neutralizer: 'While blocking with a shield, negates splash potion and potion cloud effects.',
  'Night Hunter': 'Deals bonus attack damage during nighttime combat.',
  Ninja: 'Deals bonus damage when attacking while sneaking.',
  Nourished: 'Eating food triggers Regeneration.',
  Overload: 'Grants passive Absorption hearts.',
  Packleader: 'Kills summon combat wolves for 15s (up to ceil(lv/2) wolves).',
  'Pact of the Berserker': 'VOLATILE: Deal +20–50% more damage while taking +30–70% extra incoming damage.',
  'Pact of the Perfectionist': 'VOLATILE: Base damage -20–40%, stacking +5–10% damage per consecutive hit without missing.',
  Parasitic: 'CURSE: Steadily drains hunger points over time while active.',
  Perforating: 'Deals bonus damage for each light armor piece (Leather/Chain/Diamond) worn by the target.',
  Phalanx: 'Reduces incoming damage by {10 + 10*lv}% while sneaking with a spear.',
  Plating: 'Adds +2 to +6 bonus Armor directly onto chestplates.',
  Pogo: 'Bounce like a slime on landing (sneak to suppress).',
  Potency: 'Amplifies drunk potion potency by +50–100% with shorter, focused duration.',
  Predator: 'Causes targets to glow for several seconds.',
  'Quick Draw': 'Switching to this weapon grants a brief Speed burst.',
  Quickened: 'Grants Haste I–II while holding the tool.',
  Quickstep: 'Automatically hops clear when struck by enemies.',
  Rampage: 'Kill streaks stack Strength up to Strength {lv} (resets on death).',
  Rampart: 'Blocking spawns a protective stone wall for {2 + lv}s (20s CD).',
  'Rapid Shot': '20–60% chance to fire 2–4 arrows in rapid succession.',
  Rebirth: 'Respawn with Strength and Regeneration.',
  Recoil: 'Mace damage +{10 + 15*lv}%, reflecting 25% non-lethal damage back to you.',
  Rejuvenation: 'Passively regenerates tool and armor durability slowly over time.',
  Resilience: 'Chance to shrug off hits when HP <= 2 hearts.',
  Retaliation: 'Reflects partial damage when blocking with a shield.',
  'Rope Dart': '20–60% chance to pull struck targets closer on arrow hit.',
  Scattershot: 'Arrows splash 50–90% of damage onto nearby enemies around impact.',
  Shatter: '{10*lv}% chance to shatter stone and deepslate instantly.',
  Shockwave: 'Unleashes a shockwave that knocks nearby enemies back.',
  Skewer: 'Sprint attacks deal +{1 + lv} damage & Slowness II for {1 + 0.5*lv}s.',
  SkullCrusher: 'Deals bonus damage against Skeleton-type mobs.',
  Slaughter: 'Deals bonus damage against passive mobs.',
  Soulbound: 'Keeps the enchanted item bound to your inventory upon death.',
  Speed: 'Increases movement speed.',
  'Spirit Link': 'Grants Absorption hearts upon killing a target.',
  Splintering: '20–60% chance on hit to disable enemy shields for 2–4 seconds.',
  Spotlight: 'Grants Night Vision in dark areas.',
  Stalker: 'Grants brief invisibility and Speed after scoring a kill.',
  Stealth: 'Hostile mobs ignore you while sneaking.',
  Strider: 'Allows stepping up full 1-block ledges smoothly without jumping.',
  Sunforged: 'Automatically smelts mined ores and blocks directly into ingots.',
  Swiftfooted: 'Grants Dodge chance integrated directly into ValhallaMMO defensive stats.',
  Telekinesis: 'Transfers mined block drops directly into your inventory with owner protection.',
  Tempest: 'Strikes defeated enemies with lightning.',
  Tiller: 'Tills a wider area of soil on right-click.',
  'Titan Guard': 'Adds Max HP at the cost of slightly heavier movement speed.',
  Toxic: 'Reduces target healing received by 40–80% for several seconds.',
  Undertow: 'Thrown tridents pull struck targets toward you (stronger underwater).',
  Undying: 'When a Totem saves you, gain Strength & Speed for {5 + 5*lv}s.',
  Vampiric: 'Drains health from targets struck by arrows or melee hits.',
  Veinminer: 'Mines an entire ore vein at once (up to 8 + 8*lv blocks, no extra durability cost).',
  Venom: 'Poisons targets on hit.',
  Vitality: 'Increases healing received by +5% per level across worn items.',
  Warlord: 'Grants Absorption after scoring a mace kill.',
  Weaken: 'Chance to inflict Weakness on hit.',
  Windrunner: 'Grants a Speed boost when starting a sprint.',
  Withering: 'Chance to inflict Wither on hit.',
  XPBoost: 'Increases XP earned from slaying mobs and players.'
};
en.dataTables.customEnchants.forEach((e) => {
  if (!enchEn[e.name]) throw new Error(`Missing English enchant translation for: ${e.name}`);
  e.desc = enchEn[e.name];
});

// Custom World Gen
en.dataTables.customWorldGen = [
  { realm: 'Overworld', kind: 'Custom Biomes', title: 'Terralith — Expanded Biomes', desc: 'Towering peaks, deep canyons, vibrant forests, tropical archipelagos, and massive caverns crafted in vanilla style with zero client mods.' },
  { realm: 'The Nether', kind: 'Custom Biomes & Structures', title: 'Incendium — Nether 3× Threat Zone', desc: 'Turns The Nether into a high-risk realm with Incendium biomes, towering fortresses, and mandatory 3× Base HP, 3× Damage, 3× Ability, and 1.2× Speed plus target-player scaling.' },
  { realm: 'The End', kind: 'Custom Biomes & Endgame', title: 'Stellarity, End Endermen & 1,000,000 HP Dragon', desc: 'Endermen scoped strictly to The End scale per target (40–180 HP, speed <= 1.10×) so focus stays on the 1,000,000 HP Ender Dragon, which is never weakened by Beginner targets.' },
  { realm: 'Overworld', kind: 'Dungeon & Overhaul', title: 'Dungeons & Taverns + Overhaul', desc: 'Hundreds of dungeons, traveler taverns, watchtowers, Ancient City Overhaul, and Woodland Mansion Overhaul packed with loot chests and Vaults.' },
  { realm: 'Overworld', kind: 'Exploration Structures', title: 'Towns & Towers • Tidal Towns • Explorify', desc: 'Biome-matched villages, coastal and floating towns, hidden outposts, and ancient ruins scattered across the entire world.' },
  { realm: 'Overworld', kind: 'Kingdoms & Dungeons', title: 'Grim Kingdoms • Trek • Decubed Dungeons • DDD', desc: 'Dark kingdoms, long-range trek ruins, trap-laden subterranean vaults, and rare landmarks suited for solo explorers or full parties.' }
];

// Custom Systems
en.dataTables.customSystems = [
  { tag: 'Weapon & Gear', title: '64 Custom Swords (/swords) & Trinkets', body: '64 distinct weapons with active/passive abilities paired with ValhallaTrinkets artifacts equipped via /trinkets (exclusive to Gacha Crates).' },
  { tag: 'Tools Progression', title: 'Leveling Tools', body: 'Core tools like pickaxes gain levels as you mine natural blocks, growing more rewarding the longer you use them.' },
  { tag: 'Companions', title: 'Leveling Pet Dogs', body: 'Your tamed wolves level up in combat up to Lv.20 (higher HP, damage & defense), can teleport across worlds via /mydog comehere, and support 9 breed, 7 personality, and 3 stat boost treats.' },
  { tag: 'Combat & Boss', title: 'Adaptive Mob Difficulty, Nether 3× & Spawner Limit', body: 'Overworld mobs enforce a 20 HP floor and scale smoothly across 5 tiers (Beginner to Top Player capped at 1.50×) based on the active target player (7 indicators, 20s anti-cheese lock). Nether enforces mandatory 3× Base HP/Damage/Ability + 1.2× Speed; End Endermen 40–180 HP; Ender Dragon 1,000,000 HP (never weakened). Spawner Limits stay intact (max 3 ACTIVE per 50-block radius, 20–30m RESTRICTED; replaced spawners 1.0× XP & 0 bonus loot).' },
  { tag: 'Survival & Risk', title: 'Death Mechanics, Last Words & /keepinv', body: 'Keep your inventory and XP automatically upon death for a realm-scaled fee (Overworld ~8.33% balance, Nether 10% capped at $50,000, The End 20 + 20×level). Includes custom last words and a personal /keepinv toggle.' },
  { tag: 'World Rules', title: 'No Build Limit & Permanent Anti "Too Expensive!" Anvil', body: 'Vertical build height is unlocked (No Build Limit) and Anvils are managed by AnvilCostManagerModule: Prior Work Penalty (repair_cost) resets to 0, max displayed XP cost is 35 levels for heavy custom + vanilla combinations, while incompatible & over-max enchants stay blocked.' },
  { tag: 'Season & Lore', title: 'Season Progression & Codex Journal', body: 'Season 1: A Song of Tide and Amber rolls out expanding world borders and staged dimension unlocks. Track discovered lore, beasts, and regions inside the Codex.' },
  { tag: 'Roleplay & Social', title: 'Sit, Lay, Crawl & @sophy AI', body: 'Express yourself with /sit, /lay, and automatic crawling through 1-block gaps. Enjoy cross-platform proximity Voice Chat, chat mini-games, custom player models, skin restorer, and @sophy AI.' },
  { tag: 'Quest & Economy', title: '8 Quest Categories, Battle Pass & Bounties', body: 'Tackle 32 AMORFATI story quests, 49 general quests, daily/weekly/monthly rotations, milestones, and the Battle Pass. Post non-expiring bounties, trade on /ah, and claim land against griefers.' },
  { tag: 'Quality of Life', title: 'Multiplayer Sleep 50% (Overworld)', body: 'Night automatically skips to morning whenever at least 50% of total online players sleep in a bed — smooth cooperative survival without forcing everyone offline.' }
];

// All 13 Wiki Sections
en.sections = [
  {
    id: '01-getting-started', num: '01', title: 'Getting Started',
    subtitle: 'How to join, official IPs, Lobby hub, and Survival Last Location',
    status: 'AVAILABLE', icon: 'compass',
    toc: ['About AMORFATI', 'Java & Bedrock Connection', 'First Steps & Last Location', 'Core Server Rules'],
    blocks: [
      { type: 'prose', heading: 'About AMORFATI', paragraphs: [
        'AMORFATI — A Song of Tide and Amber is a cross-play Survival RPG server (Java & Bedrock) set in a maritime fantasy world where ancient oceans, ValhallaMMO skills, playable races, combat classes, relic gacha, and player-driven trade come together.',
        'Unlike ordinary Survival, your progress is built to endure: from your exact Survival logout position and Valhalla skill trees to AlonsoLeagues rankings and your Codex journal.'
      ]},
      { type: 'callout', tone: 'amber', title: 'Official AMORFATI Connection Addresses',
        body: 'Java Edition: amorfati.raznar.net (versions 1.21.11 through 26.4 via ViaVersion + ViaBackwards). Bedrock Edition: amorfatimc.raznar.net with Port 19132 (Geyser + Floodgate).' },
      { type: 'cards', heading: 'First-Login Guide', items: [
        { title: '1. Register & Login', meta: 'AuthMe Account Security', body: 'On your first visit, run /register <password> <password>. On future visits, use /login <password>. Never share your password with anyone.' },
        { title: '2. Safe Lobby (World: fishing)', meta: 'NPCs & Services Hub', body: 'You spawn at the Harbor Lobby. Meet the Quest Master NPC (15, 65, 8), Battle Pass (26, 65, 1), Character Changer (30, 65, -7), and Gacha Key Shop (48, 69, -65).' },
        { title: '3. Choose Your Race & Class', meta: 'ValhallaRaces', body: 'The Race (Human/Elf/Dwarf) and Class selection menu opens as soon as you begin moving after joining for the first time.' },
        { title: '4. Survival Portal & Last Location', meta: 'Persistent Progress', body: 'Step into the Survival Portal pool on the west side of the Lobby plaza. Whenever you disconnect or return to the Lobby and re-enter the portal, you land right back at your last Survival coordinates!' }
      ]},
      { type: 'list', heading: 'Core Server Rules', items: [
        'Cheating, X-Ray, illegal macros/auto-clickers, and item duplication exploits are strictly forbidden.',
        'No griefing inside claimed player land (GriefPrevention) and no trade scamming.',
        'Keep chat respectful and welcoming for both Java and Bedrock players.',
        'Report bugs honestly to Staff so they can be patched without hurting server balance.'
      ]}
    ]
  },
  {
    id: '02-player-progression', num: '02', title: 'Player Progression',
    subtitle: 'AlonsoLeagues Ranks, Races, Classes, and 14 Active ValhallaMMO Skills',
    status: 'AVAILABLE', icon: 'shield',
    toc: ['How Identity & Progression Work', '31 AlonsoLeagues Rank Tiers', '3 Character Races (ValhallaRaces)', '9 Specialization Classes & /classdisplay', '14 Active ValhallaMMO Skills & Level-Up Effects'],
    blocks: [
      { type: 'prose', heading: 'How Identity & Progression Work', paragraphs: [
        'Every adventurer develops three linked pillars: League Rank (AlonsoLeagues earned from League Points), 14 Active Skills & Power Level (ValhallaMMO), and Race + Class pairing (ValhallaRaces).',
        'When you first join and start moving, you pick your Race (permanent racial passives) and Class (1 of 3 specialization branches). Switching Race or Class later in the Lobby costs $50,000 normally or $45,000 for VIP.',
        'Your identity appears consistently across Chat, TAB List, and Belowname using the format [Class] [Rank Icon + Rank] [VIP] PlayerName.'
      ]},
      { type: 'table', heading: '31 AlonsoLeagues Rank Tiers', tableRef: 'ranks', note: 'Earn League Points through combat, quests, and Gacha rewards to climb from No Ranked (0 points) to Conqueror (1,500,000 points).' },
      { type: 'table', heading: '3 Character Races (ValhallaRaces)', tableRef: 'races', note: 'Racial EXP bonuses speed up matching skill trees (Dwarf excels at Mining/Smithing/Heavy Weapons, Elf at Enchanting/Archery/Light Weapons, and Human gains +10% across every skill).' },
      { type: 'table', heading: '9 Specialization Classes & /classdisplay', tableRef: 'classes', note: 'NO Class carries any debuff. Use /classdisplay (or /gelar) to choose which branch badge (Combat, Crafting/Magic, or Gathering) appears in Chat and TAB.' },
      { type: 'callout', tone: 'amber', title: 'Why Do Damage & Drops Feel Lower at Lv.0?',
        body: 'In ValhallaMMO, several starter skills such as Mining (-15% drops), Heavy/Light Weapons (-30% damage), Heavy/Light Armor (-30% multiplier), and Archery (-20% bow damage) begin with mild penalties so leveling feels genuinely rewarding. Once past Lv.15–60, you surpass vanilla strength! VIP members also enjoy +20% ValhallaMMO EXP.' },
      { type: 'table', heading: '14 Active ValhallaMMO Skills & Level-Up Effects', tableRef: 'skills', note: 'Pulled directly from AMORFATI server configs under /plugins/ValhallaMMO/skills/*_progression.yml (note: Martial Arts & Trading are disabled on this server).' }
    ]
  },
  {
    id: '03-combat-equipment', num: '03', title: 'Combat & Equipment',
    subtitle: '64 Custom Swords (/swords), 36 Trinkets, Signature Armor, Enchants & Anvil',
    status: 'AVAILABLE', icon: 'sword',
    toc: ['64 Custom Swords (/swords)', '36 Trinkets (/trinkets) & Signature Armor', 'Custom Enchants & Uncapped Anvil', 'Anvil Guide & Level Costs', 'Elytra Status'],
    blocks: [
      { type: 'prose', heading: 'Weapons, Signature Armor & Character Accessories', paragraphs: [
        'AMORFATI combat combines 64 custom weapons (/swords), 36 passive Trinket accessories (/trinkets), 10 ocean-themed AMORFATI Signature armor pieces, Custom Enchantments, and an Anvil with the "Too Expensive!" cap removed.',
        'Combat skills (Light Weapons, Heavy Weapons, Archery & Defense) continually add passive bonuses that stack smoothly with your gear and Signature armor sets.'
      ]},
      { type: 'callout', tone: 'danger', title: 'Elytra Status: Temporarily Disabled',
        body: 'Elytra flight is TEMPORARILY DISABLED to keep world exploration, overland combat, and mobility progression (including Hermes/Adrenaline Trinkets) meaningful.' },
      { type: 'swordsBrowser', heading: '64 Custom Swords Catalog (/swords)', note: 'Use the search bar to browse all 64 custom AMORFATI swords. 50 of them appear across the 5 Gacha Crate tiers sorted by actual DPS and strength.' },
      { type: 'list', heading: 'Trinkets, Signature Armor & Custom Enchantments', items: [
        '36 Exclusive Trinkets (/trinkets): All 36 accessories (Bezoar, Band of Regen, Magic Quiver, Band of Force, up to Fury, Kratos, Hermes, Erinle & Ring of Magnus) drop from matching Gacha Crate tiers. Open /trinkets or right-click while holding a trinket to equip it.',
        '10 AMORFATI Signature Oceanic Armor Pieces: Maritime armor sets granting bonus Max Health, Movement Speed, Armor Toughness, Oxygen Bonus & Knockback Resistance beyond vanilla caps (from Tidewatcher Helm & Coralstrider Boots in Wave to Destiny Aegis & Tide & Amber Crown in Destiny).',
        '20+ Custom Enchantment Books (182 Active Custom Enchantments): Combine vanilla, SuperEnchants (119), EnchantsSquared (58), & ValhallaMMO-ES (5) books on Anvils without "Too Expensive!" via AnvilCostManagerModule (max 35 displayed levels + automatic Prior Work Penalty reset). Existing player items are never stripped; only 14 disabled/duplicate enchants are blocked in Anvils. On Bedrock with pure custom-only books, use /applyenchant (gear in main hand & book in offhand).'
      ]},
      {
        type: 'table',
        heading: 'Anvil Guide & Level Cost Curve (Java & Bedrock)',
        headers: ['Anvil Scenario', 'XP Level Cost', 'Prior Work Penalty', 'Java Anvil', 'Bedrock (/applyenchant)'],
        rows: [
          ['Rename Only', 'Fixed 1 Level', 'Reset to 0', 'Works normally', 'Works normally'],
          ['Normal Combine / Repair (Raw 1–20)', 'Exact 1–20 Levels', 'Reset to 0', 'Works normally', 'Works (vanilla + custom gear)'],
          ['Armor + 4 Custom Enchants / Repeated Uses', 'Smooth curve 21–35 Levels (Always < 40)', 'Auto-reset (Open + Output)', 'Works without Too Expensive', 'Works without Too Expensive'],
          ['Pure Custom-Only Book (No Vanilla Enchant)', '0 XP via /applyenchant (1 book)', 'Adds 0 Anvil penalty', 'Anvil & Drag-Drop / /applyenchant', 'Use /applyenchant (Main Hand + Offhand)'],
          ['Conflicting / Over-Max / Banned Enchant', 'Safely blocked (X)', 'Gear & book stay safe', 'Rejected per rules', 'Rejected per rules']
        ],
        note: 'AnvilCostManagerModule lifts Paper 26.3 internal Anvil cap to 10,000, resets Prior Work Penalty (including armor slots), and clamps displayed cost <= 35 so neither Java nor Bedrock hits Too Expensive!'
      }
    ]
  },
  {
    id: '04-gacha-crates', num: '04', title: 'Gacha & Crates',
    subtitle: '5 Crate Tiers (150 Rewards), Custom Exclusives, Signature Armor & Fair Exploration',
    status: 'AVAILABLE', icon: 'sparkles',
    toc: ['Updated Reward Pool (150 Rewards)', 'Full 5-Tier Reward Pools', 'Fair Exploration Rules & Drop Rates'],
    blocks: [
      { type: 'prose', heading: 'Chronicles // 16 Gacha Crate System', paragraphs: [
        'AMORFATI hosts 5 Gacha Crate tiers in the Lobby (Wave $20,000, Amber $40,000, Echo $60,000, Lumina $80,000, Destiny $100,000 — 10% off for VIP). Every tier features exactly 30 distinct rewards (150 total active entries) with zero unique boss/exploration items.',
        'Pools center on AMORFATI exclusives: 50 /swords ordered strictly by DPS & skill impact, all 36 Trinkets (/trinkets), 20 Custom Enchantment Books (/sebooks), and 10 AMORFATI Signature Oceanic Armor pieces, paired with Balance, RPG Skill EXP, League Rank Points, and progression materials.'
      ]},
      { type: 'callout', tone: 'amber', title: 'Unique Exploration & Boss Items Removed',
        body: 'Dragon Egg, Heavy Core, Nether Star, Beacon, Heart of the Sea, Sculk Catalyst, Shulker Shell, Trident, Trial Key, Ominous Trial Key, Ominous Bottle, Totem of Undying, Netherite Upgrade Template, and End Crystal are NOT obtainable from Gacha so world exploration, Trial Chambers, and the Ender Dragon stay meaningful.' },
      { type: 'cratesBrowser', heading: 'Browse All 5 Crate Tiers (Click a Tier Tab)' }
    ]
  },
  {
    id: '05-economy', num: '05', title: 'Economy',
    subtitle: 'Currency ($), /ah Smart Auction House, /sell 20%, Dynamic Market & VIP Perks',
    status: 'AVAILABLE', icon: 'coins',
    toc: ['Currency & Income', 'Smart Auction House (/ah) & /sell 20%', 'Teleport & Death Fees', 'VIP Benefits Table', 'Dynamic Market & 12% Tax'],
    blocks: [
      { type: 'prose', heading: 'Balanced, Player-Driven Economy', paragraphs: [
        'Every newcomer starts with $10,000. Starting Chronicles // 20, the Smart Auction House (/ah) is the primary player marketplace (One Seller, One Stall — merging identical items & unit prices into a single stall with partial buying 1x/8x/16x/32x/64x/All).',
        'All /sell prices across the server are scaled to 20% of their previous normal value (EconomyShopGUI, Essentials worth.yml & AdminShop) so the economy thrives on player trade. Track 3-in-game-day market shifts via Mas Willy Bersabda (/marketinfo) — hard cap stays 100% — and use /checksell [item] to compare 100% normal, Market Info, and 20% /sell payouts with [▲ UP], [▼ DOWN], or [● STABLE] badges.'
      ]},
      { type: 'cards', heading: 'Fees & Core Economic Rules', items: [
        { title: '/home ($750) & /back ($500)', meta: '5% VIP Cashback', body: 'Standard players pay $750 for /home and $500 for /back. VIP players automatically receive 5% cashback ($712.50 and $475.00 effective cost) after a successful teleport.' },
        { title: 'Class / Race Reset ($50,000)', meta: 'NPC (30, 65, -7)', body: 'Want to switch your Class or Race without wiping skill progress? Bring $50,000 ($45,000 for VIP) to the Character Changer confirmation menu.' },
        { title: 'Death Penalty (PayForDeath)', meta: 'Survival Risk', body: 'Dying in AMORFATI carries a measured financial penalty so dungeon encounters stay tense. Toggle /keepinv privately if you prefer keeping your gear according to server rules.' },
        { title: 'Smart AH (/ah) & Bounty (/bounty)', meta: 'Player Trade Hub', body: 'List items with /ah sell <price> (max 20 default stalls / 40 VIP, 5% sale tax, >= $10,000 buy confirmation, safe overflow in /ah stash). /bounty remains active for PvP hunts (Lobby protected).' }
      ]},
      {
        type: 'table',
        heading: 'Smart Auction House (/ah) & /sell 20% Rebalance',
        headers: ['Economy Feature', 'Active Rule', 'Details & Safety'],
        rows: [
          ['/sell Payouts', '20% × Normal Price', 'Applies server-wide (EconomyShopGUI, worth.yml, AdminShop). /essentials:sell & /esell redirect to /sell.'],
          ['One Seller, One Stall (/ah)', '1 Stall / Same Item + Price', 'Automatic SHA-256 grouping by seller UUID, item metadata/enchants/CMD/PDC, and unit price.'],
          ['Partial Buying & GUI', '1x / 8x / 16x / 32x / 64x / All', 'Confirmation prompt for purchases >= $10,000; clean layout for Java & Bedrock.'],
          ['Tax, Limits & Expiry', '$0 Listing • 5% Sale • 14 Days', 'Max 20 stalls (40 VIP). Atomic Vault settlement with rollback & safe overflow to /ah stash.'],
          ['Mas Willy Bersabda (/marketinfo)', 'Preserved (3 In-Game Days)', '72,000-tick cycle, dynamic range 5%–100% (Hard Cap 100%, never exceeds normal price).']
        ],
        note: 'All active stalls and expired items from NexusAuctionHouse migrate losslessly into AmorfatiCore SQLite storage.'
      },
      { type: 'table', heading: 'VIP Rank Perks Summary', tableRef: 'vipBenefits', note: 'Every VIP perk is verified strictly against the LuckPerms VIP group so non-VIP accounts cannot exploit discounts.' }
    ]
  },
  {
    id: '06-quest-battlepass', num: '06', title: 'Quest & Battlepass',
    subtitle: 'UltimateQuest, Daily/Weekly/Monthly, Milestones & Season 1 Battle Pass',
    status: 'AVAILABLE', icon: 'scroll',
    toc: ['Quest Master NPC', 'Quest Categories & Rotations', 'Season 1 Battle Pass (30 Levels)'],
    blocks: [
      { type: 'prose', heading: 'Unified Quest & Battle Pass System (UltimateQuest)', paragraphs: [
        'All quests and Battle Pass tiers run together inside UltimateQuest. Visit the Quest Master NPC in the Lobby (15, 65, 8) and the Battle Pass NPC at (26, 65, 1) to browse and claim missions.',
        'Explore 8 quest categories (Adventure, Building, Combat, Craftsmanship, Farming, Fishing, Gathering, and Nether), 5 long-term Milestone tracks (Exploration, Farming, Forestry, Hunting, Mining), and 4 Quest Scrolls.'
      ]},
      { type: 'cards', heading: 'Quest Rotations & Battle Pass', items: [
        { title: 'Daily, Weekly & Monthly Quests', meta: '3 Active Missions / Cycle', body: 'Each cycle pulls 3 random missions from the official pool with claim grace windows (Daily 1h, Weekly 24h, Monthly 72h). Claim rewards manually once completed!' },
        { title: 'Season 1 Battle Pass', meta: '30 Levels & Monthly Reset', body: 'Climb to Level 30 by earning BP XP from quests. VIP players receive an automatic 1.5x XP boost (SVIP 2.0x).' }
      ]}
    ]
  },
  {
    id: '07-dungeon-boss', num: '07', title: 'Dungeon & Boss',
    subtitle: 'Dungeons and Taverns 21 Custom Keys, Adaptive Mob Difficulty, Nether 3× & 1M HP Ender Dragon',
    status: 'AVAILABLE', icon: 'skull',
    toc: ['Trial Chambers & 21 Custom Vault Keys', 'Adaptive Mob Difficulty & Nether 3×', '1,000,000 HP Ender Dragon & Endermen', '5-Tier Adaptive Difficulty Table', 'Boss Preparation Checklist'],
    blocks: [
      { type: 'prose', heading: 'Structured Dungeons & Boss Encounters', paragraphs: [
        'AMORFATI layers 16 adventure datapacks including Terralith, Incendium, Explorify, Tidal Towns, Decubed Dungeons, Dungeons and Taverns (DnT), Stellarity, and Tru.e-Ending.',
        'Dungeons and Taverns structures feature 21 unique custom Trial Keys (such as Shrine Key, Sealing Key, and Cave Chamber Key). Special DnT Vaults only open with their matching dungeon key, never standard vanilla Trial Keys.'
      ]},
      { type: 'callout', tone: 'amber', title: 'Adaptive Mob Difficulty & Nether 3× Threat System',
        body: 'Mobs now track the actual targeted player instead of static server-wide stats. Minimum mob HP floor is 20 HP, scaling smoothly across 7 indicators: Top Balance (12%), Top Skill (18%), Top Rank (18%), Equipment (18%), Active Combat Enchants (14%, utility = 0), Working Trinkets (10%), and Combat Progression (10%) into 5 tiers capped at Top Player 1.50×. Includes a 3s stability cooldown and 20s / 32-block anti-cheese lock. Inside The Nether, all hostiles enforce mandatory 3× Base HP, 3× Base Damage, 3× Base Ability, and 1.2× Speed plus target-player scaling through one unified pipeline.' },
      { type: 'callout', tone: 'amber', title: 'The End: 1,000,000 HP Ender Dragon & Per-Target Endermen',
        body: 'Endermen scoped strictly to The End scale per target (40–180 HP, speed locked at 1.00×, 0.90–1.50× damage) so raiders focus on the 1,000,000 HP Ender Dragon (baseline 3.5× melee, 4.0× fireball, 3.5× breath, <= 40% HP Enrage). The Ender Dragon is never weakened by Beginner targets (>= 1.00× baseline) and rises up to 1.08× (Elite) / 1.15× (Top Player) with an 85.0 single-hit cap.' },
      {
        type: 'table',
        heading: '5-Tier Adaptive Mob Difficulty (Overworld & Nether)',
        headers: ['Player Tier', 'Profile Score', 'Overworld Zombie (Base 20)', 'Nether 3× (Base 20)', 'Cap & Behavior'],
        rows: [
          ['Beginner', '0 – 19.9', '20 – 25 HP • 0.85–1.00× Dmg', '60 HP • 3.00× Dmg/Ability', 'Newcomer-friendly; 0 unarmored penalty'],
          ['Intermediate', '20 – 39.9', '25 – 35 HP • 1.00–1.30× Dmg', '60 – 75 HP • 3.00–3.36×', 'Balanced mid-tier challenge'],
          ['Advanced', '40 – 64.9', '35 – 50 HP • 1.30–1.70× Dmg', '75 – 99 HP • 3.36–3.75×', 'Stronger adaptive threat'],
          ['Elite', '65 – 84.9', '50 – 70 HP • 1.70–2.15× Dmg', '99 – 132 HP • 3.75–4.14×', 'Infernal traits & stronger mob gear'],
          ['Top Player', '85 – 100', '70 – 105 HP • 2.15–3.23× (1.50×)', '132 – 198 HP • 4.14–4.50×', '1.50× boost over Elite; Nether > OW always']
        ],
        note: 'Movement speeds stay locked to true vanilla species bases: Overworld 1.00× (normal), Nether 1.20×, The End Endermen 1.00× (zero ValhallaMMO double-scaling). Replaced spawners remain excluded (1.0× XP & 0 bonus loot).'
      },
      { type: 'list', heading: 'Ender Dragon Preparation Checklist', items: [
        'Bring at least full Protection-enchanted Diamond/Netherite armor plus spare Totems of Undying.',
        'Carry ranged gear (Bow + Archery skill) to destroy End Crystals and chip down the boss from safety.',
        'Team up with /party to combine Race/Class synergies (Dwarf Tank + Ranger + Alchemist Potions) and coordinate roles.',
        'Pack Water Buckets, Ender Pearls, and plenty of Golden Apples / Golden Carrots since Elytra are temporarily disabled.'
      ]}
    ]
  },
  {
    id: '08-farming-gathering', num: '08', title: 'Farming & Gathering',
    subtitle: 'Overworld Crops, SeasonFlow, Fishing & Bait, and Ore Generation',
    status: 'AVAILABLE', icon: 'wheat',
    toc: ['Farming & Seasons (SeasonFlow)', 'Fishing & Bait (Bedrock Fix Staged)', 'Mining & Anti-Xray'],
    blocks: [
      { type: 'prose', heading: 'AMORFATI Natural Resources', paragraphs: [
        'Overworld crop growth runs normally (random_tick_speed was restored to 3 in Chronicles // 13) alongside SeasonFlow seasonal cycles and ValhallaMMO harvest bonuses. Pick Farmer-Fisherman for +30% crop drops and +3 Fishing Luck!',
        'On the mining side (Chronicles // 23), 11 balanced hidden ores are active again in OreControl (+50% rate, ore-removal: false so natural world ores remain intact for exploration & starter quests). ValhallaMMO starter Mining drop penalty eased from -30% to -15%, while OreAntiExploitModule blocks AFK stone generators, placed blocks, pistons, and Silk Touch hidden drops.'
      ]},
      { type: 'callout', tone: 'available', title: 'Bedrock Fishing & Offhand Shield + Hoe Fix Active',
        body: 'The 150ms Bedrock fishing debounce is active inside AmorfatiCore. Starting Chronicles // 23, BedrockOffhandToolFixModule also lets Bedrock players till grass, dirt, dirt path, coarse dirt, and rooted dirt with a Hoe while holding a Shield in their offhand — strictly respecting GriefPrevention claims, Adventure mode, Unbreaking, and Abiding.' },
      {
        type: 'table',
        heading: 'Ore Generator (+50% Hidden Ores) & Anti-Exploit',
        headers: ['Hidden Ore', 'New Chance', 'Source & Y-Level', 'Fortune / Rules'],
        rows: [
          ['coal_hidden', '3.00%', 'STONE/DEEPSLATE (0..320)', 'Fortune ON • Wood+'],
          ['copper_hidden', '2.25%', 'STONE/DEEPSLATE (-16..112)', 'Fortune ON • Stone+'],
          ['iron_hidden', '1.50%', 'STONE/DEEPSLATE (-64..320)', 'Fortune OFF • Stone+'],
          ['redstone_hidden', '1.20%', 'STONE/DEEPSLATE (-64..16)', 'Fortune ON • Iron+'],
          ['lapis_hidden', '0.90%', 'STONE/DEEPSLATE (-64..64)', 'Fortune ON • Stone+'],
          ['gold_hidden', '0.75%', 'STONE/DEEPSLATE (-64..32)', 'Fortune ON • Iron+'],
          ['emerald_hidden', '0.22%', 'STONE/DEEPSLATE (-16..320)', 'Fortune ON • Iron+'],
          ['diamond_hidden', '0.15%', 'STONE/DEEPSLATE (-64..16)', 'Fortune OFF • Silk OFF'],
          ['quartz_hidden', '1.50%', 'NETHERRACK (0..128)', 'Fortune ON • Wood+'],
          ['nether_gold_hidden', '0.90%', 'NETHERRACK (10..117)', 'Fortune ON • Wood+'],
          ['ancient_debris_hidden', '0.03%', 'NETHERRACK (8..22)', 'Fortune OFF • Diamond+']
        ],
        note: 'Vein chance remains 4% (6s cooldown, no double multiplication), lucky_bonus stays off, silk-touch-keeps-block: true (0 hidden drops), and placed/generator/piston blocks always drop clean vanilla stone/cobble/deepslate/netherrack.'
      }
    ]
  },
  {
    id: '09-social-community', num: '09', title: 'Social & Community',
    subtitle: 'Party System, EXP Sharing, Item Sharing, Company Aura, Voice Chat & Community',
    status: 'AVAILABLE', icon: 'users',
    toc: ['Party System (/party)', 'Party Levels & Company Aura Bonuses', 'EXP Sharing & Item Sharing (/party shareitem)', 'Party Ranks & Command Reference', 'Voice Chat, Sophy AI & Community'],
    blocks: [
      { type: 'prose', heading: 'Party System & Team Play (/party)', paragraphs: [
        'Parties let players band together to earn Party EXP, trigger passive Company Aura bonuses while fighting side by side, share skill EXP, and beam items straight to teammates.',
        'Whenever you gain Skill EXP with at least 1 party mate within 30 blocks, 0.1% converts into Party EXP (1,000 Skill EXP = 1 Party EXP; bonus EXP from sharing or commands does not count).',
        'While standing close to teammates (Company Radius: 20 blocks at Lv 0–3, 30 at Lv 4, 50 at Lv 5), everyone receives a passive per-ally bonus (up to 5 allies at Lv 0–3, 7 at Lv 4, 10 at Lv 5): starting at +5% Healing Bonus per ally (+25% max with 5 allies), unlocking stronger auras at higher Party Levels!'
      ]},
      { type: 'table', heading: 'Party Level Progression (Level 0 – 5) & Unlocks',
        headers: ['Level', 'Required Party EXP', 'Member Cap', 'EXP Sharing & Item Sharing', 'Company Aura per Ally'],
        rows: [
          ['Level 0', '0 EXP', '5 Members', 'Party Chat (/pc) enabled; Sharing locked', '+5% Healing Bonus (max +25%, 20-block radius, cap 5)'],
          ['Level 1', '500 EXP (~500k team Skill EXP)', '10 Members (+5)', 'EXP SHARING unlocked (80% efficiency, 25-block radius)', '+0.1 Luck Bonus (+0.1 to +0.5)'],
          ['Level 2', '2,000 EXP', '15 Members (+5)', 'EXP Sharing rises to 100%; Party Rename unlocked', '+5% Knockback Resistance (5% – 25%)'],
          ['Level 3', '6,000 EXP', '25 Members (+10)', 'ITEM SHARING (/party shareitem) unlocked: 50 blocks (same world); Colored Party Name', '+2% Damage Resistance (2% – 10%)'],
          ['Level 4', '24,000 EXP', '45 Members (+20)', 'Item Sharing range 150 blocks; EXP Sharing 120%; Colored Description', 'Dig Speed Bonus & +4% Movement Speed (4% – 28%), 30-block radius, cap 7'],
          ['Level 5', '96,000 EXP', '90 Slots (+45 cumulative)', 'UNLIMITED Item Sharing (Infinite range & Cross-Dimension)', '+3% Damage Dealt, +5% Crit Res, +3% Max HP per ally (50-block radius, cap 10)']
        ]
      },
      { type: 'callout', tone: 'info', title: 'How Item Sharing Works (/party shareitem <player>)',
        body: 'Once your Party hits Level 3, authorized officers can enable it with /party itemsharing. Hold the item you want to transfer in your MAIN HAND, then run /party shareitem <player_name>. It moves straight into your teammate\'s inventory if within range (50 blocks at Lv 3, 150 at Lv 4, unlimited & cross-dimension at Lv 5). Item Sharing cooldown: 1 hour per use.' },
      { type: 'table', heading: 'Party Rank Hierarchy & Cooldowns',
        headers: ['Party Rank', 'Core Permissions', 'Notes'],
        rows: [
          ['Rookie (Default)', 'Party Chat (/pc)', 'Assigned automatically when a new player joins'],
          ['Member', 'Party Chat (/pc)', 'Regular member; full Sharing requires Officer+'],
          ['Trusted', 'Party Chat, Invite Members (/party invite)', 'Helps recruit new party members'],
          ['Officer', 'Open/close party, Invite/Kick lower ranks, Item Sharing (/party shareitem)', 'Can send held items straight to teammates'],
          ['Inner Circle', 'All Officer perms + Toggle EXP/Item Sharing, Friendly Fire, Manage Ranks, Rename & Bio', 'Day-to-day party manager below Leader'],
          ['Leader', 'Full permissions + /party transferleader & /party disband', 'Cooldowns: Create 24h | Rename 24h (2–32 chars) | Bio 1h (max 256) | Item Share 1h']
        ]
      },
      { type: 'table', heading: 'Official Party Commands',
        headers: ['Command', 'Description', 'Notes'],
        rows: [
          ['/party create <name>', 'Create a new party', '2–32 characters (letters, numbers, spaces, &); 24h cooldown'],
          ['/party info', 'View party profile, level, EXP & member roster', 'Free for party members'],
          ['/party invite <player> / /party join <party>', 'Invite allies or join an open/invited party', 'Invite cooldown checked automatically; use /party muteinvites to block'],
          ['/party leave / /party kick <player>', 'Leave your party or remove lower-ranked members', 'Kick requires Officer+'],
          ['/party shareitem <player>', 'Send your main-hand item to a party mate', 'Requires Party Lv 3+ & active toggle; 50 / 150 / Infinite range; 1h cooldown'],
          ['/party itemsharing / /party expsharing', 'Toggle Item or EXP Sharing for the party', 'Requires Inner Circle or Leader (EXP Lv 1+, Item Lv 3+)'],
          ['/party chat / /pc <message>', 'Toggle Party Chat mode or send a private team message', 'Available to every rank from Rookie to Leader'],
          ['/party setrank <player> <rank>', 'Promote or demote members ranked below you', 'Ranks: rookie, member, trusted, officer, inner_circle; /party transferleader moves leadership']
        ]
      },
      { type: 'cards', heading: 'Voice Chat, Sophy AI & Community Channels', items: [
        { title: 'Java Voice Chat', meta: 'Proximity & Group Audio', body: 'Java players simply install the matching Simple Voice Chat client mod (Fabric/Forge/NeoForge) for proximity and group chat.' },
        { title: 'Bedrock Voice Chat', meta: 'Android & Windows Bedrock', body: 'Bedrock voice integration allows Android and Windows Bedrock players to join proximity voice and group rooms.' },
        { title: 'AI Chat @sophy & Mini-Games', meta: 'Interactive Assistant', body: 'Type @sophy <question> in chat to ask about AMORFATI systems anytime. Automated chat trivia mini-games also grant rewards.' },
        { title: 'Official Community Hub', meta: 'linktr.ee/amorfatimc', body: 'WhatsApp Group, Discord Server, Instagram (@amorfati_mc), and the latest links live at linktr.ee/amorfatimc.' }
      ]}
    ]
  },
  {
    id: '10-commands-permissions', num: '10', title: 'Commands & Permissions',
    subtitle: 'Full reference of player commands, costs, VIP perks & staff commands',
    status: 'AVAILABLE', icon: 'terminal',
    toc: ['Command Role Filter', 'Complete Command Table'],
    blocks: [
      { type: 'commandsBrowser', heading: 'Server Commands & Permission Reference', note: 'Technical plugin commands such as /pl, /plugins, /ver, and /about are hidden for server security.' }
    ]
  },
  {
    id: '11-troubleshooting', num: '11', title: 'Troubleshooting',
    subtitle: 'Fixes for login issues, Geyser Bedrock, inventory, fishing, holograms & Resource Packs',
    status: 'AVAILABLE', icon: 'wrench',
    toc: ['Connection & Client Versions', 'Inventory & Recipe Book', 'Bedrock Fishing, Holograms & RP', 'Voice Chat & Anvil'],
    blocks: [
      { type: 'cards', heading: 'Common Issues & Quick Fixes', items: [
        { title: 'Cannot Join the Server (Java / Bedrock)', meta: 'Connection & Versions', body: 'Java uses versions 1.21.11 – 26.4 at amorfati.raznar.net. Bedrock uses amorfatimc.raznar.net and MUST set Port 19132 (not 19132). If AuthMe rejects /login, check for extra spaces or contact Staff.' },
        { title: 'Cannot Move Inventory Items (Bedrock)', meta: 'Recipe Book Guard', body: 'If items refuse to drag on touchscreens while crafting is open, close the All Recipes tab on the left first, then tap the item again.' },
        { title: 'Missing Resource Pack / Boxy Icons', meta: 'Manual ZIP & Cache', body: 'Ensure Server Resource Packs = Enabled in your Java server entry, or install manual ZIP v3.0.0 from the Wiki Downloads tab and clear cached Bedrock packs.' },
        { title: 'Vanishing Holograms / Bedrock Fishing Issues', meta: 'Sync & Maintenance', body: 'If a hologram disappears after teleporting, step away and return (visibility-on-teleport is enabled). The 150ms Bedrock Fishing debounce, 9px v2.0.0 RP scaling, and non-admin Lobby Crate access (WorldGuard gacha_crates + spawn-protection=0) went live after the 16:40 WIB restart.' },
        { title: 'Red Cross (X) in Anvil / Too Expensive', meta: 'AnvilCostManager & /applyenchant', body: 'The "Too Expensive!" cap & Prior Work Penalty are permanently fixed by AnvilCostManagerModule (max 35 displayed levels, armor slots included; legacy too-expensive-removed retired). If you see a red X, verify gear compatibility (e.g. Deforestation/tree_feller is Axe-only) and conflicts (Protection vs Blast Protection). Bedrock players applying pure custom-only books without vanilla enchants should use /applyenchant (gear in Main Hand, book in Offhand).' },
        { title: 'Bedrock Voice Silent / Gacha Locked', meta: 'Voice Groups & VIP Keys', body: 'Confirm microphone permission is granted and join a voice group if required by your client. Discounted VIP key pricing only unlocks for accounts in the active VIP group.' },
        { title: 'Trinket Effects Inactive / Bedrock Multi-Jump', meta: '/trinkets Slot & Staged Fix', body: 'Trinkets only activate when placed in a /trinkets slot (or right-clicked while held), not sitting loosely in your bag. Base permission (trinkets.allowtrinkets) is live; fixes for Arrow Velocity (Quiver/Artemis), Knockback Resistance (Bracer/Juggernaut), Bedrock Multi-Jump, and relog auto-sync are queued for the next maintenance restart.' }
      ]}
    ]
  },
  {
    id: '12-updates-patch-notes', num: '12', title: 'Updates & Patch Notes',
    subtitle: 'Chronicles // 11 – 25 History: Live Releases & Maintenance Records',
    status: 'AVAILABLE', icon: 'history',
    toc: ['Chronicles // 25 (EliteMobs & AmGive)', 'Chronicles // 24 (PvP, Eco & Clean)', 'Chronicles // 22–23 (Speed, Ore & Fix)', 'Chronicles // 21 (Adaptive World)', 'Chronicles // 20 (Mega Overhaul)', 'Chronicles // 19 (Enchant & Mob)', 'Chronicles // 18 & 17', 'Chronicles // 16 & 15', 'Chronicles // 14 – 11'],
    blocks: [
      { type: 'prose', heading: 'Transparent Server Updates', paragraphs: [
        'Every AMORFATI changelog clearly separates live updates applied without disrupting online sessions from deeper core patches scheduled for the next maintenance restart.'
      ]},
      { type: 'cards', heading: 'Update Timeline', items: [
        { title: 'Chronicles // 25 — 4-Plugin Mob Ecosystem (EliteMobs 10%), Unified Nametags & Admin Custom Item System (2026-12-24)', meta: 'LIVE • EliteMobs 10% • Unified Mob Nametags • /amgive & 8-Category GUI • 622 Custom Items', body: '1) EliteMobs is live at 10% natural spawn rate coordinated with LevelledMobs, InfernalMobsPlus, and MythicMobs (disabled in Lobby/PvP, 0 wormhole warnings, Combat Lv overhead passenger removed). 2) Unified mob nametags across LevelledMobs, EliteMobs, InfernalMobsPlus (via MobNametagBridgeModule), and 6 MythicMobs Bosses with live HP indicators. 3) Authentic 622-item admin distribution system (/amgive, /give <category> custom, 8-category browser GUI, safe /amorfati claim queue for Non-OP recipients, and UUID audit logs).' },
        { title: 'Chronicles // 24 — 3 PvP Arenas Live, Dynamic Economy & Bank Active, Enchant Balance & Cleanup (2026-12-24)', meta: 'LIVE • 3 PvP Arenas • Bank Interest • WorldDiff • EnchantBalance • Recovery', body: '1) All 3 PvP Arenas (1v1 Abyssal Covenant, 2v2 Twin Tides, FFA Eternal Maelstrom) are live, validated (spawns, spectators, bounds), protected in Survival (no block breaking), and ready via /pvp. 2) All dynamic systems switched LIVE: Economy System, 72h Bank Interest, World Difficulty & Rank Discounts, plus Enchant Balance (max 25% reduction). 3) Remaining C22 player enchant recoveries queued atomically (/amorfati claim) at 100% rate. 4) Cleaned duplicate Geyser pack UUID, LevelledMobs nametag config, ValhallaTrinkets filler warning, Paper config versions, and legacy plugin backups.' },
        { title: 'Chronicles // 22–23 — Mob Speed Normalization, Ore +50%, Bedrock Hoe Fix, /checksell & Gacha Rebalance (2026-12-24)', meta: 'LIVE • AmorfatiCore + EnchantsSquared Flash Fix + OreControl + Config Patch', body: '1) Mob speeds locked to vanilla species bases: Overworld 1.00×, Nether 1.20×, End Endermen 1.00× (zero ValhallaMMO double-scaling), Nether strictly higher than Overworld in HP & Damage across all 5 tiers (Top Player 1.50× boost), plus MobEcosystemModule & EnchantsSquared Flash crash fixes. 2) Balanced +50% OreControl hidden ores (11 ores, ore-removal: false, 4% vein chance, ValhallaMMO Mining starter -30% -> -15%) + OreAntiExploitModule (blocks AFK stone generators, placed blocks, pistons, & Silk Touch hidden drops). 3) BedrockOffhandToolFixModule (till soil while holding offhand Shield), Bedrock Arcane Wand/Staff cyan particle fix, & Anvil ValhallaMMO quality guard (Peerless preserved). 4) /checksell GUI, 234-reward ExcellentCrates rebalance (0 Dragon Eggs), strict DnT vs vanilla Vault/Trial Key separation, unclaimed pistons EVERYWHERE_SIMPLE, plus /amorfati claim & staff enchant distribution.' },
        { title: 'Chronicles // 21 — Adaptive Mob Difficulty, Nether 3× & Enchantment Audit (182 Active) (2026-12-23)', meta: 'LIVE • AmorfatiCore + EnchantsSquared Cache Patch + CME Fix', body: '1) Adaptive Mob Difficulty (20 HP floor, 7 indicators, 5 tiers from Beginner to Top Player capped at 1.50×) replaces the flat 500 HP spawn scaler with a 3s cooldown & 20s anti-cheese lock. 2) Mandatory Nether 3× Base HP/Damage/Ability + 1.2× Speed plus target scaling; End Endermen 40–180 HP; 1,000,000 HP Ender Dragon never weakened (<= 1.15× vs Top Player, cap 85.0). 3) Full Enchantment Audit: 182 active custom enchants (119 SuperEnchants + 58 EnchantsSquared + 5 ValhallaMMO-ES), only 14 disabled (12 SE + 2 ES duplicates: flight & soulbound), zero player item stripping, and EnchantsSquared armor/hand swap cache fixes. 4) Fixed MobEcosystemModule ConcurrentModificationException while keeping Dynamic Spawner Limits (max 3 ACTIVE / 50 blocks / 20–30m RESTRICTED) 100% preserved.' },
        { title: 'Chronicles // 20 — Anvil Fix, Smart AH, /sell 20%, Spawner Limit & Sleep 50% (2026-12-23)', meta: 'LIVE • AmorfatiCore + ES Patch + Sleep v4.5.2 + Spawn Tuning', body: '1) AnvilCostManagerModule replaces too-expensive-removed (server cap 10,000, PWP reset = 0, displayed cost <= 35, 1-tick EnchantsSquared patch + /applyenchant Bedrock guide). 2) /sell scaled to 20% + Smart Auction House (/ah One Seller, One Stall with partial buying, Claim Stash & full migration from NexusAuctionHouse). Market Info (/marketinfo) preserved (3 in-game days, 100% cap). 3) Dynamic Spawner Limit: max 3 ACTIVE normal-speed spawners per 50-block radius per world; 4th+ RESTRICTED (random 20–30 min interval) with anti-monopoly rotation. 4) Sleep 50% enabled (night skips at 50% online players). 5) Hostile mob spawn rate lowered moderately (limit 32, ticks-per-spawn 8).' },
        { title: 'Chronicles // 19 — Hybrid Enchantments & 3-Dimension Mob Rebalance (2026-12-23)', meta: 'LIVE • EnchantsSquared 26.3 + SuperEnchants + Spawner Tracker', body: 'Unified 145 active Custom Enchantments (35 EnchantsSquared + 5 ValhallaMMO-ES + 105 SuperEnchants) with safe auto-migration of 9 enchants to ES, 17 disabled exploit/fly enchants, 4 renames (Blood Mend, Night Hunter, Titan Guard, Item Pull), Overworld 500–10,000 HP (1.20x) & Nether >= 2,000 HP (<= 10x / 1.50x), lighter End Endermen (120–260 HP), and persistent Replaced Spawner tracking (1.0x XP & 0 bonus loot).' },
        { title: 'Chronicles // 18 — Post-Migration & Optimization (2026-12-22)', meta: 'LIVE • Border 12,000 • Nether Open • Dragon 1,000,000 HP • Port 19132', body: 'Migrated to new hardware (Java 25 GraalVM, 23 GB RAM, Aikar 12+ GB Flags): World Border expanded to 12,000 × 12,000 blocks, The Nether reopened (The End & Elytra remain temporarily disabled), Ender Dragon buffed to 1,000,000 HP with max damage, Bedrock moved to default Port 19132, Minecraft-MP Voting reconnected (offline queue supported), 14 missing Resources Page 2 items restored in /shop, CombatEffectManager deduplicates stacked combat effects, and /marketinfo (Mas Willy Bersabda) & /pvp (PvP Arena) are live.' },
        { title: 'Chronicles // 17 — Live Post-Maintenance (2026-12-20 23:40 WIB)', meta: 'RP v3.0.0 • Gacha v5 • FarmProtect v1.1 • /bank & Eco (DRY_RUN)', body: 'Maintenance completed with 72/72 plugins active: Resource Pack v3.0.0 (Java & Bedrock: 46 9px Square icons + 5 C17 v3 3D Armor sets + 16 Relic Trinket icons), Gacha Crates v5 (Legendary & Epic 0.02%–0.055%, Rare 0.20%–0.30% per item, +10 junk items, 234 total rewards), FarmProtect v1.1, /bank upgrades (24h admin fee & 72h anti-gaming interest), Enchant Book Destroy Rate & world book randomization, and Dynamic Economy running in safe DRY_RUN monitoring mode.' },
        { title: 'Chronicles // 16 — Live Now', meta: '150 Gacha Rewards • Trinket Perms • Codex • Party & Item Sharing Wiki', body: 'Wave–Destiny Gacha pools overhauled (150 rewards: 50 /swords, 36 Trinkets, 20 Custom Enchant Books, 10 AMORFATI Signature Oceanic Armor & materials/EXP/Rank Points) after removing Dragon Egg and 13 unique boss/exploration items. trinkets.allowtrinkets enabled globally, Codex XP reward fixed, and Wiki updated with full Party & Item Sharing docs.' },
        { title: 'Chronicles // 16 — Live After 23:40 WIB Maintenance', meta: 'New AmorfatiCore Build (31/31 Unit Tests)', body: 'Now active live: Trinket engine fixes (Arrow Velocity bridge for Quiver/Artemis, Knockback Resistance sync, Elf HP guard, relog/respawn/right-click cache reset & Bedrock Multi-Jump fallback for Hermes/Adrenaline), projectile deflect vector safety guard, /trinketcheck command, and 100 Crate preview icon mappings (64 Swords + 36 Trinkets).' },
        { title: 'Chronicles // 15 — Live Now', meta: 'DeluxeMenus • ExcellentCrates • LevelledMobs • WorldGuard', body: 'Updated Gacha Key prices ($20k–$100k, VIP -10%), 150 rebalanced rewards, Nether 3x in minecraft:the_nether, non-admin Crate access fix (WorldGuard fishing gacha_crates + spawn-protection=0), and random Gacha Key Vote rewards (Wave > Amber > Echo > Lumina > Destiny).' },
        { title: 'Chronicles // 15 — Live Prompt & Guidebook', meta: 'NexoAIChat Config • AmorfatiCore JAR (16:40 WIB)', body: 'Sophy AI prompt (NexoAIChat/config.yml) and Guidebook v2.0.0 (AmorfatiCore-1.0.0.jar pages 2 & 7–8) now actively reflect Java IP (amorfati.raznar.net), Bedrock IP (amorfatimc.raznar.net:19132), $20k–$100k Key prices & Vote Key Gacha.' },
        { title: 'Chronicles // 14 — Live Now', meta: 'Active Since 16:40 WIB Restart', body: 'Fixed FakePresence & [VIP] TAB icons, Top Rank 1–10 League titles, 18-page Guidebook (/guide), 9px Classic Pixel Square Resource Pack v2.0.0, Ender Dragon Damage Buff + Enrage Phase, and 150ms Bedrock Fishing debounce.' },
        { title: 'Chronicles // 13 — Completed', meta: 'Economy, Gacha & Bug Fixes', body: '150 balanced Gacha rewards + 10 Trinkets, 6 strictly verified VIP perks, restored Overworld crop growth (tick speed 3), restored ore generation across all worlds, SuperEnchants NullPointer fix, and ResourcePackManager auto-hosting launch.' },
        { title: 'Chronicles // 11 & 12 — Completed', meta: 'Identity & Last Location Foundations', body: 'Per-UUID Survival Last Location, Sophy AI (Gemini), unified Chat/TAB/Belowname prefixes, and /classdisplay selector.' }
      ]}
    ]
  },
  {
    id: '13-custom-content', num: '13', title: 'Custom World & Enchants',
    subtitle: 'Custom Biomes, Structures, 182 Active Custom Enchantments & Adaptive Mob Difficulty',
    status: 'AVAILABLE', icon: 'sparkles',
    toc: [
      'Custom Biomes & Structures',
      'Audit: 182 Active & 14 Disabled',
      '182 Active Custom Enchantments',
      'Adaptive Mob Difficulty & Nether 3×',
      'Dynamic Spawner Limit & Sleep 50%',
      'All Other Custom Features & Mechanics'
    ],
    blocks: [
      { type: 'prose', heading: 'A Living World — Zero Client Mods Required', paragraphs: [
        'Every custom biome, dungeon structure, weapon, trinket, leveling pet, and all 182 active custom enchantments (119 SuperEnchants + 58 Enchants Squared + 5 ValhallaMMO-ES) run server-side for both Java and Bedrock players without client modpacks.',
        'The vanilla Anvil "Too Expensive!" cap remains lifted, and player-based mob difficulty scaling counts genuine combat enchantments ONLY — tool & utility enchantments such as Efficiency, Excavation, Telekinesis, and Fortune add 0.0 mob threat.'
      ]},
      { type: 'customWorldBrowser', heading: 'Custom Biomes & Structures', note: 'Each dimension carries its own balanced challenge profile: Overworld adaptive (20 HP floor to Top Player 1.50×), Nether mandatory 3× Base HP/Damage/Ability + 1.2× Speed, and The End focused on the 1,000,000 HP Ender Dragon.' },
      { type: 'callout', tone: 'amber', title: 'Chronicles // 21 Enchantment Audit — 182 Active & Only 14 Disabled (Zero Player Item Stripping)',
        body: 'All 18 previously over-blocked SuperEnchants and 23 non-duplicate Enchants Squared enchantments are now active, totaling 182 active custom enchantments (119 SuperEnchants + 58 Enchants Squared + 5 ValhallaMMO-ES) plus 35 cataloged vanilla enchants. Only 14 enchantments are disabled: 12 inside SuperEnchants/enchants/disabled/ and 2 exact-effect Enchants Squared duplicates (flight = se:jetpack, soulbound = se:soulbound). es:exploding (death flame pulse) and es:aoe_arrows (entity-hit arrow splash) remain ACTIVE because their mechanics differ from se:explosive/se:detonate. Existing player items are NEVER stripped automatically!' },
      { type: 'table', heading: '14 Disabled Enchantments & Official Reasons',
        headers: ['Source', 'Disabled Enchantments', 'Official Technical Reason'],
        rows: [
          ['SuperEnchants (2)', 'Jetpack, Ascend', 'Free survival armor flight / vertical climb bypasses progression.'],
          ['SuperEnchants (2)', 'Skyward, Slipstream', 'Elytra boost & speed — Elytra remains disabled server-wide.'],
          ['SuperEnchants (2)', 'Detonate, Explosive', 'Explosive projectile & sneak-explosion spam (grief/lag risk).'],
          ['SuperEnchants (3)', 'Critical, Homing, Thanos', 'PvP/Boss balance: flat +25% dmg, auto-aim bow, & 5% chance to halve HP.'],
          ['SuperEnchants (3)', 'Blastoff, Teleport, Soulbound', 'Unintended launch, claim/arena bypass risk, & server uses /keepinv.'],
          ['Enchants Squared (2)', 'Flight, Soulbound (ES)', 'Exact-effect duplicates of disabled SE Jetpack (flight) & SE Soulbound.']
        ],
        note: 'Non-destructive policy: existing player items stay untouched; only new Anvil combinations block these 14 disabled IDs.'
      },
      { type: 'customEnchantsBrowser', heading: '182 Active Custom Enchantments (119 SE + 58 ES + 5 ValhallaMMO-ES)', note: 'Search by name, target gear, or plugin source ("Enchants Squared", "SuperEnchants", "ValhallaMMO-ES"), or click category filters above.' },
      { type: 'table', heading: 'Adaptive Mob Difficulty, Nether 3× & Replaced Spawner Exception',
        headers: ['Dimension / Source', 'HP Range', 'Max Speed', 'Special Rules & XP'],
        rows: [
          ['Overworld (Adaptive)', '20 – 10,000 HP (20 HP Floor)', '1.00× (Vanilla Normal)', 'Follows the active target (7 indicators, 5 tiers, Top Player <= 1.50×, 20s anti-cheese lock).'],
          ['Nether (Mandatory 3×)', '3× Base HP (min 60 HP base 20)', '1.20×', 'Strictly > Overworld in HP & Damage at all 5 tiers (single pipeline, <= 4.50× Top Player).'],
          ['The End — Enderman', '40 – 180 HP', '1.00×', 'Scoped strictly to The End (damage 0.90–1.50×) so focus stays on Ender Dragon.'],
          ['The End — Ender Dragon', '1,000,000 HP', 'Boss Phase', 'Never weakened vs Beginner; scales up to 1.08× (Elite) / 1.15× (Top Player), cap 85.0.'],
          ['Replaced Player Spawners', '1.0× – 3.5× Vanilla Base (>= 20 HP)', '1.00× OW / 1.20× Nether', 'Tracked via PDC & SQLite (Java & Bedrock): strict 1.0× XP & 0 bonus loot.']
        ],
        note: 'MythicMobs & EliteMobs continue using their own boss/elite profiles with zero duplicate scaling. Utility enchants add 0.0 difficulty threat.'
      },
      {
        type: 'table',
        heading: 'Dynamic Spawner Limit, Spawn Rate & Sleep 50%',
        headers: ['System', 'Active Setting', 'Gameplay & Performance Behavior'],
        rows: [
          ['Dynamic Spawner Limit', 'Max 3 ACTIVE / 50-Block Radius', 'Exact Euclidean distance across chunks per world (isolated across dimensions). 4th+ spawners become RESTRICTED (random 20–30 min / 1,200–1,800s interval) with 15-min anti-monopoly rotation.'],
          ['Replaced Spawners', '1.0× XP & 0 Bonus Loot', 'Stays integrated with spawner limits; right-clicking any spawner shows ACTIVE / RESTRICTED status.'],
          ['Hostile Mob Spawn Rate', 'Limit 32 • 8 Ticks Interval', 'Moderately tuned down from Paper 50 / Bukkit 40 (4 ticks) to keep performance smooth while night survival stays tense.'],
          ['Multiplayer Sleep (v4.5.2)', '50% Total Online Players', 'Night skips to morning when at least 50% of online Overworld players sleep (no vanilla gamerule conflict).']
        ],
        note: 'Preserved 100% unchanged in Chronicles // 21: event-driven 50-block spatial grid, max 3 ACTIVE / 20–30m RESTRICTED, 15-min anti-monopoly rotation, zero forced chunk loads, and SQLite persistence.'
      },
      { type: 'customSystemsBrowser', heading: 'All Other Custom Features & Mechanics', note: 'All features above are balanced equally for both Java PC and Bedrock Mobile players.' }
    ]
  },
  {
    id: '14-valhallammo',
    num: '14',
    title: 'ValhallaMMO Encyclopedia',
    subtitle: 'Complete ValhallaMMO v1.10.5 RPG reference: 13 Skills, Recipes, Stats, Alchemy/Enchanting/Smithing tutorials, Resource Pack, Admin & Developer API.',
    status: 'AVAILABLE',
    icon: 'book',
    toc: [
      'What Is ValhallaMMO?',
      'Progression Flow & Skill Leveling',
      'Content Packages',
      'Stats, Attributes & Foods',
      'Tutorials: Alchemy, Enchanting & Smithing',
      'Resource Pack (Java & Bedrock)',
      'Admin & Configuration',
      'Developer API'
    ],
    blocks: [
      {
        type: 'badges',
        items: [
          { label: 'OFFICIAL PLUGIN FEATURE', tone: 'official' },
          { label: 'AMORFATI CUSTOM CONFIGURATION', tone: 'custom' },
          { label: 'VERSION DEPENDENT (v1.10.5)', tone: 'version' }
        ]
      },
      {
        type: 'prose',
        heading: 'What Is ValhallaMMO?',
        paragraphs: [
          'ValhallaMMO is the core RPG engine powering AMORFATI — combining skill progression, perk trees, quality-based crafting, dynamic item attributes, and combat mechanics with zero client-side mods required.',
          'Every action you take — mining, harvesting, fighting, brewing, enchanting, or forging armor — feeds XP into its matching skill as well as your overall PowerProfile. As your levels and perks grow, both your character stats and crafted gear quality scale up.'
        ]
      },
      {
        type: 'diagram',
        diagramId: 'valhalla-flow',
        heading: 'Progression Flow & Skill Leveling',
        caption: 'How player actions translate into XP, Perks, Attributes, and endgame power inside ValhallaMMO.'
      },
      {
        type: 'table',
        heading: '13 Core Skills Overview (Verified from ValhallaMMO v1.10.5)',
        headers: ['Category', 'Skill', 'Primary XP Sources', 'Gameplay Impact'],
        rows: [
          ['Core', 'Power (PowerProfile)', 'Combined total across all 13 skills', 'Unlocks global perks & serves as a primary progression indicator'],
          ['Combat', 'Heavy Weapons', 'Attacking & killing with Swords / Axes / Heavy gear', 'Damage, crits, bleeding & heavy weapon bonuses'],
          ['Combat', 'Light Weapons', 'Fast strikes with light weapons / barehanded', 'Attack speed, crit chance & combat mobility'],
          ['Combat', 'Archery', 'Shooting Bows / Crossbows', 'Arrow velocity, ranged damage & special effects'],
          ['Combat', 'Heavy Armor', 'Taking hits in Iron/Diamond/Netherite armor', 'Armor effectiveness, melee resistance & knockback defense'],
          ['Combat', 'Light Armor', 'Taking hits in Leather/Chain/Gold/light armor', 'Lightweight protection, speed & stamina efficiency'],
          ['Crafting', 'Smithing', 'Forging, repairing, & crafting gear', 'Boosts durability, armor & weapon damage quality'],
          ['Crafting', 'Enchanting', 'Enchanting Table & combining books', 'Higher enchant quality & extra vanilla caps (+1/+2)'],
          ['Crafting', 'Alchemy', 'Brewing potions at a Brewing Stand', 'Longer duration, stronger effects & ingredient efficiency'],
          ['Gathering', 'Mining', 'Mining stone & ores', 'Mining speed, extra drops & ore vein perks'],
          ['Gathering', 'Woodcutting', 'Chopping logs & trees', 'Chopping speed, bonus logs & tree feller'],
          ['Gathering', 'Digging', 'Excavating dirt/sand/gravel', 'Dig speed & bonus treasure finds'],
          ['Gathering', 'Farming', 'Planting & harvesting crops', 'Extra crop yield & efficient growth'],
          ['Gathering', 'Fishing', 'Fishing', 'Fishing luck, catch speed & rare loot']
        ],
        note: 'To browse interactive per-level skill cards and category filters, also visit section 02 — Player Progression.'
      },
      {
        type: 'table',
        heading: 'Content Packages',
        headers: ['Content Package', 'Key Characteristics', 'Best For', 'AMORFATI Status'],
        rows: [
          ['Blank Slate', 'Almost no built-in recipes or stats; everything must be built from scratch.', 'Developers creating a full custom overhaul.', 'Not used (too bare)'],
          ['Lite', 'Streamlines complex crafting while keeping skills, perks, and lighter balancing.', 'Casual survival servers wanting a fast curve.', 'Reference baseline'],
          ['Classic', 'Full RPG suite: tiered quality recipes, deep smithing/alchemy/enchanting, and custom stats.', 'Long-term Survival RPG servers.', 'Active base + AMORFATI tuning']
        ],
        note: 'AMORFATI tunes the Classic baseline to stay welcoming for newcomers, fair across Java & Bedrock, and integrated with AlonsoLeagues and Gacha Crates.'
      },
      {
        type: 'table',
        heading: 'Stats, Attributes & Foods',
        headers: ['Group', 'Example Attributes / Mechanics', 'Gameplay Effect'],
        rows: [
          ['Offense', 'DAMAGE_MELEE, DAMAGE_ALL, CRIT_CHANCE, CRIT_DAMAGE, ARMOR_PENETRATION_FRACTION', 'Determines physical hit power, critical strike odds, and armor penetration.'],
          ['Defense', 'GENERIC_MAX_HEALTH, GENERIC_ARMOR, GENERIC_KNOCKBACK_RESISTANCE, IMMUNITY_BONUS_FLAT', 'Raises max HP, mitigates damage, resists knockback, and extends post-hit invulnerability.'],
          ['Resistances', 'FIRE_RESISTANCE, MAGIC_RESISTANCE, PROJECTILE_RESISTANCE, POISON_RESISTANCE', 'Targeted protection against Nether fire, Witch/Evoker magic, arrows, and poison.'],
          ['Utility & Mobility', 'ATTACK_REACH, ARROW_VELOCITY, HEALING_BONUS, GENERIC_MOVEMENT_SPEED, JUMPS, JUMP_HEIGHT', 'Extends reach, speeds up projectiles, boosts healing, movement speed, and multi-jump.'],
          ['Foods & Consumables', 'Food saturation, meal buffs, Alchemy-quality potions', 'Higher-quality foods and brewed potions deliver stronger, longer-lasting effects for exploration and boss raids.']
        ],
        note: 'Attributes from Armor, Weapons, Race, Class, and Trinkets stack together through ValhallaMMO’s cache system (and AmorfatiCore’s compatibility bridges).'
      },
      {
        type: 'tutorialTabs',
        heading: 'Tutorials: Alchemy, Enchanting & Smithing',
        note: 'Choose a crafting discipline below to view step-by-step instructions, requirements, and common pitfalls to avoid.'
      },
      {
        type: 'cards',
        heading: 'Resource Pack (Java & Bedrock)',
        items: [
          {
            title: 'Java Edition (Auto + Manual ZIP)',
            meta: 'AMORFATI Resource Pack v3.2.0',
            body: 'The server delivers a unified Resource Pack automatically (ValhallaMMO assets, MoreSwords, Stellarity, 5 Full 3D Armor sets & 16 Relic Trinket icons). Keep Server Resource Packs = Enabled or grab the manual ZIP from Downloads.'
          },
          {
            title: 'Bedrock Edition (Geyser Pack)',
            meta: '.mcpack & .zip v3.2.0',
            body: 'Visual assets are converted for smooth mobile/Windows Bedrock rendering. If old icons or models linger, clear cache under Settings → Cached Data → Resource Packs and re-enable the latest version.'
          },
          {
            title: 'Missing Texture Troubleshooting',
            meta: 'Quick Checklist',
            body: '1) Place AMORFATI pack at the top of Selected. 2) Do NOT unzip the Java archive. 3) Reconnect after server updates. 4) On Bedrock, use .mcpack so UUID v3 cleanly overrides older versions.'
          }
        ]
      },
      {
        type: 'adminDetails',
        heading: 'Admin & Configuration',
        badge: 'ADMIN ONLY',
        summary: 'Safe administrator documentation (no secrets, keys, or sensitive internal paths).',
        items: [
          { title: 'Core Commands', body: '/skills (player skill menu), /recipes (ValhallaMMO recipe book), /val (ValhallaMMO admin commands such as inspect/official config reload/resourcepack setup per permissions).' },
          { title: 'Dynamic Item Modifiers & Attributes', body: 'Custom items store structured modifiers (e.g., DefaultAttributeAdd, FlagCustomAdd, FlagVanillaAdd, TrinketTypeSetModifier) controlling stats, display flags, and trinket slot types.' },
          { title: 'Perk Rewards & Placeholders', body: 'Perk trees grant permanent stat bonuses and recipe unlocks. PlaceholderAPI can read skill progress and stats via the plugin’s official registered expansions.' },
          { title: 'Config Separation', body: 'For server security, internal filesystem paths, database credentials, and sensitive admin permissions are intentionally omitted from this public wiki.' }
        ]
      },
      {
        type: 'adminDetails',
        heading: 'Developer API',
        badge: 'ADMIN ONLY • VERSION DEPENDENT',
        summary: 'ValhallaMMO v1.10.5 classes & methods verified directly from AmorfatiCore integration.',
        items: [
          { title: 'me.athlaeos.valhallammo.item.CustomItemRegistry', body: 'Verified methods: getItem(String id), getItems(), loadFromFile(File file). Used for custom item registration and the /givetrinket bridge.' },
          { title: 'me.athlaeos.valhallammo.playerstats.AccumulativeStatManager', body: 'Verified methods: register(String stat, AccumulativeStatSource[] sources), getCachedStats(String, Entity, long, boolean), resetAllCaches(Entity).' },
          { title: 'me.athlaeos.valhallammo.playerstats.EntityCache & EntityAttributeStats', body: 'Verified methods: EntityCache.resetEquipment(LivingEntity) and EntityAttributeStats.updateStats(LivingEntity) for refreshing active player stats.' },
          { title: 'me.athlaeos.valhallammo.item.ItemAttributesRegistry', body: 'Verified methods: getStats(ItemMeta, boolean) and AttributeWrapper.getValue() for reading stats stored on ItemMeta.' },
          { title: 'me.athlaeos.valhallammo.event.PlayerJumpEvent', body: 'Official ValhallaMMO event used for multi-jump handling (constructor PlayerJumpEvent(Player)).' }
        ]
      }
    ]
  },
  {
    id: '15-valhallatrinkets',
    num: '15',
    title: 'ValhallaTrinkets Guide',
    subtitle: 'Visual catalog of 37 verified Trinkets (16 AMORFATI Custom + 21 Default ValhallaTrinkets), equip guide, Gacha-only policy, & 3-slot progression system.',
    status: 'AVAILABLE',
    icon: 'sparkles',
    toc: [
      'What Is ValhallaTrinkets?',
      'Visual Trinket Catalog',
      'How to Obtain Trinkets',
      'How to Equip & Unequip Trinkets',
      'Trinket Upgrading',
      '3-Slot Default & Progression System'
    ],
    blocks: [
      {
        type: 'badges',
        items: [
          { label: 'OFFICIAL PLUGIN FEATURE', tone: 'official' },
          { label: 'AMORFATI CUSTOM CONFIGURATION', tone: 'custom' },
          { label: 'UNDER DEVELOPMENT (SLOT PROGRESSION)', tone: 'dev' }
        ]
      },
      {
        type: 'prose',
        heading: 'What Is ValhallaTrinkets?',
        paragraphs: [
          'ValhallaTrinkets is an official ValhallaMMO add-on that adds dedicated accessory slots (Trinkets) separate from regular armor. When worn in an active slot, their stats and unique abilities stack alongside your Armor, Weapons, Race, and Class.',
          'On AMORFATI, all Trinket distribution is strictly Gacha-exclusive (Wave, Amber, Echo, Lumina, Destiny Crates) to preserve rarity and prestige. Crafting recipes and world loot drops for Trinkets are intentionally disabled.'
        ]
      },
      {
        type: 'trinketCatalog',
        heading: 'Visual Trinket Catalog',
        note: 'Click any card to inspect full details: item ID, source, stats/ability, trigger, cooldown, and associated Crate. All entries are verified from AmorfatiCore (16 Custom) and default_trinkets.json (21 Default).'
      },
      {
        type: 'table',
        heading: 'How to Obtain Trinkets',
        headers: ['Source', 'Status', 'Details'],
        rows: [
          ['Wave Crate ($20,000 | VIP $18,000)', 'Active', "Starter trinkets such as Barnacle Shell, Dolphin's Fin, Magic Quiver, Armored Bracer, Ring of Obsidian."],
          ['Amber Crate ($40,000 | VIP $36,000)', 'Active', "Merchant's Compass, Harvester's Charm, Abyss Lantern, Vault Hunter's Sigil, Amulet of Vitality."],
          ['Echo Crate ($60,000 | VIP $54,000)', 'Active', "Abyssal Fang, Alchemist's Vial, Zephyr Anklet, Cartographer's Astrolabe, Ring of Reach, Shattering."],
          ['Lumina Crate ($80,000 | VIP $72,000)', 'Active', 'Maelstrom Aegis, Deepvein Core, Heart of Amber, Divine Necklace, Narya, Ring of Magnus, Rebirth.'],
          ['Destiny Crate ($100,000 | VIP $90,000)', 'Active', "Tidebreaker Crest, Phoenix Ember, Leviathan Crown, Erinle, Kratos, Fury, Gungnir's Might, Juggernaut."],
          ['Crafting / Dungeon Chest / Mob Drop', 'Disabled', 'Removed to protect economy balance and AMORFATI Gacha exclusivity.']
        ],
        note: 'Admins can grant test items via /givetrinket <player> <trinket_id> [amount] (admin/op permission only).'
      },
      {
        type: 'diagram',
        diagramId: 'trinket-equip-flow',
        heading: 'How to Equip & Unequip Trinkets',
        caption: 'Follow this flow to make sure your Trinket effects activate and sync properly on both Java and Bedrock.'
      },
      {
        type: 'list',
        heading: 'Equip Steps & Troubleshooting',
        items: [
          '1. Place the Trinket in your inventory (requires base permission trinkets.allowtrinkets — already enabled for all players).',
          '2. Open the accessory menu by typing /trinkets, clicking outside your survival inventory GUI (when supported), or right-clicking while holding a Trinket.',
          '3. Drop the Trinket into an unlocked slot (Slots 1–3 for non-admin players). Leaving a Trinket in your regular inventory does NOT activate it.',
          '4. Close /trinkets — AmorfatiCore automatically refreshes stat caches, syncs Knockback Resistance & Arrow Velocity, and protects Max HP clamping for Elves.',
          '5. To unequip or swap: reopen /trinkets, click the equipped item, and move it back into your inventory.',
          '6. Bedrock players: +Jumps Trinkets (such as Amulet of Adrenaline) automatically use AmorfatiCore’s safe Multi-Jump fallback.',
          '7. If effects feel stale after relogging or changing worlds, open and close /trinkets once, or ask staff to run /trinketcheck <player>.'
        ]
      },
      {
        type: 'table',
        heading: 'Trinket Upgrading',
        headers: ['Base Trinket', 'Upgraded Tier', 'Stat Increase'],
        rows: [
          ['Amulet of Vitality', 'Erinle', '+4.0 Max HP → +12.0 Max HP'],
          ['Amulet of the Avenger', 'Kratos', '+10% Melee → +30% Melee Damage'],
          ['Ring of Reach', "Gungnir's Might", '+0.5 Reach → +1.5 Attack Reach'],
          ['Cross Necklace', 'Divine Necklace', '+4.0 Immunity → +12.0 Immunity'],
          ['Armored Bracer', 'Juggernaut', '+5 Armor / +10% KB → +15 Armor / +40% KB'],
          ['Ring of Obsidian', 'Narya', '+25% Fire Res → +75% Fire Res'],
          ['Ring of Shattering', "Paladin's Bane", '+10% Armor Pen → +30% Armor Pen']
        ],
        note: 'STATUS: AMORFATI CUSTOM CONFIGURATION. On AMORFATI, upgraded variants drop exclusively from higher-tier Crates rather than free crafting recipes.'
      },
      {
        type: 'diagram',
        diagramId: 'trinket-slots',
        heading: '3-Slot Default & Progression System',
        caption: 'Planned AMORFATI slot policy: non-admin players start with 3 active slots; Slots 4–6+ unlock through challenging progression (PENDING MAINTENANCE for server migration & rollout).'
      },
      {
        type: 'callout',
        tone: 'amber',
        title: 'Data Safety Guarantee During the 3-Slot Transition',
        body: 'When the 3-slot default policy rolls out in upcoming maintenance, migration runs idempotently per UUID: Slots 1–3 are untouched, and any Trinket in Slot 4+ is moved intact (preserving all metadata & NBT) to the player’s inventory or a safe claim storage if their inventory is full. No existing Trinket will be lost or duplicated.'
      }
    ]
  }
];

// Natural English translations for trinketCatalog
const trinketEnMap = {
  trinket_abyssal_fang: { stats: '+15% Melee Damage vs wet foes or HP <50%', trigger: 'On Attack', cooldown: '6s cooldown', obtain: 'Echo Crate (Exclusive Gacha)', note: 'AMORFATI custom relic built for fast finishers in water fights and duels.' },
  trinket_tidebreaker_crest: { stats: 'Every 4th hit deals +25% Damage & Slowness I (2s)', trigger: '4x Melee Combo', cooldown: '5s cooldown', obtain: 'Destiny Crate (Exclusive Gacha)', note: 'Apex offensive relic rewarding consistent melee combos.' },
  trinket_barnacle_shell: { stats: 'Reduces Explosion & Fall Damage by -20%', trigger: 'Passive (On Hit)', cooldown: 'Always Active', obtain: 'Wave Crate (Exclusive Gacha)', note: 'Ideal starter protection for caving, cliffs, and Creepers.' },
  trinket_maelstrom_aegis: { stats: 'Below 35% HP, grants Resistance II (4s) & knocks mobs back', trigger: 'Critical HP', cooldown: '35s cooldown', obtain: 'Lumina Crate (Exclusive Gacha)', note: 'Automatic lifesaver when swarmed in the Nether or Dungeons.' },
  trinket_merchants_compass: { stats: '+20% XP gained & restores slight main-hand durability', trigger: 'On XP Gain', cooldown: '4s cooldown', obtain: 'Amber Crate (Exclusive Gacha)', note: 'Speeds up leveling while maintaining your primary tool or weapon.' },
  trinket_alchemists_vial: { stats: 'Restores +2.0 HP instantly whenever drinking a Potion', trigger: 'On Potion Drink', cooldown: '10s cooldown', obtain: 'Echo Crate (Exclusive Gacha)', note: 'Synergizes nicely with Alchemy builds and long boss fights.' },
  trinket_dolphins_fin: { stats: "Grants Dolphin's Grace I & Water Breathing I while submerged", trigger: 'Passive in Water', cooldown: 'Refreshes every 2s', obtain: 'Wave Crate (Exclusive Gacha)', note: 'A must-have for ocean exploration, Monuments, and treasure hunting.' },
  trinket_zephyr_anklet: { stats: 'Killing a target grants Speed II for 4 seconds', trigger: 'On Kill', cooldown: '6s cooldown', obtain: 'Echo Crate (Exclusive Gacha)', note: 'Keeps combat momentum high while clearing mob packs.' },
  trinket_harvesters_charm: { stats: '+1 extra crop on mature harvest & 20% chance for +1 Hunger', trigger: 'Harvest Mature Crop', cooldown: '2s cooldown', obtain: 'Amber Crate (Exclusive Gacha)', note: 'Boosts seasonal farm yield without draining extra stamina.' },
  trinket_deepvein_core: { stats: 'Mining Ore at Y <= 16 grants Haste I (5s) & +2 XP', trigger: 'Deep Ore Mining', cooldown: '8s cooldown', obtain: 'Lumina Crate (Exclusive Gacha)', note: 'Workhorse relic for deepslate, Diamond, and high-tier material mining.' },
  trinket_abyss_lantern: { stats: 'Grants automatic Night Vision underground in darkness (Y < 55)', trigger: 'Passive in Dark Caves', cooldown: 'Refreshes every 2s', obtain: 'Amber Crate (Exclusive Gacha)', note: 'Makes caving and underground structure runs comfortable without torch spam.' },
  trinket_cartographers_astrolabe: { stats: 'Reduces hunger drain by 20% while exploring & boating', trigger: 'While Moving', cooldown: '3s cooldown', obtain: 'Echo Crate (Exclusive Gacha)', note: 'Great companion for long expeditions hunting custom biomes and structures.' },
  trinket_heart_of_amber: { stats: 'Passive regeneration of +1.5 HP every 10 seconds when safe', trigger: 'Periodic Passive', cooldown: '10s interval', obtain: 'Lumina Crate (Exclusive Gacha)', note: 'Keeps health topped up steadily during farming and exploration.' },
  trinket_phoenix_ember: { stats: 'Saves you from fatal damage (sets 6 HP + Regen II & Fire Res)', trigger: 'On Fatal Damage', cooldown: '300s cooldown', obtain: 'Destiny Crate (Exclusive Gacha)', note: 'Reusable Totem-like second chance with a 5-minute cooldown.' },
  trinket_vault_hunters_sigil: { stats: '+15% Damage vs Dungeon mobs & -10% damage from their projectiles', trigger: 'Vs Dungeon Mobs', cooldown: 'Always Active', obtain: 'Amber Crate (Exclusive Gacha)', note: 'Tailored for Dungeons & Taverns and Trial Chamber clears.' },
  trinket_leviathan_crown: { stats: '+18% Damage vs Bosses (Dragon/Wither/Warden/Named) & -12% Boss hits', trigger: 'Vs Bosses', cooldown: 'Always Active', obtain: 'Destiny Crate (Exclusive Gacha)', note: 'Best-in-slot endgame crown for the 100,000 HP Ender Dragon, Wither, and Warden.' },
  trinket_amulet_of_vitality: { stats: '+4.0 Max Health (2 Hearts)', trigger: 'Passive (Trinket Slot)', cooldown: 'Always Active', obtain: 'Gacha Crates (AMORFATI Exclusive)', note: 'Reliable flat health boost; AmorfatiCore safely clamps HP for Elves.' },
  trinket_erinle: { stats: '+12.0 Max Health (6 Hearts)', trigger: 'Passive (Trinket Slot)', cooldown: 'Always Active', obtain: 'Gacha Crates (AMORFATI Exclusive)', note: 'Upgraded Max Health relic compared to Amulet of Vitality.' },
  trinket_amulet_of_the_avenger: { stats: '+10% Melee Damage (DAMAGE_MELEE +0.10)', trigger: 'Passive (Trinket Slot)', cooldown: 'Always Active', obtain: 'Gacha Crates (AMORFATI Exclusive)', note: 'Solid melee boost for Warrior and Barbarian builds.' },
  trinket_kratos: { stats: '+30% Melee Damage (DAMAGE_MELEE +0.30)', trigger: 'Passive (Trinket Slot)', cooldown: 'Always Active', obtain: 'Gacha Crates (AMORFATI Exclusive)', note: 'Top-tier melee relic from ValhallaTrinkets defaults.' },
  trinket_fury: { stats: '+60% All Damage, +100% Damage Taken', trigger: 'Passive (Trinket Slot)', cooldown: 'Always Active', obtain: 'Gacha Crates (AMORFATI Exclusive)', note: 'High-risk glass-cannon relic: huge damage output, fragile defense.' },
  trinket_ring_of_reach: { stats: '+0.5 Attack Reach', trigger: 'Passive (Trinket Slot)', cooldown: 'Always Active', obtain: 'Gacha Crates (AMORFATI Exclusive)', note: 'Extends melee reach for safer spacing against mobs.' },
  trinket_gungnirs_might: { stats: '+1.5 Attack Reach', trigger: 'Passive (Trinket Slot)', cooldown: 'Always Active', obtain: 'Gacha Crates (AMORFATI Exclusive)', note: 'Upgraded Ring of Reach with triple the extra reach.' },
  trinket_cross_necklace: { stats: '+4.0 Flat Immunity Frames Bonus', trigger: 'Passive (Trinket Slot)', cooldown: 'Always Active', obtain: 'Gacha Crates (AMORFATI Exclusive)', note: 'Extends invulnerability frames after taking a hit.' },
  trinket_divine_necklace: { stats: '+12.0 Flat Immunity Frames Bonus', trigger: 'Passive (Trinket Slot)', cooldown: 'Always Active', obtain: 'Gacha Crates (AMORFATI Exclusive)', note: 'Upgraded Cross Necklace for intense duels and mob crowds.' },
  trinket_armored_bracer: { stats: '+5.0 Armor, +10% Knockback Resistance', trigger: 'Passive (Trinket Slot)', cooldown: 'Always Active', obtain: 'Gacha Crates (AMORFATI Exclusive)', note: 'Knockback Resistance is synced safely onto vanilla attributes by AmorfatiCore.' },
  trinket_juggernaut: { stats: '+15.0 Armor, +40% Knockback Resistance', trigger: 'Passive (Trinket Slot)', cooldown: 'Always Active', obtain: 'Gacha Crates (AMORFATI Exclusive)', note: 'Heavyweight tank relic built for Nether 3× mobs and Bosses.' },
  trinket_ring_of_obsidian: { stats: '+25% Fire Resistance', trigger: 'Passive (Trinket Slot)', cooldown: 'Always Active', obtain: 'Gacha Crates (AMORFATI Exclusive)', note: 'Mitigates fire and lava damage, ideal for The Nether.' },
  trinket_narya: { stats: '+75% Fire Resistance', trigger: 'Passive (Trinket Slot)', cooldown: 'Always Active', obtain: 'Gacha Crates (AMORFATI Exclusive)', note: 'High-tier fire protection ring for Incendium Legacy exploration.' },
  trinket_band_of_precision: { stats: '+7% Crit Chance, +15% Crit Damage', trigger: 'Passive (Trinket Slot)', cooldown: 'Always Active', obtain: 'Gacha Crates (AMORFATI Exclusive)', note: 'Great offensive pairing for Light Weapons and Archery.' },
  trinket_ring_of_shattering: { stats: '+10% Armor Penetration Fraction', trigger: 'Passive (Trinket Slot)', cooldown: 'Always Active', obtain: 'Gacha Crates (AMORFATI Exclusive)', note: 'Pierces part of enemy armor in PvP and armored mob fights.' },
  trinket_paladins_bane: { stats: '+30% Armor Penetration Fraction', trigger: 'Passive (Trinket Slot)', cooldown: 'Always Active', obtain: 'Gacha Crates (AMORFATI Exclusive)', note: 'Upgraded Ring of Shattering for heavily armored targets.' },
  trinket_ring_of_magnus: { stats: '+75% Magic Resistance', trigger: 'Passive (Trinket Slot)', cooldown: 'Always Active', obtain: 'Gacha Crates (AMORFATI Exclusive)', note: 'Strong defense against Witches, Evokers, and magical hits.' },
  trinket_ring_of_deflection: { stats: '+15% Projectile Resistance', trigger: 'Passive (Trinket Slot)', cooldown: 'Always Active', obtain: 'Gacha Crates (AMORFATI Exclusive)', note: 'Reduces damage from Skeleton arrows, Pillagers, and projectiles.' },
  trinket_rebirth: { stats: '+75% Healing Bonus', trigger: 'Passive (Trinket Slot)', cooldown: 'Always Active', obtain: 'Gacha Crates (AMORFATI Exclusive)', note: 'Amplifies all healing from food, potions, and skills.' },
  trinket_amulet_of_adrenaline: { stats: '+10% Movement Speed, +1 Extra Jump, +0.35 Jump Height', trigger: 'Passive & Multi-Jump', cooldown: 'Always Active', obtain: 'Gacha Crates (AMORFATI Exclusive)', note: 'Includes automatic safe Bedrock Multi-Jump fallback in AmorfatiCore.' },
  trinket_magic_quiver: { stats: '+10% Arrow Velocity', trigger: 'Passive (Trinket Slot)', cooldown: 'Always Active', obtain: 'Gacha Crates (AMORFATI Exclusive)', note: 'Bridged into ValhallaMMO RANGED_VELOCITY_BONUS by AmorfatiCore.' }
};
en.dataTables.trinketCatalog = en.dataTables.trinketCatalog.map((t) => ({
  ...t,
  ...(trinketEnMap[t.id] || {})
}));

// Natural English rank benefits, challenge scaling & trinket slot unlock milestones
en.dataTables.ranks = en.dataTables.ranks.map((r) => {
  const pts = Number(r.points || 0);
  let benefit = '0% (Normal)';
  let challenge = '1.00x HP/Dmg • 1.00x EXP';
  if (pts >= 1_500_000) { benefit = 'up to 25% Discount* (Cap)'; challenge = '2.50x HP/Dmg • 5.00x EXP'; }
  else if (pts >= 1_010_000) { benefit = 'up to 20% Discount*'; challenge = '2.30x HP • 2.25x Dmg • 4.30x EXP'; }
  else if (pts >= 650_000) { benefit = 'up to 15% Discount*'; challenge = '2.10x HP • 2.00x Dmg • 3.60x EXP'; }
  else if (pts >= 470_000) { benefit = 'up to 12% Discount*'; challenge = '1.90x HP • 1.75x Dmg • 3.00x EXP'; }
  else if (pts >= 275_000) { benefit = 'up to 10% Discount*'; challenge = '1.70x HP • 1.55x Dmg • 2.50x EXP'; }
  else if (pts >= 155_000) { benefit = 'up to 8% Discount*'; challenge = '1.50x HP • 1.40x Dmg • 2.10x EXP'; }
  else if (pts >= 66_000) { benefit = 'up to 6% Discount*'; challenge = '1.35x HP • 1.25x Dmg • 1.70x EXP'; }
  else if (pts >= 23_000) { benefit = 'up to 4% Discount*'; challenge = '1.20x HP • 1.15x Dmg • 1.40x EXP'; }
  else if (pts >= 5_000) { benefit = 'up to 2% Discount*'; challenge = '1.10x HP • 1.08x Dmg • 1.20x EXP'; }

  let trinketUnlock = 'Default Slots 1–3';
  if (pts >= 650_000) trinketUnlock = 'Slot 7 Req. (Chief I+)';
  else if (pts >= 275_000) trinketUnlock = 'Slot 6 Req. (Knight I+)';
  else if (pts >= 100_000) trinketUnlock = 'Slot 5 Req. (Master I+)';
  else if (pts >= 30_000) trinketUnlock = 'Slot 4 Req. (Archmage I+)';

  return { ...r, benefit, challenge, trinketUnlock };
});

// Enrich EN Section 02 with Dynamic Rank Benefit table
const enSec02 = en.sections.find((s) => s.id === '02-player-progression');
if (enSec02) {
  const rankBlkIdx = enSec02.blocks.findIndex((b) => b.tableRef === 'ranks');
  if (rankBlkIdx !== -1) {
    enSec02.blocks[rankBlkIdx].note = '*Estimated Dynamic Rank-Based Privilege benefits (composite score: 40% AlonsoLeagues + 35% ValhallaMMO + 25% Skills; max 25% discount via max(Rank, VIP) across Gacha Keys, /home, /back, Shop Buy, and /repair). Dynamic World Difficulty is currently STAGED in monitoring mode.';
  }
  const existing = enSec02.blocks.findIndex((b) => b.heading && b.heading.includes('Rincian Benefit'));
  const tableEn = {
    type: 'table',
    heading: 'Benefits & Challenge Scaling per Progress Tier',
    headers: ['Progress Score', 'Equivalent Rank Tier', 'Mob HP / Dmg', 'Player Damage', 'EXP Bonus', 'Max Discount*'],
    rows: [
      ['0–9', 'No Ranked – Admiral II', '1.00x / 1.00x', '100%', '1.00x', '0%'],
      ['10–19', 'Admiral I – Archmage III', '1.10x / 1.08x', '97%', '1.20x', '2%'],
      ['20–29', 'Archmage II – Archmage I', '1.20x / 1.15x', '94%', '1.40x', '4%'],
      ['30–39', 'Master V – Master III', '1.35x / 1.25x', '90%', '1.70x', '6%'],
      ['40–49', 'Master II – Knight IV', '1.50x / 1.40x', '85%', '2.10x', '8%'],
      ['50–59', 'Knight III – Knight I', '1.70x / 1.55x', '80%', '2.50x', '10%'],
      ['60–69', 'Chief V – Chief III', '1.90x / 1.75x', '75%', '3.00x', '12%'],
      ['70–79', 'Chief II – Grand Admiral V', '2.10x / 2.00x', '70%', '3.60x', '15%'],
      ['80–89', 'Grand Admiral IV – Grand Admiral III', '2.30x / 2.25x', '65%', '4.30x', '20%'],
      ['90–100', 'Grand Admiral II – Conqueror', '2.50x / 2.50x', '60%', '5.00x', '25%']
    ],
    note: 'Run /progress in-game after the maintenance update goes live to view your exact score, tier, and active discount.'
  };
  if (existing !== -1) enSec02.blocks[existing] = tableEn;
  else enSec02.blocks.splice(rankBlkIdx !== -1 ? rankBlkIdx + 1 : 2, 0, tableEn);
}

// Enrich EN Section 14 (How to level up ValhallaMMO skills)
const enSec14 = en.sections.find((s) => s.id === '14-valhallammo');
if (enSec14) {
  const enList = {
    type: 'list',
    heading: 'How to Level Up ValhallaMMO Skills Fast',
    items: [
      '1. Track your progress and unlockable perks via /skills — every skill has active and passive perk branches you can unlock as you level up.',
      '2. Pick matching Race & Class synergies: Human (+10% all EXP), Dwarf (+20% Mining/Smithing/Heavy Weapons), Elf (+20% Enchanting/Archery/Light Weapons).',
      '3. Stack Party & VIP boosts: playing in a /party shares nearby EXP, and VIP players receive a +20% ValhallaMMO EXP boost.',
      '4. Combat (Heavy/Light Weapons, Archery, Armor): clear mobs in Dungeons, night-time Overworld, or The Nether (3× tougher & more rewarding). Take controlled hits in heavy/light armor to train armor skills.',
      '5. Crafting (Smithing, Enchanting, Alchemy): forge and repair your own gear at Crafting Tables/Anvils, enchant at Enchanting Tables, and collect brewed potions directly from Brewing Stands (avoid early hopper extraction).',
      '6. Gathering (Mining, Woodcutting, Digging, Farming, Fishing): mine ores consistently, fell trees, excavate terrain, harvest mature seasonal crops, and fish for rare loot.'
    ]
  };
  if (!enSec14.blocks.some((b) => b.heading === enList.heading)) enSec14.blocks.splice(4, 0, enList);
}

// Enrich EN Section 15 (How to upgrade/unlock Trinket slots 4-7)
const enSec15 = en.sections.find((s) => s.id === '15-valhallatrinkets');
if (enSec15 && !enSec15.blocks.some((b) => b.heading === 'How to Unlock More Trinket Slots (Slots 4–7)')) {
  enSec15.blocks.push(
    {
      type: 'table',
      heading: 'How to Unlock More Trinket Slots (Slots 4–7)',
      headers: ['Slot', 'Permission', 'Vault Cost', 'Rank Req. (AlonsoLeagues)', 'Power Req. (ValhallaMMO)', 'Required Material'],
      rows: [
        ['Slots 1–3', 'Default (Free)', '$0', 'No Ranked (0 pts)', 'Lv.0', 'None'],
        ['Slot 4', 'trinkets.slot.4', '$250,000', 'Archmage I (30,000 pts)', 'Lv.60', '4x Netherite Ingot'],
        ['Slot 5', 'trinkets.slot.5', '$750,000', 'Master I (100,000 pts)', 'Lv.120', '8x Echo Shard'],
        ['Slot 6', 'trinkets.slot.6', '$1,500,000', 'Knight I (275,000 pts)', 'Lv.200', '2x Heart of the Sea'],
        ['Slot 7', 'trinkets.slot.7', '$3,000,000', 'Chief I (650,000 pts)', 'Lv.300', '2x Nether Star']
      ],
      note: 'STATUS: LIVE — Slots 1–3 free, Slots 4–7 permanently unlocked per UUID via /trinketslots unlock <4-7>.'
    },
    {
      type: 'list',
      heading: 'Steps to Unlock Additional Slots',
      items: [
        '1. Type /trinketslots to view your currently unlocked slots and exact requirements for the next slot.',
        '2. Make sure your Vault balance, AlonsoLeagues Rank Points, ValhallaMMO Power level, and required materials are in your inventory.',
        '3. Run /trinketslots unlock <4|5|6|7> (example: /trinketslots unlock 4).',
        '4. Once verified, the fee and materials are deducted automatically, the slot unlocks permanently, and you can immediately equip a Trinket inside /trinkets.',
        '5. If any legacy Trinkets were moved during the 3-slot transition, clear inventory space and run /trinketclaim to retrieve them intact.'
      ]
    }
  );
}

// Section 16: PvP Arena & Minigames (EN)
const enSec16Idx = en.sections.findIndex((s) => s.id === '16-pvp-arena');
const enSec16 = {
  id: '16-pvp-arena',
  num: '16',
  title: 'PvP Arena & Minigames',
  subtitle: 'The Trials of Tide and Amber — 1v1 Duel, 2v2 Team Duel, FFA (3–5 Players), 3 Unique Arenas, Mutual Kit Agreement, Spectator & 15% Rewards.',
  status: 'AVAILABLE',
  icon: 'sword',
  toc: [
    'Overview & Three Arenas',
    'Single-Session Flow & Commands',
    '1v1, 2v2 & FFA Modes',
    'Arena Kit vs Personal Kit',
    'FAQ & Troubleshooting'
  ],
  blocks: [
    {
      type: 'badges',
      items: [
        { label: 'AMORFATI CUSTOM FEATURE', tone: 'custom' },
        { label: 'LIVE • 3 ARENAS ACTIVE', tone: 'available' }
      ]
    },
    {
      type: 'prose',
      heading: 'Overview & Three Arenas',
      paragraphs: [
        'The Trials of Tide and Amber is AMORFATI’s flagship competitive PvP system unifying three modes (1v1 Duel, 2v2 Team Duel, and Free For All) under ONE global arena session: only one active match can run at a time. All three arenas (1v1 Abyssal Covenant, 2v2 Twin Tides, FFA Eternal Maelstrom) are LIVE in Survival mode with block breaking disabled and spectator gallery separation. Other players wait in the queue (/pvp queue) or watch live via /pvp spectate.'
      ]
    },
    {
      type: 'cards',
      heading: 'Three Unique Arenas',
      items: [
        { title: '01. The Abyssal Covenant', meta: '1v1 DUEL • 89 × 32 × 85', body: 'Primary arena built directly from the official AMORFATI reference map: ancient stone ruins, dark oak towers, warm amber lanterns, and mystical accents.' },
        { title: '02. The Twin Tides', meta: '2v2 TEAM DUEL • 91 × 32 × 67', body: 'Two opposing octagonal islands connected by a grand maritime bridge, Team Tide vs Team Amber beacon pillars, and an elevated spectator gallery.' },
        { title: '03. The Eternal Maelstrom', meta: 'FFA (3–5 Players) • 85 × 34 × 85', body: 'Circular ocean colosseum with a swirling central maelstrom pit, 4 spoke bridges to an amber altar, 5 balanced spawn pads, and floating purple/amber spires.' }
      ]
    },
    {
      type: 'table',
      heading: '1v1, 2v2 & FFA Modes',
      headers: ['Mode', 'Arena', 'Players', 'Format & Goal', 'Reward Rules'],
      rows: [
        ['1v1 Duel', 'The Abyssal Covenant', '2 Players', 'Best of 3 (first to 2 rounds)', 'Winner receives 15% of loser’s starting balance'],
        ['2v2 Team Duel', 'The Twin Tides', '4 Players (2 Teams)', 'Best of 3 • Friendly Fire OFF', '15% of each loser’s balance split equally to winning team'],
        ['Free For All (FFA)', 'The Eternal Maelstrom', '3–5 Players', 'Target 10 Kills / 5 Min (Tiebreaker)', '15% pool from non-winners split by kills (lowest kills = $0)']
      ],
      note: 'All stats (wins, losses, kills, deaths, total rewards, best FFA kills) are tracked separately per mode in SQLite.'
    },
    {
      type: 'table',
      heading: 'Arena Kit vs Personal Kit',
      headers: ['Kit Option', 'Equipment', 'Agreement Rule'],
      rows: [
        ['Arena Kit', 'Full Netherite Protection IV Unbreaking III, weapon choice (/pvp weapon sword|axe|mace + 32 Wind Charges for Mace), 12 Golden Apples, & 3 Totems of Undying.', 'All participants must select /pvp kit arena.'],
        ['Personal Kit', 'Bring your own armor, weapons, enchantments, and trinkets. Zero Arena Kit items are granted.', 'All participants must select /pvp kit personal.']
      ],
      note: 'MISMATCH: If one fighter selects Arena Kit and another selects Personal Kit, the match will not start until everyone agrees.'
    },
    {
      type: 'list',
      heading: 'Single-Session Flow & Commands',
      items: [
        '1. /pvp status — check global arena state (IDLE / WAITING / KIT_AGREEMENT / IN_PROGRESS).',
        '2. /pvp queue <1v1|2v2|ffa> — join the matchmaking queue.',
        '3. /pvp kit <arena|personal> — confirm mutual kit mode with all participants.',
        '4. /pvp weapon <sword|axe|mace> — pick your Arena Kit weapon class.',
        '5. /pvp spectate — watch the live match without interfering.',
        '6. /pvp leave — exit the waiting queue or spectator mode.',
        '7. /pvp stats & /pvp top <1v1|2v2|ffa> — view personal stats and PvP leaderboards.'
      ]
    },
    {
      type: 'callout',
      tone: 'amber',
      title: 'Inventory, Balance Safety & Anti-Exploit',
      body: 'Inventories and return locations are snapshotted before the match and restored fully afterward (zero item loss or duplication). Teleport commands (/tp, /home, /spawn, /warp, /back) are blocked during active matches, spectators cannot hit or pick up items, and every Match ID pays out strictly once.'
    },
    {
      type: 'list',
      heading: 'FAQ & Troubleshooting',
      items: [
        'Cannot start a new match? Another global match is currently live — join the waiting queue or type /pvp spectate.',
        'Match stuck at kit agreement? Make sure every participant chooses the exact same mode (/pvp kit arena or /pvp kit personal).',
        'No reward received in FFA? The player with the lowest kill count receives $0 under the fair contribution rules.'
      ]
    }
  ]
};
if (enSec16Idx !== -1) en.sections[enSec16Idx] = enSec16;
else en.sections.push(enSec16);

// Enrich EN Section 05 (The Three-Day Tide Dynamic Market + 12% Tax)
const enSec05 = en.sections.find((s) => s.id === '05-economy');
if (enSec05 && !enSec05.blocks.some((b) => b.heading === 'The Three-Day Tide — Dynamic Market (Every 3 In-Game Days)')) {
  enSec05.blocks.push(
    {
      type: 'table',
      heading: 'The Three-Day Tide — Dynamic Market (Every 3 In-Game Days)',
      headers: ['Market Condition', 'Sell Price Range', 'Default Value', 'Details'],
      rows: [
        ['Very High Demand', '85–100%', '95%', 'Most profitable livelihood this cycle (Hard Cap 100%)'],
        ['High Demand', '65–84%', '75%', 'Strong demand — great alternative route'],
        ['Normal', '40–64%', '52%', 'Mid-range market equilibrium'],
        ['Low Demand', '20–39%', '30%', 'Supply building up — consider switching routes'],
        ['Saturated', '5–19%', '12%', 'Heavily oversupplied last cycle — steep price drop']
      ],
      note: 'HARD CAP: No item ever sells above 100% of its base price. The market rotates every 3 Minecraft days (72,000 ticks) with forced diversity (most-sold crashes, least-sold booms). Check live status via /marketinfo.'
    },
    {
      type: 'table',
      heading: 'Personal Sell Scaling & 12% High-Balance Tax',
      headers: ['Player Balance', 'Sell Price Modifier', 'High-Balance Tax'],
      rows: [
        ['$0 – $99,999', '100%', '0% (Exempt)'],
        ['$100,000 – $199,999', '95%', '0% (Exempt)'],
        ['$200,000 – $299,999', '90%', '0% (Exempt)'],
        ['$300,000 – $399,999', '85%', '0% (Exempt)'],
        ['$400,000 – $499,999', '80%', '0% (Exempt)'],
        ['$500,000 – $749,999', '75%', '12% on sell payout'],
        ['$750,000 – $999,999', '70%', '12% on sell payout'],
        ['$1,000,000+', '65%', '12% on sell payout']
      ],
      note: 'Formula: Final Sell Price = Base Price × Market Modifier (5%–100%) × Player Balance Modifier (65%–100%). The 12% tax applies strictly to sell transactions when balance ≥ $500,000 and is separate from daily bank admin fees.'
    }
  );
}

// 18 Guidebook Pages (each verified <= 255 chars and <= 14 visual lines!)
en.guidebook.pages = [
  '§6§lAMORFATI v2.0\n§3Tide and Amber\n§8─────────────\n§0Welcome, Explorer!\n\nYou stand at fate\'s harbor where ancient seas, amber relics, and RPG legends meet.\n\nRead this guide before sailing into §3Survival§0!',
  '§6§l2. SERVER INFO\n§8─────────────\n§1Java (1.21.11-26.4):\n§3amorfati.raznar.net\n§1Bedrock (Port 19132):\n§3amorfatimc.raznar.net\n\n§0Login required:\n§3/register <pw> <pw>\n§3/login <pw>\n\n§8Keep your password safe.',
  '§6§l3. FIRST STEPS\n§8─────────────\n§1Lobby: §0Safe hub for NPCs, Gacha & Boards.\n\n§1Survival Portal:\n§0Enter the west pool to begin your voyage.\n\n§1Last Location:\n§0Your Survival spot saves automatically!',
  '§6§l4. RACE & CLASS\n§8─────────────\n§1Race: §3Human, Elf, Dwarf\n§0Pick on join or at §3Character Changer §0(Lobby X:30 Z:-7).\n\n§1Class: §09 specs across 3 branches.\nSwap badge:\n§3/classdisplay',
  '§6§l5. RANK LEAGUE\n§8─────────────\n§0Ranks (§3AlonsoLeagues§0) climb automatically from No Ranked to §6Conqueror§0.\n\n§0View §3TOP RANK §0in Lobby.\n\nGacha & quests grant bonus §3Rank Points§0!',
  '§6§l6. VALHALLAMMO\n§8─────────────\n§0Every fight, mine, craft & harvest levels skills in §3/skills§0.\n\nUnlock perks to boost your stats.\n\n§6Note: §cElytra §0are temporarily disabled.',
  '§6§l7. EARN MONEY ($)\n§8─────────────\n§0Start with §6$10,000§0!\n§1• §0Sell loot at §3/shop\n§1• §0Auction gear on §3/ah\n§1• §0Hunt via §3/bounty\n§1• §0Run §3Quests §0& §3Vote §0(§6Gacha Key§0)!\n\nVIP sells for §a+15%§0.',
  '§6§l8. GACHA CRATES\n§8─────────────\n§0Buy Keys at §3Gacha Key Shop §0(X:48 Z:-65):\n§bWave §0$20k | §6Amber §0$40k\n§3Echo §0$60k | §dLumina §0$80k\n§cDestiny §0$100k\n\n§8VIP saves §a10%§8!\n§0Loot: /swords & Trinkets.',
  '§6§l9. QUEST MASTER\n§8─────────────\n§0Visit §3Quest Master §0in Lobby (X:15 Z:8).\n\n8 quest categories:\n§1Daily, Weekly, Monthly,\n§0plus §3Milestones §0& §3Scrolls§0.\n\n§6Claim manually §0when done!',
  '§6§l10. BATTLE PASS\n§8─────────────\n§0Find the §3Battle Pass §0NPC in Lobby (X:26 Z:1).\n\n§1Season 1: §030 levels, resetting monthly.\n\n§6VIP §0players earn §a1.5x §0Pass XP faster!',
  '§6§l11. PARTY SYSTEM\n§8─────────────\n§0Team up using §3/party§0!\n\n§1Perks:\n§0• Share nearby EXP\n§0• Safer Dungeon runs\n§0• Climb §3Top Party\n\nBring your friends along!',
  '§6§l12. VOICE CHAT\n§8─────────────\n§1Java PC:\n§0Install the §3Simple Voice Chat §0mod.\nPress §3V §0in-game.\n\n§1Bedrock Mobile/PC:\n§0Use the §3Bedrock Voice Chat §0app.\nAddr: §338.46.204.212:9040\n§8Info: /bvc <subcmd>',
  '§6§l13. HOME & BACK\n§8─────────────\n§1Set Home: §3/sethome <nm>\n§0(Max 5, VIP 15)\n\n§1Teleport Fees:\n§3/home §0: §6$750 §8(VIP $712.5)\n§3/back §0: §6$500 §8(VIP $475)\n§3/spawn §0& §3/warp lobby §0are free!',
  '§6§l14. FARM & FISH\n§8─────────────\n§1Farming:\n§0Overworld crops follow §3SeasonFlow§0 seasons.\n\n§1Fishing & Mining:\n§0Use §2Farmer §0/ §7Miner §0for extra drops!\nRare bait uses Valhalla items.',
  '§6§l15. DUNGEON BOSS\n§8─────────────\n§0Explore §3Dungeons & Taverns §0with 21 unique Vault Keys.\n\n§1End Boss:\n§0The §5Ender Dragon §0has §61,000,000 HP§0 — bring a Party & top gear!',
  '§6§l16. COMMANDS\n§8─────────────\n§3/bal §8- §0Balance\n§3/skills §8- §0Skill Tree\n§3/swords §8- §064 Swords\n§3/codex §8- §0World Journal\n§3/keepinv §8- §0KeepInv\n§3/guide §8- §0Guidebook\n§3@sophy §8- §0Ask Sophy AI',
  '§6§l17. RULES\n§8─────────────\n§41. §0No cheats / X-Ray.\n§42. §0No duping / exploits.\n§43. §0No grief / scamming.\n§44. §0Respect Java & Bedrock players.\n\nReclaim this book anytime: §3/guide',
  '§6§l18. WIKI & LINKS\n§8─────────────\n§0Full encyclopedia & manual Resource Pack ZIPs live on §3AMORFATI Wiki§0.\n\n§1Official Linktree:\n§3linktr.ee/amorfatimc\n\n§1Daily Vote:\n§3minecraft-mp.com/server-s368381'
];

// EN Section 17: Voice Chat (Java & Bedrock) Beginner Guide
const enSec17Idx = en.sections.findIndex((s) => s.id === '17-voice-chat');
const enSec17 = {
  id: '17-voice-chat',
  num: '17',
  title: 'Voice Chat (Java & Bedrock)',
  subtitle: 'Complete beginner guide for cross-platform proximity voice chat across Java (Simple Voice Chat) and Bedrock (Bedrock Voice Chat / BVC).',
  status: 'AVAILABLE',
  icon: 'mic',
  toc: [
    'How Voice Chat Works',
    'Beginner Guide — Java Edition (PC)',
    'Beginner Guide — Bedrock Edition (Mobile / PC)',
    '/bvc Command Reference',
    'Cross-Platform Voice Groups',
    'Beginner FAQ & Troubleshooting'
  ],
  blocks: [
    {
      type: 'badges',
      items: [
        { label: 'JAVA & BEDROCK CROSS-VOICE', tone: 'custom' },
        { label: 'AVAILABLE', tone: 'available' }
      ]
    },
    {
      type: 'prose',
      heading: 'How Voice Chat Works',
      paragraphs: [
        'AMORFATI supports real-time cross-platform proximity voice chat between Java Edition and Bedrock Edition players. The closer your character stands to someone in-game, the clearer their voice sounds.',
        'The server bridges the Simple Voice Chat mod (Java players) with the Bedrock Voice Chat / BVC app (Bedrock players) through the dedicated AMORFATI-BVC backend (port 9040).'
      ]
    },
    {
      type: 'cards',
      heading: 'Beginner Guide — Java Edition (PC)',
      items: [
        {
          title: '1. Install Simple Voice Chat',
          meta: 'JAVA PC • MODRINTH',
          body: 'Download the Simple Voice Chat mod from Modrinth matching your loader and Minecraft version (Fabric / Forge / NeoForge), then drop the .jar into your mods folder.'
        },
        {
          title: '2. Join AMORFATI',
          meta: 'PORT 25565',
          body: 'Launch Minecraft with the mod installed and connect to the Java address: amorfati.raznar.net (default port 25565).'
        },
        {
          title: '3. Open the voice menu (Press V)',
          meta: 'MICROPHONE SETUP',
          body: 'Press V on your keyboard to open Simple Voice Chat settings. Pick the right mic and speaker, tune volume, and choose Voice Activation or Push-to-Talk.'
        },
        {
          title: '4. Start talking!',
          meta: 'JAVA ↔ BEDROCK',
          body: 'The speaker icon activates automatically. You can hear and speak to nearby Java players and Bedrock players using the BVC app right away.'
        }
      ]
    },
    {
      type: 'cards',
      heading: 'Beginner Guide — Bedrock Edition (Mobile / PC)',
      items: [
        {
          title: '1. Join the server at least once',
          meta: 'PORT 19132',
          body: 'Log into amorfatimc.raznar.net (port 19132) first so your account is automatically registered on the BVC voice server.'
        },
        {
          title: '2. Download the Bedrock Voice Chat app',
          meta: 'ANDROID / IOS / WINDOWS',
          body: 'Install the official Bedrock Voice Chat (BVC) app from bedrockvoicechat.com for your device.'
        },
        {
          title: '3. Sign in with Xbox Gamertag (NO dot)',
          meta: 'IMPORTANT • FLOODGATE',
          body: 'Sign in with the same Xbox Gamertag as your character, WITHOUT the Floodgate leading dot (.). Example: if you appear as .Salman1143 in-game, sign in as Salman1143.'
        },
        {
          title: '4. Enter the BVC server address',
          meta: 'PORT 9040',
          body: 'Add voice server 38.46.204.212:9040 (or amorfati.raznar.net:9040 when DNS resolves normally), grant Microphone permission, and keep the app running in the background.'
        }
      ]
    },
    {
      type: 'callout',
      tone: 'amber',
      title: 'Important: Why does typing bare /bvc show "unknown or incomplete command"?',
      body: '/bvc is NOT a menu button like pressing V on Java. It REQUIRES a subcommand (for example: /bvc mute on or /bvc deafen off). Bedrock players start talking by using the Bedrock Voice Chat app on mobile or PC.'
    },
    {
      type: 'table',
      heading: '/bvc Command Reference',
      headers: ['Command', 'Purpose', 'Example'],
      rows: [
        ['/bvc mute <on|off>', 'Mute or unmute your own microphone', '/bvc mute on'],
        ['/bvc deafen <on|off>', 'Mute or unmute all incoming voice audio', '/bvc deafen off'],
        ['/bvc volume <player> <level>', 'Adjust volume for a specific player', '/bvc volume Larpip 80'],
        ['/bvc hear <player> <on|off>', 'Hear or mute a single player', '/bvc hear Smartsky off'],
        ['/bvc group create <name>', 'Create a voice group (cross Java & Bedrock)', '/bvc group create dungeon'],
        ['/bvc group join <name>', 'Join an existing voice group', '/bvc group join dungeon'],
        ['/bvc group leave', 'Leave your current voice group', '/bvc group leave'],
        ['/bvc jukebox <mute|volume>', 'Adjust or mute BVC jukebox audio', '/bvc jukebox mute']
      ],
      note: 'Press Tab in-game after typing /bvc to auto-complete available subcommands.'
    },
    {
      type: 'prose',
      heading: 'Cross-Platform Voice Groups',
      paragraphs: [
        'Open voice groups created in Simple Voice Chat (Java) or in the BVC app (Bedrock) sync automatically every 10 seconds. Use groups for Dungeons, Parties, or PvP so you can hear teammates from any distance.',
        'Note for Java players who also run the BVC app: when using both at once, join groups inside the BVC app so the 10-second sync does not revert your choice.'
      ]
    },
    {
      type: 'list',
      heading: 'Beginner FAQ & Troubleshooting',
      items: [
        'Seeing "unknown or incomplete command" on /bvc? Add a subcommand like /bvc mute on or /bvc group join <name>. Bedrock players use the BVC app to activate voice.',
        'Cannot sign in to the BVC app? Make sure you joined AMORFATI at least once and entered your Xbox Gamertag WITHOUT a leading dot (.).',
        'No audio output or mic input? Check Microphone permissions on Android/iOS/Windows and confirm you are not muted (/bvc mute off, /bvc deafen off).',
        'Java players cannot hear Bedrock players? Confirm Simple Voice Chat is installed on your Java launcher (press V to check mic status).'
      ]
    }
  ]
};
if (enSec17Idx !== -1) en.sections[enSec17Idx] = enSec17;
else en.sections.push(enSec17);

fs.writeFileSync(outPath, JSON.stringify(en, null, 2) + '\n', 'utf8');
console.log(`Generated ${outPath} (${fs.statSync(outPath).size} bytes)`);

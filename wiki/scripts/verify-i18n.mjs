import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const HTML_FILES = [
  'index.html',
  'wiki/index.html',
  'wiki/enchantments/index.html',
  'wiki/datapacks/index.html',
  'wiki/mobs/index.html',
  'guide/index.html',
  'features/index.html',
  'community/index.html',
  'updates/index.html',
  'about/index.html',
];

const failures = [];
const warnings = [];
const fail = (msg) => failures.push(msg);
const warn = (msg) => warnings.push(msg);

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}

function flatten(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) flatten(v, key, out);
    else out[key] = v;
  }
  return out;
}

function extractVars(str) {
  return [...String(str).matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map((m) => m[1]).sort();
}

function extractCommands(str) {
  // Match Minecraft commands like /home, /back, /swords, /ec, /warp, etc. Ignore URL paths or /data paths.
  return [...String(str).matchAll(/(?:^|[\s`("'])\/([a-z][a-z0-9_-]*)(?=[\s.,;:!?`)"'\]]|$)/gi)]
    .map((m) => '/' + m[1].toLowerCase())
    .filter((c) => !['/wiki', '/guide', '/features', '/community', '/updates', '/about', '/assets', '/data', '/mc', '/api', '/id', '/en', '/rank-gen', '/server-s368381', '/amorfatimc', '/p', '/2', '/4', '/3', '/1', '/20'].includes(c));
}

function extractNumbers(str) {
  // Strip commas/dots used as thousands separators, keep pure numbers & percentages
  return String(str)
    .replace(/\$(\d{1,3})[.,](\d{3})\b/g, '$$$1$2')
    .replace(/\b(\d{1,3})[.,](\d{3})\b/g, '$1$2')
    .match(/\$?\d+(?:\.\d+)?%?/g) || [];
}

// 1. Locale JSON parity
const idJson = readJson('locales/id.json');
const enJson = readJson('locales/en.json');
const idFlat = flatten(idJson);
const enFlat = flatten(enJson);
const idKeys = new Set(Object.keys(idFlat));
const enKeys = new Set(Object.keys(enFlat));

for (const k of idKeys) {
  if (!enKeys.has(k)) fail(`[locale] Missing in EN: ${k}`);
}
for (const k of enKeys) {
  if (!idKeys.has(k)) fail(`[locale] Extra in EN (missing in ID): ${k}`);
}
for (const k of idKeys) {
  const iv = idFlat[k];
  const ev = enFlat[k];
  if (typeof iv !== 'string' || iv.trim() === '') fail(`[locale] Empty/non-string ID value: ${k}`);
  if (typeof ev !== 'string' || ev.trim() === '') fail(`[locale] Empty/non-string EN value: ${k}`);
  if (typeof iv === 'string' && typeof ev === 'string') {
    const ivars = extractVars(iv).join(',');
    const evars = extractVars(ev).join(',');
    if (ivars !== evars) fail(`[locale] Placeholder mismatch at ${k}: ID={${ivars}} EN={${evars}}`);
  }
}
console.log(`Locales: ID=${idKeys.size} keys, EN=${enKeys.size} keys`);

// 2. Check HTML data-i18n* attributes & amorfatiCopyKey calls & meta keys
const usedKeys = new Set();
const attrRe = /\bdata-i18n(?:-(?:html|placeholder|aria-label|alt|title))?="([^"]+)"/g;
const copyKeyRe = /amorfatiCopyKey\([^,]+,\s*'([^']+)'/g;

for (const rel of HTML_FILES) {
  const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  for (const m of html.matchAll(attrRe)) {
    const k = m[1];
    usedKeys.add(k);
    if (!idKeys.has(k)) fail(`[html:${rel}] Missing ID key for attr: ${k}`);
    if (!enKeys.has(k)) fail(`[html:${rel}] Missing EN key for attr: ${k}`);
  }
  for (const m of html.matchAll(copyKeyRe)) {
    const k = m[1];
    usedKeys.add(k);
    if (!idKeys.has(k)) fail(`[html:${rel}] Missing ID key for amorfatiCopyKey: ${k}`);
    if (!enKeys.has(k)) fail(`[html:${rel}] Missing EN key for amorfatiCopyKey: ${k}`);
  }
  const bodyMatch = html.match(/<body[^>]*>/i);
  if (bodyMatch) {
    const b = bodyMatch[0];
    const pk = (b.match(/data-page-i18n="([^"]+)"/) || b.match(/data-nav="([^"]+)"/) || [])[1] || 'home';
    if (!idKeys.has(`meta.${pk}.title`)) fail(`[meta:${rel}] Missing ID meta.${pk}.title`);
    if (!enKeys.has(`meta.${pk}.title`)) fail(`[meta:${rel}] Missing EN meta.${pk}.title`);
    if (!idKeys.has(`meta.${pk}.description`)) fail(`[meta:${rel}] Missing ID meta.${pk}.description`);
    if (!enKeys.has(`meta.${pk}.description`)) fail(`[meta:${rel}] Missing EN meta.${pk}.description`);
  }
  // Verify i18n script ordering before site-shell.js
  const i18nIdx = html.indexOf('assets/js/i18n.js');
  const locIdx = html.indexOf('assets/js/locales-bundle.js');
  const shellIdx = html.indexOf('assets/js/site-shell.js');
  if (locIdx < 0 || i18nIdx < 0 || shellIdx < 0) fail(`[html:${rel}] Missing script tag (locales/i18n/shell)`);
  if (!(locIdx < i18nIdx && i18nIdx < shellIdx)) fail(`[html:${rel}] Bad script load order: locales=${locIdx}, i18n=${i18nIdx}, shell=${shellIdx}`);
}

// 3. Check JS tr() keys in site-shell.js and wiki/assets/app.js
for (const rel of ['assets/js/site-shell.js', 'wiki/assets/app.js', 'wiki/enchantments/enchantments.js', 'wiki/mobs/mobs.js']) {
  const js = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  for (const m of js.matchAll(/\btr\(\s*'([^']+)'/g)) {
    const k = m[1];
    usedKeys.add(k);
    if (!idKeys.has(k)) fail(`[js:${rel}] Missing ID key for tr(): ${k}`);
    if (!enKeys.has(k)) fail(`[js:${rel}] Missing EN key for tr(): ${k}`);
  }
  for (const m of js.matchAll(/key:\s*'(nav\.[^']+)'/g)) {
    const k = m[1];
    usedKeys.add(k);
    if (!idKeys.has(k)) fail(`[js:${rel}] Missing ID key for nav item: ${k}`);
    if (!enKeys.has(k)) fail(`[js:${rel}] Missing EN key for nav item: ${k}`);
  }
}

// Report unused keys (informational only)
const unused = [...idKeys].filter((k) => !usedKeys.has(k) && !k.startsWith('meta.'));
if (unused.length) warn(`[locale] Potentially unused keys (${unused.length}): ${unused.slice(0, 15).join(', ')}${unused.length > 15 ? ' ...' : ''}`);

// 4. Verify generated JS bundles match source JSON
function evalBundle(rel, varName) {
  const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const ctx = { window: {} };
  vm.runInNewContext(code, ctx);
  return ctx.window[varName];
}
const locBundle = evalBundle('assets/js/locales-bundle.js', 'AMORFATI_LOCALES');
if (JSON.stringify(locBundle.id) !== JSON.stringify(idJson)) fail('[bundle] locales-bundle.js id mismatch with locales/id.json');
if (JSON.stringify(locBundle.en) !== JSON.stringify(enJson)) fail('[bundle] locales-bundle.js en mismatch with locales/en.json');

const idData = readJson('wiki/data/server-data.json');
const enData = readJson('wiki/data/server-data.en.json');
const wikiBundleId = evalBundle('wiki/assets/wiki-bundle.js', 'AMORFATI_WIKI_DATA');
const wikiBundleEn = evalBundle('wiki/assets/wiki-bundle.en.js', 'AMORFATI_WIKI_DATA_BY_LANG');
if (JSON.stringify(wikiBundleId) !== JSON.stringify(idData)) fail('[bundle] wiki-bundle.js mismatch with server-data.json');
if (JSON.stringify(wikiBundleEn.en) !== JSON.stringify(enData)) fail('[bundle] wiki-bundle.en.js en mismatch with server-data.en.json');

// 5. Structural & fact parity between server-data.json and server-data.en.json
for (const k of ['ip', 'javaVersions', 'bedrockIp', 'bedrockPort', 'bedrockVersions', 'paperVersion']) {
  if (idData.meta.server[k] !== enData.meta.server[k]) fail(`[data] meta.server.${k} mismatch`);
}
if (idData.meta.server.worlds.length !== enData.meta.server.worlds.length) {
  fail('[data] meta.server.worlds length mismatch');
} else {
  idData.meta.server.worlds.forEach((w, i) => {
    if (w.id !== enData.meta.server.worlds[i].id) fail(`[data] meta.server.worlds[${i}].id mismatch`);
  });
}
const idSt = Object.keys(idData.statuses).sort().join(',');
const enSt = Object.keys(enData.statuses).sort().join(',');
if (idSt !== enSt) fail(`[data] statuses keys mismatch: ID=${idSt} EN=${enSt}`);

if (idData.sections.length !== enData.sections.length) {
  fail(`[data] sections count mismatch: ID=${idData.sections.length} EN=${enData.sections.length}`);
} else {
  idData.sections.forEach((s, i) => {
    const e = enData.sections[i];
    if (s.id !== e.id || s.num !== e.num || s.status !== e.status || s.icon !== e.icon) {
      fail(`[data] section[${i}] metadata mismatch: ID=${s.id}/${s.num}/${s.status} EN=${e.id}/${e.num}/${e.status}`);
    }
    if ((s.blocks || []).length !== (e.blocks || []).length) {
      fail(`[data] section ${s.id} blocks length mismatch: ID=${s.blocks.length} EN=${e.blocks.length}`);
    } else {
      s.blocks.forEach((b, bi) => {
        const eb = e.blocks[bi];
        if (b.type !== eb.type) fail(`[data] section ${s.id} block[${bi}] type mismatch: ID=${b.type} EN=${eb.type}`);
        if (b.tableRef && b.tableRef !== eb.tableRef) fail(`[data] section ${s.id} block[${bi}] tableRef mismatch`);
        if (b.headers && (!eb.headers || b.headers.length !== eb.headers.length)) fail(`[data] section ${s.id} block[${bi}] headers mismatch`);
        if (b.rows && (!eb.rows || b.rows.length !== eb.rows.length)) fail(`[data] section ${s.id} block[${bi}] rows length mismatch`);
      });
    }
  });
}

const idDt = idData.dataTables;
const enDt = enData.dataTables;
for (const k of ['ranks', 'races', 'classes', 'skills', 'vipBenefits', 'moreSwordsCatalog', 'crates', 'commands', 'customWorldGen', 'customEnchants', 'customSystems', 'trinketCatalog']) {
  if ((idDt[k] || []).length !== (enDt[k] || []).length) {
    fail(`[dataTables] ${k} length mismatch: ID=${(idDt[k] || []).length} EN=${(enDt[k] || []).length}`);
  }
}

idDt.crates.forEach((c, i) => {
  const ec = enDt.crates[i];
  if (c.id !== ec.id || c.name !== ec.name || c.priceNormal !== ec.priceNormal || c.priceVip !== ec.priceVip) {
    fail(`[crates] ${c.id} pricing/id mismatch`);
  }
  for (const cat of ['swords', 'trinkets', 'materials', 'utility', 'common', 'stats']) {
    if ((c.categories[cat] || []).length !== (ec.categories[cat] || []).length) {
      fail(`[crates] ${c.id}.${cat} length mismatch: ID=${c.categories[cat].length} EN=${ec.categories[cat].length}`);
    }
  }
});

idDt.commands.forEach((c, i) => {
  const ec = enDt.commands[i];
  if (c.role !== ec.role) fail(`[commands] row ${i} role mismatch: ID=${c.role} EN=${ec.role}`);
  const normCmd = (s) => s.replace(/<[^>]+>/g, '<arg>').replace(/\[[^\]]+\]/g, '[arg]').trim();
  const idBase = normCmd(c.cmd);
  const enBase = normCmd(ec.cmd);
  const allowedCmdAlias = (idBase === 'Bonus VIP Aktif' && enBase === 'Active VIP Perks');
  if (idBase !== enBase && !allowedCmdAlias) fail(`[commands] row ${i} cmd mismatch: ID="${c.cmd}" EN="${ec.cmd}"`);
  const normPerm = (s) => s
    .replace('Semua Anggota Party', 'All Party Members')
    .replace('Semua Pemain', 'All Players');
  if (normPerm(c.perm) !== ec.perm) fail(`[commands] row ${i} perm mismatch: ID="${c.perm}" EN="${ec.perm}"`);
});

idDt.skills.forEach((s, i) => {
  const es = enDt.skills[i];
  if (s.name !== es.name || s.category !== es.category || s.maxLv !== es.maxLv) {
    fail(`[skills] row ${i} mismatch: ID=${s.name}/${s.category}/${s.maxLv} EN=${es.name}/${es.category}/${es.maxLv}`);
  }
});

idDt.customEnchants.forEach((en, i) => {
  const ee = enDt.customEnchants[i];
  if (en.name !== ee.name || en.maxLv !== ee.maxLv || en.category !== ee.category || Boolean(en.isVolatile) !== Boolean(ee.isVolatile)) {
    fail(`[customEnchants] row ${i} mismatch: ID=${en.name} EN=${ee.name}`);
  }
});

// Resource packs parity
if (idData.resourcePacks.version !== enData.resourcePacks.version) fail('[resourcePacks] version mismatch');
if (idData.resourcePacks.packages.length !== enData.resourcePacks.packages.length) fail('[resourcePacks] packages length mismatch');
idData.resourcePacks.packages.forEach((p, i) => {
  const ep = enData.resourcePacks.packages[i];
  if (p.id !== ep.id || p.name !== ep.name || p.sizeBytes !== ep.sizeBytes || p.sha256 !== ep.sha256 || p.file !== ep.file || p.mcpackFile !== ep.mcpackFile) {
    fail(`[resourcePacks] package ${p.id} metadata/sha mismatch`);
  }
  if (p.contents.length !== ep.contents.length || p.steps.length !== ep.steps.length) {
    fail(`[resourcePacks] package ${p.id} contents/steps length mismatch`);
  }
});

// Guidebook parity & length checks
if (idData.guidebook.pages.length !== enData.guidebook.pages.length) {
  fail(`[guidebook] page count mismatch: ID=${idData.guidebook.pages.length} EN=${enData.guidebook.pages.length}`);
}
enData.guidebook.pages.forEach((p, i) => {
  const plain = p.replace(/§[0-9a-fk-or]/gi, '');
  if (plain.length > 255) fail(`[guidebook] EN page ${i + 1} too long (${plain.length} > 255 chars)`);
  const visualLines = plain.split('\n').reduce((acc, line) => acc + Math.max(1, Math.ceil(line.length / 19)), 0);
  if (visualLines > 14) warn(`[guidebook] EN page ${i + 1} visualLines=${visualLines} (check fit)`);
});

// 6. Indonesian leftover word scan in EN files
const ID_LEAK_RE = /\b(dengan|untuk|sebagai|atau|tidak|yang|bisa|pemain|panduan|halaman|seluruh|sebelum|sesudah|saat|jika|hanya|akan|telah|sudah|dapatkan|gunakan|melalui|masuk|berlaku|harga|fitur|sistem|dan|ke|di|dari|dari|adalah|ini|itu|anda|kamu|mereka|semua|setiap|lainnya|masih|belum|wajib|khusus|tanpa|karena|agar|supaya|seperti|termasuk|terdapat|tersedia|unduh|buka|tutup|pilih|kirim|salin|disalin|terbaru|lengkap|resmi|gratis|biaya|hadiah|poin|tingkat|ubah|bahasa|berhasil|gagal|simpan|hapus|aktif|nonaktif)\b/gi;
const IGNORE_TOKENS = new Set(['di', 'ke', 'dan', 'ini']); // check carefully — actually keep strict except allowlisted paths/commands

function scanTextForLeaks(val, loc, hits) {
  if (typeof val !== 'string') return;
  // Remove commands like /panduan, /bahasa, URLs, proper names inside backticks or known Indonesian titles
  let cleaned = val
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\/[a-z][a-z0-9_-]*/gi, ' ')
    .replace(/\bGelar\b/g, ' ')
    .replace(/\bBahasa Indonesia\b/g, ' ')
    .replace(/\bDi Sini\b/g, ' ')
    .replace(/\bKana\b|\bWave\b|\bAmber\b|\bEcho\b|\bLumina\b|\bDestiny\b/g, ' ')
    .replace(/`[^`]+`/g, ' ');
  // Exclude English words that overlap with Indonesian tokens (none in list except none? check 'aktif' no, 'dan' only as Indonesian)
  const matches = [...cleaned.matchAll(ID_LEAK_RE)].map((m) => m[0]);
  if (matches.length) {
    hits.push(`${loc}: [${[...new Set(matches.map((x) => x.toLowerCase()))].join(', ')}] -> "${val.slice(0, 110)}"`);
  }
}

const enLocaleLeaks = [];
for (const [k, v] of Object.entries(enFlat)) {
  if (k === 'meta.lang') continue;
  scanTextForLeaks(v, `locales/en.json:${k}`, enLocaleLeaks);
}

const enDataLeaks = [];
function walkObj(obj, pth) {
  if (typeof obj === 'string') {
    if (pth.endsWith('.sha256') || pth.endsWith('.file') || pth.endsWith('.mcpackFile') || pth.endsWith('.icon') || pth.endsWith('.iconCode') || pth.endsWith('.color') || pth.endsWith('.cmd') || pth.endsWith('.perm')) return;
    scanTextForLeaks(obj, pth, enDataLeaks);
  } else if (Array.isArray(obj)) {
    obj.forEach((it, i) => walkObj(it, `${pth}[${i}]`));
  } else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) walkObj(v, `${pth}.${k}`);
  }
}
walkObj(enData, 'server-data.en.json');

// 6a. Enchantment Encyclopedia DB parity & EN leak scan
const encDbPath = path.join(ROOT, 'wiki/enchantments/data/enchantments-db.json');
const encDbLeaks = [];
if (fs.existsSync(encDbPath)) {
  const encDb = JSON.parse(fs.readFileSync(encDbPath, 'utf8'));
  const encJs = evalBundle('wiki/enchantments/data/enchantments-db.js', 'AMORFATI_ENCHANTS_DB');
  if (JSON.stringify(encJs) !== JSON.stringify(encDb)) fail('[bundle] enchantments-db.js mismatch with enchantments-db.json');
  const seenIds = new Set();
  for (const e of encDb.enchantments || []) {
    if (seenIds.has(e.internalId)) fail(`[enchantments] Duplicate internalId: ${e.internalId}`);
    seenIds.add(e.internalId);
    for (const f of ['description', 'effect', 'intendedEffect', 'actualEffect', 'trigger', 'compatibleItems', 'conflicts', 'obtainingMethod', 'notes']) {
      if (!e.id?.[f] || !e.en?.[f]) fail(`[enchantments] Missing ${f} on ${e.internalId}`);
      else scanTextForLeaks(e.en[f], `enchantments-db.json:${e.internalId}.en.${f}`, encDbLeaks);
    }
  }
  console.log(`Enchantments DB: total=${encDb.meta.totalRegistered}, player=${encDb.meta.playerFacing}, technical=${encDb.meta.technicalMarkers}, EN leaks=${encDbLeaks.length}`);
  encDbLeaks.forEach((h) => warn(`[EN-leak] ${h}`));
} else {
  fail('[enchantments] Missing wiki/enchantments/data/enchantments-db.json');
}

// 6a-2. Datapack Encyclopedia DB parity & EN leak scan
const dpDbPath = path.join(ROOT, 'wiki/datapacks/data/datapacks-db.json');
const dpDbLeaks = [];
if (fs.existsSync(dpDbPath)) {
  const dpDb = JSON.parse(fs.readFileSync(dpDbPath, 'utf8'));
  const dpJs = evalBundle('wiki/datapacks/data/datapacks-db.js', 'AMORFATI_DATAPACKS_DB');
  if (JSON.stringify(dpJs) !== JSON.stringify(dpDb)) fail('[bundle] datapacks-db.js mismatch with datapacks-db.json');
  const seenSlugs = new Set();
  const reqSections = ['overview', 'features', 'structures', 'mobsBosses', 'itemsEquipment', 'enchantments', 'lootRewards', 'recipes', 'abilities', 'howToObtain', 'knownIssues', 'compatibility'];
  for (const d of dpDb.datapacks || []) {
    if (seenSlugs.has(d.slug)) fail(`[datapacks] Duplicate slug: ${d.slug}`);
    seenSlugs.add(d.slug);
    for (const f of ['summary', 'officialFeatures', 'amorfatiChanges', 'disabledOrUntested']) {
      if (!d.id?.[f] || !d.en?.[f]) fail(`[datapacks] Missing ${f} on ${d.slug}`);
      else scanTextForLeaks(d.en[f], `datapacks-db.json:${d.slug}.en.${f}`, dpDbLeaks);
    }
    for (const sec of reqSections) {
      if (!d.id?.sections?.[sec] || !d.en?.sections?.[sec]) fail(`[datapacks] Missing section ${sec} on ${d.slug}`);
      else scanTextForLeaks(d.en.sections[sec], `datapacks-db.json:${d.slug}.en.sections.${sec}`, dpDbLeaks);
    }
  }
  console.log(`Datapacks DB: active=${dpDb.meta.activeDatapacks}, contentPacks=${dpDb.meta.contentPacks}, total=${(dpDb.datapacks || []).length}, EN leaks=${dpDbLeaks.length}`);
  dpDbLeaks.forEach((h) => warn(`[EN-leak] ${h}`));
} else {
  fail('[datapacks] Missing wiki/datapacks/data/datapacks-db.json');
}

// 6a-3. Mobs & Spawn Rules Encyclopedia DB parity & EN leak scan
const mobsDbPath = path.join(ROOT, 'wiki/mobs/data/mobs-db.json');
const mobsDbLeaks = [];
if (fs.existsSync(mobsDbPath)) {
  const mobsDb = JSON.parse(fs.readFileSync(mobsDbPath, 'utf8'));
  const mobsJs = evalBundle('wiki/mobs/data/mobs-db.js', 'AMORFATI_MOBS_DB');
  if (JSON.stringify(mobsJs) !== JSON.stringify(mobsDb)) fail('[bundle] mobs-db.js mismatch with mobs-db.json');
  const seenRuleSlugs = new Set();
  for (const sr of mobsDb.spawnRules || []) {
    if (seenRuleSlugs.has(sr.slug)) fail(`[mobs] Duplicate spawnRule slug: ${sr.slug}`);
    seenRuleSlugs.add(sr.slug);
    for (const f of ['title', 'summary', 'details']) {
      if (!sr.id?.[f] || !sr.en?.[f]) fail(`[mobs] Missing ${f} on spawnRule ${sr.slug}`);
      else scanTextForLeaks(sr.en[f], `mobs-db.json:spawnRules.${sr.slug}.en.${f}`, mobsDbLeaks);
    }
  }
  const seenMobSlugs = new Set();
  for (const mb of mobsDb.mobs || []) {
    if (seenMobSlugs.has(mb.slug)) fail(`[mobs] Duplicate mob slug: ${mb.slug}`);
    seenMobSlugs.add(mb.slug);
    for (const f of ['summary', 'stats', 'spawnRules', 'abilities', 'dropsAndMmr', 'strategy', 'knownNotes']) {
      if (!mb.id?.[f] || !mb.en?.[f]) fail(`[mobs] Missing ${f} on mob ${mb.slug}`);
      else scanTextForLeaks(mb.en[f], `mobs-db.json:${mb.slug}.en.${f}`, mobsDbLeaks);
    }
  }
  console.log(`Mobs DB: spawnRules=${(mobsDb.spawnRules || []).length}, mobs=${(mobsDb.mobs || []).length}, EN leaks=${mobsDbLeaks.length}`);
  mobsDbLeaks.forEach((h) => warn(`[EN-leak] ${h}`));
} else {
  fail('[mobs] Missing wiki/mobs/data/mobs-db.json');
}

console.log(`EN leftover hits: locales=${enLocaleLeaks.length}, server-data=${enDataLeaks.length}`);
enLocaleLeaks.forEach((h) => warn(`[EN-leak] ${h}`));
enDataLeaks.forEach((h) => warn(`[EN-leak] ${h}`));

// 6b. Check HTML files for untagged Indonesian text outside data-i18n / data-i18n-html
const HTML_ID_LEAK_RE = /\b(dengan|untuk|sebagai|atau|tidak|yang|bisa|pemain|panduan|halaman|seluruh|sebelum|sesudah|saat|jika|hanya|akan|telah|sudah|dapatkan|gunakan|melalui|berlaku|harga|fitur|sistem|adalah|kamu|mereka|semua|setiap|lainnya|masih|belum|wajib|khusus|tanpa|karena|agar|supaya|seperti|termasuk|terdapat|tersedia|unduh|buka|tutup|pilih|kirim|salin|disalin|terbaru|lengkap|resmi|gratis|biaya|hadiah|poin|tingkat|ubah|bahasa|berhasil|gagal|simpan|hapus|aktif|nonaktif)\b/gi;
for (const rel of HTML_FILES) {
  let html = fs.readFileSync(path.join(ROOT, rel), 'utf8')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  // Remove contents of tags carrying data-i18n or data-i18n-html (handles simple nesting via loop)
  for (let pass = 0; pass < 4; pass++) {
    html = html.replace(/<([a-z0-9-]+)([^>]*\bdata-i18n(?:-html)?="[^"]+"[^>]*)>(?:(?!<\1\b)[\s\S])*?<\/\1>/gi, ' ');
  }
  const visible = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z0-9#]+;/gi, ' ')
    .replace(/\s+/g, ' ');
  const hits = [...new Set([...visible.matchAll(HTML_ID_LEAK_RE)].map((m) => m[0].toLowerCase()))];
  if (hits.length) warn(`[html-untagged:${rel}] Indonesian words outside data-i18n: [${hits.join(', ')}]`);
}

// 7. Quick spot check for Indonesian command parity in server-data sections (only warnings for intentional phrasing)
idData.sections.forEach((s, si) => {
  const es = enData.sections[si];
  const idCmds = new Set(extractCommands(JSON.stringify(s)));
  const enCmds = new Set(extractCommands(JSON.stringify(es)));
  for (const c of idCmds) {
    if (!enCmds.has(c)) warn(`[cmd-parity] Section ${s.id}: ${c} in ID but missing in EN`);
  }
});

console.log(`\nSummary: ${failures.length} failure(s), ${warnings.length} warning(s)`);
if (warnings.length) {
  console.log('\n--- WARNINGS ---');
  warnings.forEach((w) => console.log('WARN:', w));
}
if (failures.length) {
  console.log('\n--- FAILURES ---');
  failures.forEach((f) => console.log('FAIL:', f));
  process.exit(1);
}
console.log('\nALL HARD i18n VERIFICATION CHECKS PASSED!');

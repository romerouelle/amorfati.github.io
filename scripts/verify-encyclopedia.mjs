import { readFileSync, existsSync, statSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const VALID_SCOPES = new Set(['all', 'tool-trims', 'items', 'dungeons', 'valhalla', 'adventure-guild', 'locales', 'sync'])
const VALID_AVAILABILITY = new Set(['ACTIVE', 'LOCKED_PREVIEW', 'TEMPORARILY_DISABLED', 'ADMIN_ONLY'])
const VALID_RECIPE_KINDS = new Set(['crafting_3x3', 'smithing', 'stonecutter', 'altar'])
const TECHNICAL_MARKER_RE = /(dummy|debug|marker|creative_menu_)/i
const EXTERNAL_URL_RE = /^https?:\/\//i
const STALE_DRAGON_RE = /(1[.,]100\s*\|\s*Solo\s*550|Max\s+In(?:coming)?\s+1[.,]100|Solo\s+550\b)/i
const UPDATED_DRAGON_CAP_RE = /1[.,]275/
const UPDATED_DRAGON_SOLO_RE = /\b640\b/

const REQUIRED_COUNTS = {
  toolTrims: {
    templates: 4,
    materials: 11,
    tools: 46
  },
  items: {
    customTrinkets: 16,
    valhallaTrinkets: 21,
    bossExclusives: 16,
    moreSwords: 64,
    dntKeys: 21,
    crateKeys: 5,
    stoneRecipes: 10
  }
}

const VUE_FILES_BY_SCOPE = {
  'tool-trims': [
    'pages/wiki/tool-trims.vue',
    'components/ToolTrimSimulator.vue',
    'components/SmithingRecipeCard.vue',
    'components/CraftingGrid3x3.vue'
  ],
  items: [
    'pages/wiki/items.vue',
    'components/CraftingGrid3x3.vue',
    'components/SmithingRecipeCard.vue'
  ],
  dungeons: [
    'pages/wiki/dungeons.vue',
    'components/WikiImageLightbox.vue'
  ],
  valhalla: [
    'pages/wiki/valhalla.vue',
    'components/CraftingGrid3x3.vue',
    'components/SmithingRecipeCard.vue',
    'components/WikiImageLightbox.vue'
  ],
  'adventure-guild': [
    'pages/wiki/adventure-guild.vue',
    'components/WikiImageLightbox.vue'
  ]
}

function readJson(filePath, label, errors) {
  if (!existsSync(filePath)) {
    errors.push(`Missing required file: ${label}`)
    return null
  }
  try {
    return JSON.parse(readFileSync(filePath, 'utf8'))
  } catch (err) {
    errors.push(`Invalid JSON in ${label}: ${err.message}`)
    return null
  }
}

function tryReadJson(filePath) {
  if (!existsSync(filePath)) return null
  try {
    return JSON.parse(readFileSync(filePath, 'utf8'))
  } catch {
    return null
  }
}

function isLocalizedPair(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const keys = Object.keys(value)
  if (keys.length !== 2) return false
  return keys.includes('id') && keys.includes('en')
}

function checkLocalizedPairs(node, pathLabel, errors) {
  if (node == null || typeof node !== 'object') return
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) {
      checkLocalizedPairs(node[i], `${pathLabel}[${i}]`, errors)
    }
    return
  }
  if (isLocalizedPair(node)) {
    for (const lang of ['id', 'en']) {
      const val = node[lang]
      if (typeof val === 'string') {
        if (val.trim().length === 0) {
          errors.push(`Empty localized field at ${pathLabel}.${lang}`)
        }
      } else if (Array.isArray(val)) {
        if (val.length === 0 || val.some((v) => typeof v !== 'string' || v.trim().length === 0)) {
          errors.push(`Empty localized array at ${pathLabel}.${lang}`)
        }
      } else {
        errors.push(`Empty or invalid localized value at ${pathLabel}.${lang}`)
      }
    }
    return
  }
  for (const [key, val] of Object.entries(node)) {
    checkLocalizedPairs(val, `${pathLabel}.${key}`, errors)
  }
}

function checkAssetPath(rootDir, value, fieldLabel, errors) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    errors.push(`Missing asset path at ${fieldLabel}`)
    return
  }
  const trimmed = value.trim()
  if (EXTERNAL_URL_RE.test(trimmed)) {
    errors.push(`External hotlink forbidden at ${fieldLabel}: ${trimmed}`)
    return
  }
  if (!trimmed.startsWith('/wiki/assets/')) {
    errors.push(`Expected local /wiki/assets/ path at ${fieldLabel}: ${trimmed}`)
    return
  }
  const diskPath = join(rootDir, 'public', trimmed.replace(/^\/+/, ''))
  if (!existsSync(diskPath)) {
    errors.push(`Missing local asset referenced at ${fieldLabel}: ${trimmed}`)
    return
  }
  const stat = statSync(diskPath)
  if (!stat.isFile() || stat.size === 0) {
    errors.push(`Empty asset file referenced at ${fieldLabel}: ${trimmed}`)
  }
}

function scanAssetFields(rootDir, node, pathLabel, errors) {
  if (node == null || typeof node !== 'object') return
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) {
      scanAssetFields(rootDir, node[i], `${pathLabel}[${i}]`, errors)
    }
    return
  }
  for (const [key, val] of Object.entries(node)) {
    const childLabel = `${pathLabel}.${key}`
    if (
      (key === 'icon' ||
        key === 'src' ||
        key === 'palette' ||
        key === 'palettePath' ||
        key === 'base' ||
        key === 'basePath' ||
        key === 'overlay' ||
        key === 'overlayPath' ||
        key === 'resultIcon') &&
      (typeof val === 'string' || val === null)
    ) {
      if (typeof val === 'string') {
        checkAssetPath(rootDir, val, childLabel, errors)
      }
      continue
    }
    if (key === 'assets' && val && typeof val === 'object' && !Array.isArray(val)) {
      for (const [ak, av] of Object.entries(val)) {
        if (typeof av === 'string') {
          checkAssetPath(rootDir, av, `${childLabel}.${ak}`, errors)
        }
      }
      continue
    }
    scanAssetFields(rootDir, val, childLabel, errors)
  }
}

function checkVueAssetUrlUsage(rootDir, relPaths, errors) {
  const srcAttrRe = /(?<![\w-])(?:v-bind:|:)?src\s*=\s*(["'])(.*?)\1/g
  for (const rel of relPaths) {
    const full = resolve(rootDir, rel)
    if (!existsSync(full)) continue
    const content = readFileSync(full, 'utf8')
    let match
    while ((match = srcAttrRe.exec(content)) !== null) {
      const expr = match[2]
      if (expr.includes('/wiki/assets/') && !expr.includes('assetUrl(')) {
        errors.push(`Raw /wiki/assets/ src bypassing assetUrl() in ${rel}: ${match[0]}`)
      }
    }
  }
}

function checkTechnicalMarkers(items, label, errors) {
  for (const entry of items) {
    const id = String(entry?.id ?? '')
    if (TECHNICAL_MARKER_RE.test(id)) {
      errors.push(`Technical marker leaked in ${label}: ${id}`)
    }
  }
}

function collectPlaceholders(str) {
  if (typeof str !== 'string') return []
  const vars = new Set()
  const re = /\{([a-zA-Z0-9_]+)\}/g
  let m
  while ((m = re.exec(str)) !== null) vars.add(m[1])
  return [...vars].sort()
}

function flattenStrings(obj, prefix, out) {
  if (!obj || typeof obj !== 'object') return
  for (const [k, v] of Object.entries(obj)) {
    const next = prefix ? `${prefix}.${k}` : k
    if (typeof v === 'string') {
      out.set(next, v)
    } else if (v && typeof v === 'object' && !Array.isArray(v)) {
      flattenStrings(v, next, out)
    }
  }
}

function pickLocaleSubset(flatMap, group) {
  const out = new Map()
  for (const [k, v] of flatMap.entries()) {
    if (group === 'wiki.extra') {
      if (/^wiki\.extra/.test(k)) out.set(k, v)
    } else if (k === group || k.startsWith(`${group}.`)) {
      out.set(k, v)
    }
  }
  return out
}

function validateLocales(rootDir, errors, requireAllGroups, groups = ['tt', 'items', 'dungeons', 'valhalla', 'wiki.extra']) {
  const idPath = resolve(rootDir, 'locales/id.json')
  const enPath = resolve(rootDir, 'locales/en.json')
  const hasId = existsSync(idPath)
  const hasEn = existsSync(enPath)

  if (!hasId && !hasEn) {
    if (requireAllGroups) {
      errors.push('Missing required file: locales/id.json')
      errors.push('Missing required file: locales/en.json')
    }
    return
  }
  const idJson = readJson(idPath, 'locales/id.json', errors)
  const enJson = readJson(enPath, 'locales/en.json', errors)
  if (!idJson || !enJson) return

  const idFlat = new Map()
  const enFlat = new Map()
  flattenStrings(idJson, '', idFlat)
  flattenStrings(enJson, '', enFlat)

  for (const group of groups) {
    const idSub = pickLocaleSubset(idFlat, group)
    const enSub = pickLocaleSubset(enFlat, group)
    if (idSub.size === 0 && enSub.size === 0) {
      if (requireAllGroups && group !== 'wiki.extra' && group !== 'valhalla') {
        errors.push(`Missing required locale group "${group}.*" in locales/id.json & locales/en.json`)
      }
      continue
    }
    const allKeys = new Set([...idSub.keys(), ...enSub.keys()])
    for (const key of allKeys) {
      if (!idSub.has(key)) {
        errors.push(`Locale parity mismatch: missing "${key}" in locales/id.json`)
        continue
      }
      if (!enSub.has(key)) {
        errors.push(`Locale parity mismatch: missing "${key}" in locales/en.json`)
        continue
      }
      const idVal = idSub.get(key)
      const enVal = enSub.get(key)
      if (idVal.trim().length === 0) {
        errors.push(`Empty locale value for "${key}" in locales/id.json`)
      }
      if (enVal.trim().length === 0) {
        errors.push(`Empty locale value for "${key}" in locales/en.json`)
      }
      const idVars = collectPlaceholders(idVal)
      const enVars = collectPlaceholders(enVal)
      if (idVars.join(',') !== enVars.join(',')) {
        errors.push(
          `Locale placeholder mismatch for "${key}": id={${idVars.join(',')}} vs en={${enVars.join(',')}}`
        )
      }
    }
  }
}

function validateSync(rootDir, errors) {
  for (const rel of ['data/wiki/server-data.json', 'data/wiki/server-data.en.json']) {
    const full = resolve(rootDir, rel)
    if (!existsSync(full)) {
      errors.push(`Missing required file: ${rel}`)
      continue
    }
    const raw = readFileSync(full, 'utf8')
    if (STALE_DRAGON_RE.test(raw)) {
      errors.push(`Stale Ender Dragon cap figure (1.100 / Solo 550) found in ${rel}`)
    }
    if (!UPDATED_DRAGON_CAP_RE.test(raw) || !UPDATED_DRAGON_SOLO_RE.test(raw)) {
      errors.push(`Missing synced Ender Dragon cap figures (1,275 / 640) in ${rel}`)
    }
  }
}

function checkUniqueKeys(entries, keyField, label, errors) {
  if (!Array.isArray(entries)) return
  const seen = new Set()
  for (let i = 0; i < entries.length; i++) {
    const val = entries[i]?.[keyField]
    if (typeof val !== 'string' || val.trim().length === 0) continue
    if (seen.has(val)) {
      errors.push(`Duplicate ${keyField} "${val}" in ${label}`)
    } else {
      seen.add(val)
    }
  }
}

function checkCrossLinks(links, label, dgSlugs, itemIds, errors) {
  if (!Array.isArray(links)) return
  for (const link of links) {
    const to = typeof link === 'string' ? link : link?.to
    if (typeof to !== 'string') continue
    const dgMatch = to.match(/\/wiki\/dungeons#dg-([a-z0-9_-]+)/i)
    if (dgMatch && dgSlugs) {
      if (!dgSlugs.has(dgMatch[1])) {
        errors.push(`Dangling cross-link anchor #dg-${dgMatch[1]} at ${label} (${to})`)
      }
    }
    const itemMatch = to.match(/\/wiki\/items#item-([a-z0-9_:-]+)/i)
    if (itemMatch && itemIds) {
      if (!itemIds.has(itemMatch[1])) {
        errors.push(`Dangling cross-link anchor #item-${itemMatch[1]} at ${label} (${to})`)
      }
    }
  }
}

function validateToolTrims(rootDir, errors, dgSlugs, itemIds, requirePage) {
  const db = readJson(resolve(rootDir, 'data/wiki/tool-trims-db.json'), 'data/wiki/tool-trims-db.json', errors)
  if (requirePage && !existsSync(resolve(rootDir, 'pages/wiki/tool-trims.vue'))) {
    errors.push('Missing required file: pages/wiki/tool-trims.vue')
  }
  if (db) {
    const templates = Array.isArray(db.templates) ? db.templates : []
    const materials = Array.isArray(db.materials) ? db.materials : []
    const tools = Array.isArray(db.tools) ? db.tools : []
    if (templates.length !== REQUIRED_COUNTS.toolTrims.templates) {
      errors.push(`tool-trims-db.json templates count must be ${REQUIRED_COUNTS.toolTrims.templates}, got ${templates.length}`)
    }
    if (materials.length !== REQUIRED_COUNTS.toolTrims.materials) {
      errors.push(`tool-trims-db.json materials count must be ${REQUIRED_COUNTS.toolTrims.materials}, got ${materials.length}`)
    }
    if (tools.length !== REQUIRED_COUNTS.toolTrims.tools) {
      errors.push(`tool-trims-db.json tools count must be ${REQUIRED_COUNTS.toolTrims.tools}, got ${tools.length}`)
    }
    checkUniqueKeys(templates, 'id', 'tool-trims-db.json.templates', errors)
    checkUniqueKeys(materials, 'id', 'tool-trims-db.json.materials', errors)
    checkUniqueKeys(tools, 'id', 'tool-trims-db.json.tools', errors)
    checkUniqueKeys(db.duplicationRecipes, 'id', 'tool-trims-db.json.duplicationRecipes', errors)
    checkUniqueKeys(db.advancements, 'id', 'tool-trims-db.json.advancements', errors)
    checkTechnicalMarkers([...templates, ...materials, ...tools], 'tool-trims-db.json', errors)
    scanAssetFields(rootDir, db, 'tool-trims-db.json', errors)
    checkLocalizedPairs(db, 'tool-trims-db.json', errors)
    checkCrossLinks(db.crossLinks, 'tool-trims-db.json.crossLinks', dgSlugs, itemIds, errors)
  }
  checkVueAssetUrlUsage(rootDir, VUE_FILES_BY_SCOPE['tool-trims'], errors)
}

function validateItems(rootDir, errors, dgSlugs, itemIds, requirePage) {
  const db = readJson(resolve(rootDir, 'data/wiki/items-db.json'), 'data/wiki/items-db.json', errors)
  if (requirePage && !existsSync(resolve(rootDir, 'pages/wiki/items.vue'))) {
    errors.push('Missing required file: pages/wiki/items.vue')
  }
  if (db) {
    const items = Array.isArray(db.items) ? db.items : []
    checkUniqueKeys(items, 'id', 'items-db.json.items', errors)
    checkTechnicalMarkers(items, 'items-db.json', errors)
    scanAssetFields(rootDir, db, 'items-db.json', errors)
    checkLocalizedPairs(db, 'items-db.json', errors)

    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      const itemLabel = `items-db.json.items[${i}](${item?.id ?? 'unknown'})`
      if (!VALID_AVAILABILITY.has(item?.availabilityStatus)) {
        errors.push(`Invalid availabilityStatus at ${itemLabel}: ${item?.availabilityStatus}`)
      }
      if (item?.craftable === true) {
        if (!item.recipe || typeof item.recipe !== 'object' || !VALID_RECIPE_KINDS.has(item.recipe.kind)) {
          errors.push(`Craftable item missing valid recipe object at ${itemLabel}`)
        }
      }
      if (item?.category === 'incendium' || item?.category === 'stellarity') {
        for (const field of ['obtain', 'effects', 'usage']) {
          if (!isLocalizedPair(item[field])) {
            errors.push(`Missing required localized field "${field}" on ${itemLabel}`)
          }
        }
        if (typeof item?.icon !== 'string' || item.icon.trim().length === 0) {
          errors.push(`Missing icon on ${itemLabel}`)
        }
      }
      checkCrossLinks(item?.crossLinks, `${itemLabel}.crossLinks`, dgSlugs, itemIds, errors)
    }

    const customTrinkets = items.filter(
      (it) =>
        (it.category === 'trinkets' || it.category === 'custom-trinkets') &&
        (it.subCategory === 'amorfati-custom' || /AmorfatiCore|CustomTrinketExpansion/i.test(String(it.sourcePlugin || '')))
    ).length
    const valhallaTrinkets = items.filter(
      (it) =>
        (it.category === 'trinkets' || it.category === 'valhalla-trinkets') &&
        (it.subCategory === 'valhalla-default' || /ValhallaTrinkets/i.test(String(it.sourcePlugin || '')))
    ).length
    const bossExclusives = items.filter((it) => it.category === 'boss-exclusives').length
    const moreSwords = items.filter((it) => it.category === 'moreswords').length
    const dntKeys = items.filter(
      (it) =>
        (it.category === 'keys' || it.category === 'dungeon-keys') &&
        (it.subCategory === 'dnt-key' || /dnt|DungeonKeyVault|Dungeons & Taverns/i.test(String(it.sourcePlugin || '')))
    ).length
    const crateKeys = items.filter(
      (it) =>
        (it.category === 'keys' || it.category === 'crate-keys') &&
        (it.subCategory === 'crate-key' || /^key_(wave|amber|echo|lumina|destiny)$/i.test(String(it.id || '')))
    ).length
    const stoneRecipes = Array.isArray(db.stoneRecipes)
      ? db.stoneRecipes.length
      : items.filter((it) => it.category === 'stone-recipes' || it.subCategory === 'stone-variant-recipe').length

    const checks = [
      ['AMORFATI custom trinkets', customTrinkets, REQUIRED_COUNTS.items.customTrinkets],
      ['ValhallaTrinkets', valhallaTrinkets, REQUIRED_COUNTS.items.valhallaTrinkets],
      ['boss exclusives', bossExclusives, REQUIRED_COUNTS.items.bossExclusives],
      ['MoreSwords', moreSwords, REQUIRED_COUNTS.items.moreSwords],
      ['DnT keys', dntKeys, REQUIRED_COUNTS.items.dntKeys],
      ['crate keys', crateKeys, REQUIRED_COUNTS.items.crateKeys],
      ['stone recipes', stoneRecipes, REQUIRED_COUNTS.items.stoneRecipes]
    ]
    for (const [name, actual, expected] of checks) {
      if (actual !== expected) {
        errors.push(`items-db.json ${name} count must be ${expected}, got ${actual}`)
      }
    }
  }
  checkVueAssetUrlUsage(rootDir, VUE_FILES_BY_SCOPE.items, errors)
}

function validateDungeons(rootDir, errors, dgSlugs, itemIds, requirePage) {
  const db = readJson(resolve(rootDir, 'data/wiki/dungeons-db.json'), 'data/wiki/dungeons-db.json', errors)
  if (requirePage && !existsSync(resolve(rootDir, 'pages/wiki/dungeons.vue'))) {
    errors.push('Missing required file: pages/wiki/dungeons.vue')
  }
  if (db) {
    const dungeons = Array.isArray(db.dungeons) ? db.dungeons : []
    checkUniqueKeys(dungeons, 'slug', 'dungeons-db.json.dungeons', errors)
    scanAssetFields(rootDir, db, 'dungeons-db.json', errors)
    checkLocalizedPairs(db, 'dungeons-db.json', errors)

    const seenDungeonImg = new Map()
    for (let i = 0; i < dungeons.length; i++) {
      const dg = dungeons[i]
      const dgLabel = `dungeons-db.json.dungeons[${i}](${dg?.slug ?? 'unknown'})`
      if (!VALID_AVAILABILITY.has(dg?.availabilityStatus)) {
        errors.push(`Invalid availabilityStatus at ${dgLabel}: ${dg?.availabilityStatus}`)
      }
      if (!Array.isArray(dg?.previewImages) || dg.previewImages.length === 0) {
        errors.push(`Missing previewImages at ${dgLabel}`)
      } else {
        for (const img of dg.previewImages) {
          const src = typeof img?.src === 'string' ? img.src.trim() : ''
          if (!src) continue
          if (seenDungeonImg.has(src)) {
            errors.push(`Duplicate dungeon previewImage "${src}" shared between "${seenDungeonImg.get(src)}" and "${dg?.slug}"`)
          } else {
            seenDungeonImg.set(src, dg?.slug ?? 'unknown')
          }
        }
      }
      if (!dg?.creditName || !dg?.creditUrl) {
        errors.push(`Missing creator creditName/creditUrl at ${dgLabel}`)
      }
      if (Array.isArray(dg?.vaultAndKeys?.keys)) {
        for (const k of dg.vaultAndKeys.keys) {
          if (k?.itemLink) {
            checkCrossLinks([k.itemLink], `${dgLabel}.vaultAndKeys.keys(${k.id})`, dgSlugs, itemIds, errors)
          }
        }
      }
      checkCrossLinks(dg?.crossLinks, `${dgLabel}.crossLinks`, dgSlugs, itemIds, errors)
      if (dungeons.length >= 56) {
        if (!dg?.rewards || typeof dg.rewards !== 'object') {
          errors.push(`Missing rewards object at ${dgLabel}`)
        } else {
          for (const reqField of ['tier', 'balance', 'vanillaExp', 'valhallaExp', 'mmr']) {
            if (!String(dg.rewards[reqField] || '').trim()) {
              errors.push(`Missing rewards.${reqField} at ${dgLabel}`)
            }
          }
        }
      }
    }
  }
  checkVueAssetUrlUsage(rootDir, VUE_FILES_BY_SCOPE.dungeons, errors)
}

function validateValhalla(rootDir, errors, requirePage) {
  const dbPath = resolve(rootDir, 'data/wiki/valhalla-db.json')
  if (!existsSync(dbPath)) {
    if (requirePage && !existsSync(resolve(rootDir, 'pages/wiki/valhalla.vue'))) {
      return
    }
    errors.push('Missing required file: data/wiki/valhalla-db.json')
    return
  }
  const db = readJson(dbPath, 'data/wiki/valhalla-db.json', errors)
  if (requirePage && !existsSync(resolve(rootDir, 'pages/wiki/valhalla.vue'))) {
    errors.push('Missing required file: pages/wiki/valhalla.vue')
  }
  if (db) {
    const skills = Array.isArray(db.skills) ? db.skills : []
    if (skills.length !== 14) {
      errors.push(`valhalla-db.json skills count must be 14, got ${skills.length}`)
    }
    checkUniqueKeys(skills, 'id', 'valhalla-db.json.skills', errors)
    const powerAsc = skills.find((s) => s.id === 'power')?.ascensionNodes?.length || 0
    const coreAsc = skills.filter((s) => s.id !== 'power').reduce((sum, s) => sum + (s.ascensionNodes?.length || 0), 0)
    if (powerAsc !== 35 || coreAsc !== 65) {
      errors.push(`valhalla-db.json ascension nodes must be 35 Power + 65 Core, got ${powerAsc} + ${coreAsc}`)
    }
    const trinkets = Array.isArray(db.trinkets?.catalog) ? db.trinkets.catalog : []
    if (trinkets.length !== 53) {
      errors.push(`valhalla-db.json trinkets catalog count must be 53, got ${trinkets.length}`)
    }
    checkUniqueKeys(trinkets, 'id', 'valhalla-db.json.trinkets.catalog', errors)
    const customCount = trinkets.filter((t) => t.group === 'amorfati_custom').length
    const officialCount = trinkets.filter((t) => t.group !== 'amorfati_custom').length
    if (customCount !== 16 || officialCount !== 37) {
      errors.push(`valhalla-db.json trinkets split must be 16 custom + 37 official, got ${customCount} + ${officialCount}`)
    }
    const weapons = Array.isArray(db.craftingSystems?.customWeapons) ? db.craftingSystems.customWeapons : []
    if (weapons.length !== 6) {
      errors.push(`valhalla-db.json customWeapons count must be 6, got ${weapons.length}`)
    }
    const slots = Array.isArray(db.trinkets?.slotProgression) ? db.trinkets.slotProgression : []
    if (slots.length !== 4) {
      errors.push(`valhalla-db.json slotProgression count must be 4 (slots 4..7), got ${slots.length}`)
    }
    const gallery = Array.isArray(db.gallery) ? db.gallery : []
    if (gallery.length !== 6) {
      errors.push(`valhalla-db.json gallery count must be 6, got ${gallery.length}`)
    }
    scanAssetFields(rootDir, db, 'valhalla-db.json', errors)
    checkLocalizedPairs(db, 'valhalla-db.json', errors)
  }
  checkVueAssetUrlUsage(rootDir, VUE_FILES_BY_SCOPE.valhalla, errors)
}

function validateAdventureGuild(rootDir, errors, dgSlugs, requirePage) {
  const dbPath = resolve(rootDir, 'data/wiki/adventure-guild-db.json')
  if (!existsSync(dbPath)) {
    if (requirePage && !existsSync(resolve(rootDir, 'pages/wiki/adventure-guild.vue'))) {
      return
    }
    errors.push('Missing required file: data/wiki/adventure-guild-db.json')
    return
  }
  const db = readJson(dbPath, 'data/wiki/adventure-guild-db.json', errors)
  if (requirePage && !existsSync(resolve(rootDir, 'pages/wiki/adventure-guild.vue'))) {
    errors.push('Missing required file: pages/wiki/adventure-guild.vue')
  }
  if (db) {
    const npcs = Array.isArray(db.hubNpcs) ? db.hubNpcs : []
    if (npcs.length < 9) {
      errors.push(`adventure-guild-db.json hubNpcs count must be >= 9, got ${npcs.length}`)
    }
    checkUniqueKeys(npcs, 'id', 'adventure-guild-db.json.hubNpcs', errors)
    const packs = Array.isArray(db.contentPacks) ? db.contentPacks : []
    if (packs.length < 8) {
      errors.push(`adventure-guild-db.json contentPacks count must be >= 8, got ${packs.length}`)
    }
    checkUniqueKeys(packs, 'slug', 'adventure-guild-db.json.contentPacks', errors)
    if (dgSlugs) {
      for (const pk of packs) {
        if (!dgSlugs.has(pk.slug)) {
          errors.push(`adventure-guild-db.json contentPack slug missing in dungeons-db.json: ${pk.slug}`)
        }
      }
    }
    const buffRows = Array.isArray(db.buffV2Table) ? db.buffV2Table : []
    if (buffRows.length !== 4) {
      errors.push(`adventure-guild-db.json buffV2Table count must be 4, got ${buffRows.length}`)
    }
    scanAssetFields(rootDir, db, 'adventure-guild-db.json', errors)
    checkLocalizedPairs(db, 'adventure-guild-db.json', errors)
  }
  checkVueAssetUrlUsage(rootDir, VUE_FILES_BY_SCOPE['adventure-guild'], errors)
}

/**
 * Validates AMORFATI Wiki Encyclopedia datasets, assets, localization, and sync invariants.
 *
 * Scopes:
 * - "tool-trims": tool-trims-db.json, tool-trims Vue files, optional tt.* locale parity
 * - "items": items-db.json, items Vue files, optional items.* locale parity, #dg-* links if dungeons-db exists
 * - "dungeons": dungeons-db.json, dungeons Vue files, optional dungeons.* locale parity, #item-* links if items-db exists
 * - "locales": locales/{id,en}.json parity & {var} placeholders for present tt/items/dungeons/wiki.extra* groups
 * - "sync": server-data{,.en}.json Ender Dragon cap sync (no stale 1.100 / Solo 550; requires 1,275 & 640)
 * - "all": all of the above, requiring all 3 DBs, all 3 pages, required locale groups, and full cross-link integrity
 */
export function validateEncyclopedia({ rootDir = process.cwd(), scope = 'all' } = {}) {
  const errors = []
  if (!VALID_SCOPES.has(scope)) {
    return [`Invalid --scope "${scope}". Allowed: ${[...VALID_SCOPES].join(', ')}`]
  }

  const dgRaw = tryReadJson(resolve(rootDir, 'data/wiki/dungeons-db.json'))
  const itemRaw = tryReadJson(resolve(rootDir, 'data/wiki/items-db.json'))
  const dgSlugs = dgRaw && Array.isArray(dgRaw.dungeons) ? new Set(dgRaw.dungeons.map((d) => d.slug).filter(Boolean)) : null
  const itemIds = itemRaw && Array.isArray(itemRaw.items) ? new Set(itemRaw.items.map((it) => it.id).filter(Boolean)) : null

  const requireAll = scope === 'all'

  if (scope === 'all' || scope === 'tool-trims') {
    validateToolTrims(rootDir, errors, dgSlugs, itemIds, requireAll)
  }
  if (scope === 'all' || scope === 'items') {
    validateItems(rootDir, errors, dgSlugs, itemIds, requireAll)
  }
  if (scope === 'all' || scope === 'dungeons') {
    validateDungeons(rootDir, errors, dgSlugs, itemIds, requireAll)
  }
  if (scope === 'all' || scope === 'valhalla') {
    validateValhalla(rootDir, errors, requireAll)
  }
  if (scope === 'all' || scope === 'adventure-guild') {
    validateAdventureGuild(rootDir, errors, dgSlugs, requireAll)
  }
  if (scope === 'all' || scope === 'locales') {
    validateLocales(rootDir, errors, requireAll)
  } else if (scope === 'tool-trims') {
    validateLocales(rootDir, errors, false, ['tt'])
  } else if (scope === 'items') {
    validateLocales(rootDir, errors, false, ['items'])
  } else if (scope === 'dungeons') {
    validateLocales(rootDir, errors, false, ['dungeons'])
  } else if (scope === 'valhalla') {
    validateLocales(rootDir, errors, false, ['valhalla'])
  } else if (scope === 'adventure-guild') {
    validateLocales(rootDir, errors, false, ['ag'])
  }
  if (scope === 'all' || scope === 'sync') {
    validateSync(rootDir, errors)
  }

  return errors
}

function parseCliScope(argv) {
  for (const arg of argv) {
    if (arg.startsWith('--scope=')) {
      return arg.slice('--scope='.length).trim()
    }
  }
  return 'all'
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href
if (isMain) {
  const scope = parseCliScope(process.argv.slice(2))
  const errors = validateEncyclopedia({ rootDir: process.cwd(), scope })
  if (errors.length > 0) {
    console.error(`\n[verify:encyclopedia --scope=${scope}] FAILED (${errors.length} issue${errors.length === 1 ? '' : 's'}):\n`)
    for (const err of errors) {
      console.error(`- ${err}`)
    }
    process.exit(1)
  }
  console.log(`[verify:encyclopedia --scope=${scope}] OK — All checks passed.`)
}

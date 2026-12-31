import { mkdirSync, writeFileSync, existsSync, statSync, readFileSync, rmSync, mkdtempSync } from 'node:fs'
import { resolve, join, extname } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'

const USER_AGENT = 'amorfati-wiki-docs/1.0'
const FORCE = process.argv.includes('--force')
const ROOT = process.cwd()
const PUBLIC_DIR = resolve(ROOT, 'public')
const MANIFEST_PATH = resolve(ROOT, 'scripts/preview-manifest.json')

const DNT_SELECTED_INDICES = [
  0,  // Taverns
  2,  // Mangrove Swamp Hut
  3,  // Illager Hideout
  5,  // Undead Crypts
  9,  // Badlands Miner Outpost
  10, // Jungle Ruins
  11, // Witch Villa
  16, // Piglin Donjon
  17, // End Ships
  19, // End Castle
  20, // Shrines
  21, // Toxic Lair
  22, // Trident Trail Monument
  23, // Lone Citadel
  24, // Creeping Crypt
  25, // Nether Keep
  29, // Hamlets
  30, // Piglin Outstation
  32, // Nether Ports
  33, // Sealing Halls
  34, // Stray Fort
  36, // Catacombs
  37, // Cave Chambers
  38, // Trial Dungeon
  39  // Illager Manor
]

const MODRINTH_SOURCES = [
  {
    key: 'tool-trims',
    apiSlug: 'tool-trims',
    outDir: '/wiki/assets/tool-trims/gallery',
    creditName: 'JoeFly (Tool Trims)',
    creditUrl: 'https://modrinth.com/datapack/tool-trims',
    maxItems: 5
  },
  {
    key: 'dungeons-and-taverns',
    apiSlug: 'dungeons-and-taverns',
    outDir: '/wiki/assets/dungeons/dnt',
    creditName: 'NovaWostra (Dungeons and Taverns)',
    creditUrl: 'https://modrinth.com/datapack/dungeons-and-taverns',
    indices: DNT_SELECTED_INDICES
  },
  {
    key: 'ancient-city',
    apiSlug: 'dungeons-and-taverns-ancient-city-overhaul',
    outDir: '/wiki/assets/dungeons/ancient-city',
    creditName: 'NovaWostra (DnT Ancient City Overhaul)',
    creditUrl: 'https://modrinth.com/datapack/dungeons-and-taverns-ancient-city-overhaul',
    maxItems: 6
  },
  {
    key: 'woodland-mansion',
    apiSlug: 'dungeons-and-taverns-woodland-mansion-overhaul',
    outDir: '/wiki/assets/dungeons/woodland-mansion',
    creditName: 'NovaWostra (DnT Woodland Mansion Overhaul)',
    creditUrl: 'https://modrinth.com/datapack/dungeons-and-taverns-woodland-mansion-overhaul',
    maxItems: 6
  },
  {
    key: 'decubed',
    apiSlug: 'decubed-dungeons',
    outDir: '/wiki/assets/dungeons/decubed',
    creditName: 'technodono (DeCubed Dungeons)',
    creditUrl: 'https://modrinth.com/datapack/dungeons-plus',
    maxItems: 6
  },
  {
    key: 'explorify',
    apiSlug: 'explorify',
    outDir: '/wiki/assets/dungeons/explorify',
    creditName: 'Explorify',
    creditUrl: 'https://modrinth.com/datapack/explorify',
    maxItems: 6
  },
  {
    key: 'grim-kingdoms',
    apiSlug: 'grim-kingdoms-lost-structures-ruins-vanilla-edition',
    outDir: '/wiki/assets/dungeons/grim-kingdoms',
    creditName: 'Grim Kingdoms: Lost Structures & Ruins',
    creditUrl: 'https://modrinth.com/datapack/grim-kingdoms-lost-structures-ruins-vanilla-edition',
    maxItems: 6
  },
  {
    key: 'ddd',
    apiSlug: 'deadly-deadly-dungeon',
    outDir: '/wiki/assets/dungeons/ddd',
    creditName: 'Deadly Deadly Dungeon',
    creditUrl: 'https://modrinth.com/datapack/deadly-deadly-dungeon',
    maxItems: 6
  },
  {
    key: 'incendium',
    apiSlug: 'incendium',
    outDir: '/wiki/assets/dungeons/incendium',
    creditName: 'Stardust Labs (Incendium)',
    creditUrl: 'https://modrinth.com/datapack/incendium',
    maxItems: 8
  },
  {
    key: 'stellarity',
    apiSlug: 'stellarity',
    outDir: '/wiki/assets/dungeons/stellarity',
    creditName: 'Kohara / Stellarity',
    creditUrl: 'https://modrinth.com/datapack/stellarity',
    maxItems: 8
  }
]

const NIGHTBREAK_SOURCES = [
  {
    file: 'free-elite-shrines.webp',
    sourceUrl: 'https://nightbreak.io/shared/thumbs/og/free-elite-shrines.jpg',
    creditName: 'MagmaGuy / Nightbreak (Free Elite Shrines)',
    creditUrl: 'https://nightbreak.io/content/free-elite-shrines/',
    title: 'Free Elite Shrines'
  },
  {
    file: 'caves-and-lost-civilizations.webp',
    sourceUrl: 'https://nightbreak.io/shared/thumbs/og/caves-and-lost-civilizations.jpg',
    creditName: 'MagmaGuy / Nightbreak (Caves & Lost Civilizations)',
    creditUrl: 'https://nightbreak.io/dlc/caves-and-lost-civilizations-free/',
    title: 'Caves & Lost Civilizations'
  },
  {
    file: 'tommyknockers-modules.webp',
    sourceUrl: 'https://nightbreak.io/shared/thumbs/og/tommyknockers-modules.jpg',
    creditName: 'MagmaGuy / Nightbreak (Tommyknockers Modules)',
    creditUrl: 'https://nightbreak.io/dlc/tommyknockers-modules-free/',
    title: 'Tommyknockers Modules'
  },
  {
    file: 'dungeoneering-modules.webp',
    sourceUrl: 'https://nightbreak.io/shared/thumbs/og/dungeoneering-modules.jpg',
    creditName: 'MagmaGuy / Nightbreak (Dungeoneering Modules)',
    creditUrl: 'https://nightbreak.io/dlc/dungeoneering-modules-free/',
    title: 'Dungeoneering Modules'
  },
  {
    file: 'exploration-pack.webp',
    sourceUrl: 'https://nightbreak.io/shared/thumbs/og/exploration-pack.jpg',
    creditName: 'MagmaGuy / Nightbreak (BetterStructures Exploration Pack)',
    creditUrl: 'https://nightbreak.io/dlc/exploration-pack/',
    title: 'Exploration Pack'
  },
  {
    file: 'adventure-pack.webp',
    sourceUrl: 'https://nightbreak.io/shared/thumbs/og/adventure-pack.jpg',
    creditName: 'MagmaGuy / Nightbreak (BetterStructures Adventure Pack)',
    creditUrl: 'https://nightbreak.io/dlc/adventure-pack/',
    title: 'Adventure Pack'
  },
  {
    file: 'betterstructures-hero.webp',
    sourceUrl: 'https://nightbreak.io/site/img/plugins/betterstructures/hero-1280.webp',
    creditName: 'MagmaGuy / Nightbreak (BetterStructures)',
    creditUrl: 'https://nightbreak.io/plugin/betterstructures/',
    title: 'BetterStructures 103 Default Pack'
  }
]

function slugify(input, fallback) {
  const cleaned = String(input || '')
    .toLowerCase()
    .replace(/triden trail/g, 'trident trail')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
  return cleaned || fallback
}

function isValidWebp(filePath) {
  if (!existsSync(filePath)) return false
  const st = statSync(filePath)
  if (!st.isFile() || st.size <= 1024) return false
  const buf = readFileSync(filePath)
  if (buf.length < 12) return false
  return buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP'
}

async function fetchToTemp(url, tmpDir, tag) {
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, redirect: 'follow' })
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`)
  }
  const arr = await res.arrayBuffer()
  const buf = Buffer.from(arr)
  if (buf.length < 256) {
    throw new Error(`Downloaded payload too small (${buf.length} bytes) from ${url}`)
  }
  const rawExt = extname(new URL(url).pathname).toLowerCase()
  const safeExt = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif'].includes(rawExt) ? rawExt : '.img'
  const tmpFile = join(tmpDir, `${tag}${safeExt}`)
  writeFileSync(tmpFile, buf)
  return tmpFile
}

function convertToWebp(srcFile, outFile) {
  mkdirSync(resolve(outFile, '..'), { recursive: true })
  execFileSync(
    'ffmpeg',
    ['-y', '-loglevel', 'error', '-i', srcFile, '-vf', "scale='min(1280,iw)':-2", '-c:v', 'libwebp', '-quality', '84', outFile],
    { stdio: 'pipe' }
  )
  if (!isValidWebp(outFile)) {
    throw new Error(`Output WebP failed validation (missing/corrupt/<=1024B): ${outFile}`)
  }
}

function pickEvenly(arr, count) {
  if (arr.length <= count) return arr.map((item, idx) => ({ item, idx }))
  const picked = []
  for (let i = 0; i < count; i++) {
    const idx = Math.round((i * (arr.length - 1)) / (count - 1))
    picked.push({ item: arr[idx], idx })
  }
  return picked
}

async function run() {
  const tmpDir = mkdtempSync(join(tmpdir(), 'amorfati-previews-'))
  const manifest = {}
  let totalCount = 0
  let totalBytes = 0
  let downloaded = 0
  let cached = 0

  try {
    for (const src of MODRINTH_SOURCES) {
      const apiUrl = `https://api.modrinth.com/v2/project/${src.apiSlug}`
      const res = await fetch(apiUrl, { headers: { 'User-Agent': USER_AGENT } })
      if (!res.ok) {
        throw new Error(`Modrinth API failed (${res.status}) for ${src.apiSlug}`)
      }
      const project = await res.json()
      const gallery = Array.isArray(project.gallery) ? project.gallery : []
      if (gallery.length === 0) {
        throw new Error(`Modrinth project ${src.apiSlug} has empty gallery[]`)
      }

      const selected = Array.isArray(src.indices)
        ? src.indices
            .filter((idx) => idx >= 0 && idx < gallery.length)
            .map((idx) => ({ item: gallery[idx], idx }))
        : pickEvenly(gallery, src.maxItems || gallery.length)

      const seenNames = new Set()
      const entries = []

      for (let i = 0; i < selected.length; i++) {
        const { item, idx } = selected[i]
        const sourceUrl = item.raw_url || item.url
        if (!sourceUrl) {
          throw new Error(`Missing raw_url/url for ${src.apiSlug} gallery[${idx}]`)
        }
        const title = (item.title || '').trim() || `${project.title} Preview ${i + 1}`
        let baseName = slugify(item.title, `gallery-${String(idx + 1).padStart(2, '0')}`)
        if (seenNames.has(baseName)) {
          baseName = `${baseName}-${idx + 1}`
        }
        seenNames.add(baseName)
        const localPath = `${src.outDir}/${baseName}.webp`
        const diskPath = join(PUBLIC_DIR, localPath.replace(/^\/+/, ''))

        if (!FORCE && isValidWebp(diskPath)) {
          cached++
        } else {
          const tmpFile = await fetchToTemp(sourceUrl, tmpDir, `${src.key}-${idx}`)
          convertToWebp(tmpFile, diskPath)
          downloaded++
        }

        totalCount++
        totalBytes += statSync(diskPath).size
        entries.push({
          localPath,
          sourceUrl,
          creditName: src.creditName,
          creditUrl: src.creditUrl,
          title
        })
      }

      manifest[src.key] = entries
      console.log(`[mirror] ${src.key}: ${entries.length} WebP previews`)
    }

    const nbEntries = []
    for (const nb of NIGHTBREAK_SOURCES) {
      const localPath = `/wiki/assets/dungeons/nightbreak/${nb.file}`
      const diskPath = join(PUBLIC_DIR, localPath.replace(/^\/+/, ''))
      if (!FORCE && isValidWebp(diskPath)) {
        cached++
      } else {
        const tmpFile = await fetchToTemp(nb.sourceUrl, tmpDir, `nb-${nb.file.replace(/\.webp$/, '')}`)
        convertToWebp(tmpFile, diskPath)
        downloaded++
      }
      totalCount++
      totalBytes += statSync(diskPath).size
      nbEntries.push({
        localPath,
        sourceUrl: nb.sourceUrl,
        creditName: nb.creditName,
        creditUrl: nb.creditUrl,
        title: nb.title
      })
    }
    manifest.nightbreak = nbEntries
    console.log(`[mirror] nightbreak: ${nbEntries.length} WebP previews`)

    writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8')
    console.log(
      `[mirror] DONE — ${totalCount} total WebP previews (${downloaded} converted, ${cached} cached), ${(totalBytes / (1024 * 1024)).toFixed(2)} MiB -> scripts/preview-manifest.json`
    )
  } finally {
    rmSync(tmpDir, { recursive: true, force: true })
  }
}

run().catch((err) => {
  console.error('[mirror] FAILED:', err.message)
  process.exit(1)
})

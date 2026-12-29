import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const EXPECTED_JAVA_URL =
  'https://drive.google.com/drive/folders/1Dk0WFB412Mwc1MXvVIBpB3TZnLdok2bG?usp=drive_link'
const EXPECTED_BEDROCK_URL =
  'https://drive.google.com/drive/folders/18M5Q-DfAq7lLI1Q1uqlZuH9pp9rDpn91?usp=drive_link'
const FORBIDDEN_OLD_DRIVE_ID = '1X0r6bIicWjIsAtqGLagTtNg074Pw5YCc'

const EXPECTED_PACKAGES = [
  'AMORFATI-Java-Lite.zip',
  'AMORFATI-Java-Full.zip',
  'AMORFATI-Bedrock-Lite.mcpack',
  'AMORFATI-Bedrock-Full.mcpack'
]

const cwd = process.cwd()
const linksPath = resolve(cwd, 'utils/resourcePackLinks.ts')
const wikiPagePath = resolve(cwd, 'pages/wiki/index.vue')
const serverDataPaths = [
  { label: 'data/wiki/server-data.json', path: resolve(cwd, 'data/wiki/server-data.json') },
  { label: 'data/wiki/server-data.en.json', path: resolve(cwd, 'data/wiki/server-data.en.json') }
]

const errors = []

function readOrFail(filePath, label) {
  try {
    return readFileSync(filePath, 'utf8')
  } catch (err) {
    errors.push(`File ${label} tidak ditemukan (${filePath}): ${err.message}`)
    return ''
  }
}

const linksContent = readOrFail(linksPath, 'utils/resourcePackLinks.ts')
const wikiContent = readOrFail(wikiPagePath, 'pages/wiki/index.vue')

if (linksContent) {
  const javaMatch = linksContent.match(/java:\s*['"]([^'"]+)['"]/)
  const bedrockMatch = linksContent.match(/bedrock:\s*['"]([^'"]+)['"]/)

  if (!javaMatch || javaMatch[1] !== EXPECTED_JAVA_URL) {
    errors.push(
      `URL Java di utils/resourcePackLinks.ts tidak sesuai!\n  Ditemukan : ${javaMatch ? javaMatch[1] : '(tidak ditemukan)'}\n  Harus     : ${EXPECTED_JAVA_URL}`
    )
  }
  if (!bedrockMatch || bedrockMatch[1] !== EXPECTED_BEDROCK_URL) {
    errors.push(
      `URL Bedrock di utils/resourcePackLinks.ts tidak sesuai!\n  Ditemukan : ${bedrockMatch ? bedrockMatch[1] : '(tidak ditemukan)'}\n  Harus     : ${EXPECTED_BEDROCK_URL}`
    )
  }
  if (!linksContent.includes('Object.freeze(')) {
    errors.push('RESOURCE_PACK_DRIVE_LINKS wajib dibungkus Object.freeze(...).')
  }
  if (linksContent.includes(FORBIDDEN_OLD_DRIVE_ID)) {
    errors.push(`ID Google Drive lama (${FORBIDDEN_OLD_DRIVE_ID}) ditemukan di utils/resourcePackLinks.ts.`)
  }
}

if (wikiContent) {
  if (!wikiContent.includes('RESOURCE_PACK_DRIVE_LINKS')) {
    errors.push('pages/wiki/index.vue wajib mengimpor dan menggunakan RESOURCE_PACK_DRIVE_LINKS.')
  }
  if (!wikiContent.includes('RESOURCE_PACK_DRIVE_LINKS.java')) {
    errors.push('pages/wiki/index.vue wajib memakai RESOURCE_PACK_DRIVE_LINKS.java untuk kartu Java.')
  }
  if (!wikiContent.includes('RESOURCE_PACK_DRIVE_LINKS.bedrock')) {
    errors.push('pages/wiki/index.vue wajib memakai RESOURCE_PACK_DRIVE_LINKS.bedrock untuk kartu Bedrock.')
  }
  if (wikiContent.includes(':href="resolvePackUrl(')) {
    errors.push('pages/wiki/index.vue masih memakai :href="resolvePackUrl(...)" yang dapat ter-override data rilis.')
  }
  if (wikiContent.includes(FORBIDDEN_OLD_DRIVE_ID)) {
    errors.push(`ID Google Drive lama (${FORBIDDEN_OLD_DRIVE_ID}) ditemukan di pages/wiki/index.vue.`)
  }
  if (/!key\.includes\(\s*['"]bedrock['"]\s*\)/.test(wikiContent)) {
    errors.push('pages/wiki/index.vue tidak boleh menyembunyikan/memfilter kartu Bedrock dari Paket Unduhan Resmi.')
  }
}

for (const sd of serverDataPaths) {
  const raw = readOrFail(sd.path, sd.label)
  if (!raw) continue
  try {
    const parsed = JSON.parse(raw)
    const names = (parsed?.resourcePacks?.packages || []).map((p) => p?.name)
    for (const reqName of EXPECTED_PACKAGES) {
      if (!names.includes(reqName)) {
        errors.push(`Paket wajib "${reqName}" tidak ditemukan di ${sd.label}.`)
      }
    }
  } catch (err) {
    errors.push(`Gagal mem-parse ${sd.label}: ${err.message}`)
  }
}

if (errors.length > 0) {
  console.error('\n[verify:download-links] GAGAL! Link download resmi Resource Pack berubah:\n')
  for (const e of errors) {
    console.error(`- ${e}`)
  }
  console.error(
    '\nRilis baru (Lite/Full, Java/Bedrock) wajib diunggah ke DUA folder Google Drive resmi yang sama.\n' +
    'Cukup perbarui nomor versi, changelog, ukuran file, dan SHA-256 — JANGAN mengganti URL tombol Unduh.\n'
  )
  process.exit(1)
}

console.log('[verify:download-links] OK — Link download resmi Java & Bedrock sesuai dan terkunci.')

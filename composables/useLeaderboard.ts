export interface LeaderboardEntry {
  rank: number
  name: string
  platform?: 'java' | 'bedrock' | string
  texture_id?: string
  value: number
  extra?: string
  members?: number
}

export interface LeaderboardBoard {
  id: string
  title?: string
  subtitle?: string
  kind?: 'player' | 'party' | string
  entries: LeaderboardEntry[]
}

export interface LeaderboardResponse {
  updated_at?: string
  boards: LeaderboardBoard[]
}

export const BOARD_ORDER = [
  'alonsoleagues_points',
  'party_level',
  'valhallammo_skills',
  'vault_balance'
] as const

const PUA_REGEX = /[\uE000-\uF8FF]/g
const TEXTURE_ID_REGEX = /^[a-f0-9]{32,128}$/i

export function sanitizeDisplayText(raw?: string | null): string {
  if (!raw) return ''
  return String(raw).replace(PUA_REGEX, '').trim()
}

export function isValidTextureId(textureId?: string | null): textureId is string {
  if (!textureId) return false
  return TEXTURE_ID_REGEX.test(textureId.trim())
}

export function isBedrockPlayer(entry: LeaderboardEntry): boolean {
  if (entry.platform === 'bedrock') return true
  return sanitizeDisplayText(entry.name).startsWith('.')
}

export function getTextureAvatarUrl(textureId?: string | null): string | null {
  if (!isValidTextureId(textureId)) return null
  return `https://mc-heads.net/avatar/${textureId.trim().toLowerCase()}/64.png`
}

export function getJavaAvatarUrl(name?: string | null): string | null {
  if (!name) return null
  return `https://mc-heads.net/avatar/${encodeURIComponent(name)}/64`
}

export function getInitials(rawName: string): string {
  const clean = sanitizeDisplayText(rawName).replace(/^\./, '').trim()
  if (!clean) return '?'
  const parts = clean.split(/[\s_-]+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return clean.slice(0, 2).toUpperCase()
}

export function formatLeaderboardValue(boardId: string, value: number): string {
  const num = Number(value)
  if (!Number.isFinite(num)) return '-'
  if (boardId === 'alonsoleagues_points') {
    return `${Math.round(num).toLocaleString('en-US')} pts`
  }
  if (boardId === 'party_level' || boardId === 'valhallammo_skills') {
    return `Lv. ${Math.round(num).toLocaleString('en-US')}`
  }
  if (boardId === 'vault_balance') {
    return formatCompactCurrency(num)
  }
  return Math.round(num).toLocaleString('en-US')
}

export function formatExactCurrency(value: number): string {
  const num = Number(value)
  if (!Number.isFinite(num)) return '$0'
  return `$${num.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
}

export function formatCompactCurrency(value: number): string {
  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : ''
  const trim = (n: number) => n.toFixed(2).replace(/\.?0+$/, '')
  if (abs >= 1_000_000_000) return `${sign}$${trim(abs / 1_000_000_000)}B`
  if (abs >= 1_000_000) return `${sign}$${trim(abs / 1_000_000)}M`
  if (abs >= 1_000) return `${sign}$${trim(abs / 1_000)}K`
  return `${sign}$${Math.round(abs).toLocaleString('en-US')}`
}

export function formatUpdatedAt(iso: string | undefined, isEn: boolean): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  if (isEn) {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Jakarta'
    }).format(date) + ' WIB'
  }
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta'
  }).format(date) + ' WIB'
}

function normalizeBoards(rawBoards: any): LeaderboardBoard[] {
  const list: any[] = Array.isArray(rawBoards)
    ? rawBoards
    : rawBoards && typeof rawBoards === 'object'
      ? Object.entries(rawBoards).map(([id, val]: [string, any]) => ({ id, ...(val || {}) }))
      : []

  const mapped: LeaderboardBoard[] = list
    .filter((b) => b && b.id)
    .map((b) => {
      const entries: LeaderboardEntry[] = (Array.isArray(b.entries) ? b.entries : [])
        .map((e: any, idx: number) => {
          const rawTex = typeof e?.texture_id === 'string' ? e.texture_id.trim() : ''
          return {
            rank: Number.isFinite(Number(e?.rank)) ? Number(e.rank) : idx + 1,
            name: sanitizeDisplayText(e?.name || ''),
            platform: e?.platform,
            texture_id: rawTex || undefined,
            value: Number(e?.value ?? 0),
            extra: sanitizeDisplayText(e?.extra || ''),
            members: e?.members != null ? Number(e.members) : undefined
          }
        })

      return {
        id: String(b.id),
        title: sanitizeDisplayText(b.title),
        subtitle: sanitizeDisplayText(b.subtitle),
        kind: b.kind || (b.id === 'party_level' ? 'party' : 'player'),
        entries
      }
    })

  return mapped.sort((a, b) => {
    const ia = BOARD_ORDER.indexOf(a.id as any)
    const ib = BOARD_ORDER.indexOf(b.id as any)
    const ra = ia === -1 ? 999 : ia
    const rb = ib === -1 ? 999 : ib
    return ra - rb
  })
}

export function useLeaderboard() {
  const config = useRuntimeConfig()
  const baseUrl = String(
    config.public.leaderboardApiUrl || 'https://amorfati-leaderboard-api.romerouelle.workers.dev'
  ).replace(/\/+$/, '')

  const data = ref<LeaderboardResponse | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const lastFetched = ref<Date | null>(null)

  let activeController: AbortController | null = null

  async function refresh() {
    if (!import.meta.client) return
    if (activeController) activeController.abort()

    const controller = new AbortController()
    activeController = controller
    const timeoutId = setTimeout(() => controller.abort(), 10_000)

    loading.value = true
    error.value = null

    try {
      const res = await fetch(`${baseUrl}/leaderboard`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal
      })
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`)
      }
      const json = await res.json()
      data.value = {
        updated_at: typeof json?.updated_at === 'string' ? json.updated_at : undefined,
        boards: normalizeBoards(json?.boards)
      }
      lastFetched.value = new Date()
    } catch (err: any) {
      if (err?.name === 'AbortError' && controller !== activeController) return
      error.value = err?.name === 'AbortError' ? 'timeout' : (err?.message || 'network')
    } finally {
      clearTimeout(timeoutId)
      if (controller === activeController) {
        loading.value = false
        activeController = null
      }
    }
  }

  onBeforeUnmount(() => {
    if (activeController) activeController.abort()
  })

  return {
    data,
    loading,
    error,
    lastFetched,
    refresh
  }
}

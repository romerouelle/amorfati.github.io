export type ModRequestStatus = 'review' | 'accepted' | 'rejected' | 'added'

export interface ModRequestItem {
  id: string
  gamertag: string
  description: string
  link_url: string
  link_domain: string
  status: ModRequestStatus
  created_at: string
}

export interface ModRequestsResponse {
  ok: boolean
  page: number
  limit: number
  total: number
  total_pages: number
  items: ModRequestItem[]
}

export interface CreateModRequestPayload {
  gamertag: string
  description: string
  link_url: string
  website: string
}

export interface CreateModRequestResponse {
  ok: boolean
  is_visible: boolean
  item?: ModRequestItem
}

export const REQUESTS_API_BASE_URL = 'https://amorfati-requests-api.romerouelle.workers.dev'
export const REQUESTS_PAGE_LIMIT = 10
export const REQUEST_MAX_URL_LENGTH = 300

export const ALLOWED_REQUEST_DOMAINS = [
  'modrinth.com',
  'curseforge.com',
  'spigotmc.org',
  'hangar.papermc.io',
  'github.com',
  'mcpedl.com',
  'builtbybit.com',
  'polymart.org'
] as const

export function isAllowedRequestUrl(raw?: string | null): boolean {
  if (!raw || typeof raw !== 'string') return false
  const trimmed = raw.trim()
  if (!trimmed || trimmed.length > REQUEST_MAX_URL_LENGTH) return false
  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    return false
  }
  if (parsed.protocol !== 'https:') return false
  if (parsed.username || parsed.password || parsed.port) return false
  const host = parsed.hostname.toLowerCase()
  return ALLOWED_REQUEST_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`))
}

export function formatRequestDate(iso: string | undefined, isEn: boolean): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(isEn ? 'en-US' : 'id-ID', {
    dateStyle: 'medium'
  }).format(date)
}

export function useModRequests() {
  const items = ref<ModRequestItem[]>([])
  const page = ref(1)
  const total = ref(0)
  const totalPages = ref(1)
  const loading = ref(false)
  const error = ref<string | null>(null)

  let activeController: AbortController | null = null

  async function fetchRequests(targetPage = 1) {
    if (!import.meta.client) return
    if (activeController) activeController.abort()

    const controller = new AbortController()
    activeController = controller
    const timeoutId = setTimeout(() => controller.abort(), 10_000)

    const safePage = Math.max(1, Math.floor(targetPage))
    loading.value = true
    error.value = null

    try {
      const res = await fetch(
        `${REQUESTS_API_BASE_URL}/requests?page=${safePage}&limit=${REQUESTS_PAGE_LIMIT}`,
        {
          method: 'GET',
          headers: { Accept: 'application/json' },
          cache: 'no-store',
          signal: controller.signal
        }
      )
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`)
      }
      const json = (await res.json()) as ModRequestsResponse
      items.value = Array.isArray(json?.items) ? json.items : []
      page.value = Number(json?.page) || safePage
      total.value = Number(json?.total) || 0
      totalPages.value = Math.max(1, Number(json?.total_pages) || 1)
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

  async function submitRequest(payload: CreateModRequestPayload): Promise<CreateModRequestResponse> {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 15_000)

    try {
      const res = await fetch(`${REQUESTS_API_BASE_URL}/requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          gamertag: payload.gamertag.trim(),
          description: payload.description.trim(),
          link_url: payload.link_url.trim(),
          website: payload.website
        }),
        signal: controller.signal
      })
      let body: any = null
      try {
        body = await res.json()
      } catch {
        body = null
      }
      if (!res.ok) {
        const err = new Error(body?.error || `HTTP ${res.status}`) as Error & { status?: number }
        err.status = res.status
        throw err
      }
      return body as CreateModRequestResponse
    } finally {
      clearTimeout(timeoutId)
    }
  }

  onBeforeUnmount(() => {
    if (activeController) activeController.abort()
  })

  return {
    items,
    page,
    total,
    totalPages,
    loading,
    error,
    fetchRequests,
    submitRequest
  }
}

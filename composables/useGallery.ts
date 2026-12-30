export interface GalleryPhoto {
  id: string
  title: string
  author: string
  platform: 'java' | 'bedrock'
  thumb_url: string
  full_url: string
  width: number
  height: number
  bytes_thumb: number
  bytes_full: number
  status: string
  created_at: string
}

export interface GalleryListResponse {
  ok: boolean
  page: number
  limit: number
  total: number
  total_pages: number
  items: GalleryPhoto[]
}

export interface GalleryUploadResponse {
  ok: boolean
  status: 'approved' | 'pending' | string
  item?: GalleryPhoto
}

export interface ConvertedGalleryImages {
  thumbBlob: Blob
  fullBlob: Blob
  width: number
  height: number
  originalBytes: number
  bytesThumb: number
  bytesFull: number
  previewUrl: string
}

export interface UploadGalleryPayload {
  thumbBlob: Blob
  fullBlob: Blob
  author: string
  title: string
  width: number
  height: number
  website: string
}

export const GALLERY_PAGE_LIMIT = 9
export const GALLERY_MAX_INPUT_BYTES = 15 * 1024 * 1024
export const GALLERY_MAX_THUMB_BYTES = 160 * 1024
export const GALLERY_MAX_FULL_BYTES = 700 * 1024
export const GALLERY_FULL_MAX_SIDE = 1920

const THUMB_MAX_SIDE = 640
const QUALITY_STEPS = [0.86, 0.78, 0.7, 0.62, 0.54, 0.45, 0.36]

async function isWebPBlob(blob: Blob): Promise<boolean> {
  if (blob.size < 12) return false
  const header = new Uint8Array(await blob.slice(0, 12).arrayBuffer())
  const riff = String.fromCharCode(header[0], header[1], header[2], header[3])
  const webp = String.fromCharCode(header[8], header[9], header[10], header[11])
  return riff === 'RIFF' && webp === 'WEBP'
}

function canvasToWebP(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('webp_encode_failed'))
          return
        }
        resolve(blob)
      },
      'image/webp',
      quality
    )
  })
}

function drawScaled(
  source: ImageBitmap | HTMLImageElement,
  srcW: number,
  srcH: number,
  maxSide: number
): { canvas: HTMLCanvasElement; width: number; height: number } {
  const scale = Math.min(1, maxSide / Math.max(srcW, srcH))
  const width = Math.max(1, Math.min(4096, Math.round(srcW * scale)))
  const height = Math.max(1, Math.min(4096, Math.round(srcH * scale)))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas_unavailable')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, 0, 0, width, height)
  return { canvas, width, height }
}

async function encodeWithinLimit(
  source: ImageBitmap | HTMLImageElement,
  srcW: number,
  srcH: number,
  initialMaxSide: number,
  maxBytes: number
): Promise<{ blob: Blob; width: number; height: number }> {
  let maxSide = initialMaxSide
  for (let pass = 0; pass < 4; pass++) {
    const { canvas, width, height } = drawScaled(source, srcW, srcH, maxSide)
    for (const q of QUALITY_STEPS) {
      const blob = await canvasToWebP(canvas, q)
      if (blob.size <= maxBytes && (await isWebPBlob(blob))) {
        return { blob, width, height }
      }
      // If browser does not support WebP encoding, bail out immediately
      if (pass === 0 && q === QUALITY_STEPS[0] && !(await isWebPBlob(blob))) {
        throw new Error('webp_unsupported')
      }
    }
    maxSide = Math.max(320, Math.round(maxSide * 0.78))
  }
  throw new Error('size_limit_exceeded')
}

async function loadImageSource(file: File): Promise<{
  source: ImageBitmap | HTMLImageElement
  width: number
  height: number
  cleanup: () => void
}> {
  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(file)
    return {
      source: bitmap,
      width: bitmap.width,
      height: bitmap.height,
      cleanup: () => bitmap.close()
    }
  }
  const objectUrl = URL.createObjectURL(file)
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image()
    el.onload = () => resolve(el)
    el.onerror = () => reject(new Error('invalid_image'))
    el.src = objectUrl
  })
  return {
    source: img,
    width: img.naturalWidth,
    height: img.naturalHeight,
    cleanup: () => URL.revokeObjectURL(objectUrl)
  }
}

export async function convertImageToWebP(file: File): Promise<ConvertedGalleryImages> {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('invalid_image')
  }
  if (file.type === 'image/gif') {
    throw new Error('gif_not_allowed')
  }
  if (file.size > GALLERY_MAX_INPUT_BYTES) {
    throw new Error('file_too_large')
  }
  const loaded = await loadImageSource(file)
  try {
    if (!loaded.width || !loaded.height) {
      throw new Error('invalid_image')
    }
    const full = await encodeWithinLimit(
      loaded.source,
      loaded.width,
      loaded.height,
      GALLERY_FULL_MAX_SIDE,
      GALLERY_MAX_FULL_BYTES
    )
    const thumb = await encodeWithinLimit(
      loaded.source,
      loaded.width,
      loaded.height,
      THUMB_MAX_SIDE,
      GALLERY_MAX_THUMB_BYTES
    )
    const previewUrl = URL.createObjectURL(thumb.blob)
    return {
      thumbBlob: thumb.blob,
      fullBlob: full.blob,
      width: full.width,
      height: full.height,
      originalBytes: file.size,
      bytesThumb: thumb.blob.size,
      bytesFull: full.blob.size,
      previewUrl
    }
  } finally {
    loaded.cleanup()
  }
}

export function formatGallerySize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB'
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / 1024).toFixed(bytes < 10240 ? 1 : 0)} KB`
}

export function useGallery() {
  const config = useRuntimeConfig()
  const baseUrl = String(
    config.public.galleryApiUrl || 'https://amorfati-gallery-api.romerouelle.workers.dev'
  ).replace(/\/+$/, '')

  const items = ref<GalleryPhoto[]>([])
  const page = ref(1)
  const total = ref(0)
  const totalPages = ref(1)
  const loading = ref(false)
  const error = ref<string | null>(null)

  let activeController: AbortController | null = null

  function resolveMediaUrl(raw?: string): string {
    if (!raw) return ''
    if (/^https?:\/\//i.test(raw)) return raw
    return `${baseUrl}${raw.startsWith('/') ? '' : '/'}${raw}`
  }

  async function fetchPhotos(targetPage = 1) {
    if (!import.meta.client) return
    if (activeController) activeController.abort()

    const controller = new AbortController()
    activeController = controller
    const timeoutId = setTimeout(() => controller.abort(), 10_000)

    const safePage = Math.max(1, Math.floor(targetPage))
    loading.value = true
    error.value = null

    try {
      const res = await fetch(`${baseUrl}/photos?page=${safePage}&limit=${GALLERY_PAGE_LIMIT}`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal
      })
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`)
      }
      const json = (await res.json()) as GalleryListResponse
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

  async function uploadPhoto(payload: UploadGalleryPayload): Promise<GalleryUploadResponse> {
    const form = new FormData()
    form.append('thumb', payload.thumbBlob, 'thumb.webp')
    form.append('full', payload.fullBlob, 'full.webp')
    form.append('author', payload.author.trim())
    form.append('title', payload.title.trim())
    form.append('width', String(payload.width))
    form.append('height', String(payload.height))
    form.append('website', payload.website)

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 25_000)

    try {
      const res = await fetch(`${baseUrl}/upload`, {
        method: 'POST',
        body: form,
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
      return body as GalleryUploadResponse
    } finally {
      clearTimeout(timeoutId)
    }
  }

  onBeforeUnmount(() => {
    if (activeController) activeController.abort()
  })

  return {
    baseUrl,
    items,
    page,
    total,
    totalPages,
    loading,
    error,
    resolveMediaUrl,
    fetchPhotos,
    uploadPhoto
  }
}

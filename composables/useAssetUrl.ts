export function useAssetUrl() {
  const config = useRuntimeConfig()
  const base = computed(() => (config.app.baseURL || '/').replace(/\/$/, ''))

  function assetUrl(path: string): string {
    const clean = path.replace(/^\/+/, '')
    return `${base.value}/${clean}`
  }

  return { assetUrl, baseUrl: base }
}

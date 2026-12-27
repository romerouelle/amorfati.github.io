import idMessages from '~/locales/id.json'
import enMessages from '~/locales/en.json'

type LocaleCode = 'id' | 'en'
type Dict = Record<string, any>

const MESSAGES: Record<LocaleCode, Dict> = {
  id: idMessages as Dict,
  en: enMessages as Dict
}

const STORAGE_KEY = 'amorfati_lang'

function getByPath(obj: Dict, key: string): string | undefined {
  const parts = key.split('.')
  let cur: any = obj
  for (const p of parts) {
    if (cur == null || typeof cur !== 'object') return undefined
    cur = cur[p]
  }
  return typeof cur === 'string' ? cur : undefined
}

export function useI18n() {
  const lang = useState<LocaleCode>('amorfati_lang', () => 'id')

  const isEn = computed(() => lang.value === 'en')

  function applyDomLang(code: LocaleCode) {
    if (import.meta.client) {
      document.documentElement.lang = code
    }
  }

  function initLang() {
    if (!import.meta.client) return
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved === 'en' || saved === 'id') {
        lang.value = saved
      }
    } catch {
      // ignore storage errors
    }
    applyDomLang(lang.value)
  }

  function setLang(code: LocaleCode) {
    lang.value = code
    if (import.meta.client) {
      try {
        window.localStorage.setItem(STORAGE_KEY, code)
      } catch {
        // ignore storage errors
      }
      applyDomLang(code)
    }
  }

  function t(key: string, vars?: Record<string, string | number>): string {
    const val =
      getByPath(MESSAGES[lang.value], key) ??
      getByPath(MESSAGES.id, key) ??
      key
    if (!vars) return val
    return val.replace(/\{(\w+)\}/g, (_, k) =>
      vars[k] !== undefined ? String(vars[k]) : `{${k}}`
    )
  }

  return { lang, isEn, initLang, setLang, t }
}

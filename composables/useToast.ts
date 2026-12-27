export function useToast() {
  const message = useState<string>('am_toast_msg', () => '')
  const visible = useState<boolean>('am_toast_visible', () => false)
  let timer: ReturnType<typeof setTimeout> | null = null

  function showToast(msg: string) {
    message.value = msg
    visible.value = true
    if (import.meta.client) {
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => {
        visible.value = false
      }, 2500)
    }
  }

  async function copyText(text: string, feedback?: string) {
    const { t } = useI18n()
    const msg = feedback ?? t('toast.copied', { text })
    if (import.meta.client && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text)
      } catch {
        // fallback toast still displays
      }
    }
    showToast(msg)
  }

  async function copyByKey(text: string, toastKey: string) {
    const { t } = useI18n()
    const msg = t(toastKey, { text })
    await copyText(text, msg)
  }

  return { message, visible, showToast, copyText, copyByKey }
}

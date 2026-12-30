<template>
  <dialog
    ref="dialogRef"
    class="adm-dialog"
    :class="{ 'is-wide': wide }"
    closedby="any"
    :aria-labelledby="titleId"
    @cancel="onCancel"
    @click="onBackdropClick"
  >
    <div class="adm-dialog-inner">
      <header class="adm-dialog-head">
        <h2 :id="titleId" class="adm-dialog-title">{{ title }}</h2>
        <button
          type="button"
          class="adm-dialog-close"
          :disabled="busy"
          aria-label="Tutup dialog"
          @click="requestClose"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </header>

      <div class="adm-dialog-body">
        <slot />
      </div>

      <footer v-if="$slots.footer" class="adm-dialog-foot">
        <slot name="footer" />
      </footer>
    </div>
  </dialog>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    open: boolean
    title: string
    busy?: boolean
    wide?: boolean
  }>(),
  {
    busy: false,
    wide: false
  }
)

const emit = defineEmits<{
  (e: 'close'): void
}>()

const dialogRef = ref<HTMLDialogElement | null>(null)
const titleId = useId()

function syncOpenState(nextOpen: boolean) {
  const el = dialogRef.value
  if (!el || !import.meta.client) return
  if (nextOpen && !el.open) {
    el.showModal()
  } else if (!nextOpen && el.open) {
    el.close()
  }
}

function requestClose() {
  if (props.busy) return
  emit('close')
}

function onCancel(ev: Event) {
  ev.preventDefault()
  requestClose()
}

// Fallback light-dismiss for browsers without native closedby support (Safari)
function onBackdropClick(ev: MouseEvent) {
  const el = dialogRef.value
  if (!el || props.busy) return
  if (ev.target !== el) return
  const rect = el.getBoundingClientRect()
  const inside =
    rect.top <= ev.clientY &&
    ev.clientY <= rect.top + rect.height &&
    rect.left <= ev.clientX &&
    ev.clientX <= rect.left + rect.width
  if (inside) return
  emit('close')
}

watch(
  () => props.open,
  (val) => {
    nextTick(() => syncOpenState(val))
  },
  { immediate: true }
)

onMounted(() => {
  syncOpenState(props.open)
})

onBeforeUnmount(() => {
  const el = dialogRef.value
  if (el?.open) el.close()
})
</script>

<style scoped>
.adm-dialog {
  width: min(560px, calc(100vw - 24px));
  max-height: calc(100dvh - 32px);
  padding: 0;
  margin: auto;
  border: 1px solid rgba(226, 190, 109, 0.34);
  border-radius: 12px;
  color: #eef2f7;
  font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  background: linear-gradient(180deg, #10223a 0%, #0b1829 100%);
  box-shadow:
    inset 0 1px 0 rgba(255, 243, 196, 0.1),
    0 24px 60px rgba(2, 6, 14, 0.72);
  overflow: auto;
}

.adm-dialog.is-wide {
  width: min(980px, calc(100vw - 24px));
}

.adm-dialog:modal {
  overscroll-behavior: contain;
}

.adm-dialog::backdrop {
  background: rgba(3, 8, 16, 0.78);
  overflow: hidden;
  overscroll-behavior: contain;
}

.adm-dialog-inner {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.adm-dialog-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px;
  border-bottom: 1px solid rgba(226, 190, 109, 0.18);
}

.adm-dialog-title {
  margin: 0;
  font-family: 'Cinzel', Georgia, serif;
  font-size: clamp(1.05rem, 0.95rem + 0.4vw, 1.25rem);
  font-weight: 700;
  letter-spacing: 0.03em;
  color: #eef2f7;
  line-height: 1.25;
  overflow-wrap: anywhere;
}

.adm-dialog-close {
  min-width: 44px;
  min-height: 44px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border: 1px solid rgba(152, 168, 189, 0.22);
  border-radius: 6px;
  background: rgba(8, 19, 34, 0.75);
  color: #98a8bd;
  cursor: pointer;
}

.adm-dialog-close:hover:not(:disabled) {
  color: #eef2f7;
  border-color: rgba(226, 190, 109, 0.48);
}

.adm-dialog-close:focus-visible {
  outline: 2px solid #e2be6d;
  outline-offset: 2px;
}

.adm-dialog-close:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.adm-dialog-body {
  padding: 18px;
  min-width: 0;
  overflow-wrap: anywhere;
}

.adm-dialog-foot {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 18px;
  border-top: 1px solid rgba(152, 168, 189, 0.16);
}
</style>

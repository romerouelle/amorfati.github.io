<template>
  <div class="tts-wrap">
    <div class="tts-top-grid">
      <!-- Live Zoomed Preview -->
      <section class="tts-preview-panel" :aria-label="isEn ? 'Live Tool Trim Preview' : 'Pratinjau Live Tool Trim'">
        <div class="tts-preview-head">
          <span class="tts-panel-title">{{ isEn ? 'Live Canvas Preview' : 'Pratinjau Kanvas Langsung' }}</span>
          <span class="tts-dim-pill">16×16 → 192×192 px</span>
        </div>

        <div class="tts-canvas-stage">
          <canvas
            ref="mainCanvasRef"
            width="192"
            height="192"
            class="tts-canvas pixelated"
            :aria-label="comboSummary"
          />
          <span v-if="renderError" class="tts-error" role="alert">
            {{ renderError }}
          </span>
        </div>

        <!-- Crossbow state selector when Crossbow is active -->
        <div v-if="toolStates.length > 0" class="tts-state-row" role="group" :aria-label="isEn ? 'Crossbow State' : 'Status Crossbow'">
          <button
            v-for="st in toolStates"
            :key="st.id"
            type="button"
            class="tts-chip-btn"
            :class="{ 'is-active': selectedStateId === st.id }"
            @click="selectedStateId = st.id"
          >
            {{ loc(st.label) }}
          </button>
        </div>

        <div class="tts-summary-bar">
          <div class="tts-summary-text" :title="comboSummary">{{ comboSummary }}</div>
          <button type="button" class="tts-copy-btn" @click="copySummary">
            <NavIcon :name="copied ? 'check' : 'copy'" :size="14" />
            <span>{{ copied ? (isEn ? 'Copied' : 'Tersalin') : (isEn ? 'Copy' : 'Salin') }}</span>
          </button>
        </div>
      </section>

      <!-- Paired Smithing Table Preview + Controls -->
      <div class="tts-side-stack">
        <SmithingRecipeCard
          v-if="activeTemplate && activeMaterial && activeTool"
          :template-icon="activeTemplate.icon"
          :template-label="loc(activeTemplate.name)"
          :base-icon="activeToolIcon"
          :base-label="loc(activeTool.name)"
          :material-icon="activeMaterial.icon"
          :material-label="loc(activeMaterial.name)"
          :result-label="comboSummary"
          :title="isEn ? 'Smithing Table Result' : 'Hasil Smithing Table'"
          :badge-label="isEn ? 'Live Preview' : 'Pratinjau Aktif'"
        >
          <template #result>
            <canvas
              ref="slotCanvasRef"
              width="48"
              height="48"
              class="tts-slot-canvas pixelated"
              :aria-label="comboSummary"
            />
          </template>
        </SmithingRecipeCard>

        <!-- Template Picker (4) -->
        <div class="tts-picker-box">
          <div class="tts-picker-head">
            <span class="tts-panel-title">{{ isEn ? '1. Template (4)' : '1. Template (4)' }}</span>
            <span class="tts-picked-val">{{ activeTemplate ? loc(activeTemplate.name) : '' }}</span>
          </div>
          <div class="tts-tpl-grid">
            <button
              v-for="tpl in templates"
              :key="tpl.id"
              type="button"
              class="tts-tpl-btn"
              :class="{ 'is-active': selectedTemplateId === tpl.id }"
              :aria-pressed="selectedTemplateId === tpl.id"
              @click="selectTemplate(tpl.id)"
            >
              <img decoding="async" :src="assetUrl(tpl.icon)" :alt="loc(tpl.name)" width="28" height="28" class="pixelated shrink-0" />
              <span class="tts-tpl-name">{{ shortTemplateName(tpl) }}</span>
            </button>
          </div>
        </div>

        <!-- Material Picker (11) -->
        <div class="tts-picker-box">
          <div class="tts-picker-head">
            <span class="tts-panel-title">{{ isEn ? '2. Trim Material (11)' : '2. Material Trim (11)' }}</span>
            <span class="tts-picked-val">{{ activeMaterial ? loc(activeMaterial.name) : '' }}</span>
          </div>
          <div class="tts-mat-grid">
            <button
              v-for="mat in materials"
              :key="mat.id"
              type="button"
              class="tts-mat-btn"
              :class="{ 'is-active': selectedMaterialId === mat.id }"
              :aria-pressed="selectedMaterialId === mat.id"
              :title="loc(mat.name)"
              @click="selectMaterial(mat.id)"
            >
              <span class="tts-swatch" :style="{ backgroundColor: mat.hex }" aria-hidden="true" />
              <img decoding="async" :src="assetUrl(mat.icon)" :alt="loc(mat.name)" width="22" height="22" class="pixelated shrink-0" />
              <span class="tts-mat-label">{{ shortMatName(mat.id) }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Tool Picker (46) -->
    <div class="tts-picker-box">
      <div class="tts-tool-head">
        <div class="tts-tool-title-wrap">
          <span class="tts-panel-title">
            {{ isEn ? `3. Weapon / Tool (${tools.length})` : `3. Senjata / Perkakas (${tools.length})` }}
          </span>
          <span class="tts-picked-val">{{ activeTool ? loc(activeTool.name) : '' }}</span>
        </div>

        <div class="tts-group-tabs" role="tablist" :aria-label="isEn ? 'Tool categories' : 'Kategori perkakas'">
          <button
            v-for="grp in groupOptions"
            :key="grp.id"
            type="button"
            role="tab"
            :aria-selected="activeGroup === grp.id"
            class="tts-chip-btn"
            :class="{ 'is-active': activeGroup === grp.id }"
            @click="activeGroup = grp.id"
          >
            {{ isEn ? grp.en : grp.idLabel }}
          </button>
        </div>
      </div>

      <div class="tts-tool-grid">
        <button
          v-for="tool in visibleTools"
          :key="tool.id"
          type="button"
          class="tts-tool-btn"
          :class="{ 'is-active': selectedToolId === tool.id }"
          :aria-pressed="selectedToolId === tool.id"
          :title="loc(tool.name)"
          @click="selectTool(tool.id)"
        >
          <img decoding="async" :src="assetUrl(tool.icon)" :alt="loc(tool.name)" width="28" height="28" class="pixelated" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { buildPaletteMap, remapTrimPixels, formatTrimComboSummary } from '~/utils/toolTrimPalette'

type LocalizedText = { id: string; en: string }

interface ToolTemplatePair {
  base: string
  overlay: string
}

interface ToolStateVariant {
  id: string
  label: LocalizedText | string
  icon: string
  templates: Record<string, ToolTemplatePair>
}

interface ToolTrimTemplate {
  id: string
  name: LocalizedText | string
  icon: string
}

interface ToolTrimMaterial {
  id: string
  name: LocalizedText | string
  icon: string
  palettePath: string
  hex: string
}

interface ToolTrimTool {
  id: string
  name: LocalizedText | string
  group: string
  tier: string
  icon: string
  templates: Record<string, ToolTemplatePair>
  states?: ToolStateVariant[]
}

interface SelectionState {
  templateId: string
  materialId: string
  toolId: string
}

const props = defineProps<{
  templates: ToolTrimTemplate[]
  materials: ToolTrimMaterial[]
  tools: ToolTrimTool[]
  keyPalettePath: string
  modelValue?: SelectionState
}>()

const emit = defineEmits<{
  'update:modelValue': [value: SelectionState]
  'update:selection': [value: SelectionState]
}>()

const { isEn } = useI18n()
const { assetUrl } = useAssetUrl()

const selectedTemplateId = ref(props.modelValue?.templateId || props.templates[0]?.id || 'linear')
const selectedMaterialId = ref(props.modelValue?.materialId || props.materials.find((m) => m.id === 'amethyst')?.id || props.materials[0]?.id || 'iron')
const selectedToolId = ref(props.modelValue?.toolId || props.tools.find((t) => t.id === 'diamond_sword')?.id || props.tools[0]?.id || 'diamond_sword')
const selectedStateId = ref('standby')
const activeGroup = ref('all')

const mainCanvasRef = ref<HTMLCanvasElement | null>(null)
const slotCanvasRef = ref<HTMLCanvasElement | null>(null)
const renderError = ref('')
const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | null = null
let renderSeq = 0

const imageCache = new Map<string, HTMLImageElement>()
const pendingLoads = new Map<string, Promise<HTMLImageElement>>()

const groupOptions = [
  { id: 'all', idLabel: 'Semua', en: 'All' },
  { id: 'sword', idLabel: 'Pedang', en: 'Sword' },
  { id: 'pickaxe', idLabel: 'Beliung', en: 'Pickaxe' },
  { id: 'axe', idLabel: 'Kapak', en: 'Axe' },
  { id: 'shovel', idLabel: 'Sekop', en: 'Shovel' },
  { id: 'hoe', idLabel: 'Cangkul', en: 'Hoe' },
  { id: 'spear', idLabel: 'Tombak', en: 'Spear' },
  { id: 'ranged', idLabel: 'Khusus', en: 'Ranged / Special' }
]

function loc(val: LocalizedText | string | undefined): string {
  if (!val) return ''
  if (typeof val === 'string') return val
  return isEn.value ? val.en || val.id : val.id || val.en
}

function shortTemplateName(tpl: ToolTrimTemplate): string {
  return loc(tpl.name).replace(/\s+Tool\s+Trim$/i, '')
}

function shortMatName(id: string): string {
  return id.charAt(0).toUpperCase() + id.slice(1)
}

const activeTemplate = computed(() =>
  props.templates.find((t) => t.id === selectedTemplateId.value) || props.templates[0]
)

const activeMaterial = computed(() =>
  props.materials.find((m) => m.id === selectedMaterialId.value) || props.materials[0]
)

const activeTool = computed(() =>
  props.tools.find((t) => t.id === selectedToolId.value) || props.tools[0]
)

const toolStates = computed<ToolStateVariant[]>(() => activeTool.value?.states || [])

const activeToolState = computed<ToolStateVariant | null>(() => {
  if (!toolStates.value.length) return null
  return toolStates.value.find((s) => s.id === selectedStateId.value) || toolStates.value[0]
})

const activeToolIcon = computed(() =>
  activeToolState.value?.icon || activeTool.value?.icon || ''
)

const visibleTools = computed(() => {
  if (activeGroup.value === 'all') return props.tools
  return props.tools.filter((t) => t.group === activeGroup.value)
})

const comboSummary = computed(() => {
  if (!activeTool.value || !activeTemplate.value || !activeMaterial.value) return ''
  const toolLabel = activeToolState.value && activeToolState.value.id !== 'standby'
    ? `${loc(activeTool.value.name)} (${loc(activeToolState.value.label)})`
    : loc(activeTool.value.name)
  return formatTrimComboSummary(
    toolLabel,
    loc(activeTemplate.value.name),
    loc(activeMaterial.value.name)
  )
})

function emitSelection() {
  const payload: SelectionState = {
    templateId: selectedTemplateId.value,
    materialId: selectedMaterialId.value,
    toolId: selectedToolId.value
  }
  emit('update:modelValue', payload)
  emit('update:selection', payload)
}

function selectTemplate(id: string) {
  selectedTemplateId.value = id
  emitSelection()
}

function selectMaterial(id: string) {
  selectedMaterialId.value = id
  emitSelection()
}

function applyToolId(id: string) {
  selectedToolId.value = id
  const found = props.tools.find((t) => t.id === id)
  if (found?.states?.length) {
    if (!found.states.some((s) => s.id === selectedStateId.value)) {
      selectedStateId.value = found.states[0].id
    }
  } else {
    selectedStateId.value = 'standby'
  }
}

function selectTool(id: string) {
  applyToolId(id)
  emitSelection()
}

function loadImage(rawPath: string): Promise<HTMLImageElement> {
  const resolvedSrc = assetUrl(rawPath)
  const cached = imageCache.get(resolvedSrc)
  if (cached) return Promise.resolve(cached)

  const existing = pendingLoads.get(resolvedSrc)
  if (existing) return existing

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.decoding = 'sync'
    img.onload = () => {
      imageCache.set(resolvedSrc, img)
      pendingLoads.delete(resolvedSrc)
      resolve(img)
    }
    img.onerror = () => {
      pendingLoads.delete(resolvedSrc)
      reject(new Error(`Failed to load ${resolvedSrc}`))
    }
    img.src = resolvedSrc
  })

  pendingLoads.set(resolvedSrc, promise)
  return promise
}

function readImageData(img: HTMLImageElement): ImageData {
  const w = img.naturalWidth || img.width
  const h = img.naturalHeight || img.height
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('Canvas 2D context unavailable')
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(img, 0, 0)
  return ctx.getImageData(0, 0, w, h)
}

async function renderCanvas() {
  if (!import.meta.client) return
  const tpl = activeTemplate.value
  const mat = activeMaterial.value
  const tool = activeTool.value
  if (!tpl || !mat || !tool) return

  const assetPair = (activeToolState.value?.templates || tool.templates)[tpl.id]
  if (!assetPair) return

  const seq = ++renderSeq
  renderError.value = ''

  try {
    const [keyImg, targetImg, baseImg, overlayImg] = await Promise.all([
      loadImage(props.keyPalettePath),
      loadImage(mat.palettePath),
      loadImage(assetPair.base),
      loadImage(assetPair.overlay)
    ])
    if (seq !== renderSeq) return

    const keyData = readImageData(keyImg)
    const targetData = readImageData(targetImg)
    const paletteMap = buildPaletteMap(keyData.data, targetData.data)

    const ow = overlayImg.naturalWidth || overlayImg.width
    const oh = overlayImg.naturalHeight || overlayImg.height
    const overlayData = readImageData(overlayImg)
    const remapped = remapTrimPixels(overlayData.data, paletteMap)

    const scratch = document.createElement('canvas')
    scratch.width = ow
    scratch.height = oh
    const sCtx = scratch.getContext('2d')
    if (!sCtx) return
    sCtx.imageSmoothingEnabled = false
    const outImage = new ImageData(new Uint8ClampedArray(remapped), ow, oh)
    sCtx.putImageData(outImage, 0, 0)

    if (seq !== renderSeq) return

    const targets = [mainCanvasRef.value, slotCanvasRef.value]
    for (const canvas of targets) {
      if (!canvas) continue
      const ctx = canvas.getContext('2d')
      if (!ctx) continue
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(baseImg, 0, 0, canvas.width, canvas.height)
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(scratch, 0, 0, canvas.width, canvas.height)
    }
  } catch (err) {
    if (seq !== renderSeq) return
    renderError.value = isEn.value
      ? 'Could not render trim texture preview.'
      : 'Gagal memuat pratinjau tekstur trim.'
    console.warn('[ToolTrimSimulator]', err)
  }
}

async function copySummary() {
  if (!import.meta.client || !comboSummary.value) return
  try {
    await navigator.clipboard.writeText(comboSummary.value)
    copied.value = true
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copied.value = false
    }, 1800)
  } catch {
    copied.value = false
  }
}

watch(
  () => props.modelValue,
  (next) => {
    if (!next) return
    if (next.templateId && next.templateId !== selectedTemplateId.value) {
      selectedTemplateId.value = next.templateId
    }
    if (next.materialId && next.materialId !== selectedMaterialId.value) {
      selectedMaterialId.value = next.materialId
    }
    if (next.toolId && next.toolId !== selectedToolId.value) {
      applyToolId(next.toolId)
    }
  },
  { deep: true }
)

watch(
  [selectedTemplateId, selectedMaterialId, selectedToolId, selectedStateId, () => props.keyPalettePath],
  () => {
    renderCanvas()
  }
)

onMounted(() => {
  renderCanvas()
})

onBeforeUnmount(() => {
  renderSeq++
  if (copyTimer) clearTimeout(copyTimer)
})
</script>

<style scoped>
.tts-wrap {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  min-width: 0;
  max-width: 100%;
}

.tts-top-grid {
  display: grid;
  grid-template-columns: minmax(0, 320px) minmax(0, 1fr);
  gap: 16px;
  align-items: start;
  min-width: 0;
  max-width: 100%;
}

.tts-side-stack {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px;
  min-width: 0;
  max-width: 100%;
}

.tts-preview-panel,
.tts-picker-box {
  background: #111620;
  border: 1px solid rgba(236, 232, 223, 0.09);
  border-radius: 4px;
  padding: 14px;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
  overflow: hidden;
}

.tts-preview-panel {
  border-left: 3px solid #c9a24b;
}

.tts-preview-head,
.tts-picker-head,
.tts-tool-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}

.tts-tool-title-wrap {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.tts-panel-title {
  font-size: 0.82rem;
  font-weight: 600;
  color: #ece8df;
}

.tts-picked-val {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: #d8b460;
  overflow-wrap: anywhere;
}

.tts-dim-pill {
  font-family: var(--font-mono);
  font-size: 0.67rem;
  color: #a3acba;
  padding: 2px 6px;
  border-radius: 3px;
  background: #090c11;
  border: 1px solid rgba(236, 232, 223, 0.09);
  max-width: 100%;
}

.tts-canvas-stage {
  position: relative;
  min-height: 236px;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
  overflow: hidden;
  border-radius: 4px;
  background-color: #090c11;
  background-image:
    linear-gradient(45deg, rgba(24, 31, 44, 0.65) 25%, transparent 25%),
    linear-gradient(-45deg, rgba(24, 31, 44, 0.65) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, rgba(24, 31, 44, 0.65) 75%),
    linear-gradient(-45deg, transparent 75%, rgba(24, 31, 44, 0.65) 75%);
  background-size: 24px 24px;
  background-position: 0 0, 0 12px, 12px -12px, -12px 0;
  border: 1px solid rgba(201, 162, 75, 0.34);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 18px;
}

.tts-canvas {
  width: min(192px, 100%);
  height: auto;
  aspect-ratio: 1 / 1;
  display: block;
}

.tts-slot-canvas {
  width: 48px;
  height: 48px;
  display: block;
}

.tts-error {
  margin-top: 8px;
  font-size: 0.74rem;
  color: #fca5a5;
  text-align: center;
}

.tts-state-row,
.tts-group-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}

.tts-summary-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
  overflow: hidden;
  padding: 8px 10px;
  border-radius: 4px;
  background: #0d1118;
  border: 1px solid rgba(236, 232, 223, 0.1);
}

.tts-summary-text {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  line-height: 1.35;
  color: #ece8df;
  flex: 1 1 0%;
  min-width: 0;
  overflow-wrap: anywhere;
  white-space: normal;
}

.tts-copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 9px;
  border-radius: 3px;
  border: 1px solid rgba(201, 162, 75, 0.45);
  background: #181f2c;
  color: #d8b460;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.tts-copy-btn:hover {
  background: rgba(201, 162, 75, 0.14);
  border-color: #d8b460;
}

.tts-chip-btn {
  padding: 4px 10px;
  border-radius: 3px;
  border: 1px solid rgba(236, 232, 223, 0.12);
  background: #0d1118;
  color: #a3acba;
  font-size: 0.73rem;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 140ms ease, color 140ms ease, background-color 140ms ease;
}

.tts-chip-btn:hover {
  color: #ece8df;
  border-color: rgba(201, 162, 75, 0.45);
}

.tts-chip-btn.is-active {
  color: #090c11;
  background: #c9a24b;
  border-color: #d8b460;
  font-weight: 600;
}

.tts-tpl-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  min-width: 0;
}

.tts-tpl-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 9px 8px;
  border-radius: 4px;
  background: #0d1118;
  border: 1px solid rgba(236, 232, 223, 0.1);
  color: #a3acba;
  cursor: pointer;
  min-width: 0;
  transition: border-color 140ms ease, background-color 140ms ease, color 140ms ease;
}

.tts-tpl-btn:hover {
  border-color: rgba(201, 162, 75, 0.48);
  color: #ece8df;
}

.tts-tpl-btn.is-active {
  background: #181f2c;
  border-color: #c9a24b;
  color: #d8b460;
  box-shadow: inset 0 0 0 1px rgba(201, 162, 75, 0.25);
}

.tts-tpl-name {
  font-size: 0.78rem;
  font-weight: 600;
}

.tts-mat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(128px, 1fr));
  gap: 7px;
  min-width: 0;
}

.tts-mat-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 6px 8px;
  border-radius: 4px;
  background: #0d1118;
  border: 1px solid rgba(236, 232, 223, 0.1);
  color: #a3acba;
  cursor: pointer;
  min-width: 0;
  transition: border-color 140ms ease, background-color 140ms ease, color 140ms ease;
}

.tts-mat-btn:hover {
  border-color: rgba(201, 162, 75, 0.48);
  color: #ece8df;
}

.tts-mat-btn.is-active {
  background: #181f2c;
  border-color: #c9a24b;
  color: #ece8df;
  box-shadow: inset 0 0 0 1px rgba(201, 162, 75, 0.25);
}

.tts-swatch {
  width: 9px;
  height: 9px;
  border-radius: 2px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  flex-shrink: 0;
}

.tts-mat-label {
  font-size: 0.74rem;
  white-space: nowrap;
}

.tts-tool-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(46px, 1fr));
  gap: 6px;
  min-width: 0;
}

.tts-tool-btn {
  height: 46px;
  border-radius: 4px;
  background: #0d1118;
  border: 1px solid rgba(236, 232, 223, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: border-color 140ms ease, background-color 140ms ease;
}

.tts-tool-btn:hover {
  border-color: rgba(201, 162, 75, 0.48);
  background: #181f2c;
}

.tts-tool-btn.is-active {
  background: #181f2c;
  border-color: #c9a24b;
  box-shadow: inset 0 0 0 1px rgba(201, 162, 75, 0.3);
}

.pixelated {
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

@media (max-width: 900px) {
  .tts-top-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .tts-tpl-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 480px) {
  .tts-mat-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .tts-preview-panel,
  .tts-picker-box {
    padding: 12px;
  }
  .tts-canvas-stage {
    padding: 14px;
    min-height: 204px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .tts-copy-btn,
  .tts-chip-btn,
  .tts-tpl-btn,
  .tts-mat-btn,
  .tts-tool-btn {
    transition: none;
  }
}
</style>

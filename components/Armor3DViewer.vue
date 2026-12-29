<template>
  <div class="viewer-shell">
    <!-- Stage -->
    <div
      ref="stageRef"
      class="viewer-stage"
      :class="{ 'is-dragging': dragging }"
      role="img"
      :aria-label="`Interactive 3D preview of ${entry.displayName}`"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @wheel.prevent="onWheel"
    >
      <div class="stage-grid" aria-hidden="true" />
      <div class="stage-badge">
        <span class="font-mono text-[0.68rem] text-amber-light">3D MODEL</span>
        <span class="text-[0.68rem] text-muted">{{ isEn ? 'Drag to rotate' : 'Seret untuk putar' }}</span>
      </div>

      <ClientOnly>
        <div
          v-if="ready && facesReady"
          class="scene"
          :style="{
            transform: `translateZ(0) scale(${zoom}) rotateX(${pitch}deg) rotateY(${yaw}deg)`
          }"
        >
          <!-- Subtle pedestal ring -->
          <div class="pedestal" :style="{ transform: `translate3d(-72px, ${16 * SCALE}px, -72px) rotateX(90deg)` }" />

          <!-- Inner mannequin silhouette (subtle obsidian figure) -->
          <template v-for="box in mannequinBoxes" :key="box.id">
            <div class="box" :style="boxStyle(box)">
              <div
                v-for="face in BOX_FACES"
                :key="face"
                class="face is-mannequin"
                :style="faceStyle(box.w, box.h, box.d, face)"
              />
            </div>
          </template>

          <!-- Textured Vanilla Armor UV Boxes -->
          <template v-for="box in activeArmorBoxes" :key="box.id">
            <div class="box" :style="boxStyle(box)">
              <div
                v-for="f in box.faces"
                :key="f.name"
                class="face pixelated"
                :style="texturedFaceStyle(box.w, box.h, box.d, f)"
              />
            </div>
          </template>

          <!-- Custom 3D Blockbench Elements (horns, crowns, pauldrons, wings, capes) -->
          <template v-if="showOrnaments">
            <template v-for="el in activeOrnamentBoxes" :key="el.id">
              <div class="box" :style="ornamentTransform(el)">
                <div
                  v-for="f in el.faces"
                  :key="f.name"
                  class="face pixelated"
                  :style="texturedFaceStyle(el.w, el.h, el.d, f)"
                />
              </div>
            </template>
          </template>
        </div>

        <template #fallback>
          <div class="fallback-preview">
            <img
              :src="assetUrl(entry.textures.helmIcon)"
              :alt="entry.displayName"
              width="96"
              height="96"
              class="pixelated"
            />
          </div>
        </template>
      </ClientOnly>

      <div v-if="ready && !facesReady" class="fallback-preview">
        <img
          :src="assetUrl(entry.textures.helmIcon)"
          :alt="entry.displayName"
          width="96"
          height="96"
          class="pixelated"
        />
      </div>
    </div>

    <!-- Camera Presets & Actions -->
    <div class="viewer-controls">
      <div class="ctrl-row">
        <button
          v-for="p in PRESETS"
          :key="p.id"
          type="button"
          class="ctrl-btn"
          :class="{ active: activePreset === p.id }"
          @click="applyPreset(p)"
        >
          {{ isEn ? p.en : p.idLabel }}
        </button>
        <button
          type="button"
          class="ctrl-btn"
          :class="{ active: autoSpin }"
          @click="autoSpin = !autoSpin"
        >
          {{ autoSpin ? (isEn ? 'Spin ON' : 'Putar ON') : (isEn ? 'Spin OFF' : 'Putar OFF') }}
        </button>
        <button type="button" class="ctrl-btn" @click="resetView">
          {{ isEn ? 'Reset' : 'Reset' }}
        </button>
      </div>

      <!-- Slot toggles -->
      <div class="ctrl-row">
        <button type="button" class="ctrl-chip" :class="{ active: showHelm }" @click="showHelm = !showHelm">Helm</button>
        <button type="button" class="ctrl-chip" :class="{ active: showChest }" @click="showChest = !showChest">Chest</button>
        <button type="button" class="ctrl-chip" :class="{ active: showLegs }" @click="showLegs = !showLegs">Legs</button>
        <button type="button" class="ctrl-chip" :class="{ active: showBoots }" @click="showBoots = !showBoots">Boots</button>
        <button type="button" class="ctrl-chip is-gold" :class="{ active: showOrnaments }" @click="showOrnaments = !showOrnaments">
          {{ isEn ? '3D Ornaments' : 'Ornamen 3D' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { isEn } = useI18n()
const { assetUrl } = useAssetUrl()

const props = defineProps<{
  entry: any
}>()

const SCALE = 9 // px per Minecraft pixel
const BOX_FACES = ['front', 'back', 'right', 'left', 'top', 'bottom'] as const

const PRESETS = [
  { id: 'front', idLabel: 'Depan', en: 'Front', yaw: 0, pitch: -4 },
  { id: 'threeq', idLabel: '3/4', en: '3/4', yaw: 32, pitch: -10 },
  { id: 'side', idLabel: 'Samping', en: 'Side', yaw: 90, pitch: -6 },
  { id: 'back', idLabel: 'Belakang', en: 'Back', yaw: 180, pitch: -8 }
]

const yaw = ref(32)
const pitch = ref(-10)
const zoom = ref(1.0)
const autoSpin = ref(true)
const dragging = ref(false)
const activePreset = ref('threeq')

const showHelm = ref(true)
const showChest = ref(true)
const showLegs = ref(true)
const showBoots = ref(true)
const showOrnaments = ref(true)

const ready = ref(false)
const facesReady = ref(false)
const stageRef = ref<HTMLElement | null>(null)

const humanoidImg = ref<HTMLImageElement | null>(null)
const leggingsImg = ref<HTMLImageElement | null>(null)
const bbImg = ref<HTMLImageElement | null>(null)

const faceUrlCache = new Map<string, string>()

let lastX = 0
let lastY = 0
let rafId: number | null = null
let lastTs = 0

function applyPreset(p: (typeof PRESETS)[number]) {
  activePreset.value = p.id
  yaw.value = p.yaw
  pitch.value = p.pitch
  autoSpin.value = false
}

function resetView() {
  yaw.value = 32
  pitch.value = -10
  zoom.value = 1.0
  activePreset.value = 'threeq'
  autoSpin.value = true
}

function onPointerDown(ev: PointerEvent) {
  dragging.value = true
  autoSpin.value = false
  activePreset.value = ''
  lastX = ev.clientX
  lastY = ev.clientY
  ;(ev.currentTarget as HTMLElement)?.setPointerCapture?.(ev.pointerId)
}

function onPointerMove(ev: PointerEvent) {
  if (!dragging.value) return
  const dx = ev.clientX - lastX
  const dy = ev.clientY - lastY
  lastX = ev.clientX
  lastY = ev.clientY
  yaw.value = (yaw.value + dx * 0.65) % 360
  pitch.value = Math.max(-50, Math.min(40, pitch.value - dy * 0.5))
}

function onPointerUp() {
  dragging.value = false
}

function onWheel(ev: WheelEvent) {
  const delta = ev.deltaY > 0 ? -0.08 : 0.08
  zoom.value = Math.max(0.65, Math.min(1.5, Number((zoom.value + delta).toFixed(2))))
}

function loadImg(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = url
  })
}

async function reloadTextures() {
  if (!import.meta.client || !props.entry?.textures) return
  facesReady.value = false
  faceUrlCache.clear()
  const [h, l, b] = await Promise.all([
    loadImg(assetUrl(props.entry.textures.humanoid)),
    loadImg(assetUrl(props.entry.textures.leggings)),
    loadImg(assetUrl(props.entry.textures.bb))
  ])
  humanoidImg.value = h
  leggingsImg.value = l
  bbImg.value = b
  facesReady.value = Boolean(h || l || b)
}

function sliceCanvas(
  img: HTMLImageElement | null,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  mirrorX = false,
  keyTag = ''
): string {
  if (!img || !import.meta.client || sw <= 0 || sh <= 0) return ''
  const key = `${keyTag}:${sx}:${sy}:${sw}:${sh}:${mirrorX ? 1 : 0}`
  const hit = faceUrlCache.get(key)
  if (hit !== undefined) return hit
  const c = document.createElement('canvas')
  const rw = Math.max(1, Math.round(sw))
  const rh = Math.max(1, Math.round(sh))
  c.width = rw
  c.height = rh
  const ctx = c.getContext('2d')
  if (!ctx) return ''
  ctx.imageSmoothingEnabled = false
  if (mirrorX) {
    ctx.translate(rw, 0)
    ctx.scale(-1, 1)
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, rw, rh)
  const url = c.toDataURL('image/png')
  faceUrlCache.set(key, url)
  return url
}

function hasVisibleSlot(slot: string) {
  if (props.entry.kind === 'standalone') {
    const onlySlot = props.entry.pieces?.[0]?.slot
    return onlySlot === slot
  }
  return true
}

const mannequinBoxes = computed(() => [
  { id: 'm-head', x: 0, y: -12, z: 0, w: 8, h: 8, d: 8 },
  { id: 'm-body', x: 0, y: -2, z: 0, w: 8, h: 12, d: 4 },
  { id: 'm-rarm', x: -6, y: -2, z: 0, w: 4, h: 12, d: 4 },
  { id: 'm-larm', x: 6, y: -2, z: 0, w: 4, h: 12, d: 4 },
  { id: 'm-rleg', x: -2, y: 10, z: 0, w: 4, h: 12, d: 4 },
  { id: 'm-lleg', x: 2, y: 10, z: 0, w: 4, h: 12, d: 4 }
])

function buildVanillaBox(
  id: string,
  img: HTMLImageElement | null,
  tag: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  uvFront: [number, number, number, number],
  uvBack: [number, number, number, number],
  uvRight: [number, number, number, number],
  uvLeft: [number, number, number, number],
  uvTop: [number, number, number, number],
  uvBottom: [number, number, number, number],
  mirrorX = false
) {
  if (!img) return null
  const sx = img.naturalWidth / 64
  const sy = img.naturalHeight / 32
  const make = (name: string, uv: [number, number, number, number], flip = mirrorX) => ({
    name,
    url: sliceCanvas(img, uv[0] * sx, uv[1] * sy, uv[2] * sx, uv[3] * sy, flip, tag)
  })
  return {
    id,
    x,
    y,
    z,
    w,
    h,
    d,
    faces: [
      make('front', uvFront),
      make('back', uvBack),
      make('right', mirrorX ? uvLeft : uvRight),
      make('left', mirrorX ? uvRight : uvLeft),
      make('top', uvTop),
      make('bottom', uvBottom)
    ]
  }
}

const activeArmorBoxes = computed(() => {
  if (!facesReady.value) return []
  const hImg = humanoidImg.value
  const lImg = leggingsImg.value
  const out: any[] = []
  const inf = 0.85

  if (showHelm.value && hasVisibleSlot('HELMET') && hImg) {
    out.push(
      buildVanillaBox('a-head', hImg, 'h', 0, -12, 0, 8 + inf, 8 + inf, 8 + inf,
        [8, 8, 8, 8], [24, 8, 8, 8], [0, 8, 8, 8], [16, 8, 8, 8], [8, 0, 8, 8], [16, 0, 8, 8])
    )
  }
  if (showChest.value && hasVisibleSlot('CHESTPLATE') && hImg) {
    out.push(
      buildVanillaBox('a-body', hImg, 'h', 0, -2, 0, 8 + inf, 12 + inf * 0.6, 4 + inf,
        [20, 20, 8, 12], [32, 20, 8, 12], [16, 20, 4, 12], [28, 20, 4, 12], [20, 16, 8, 4], [28, 16, 8, 4]),
      buildVanillaBox('a-rarm', hImg, 'h', -6, -2, 0, 4 + inf, 12 + inf * 0.6, 4 + inf,
        [44, 20, 4, 12], [52, 20, 4, 12], [40, 20, 4, 12], [48, 20, 4, 12], [44, 16, 4, 4], [48, 16, 4, 4], false),
      buildVanillaBox('a-larm', hImg, 'h', 6, -2, 0, 4 + inf, 12 + inf * 0.6, 4 + inf,
        [44, 20, 4, 12], [52, 20, 4, 12], [40, 20, 4, 12], [48, 20, 4, 12], [44, 16, 4, 4], [48, 16, 4, 4], true)
    )
  }
  if (showLegs.value && hasVisibleSlot('LEGGINGS') && lImg) {
    out.push(
      buildVanillaBox('a-waist', lImg, 'l', 0, -2, 0, 8 + 0.45, 12 + 0.25, 4 + 0.45,
        [20, 20, 8, 12], [32, 20, 8, 12], [16, 20, 4, 12], [28, 20, 4, 12], [20, 16, 8, 4], [28, 16, 8, 4]),
      buildVanillaBox('a-rleg-l', lImg, 'l', -2, 10, 0, 4 + 0.45, 12 + 0.25, 4 + 0.45,
        [4, 20, 4, 12], [12, 20, 4, 12], [0, 20, 4, 12], [8, 20, 4, 12], [4, 16, 4, 4], [8, 16, 4, 4], false),
      buildVanillaBox('a-lleg-l', lImg, 'l', 2, 10, 0, 4 + 0.45, 12 + 0.25, 4 + 0.45,
        [4, 20, 4, 12], [12, 20, 4, 12], [0, 20, 4, 12], [8, 20, 4, 12], [4, 16, 4, 4], [8, 16, 4, 4], true)
    )
  }
  if (showBoots.value && hasVisibleSlot('BOOTS') && hImg) {
    out.push(
      buildVanillaBox('a-rboot', hImg, 'h', -2, 10, 0, 4 + inf, 12 + inf * 0.45, 4 + inf,
        [4, 20, 4, 12], [12, 20, 4, 12], [0, 20, 4, 12], [8, 20, 4, 12], [4, 16, 4, 4], [8, 16, 4, 4], false),
      buildVanillaBox('a-lboot', hImg, 'h', 2, 10, 0, 4 + inf, 12 + inf * 0.45, 4 + inf,
        [4, 20, 4, 12], [12, 20, 4, 12], [0, 20, 4, 12], [8, 20, 4, 12], [4, 16, 4, 4], [8, 16, 4, 4], true)
    )
  }
  return out.filter(Boolean)
})

function buildModelElements(model: any, anchorY: number, tag: string) {
  if (!model?.elements || !bbImg.value) return []
  const img = bbImg.value
  const sx = img.naturalWidth / 16
  const sy = img.naturalHeight / 16
  const mapDir: Record<string, string> = {
    north: 'front',
    south: 'back',
    west: 'right',
    east: 'left',
    up: 'top',
    down: 'bottom'
  }
  return model.elements.map((el: any, idx: number) => {
    const [x1, y1, z1] = el.from
    const [x2, y2, z2] = el.to
    const w = Math.max(0.2, x2 - x1)
    const h = Math.max(0.2, y2 - y1)
    const d = Math.max(0.2, z2 - z1)
    const cx = (x1 + x2) / 2 - 8
    const cy = -((y1 + y2) / 2 - 8) + anchorY
    const cz = -((z1 + z2) / 2 - 8)
    const rot = el.rotation || null
    let rOriginX = 0
    let rOriginY = 0
    let rOriginZ = 0
    if (rot?.origin) {
      rOriginX = (rot.origin[0] - 8 - cx) * SCALE
      rOriginY = (-(rot.origin[1] - 8) + anchorY - cy) * SCALE
      rOriginZ = (-(rot.origin[2] - 8) - cz) * SCALE
    }
    const faces = Object.entries(el.faces || {}).map(([mcDir, fData]: [string, any]) => {
      const [u1, v1, u2, v2] = fData.uv || [0, 0, 1, 1]
      return {
        name: mapDir[mcDir] || 'front',
        url: sliceCanvas(img, u1 * sx, v1 * sy, Math.max(0.5, u2 - u1) * sx, Math.max(0.5, v2 - v1) * sy, false, `${tag}-${idx}`)
      }
    })
    return {
      id: `${tag}-${idx}`,
      cx,
      cy,
      cz,
      w,
      h,
      d,
      rot,
      rOriginX,
      rOriginY,
      rOriginZ,
      faces
    }
  })
}

const activeOrnamentBoxes = computed(() => {
  if (!facesReady.value || !bbImg.value) return []
  const list: any[] = []
  if (showHelm.value && hasVisibleSlot('HELMET') && props.entry.models3d?.helm) {
    // Skip duplicate outer skull cube (index 0) when humanoid helm already renders cleanly
    const helmEls = buildModelElements(props.entry.models3d.helm, -12, `${props.entry.id}-mh`)
    list.push(...helmEls.slice(helmEls.length > 1 ? 1 : 0))
  }
  if (showChest.value && hasVisibleSlot('CHESTPLATE') && props.entry.models3d?.torso) {
    list.push(...buildModelElements(props.entry.models3d.torso, -2, `${props.entry.id}-mt`))
  }
  return list
})

function boxStyle(b: { x: number; y: number; z: number; w: number; h: number; d: number }) {
  return {
    width: `${b.w * SCALE}px`,
    height: `${b.h * SCALE}px`,
    transform: `translate3d(${(b.x - b.w / 2) * SCALE}px, ${(b.y - b.h / 2) * SCALE}px, ${b.z * SCALE}px)`
  }
}

function ornamentTransform(el: any) {
  let rotStr = ''
  if (el.rot?.angle) {
    const a = el.rot.angle
    if (el.rot.axis === 'x') rotStr = `rotateX(${a}deg)`
    else if (el.rot.axis === 'y') rotStr = `rotateY(${a}deg)`
    else if (el.rot.axis === 'z') rotStr = `rotateZ(${-a}deg)`
  }
  const base = `translate3d(${(el.cx - el.w / 2) * SCALE}px, ${(el.cy - el.h / 2) * SCALE}px, ${el.cz * SCALE}px)`
  const style: Record<string, string> = {
    width: `${el.w * SCALE}px`,
    height: `${el.h * SCALE}px`,
    transform: rotStr ? `${base} ${rotStr}` : base
  }
  if (rotStr) {
    style.transformOrigin = `${el.w * SCALE / 2 + el.rOriginX}px ${el.h * SCALE / 2 + el.rOriginY}px ${el.rOriginZ}px`
  }
  return style
}

function faceStyle(w: number, h: number, d: number, face: string) {
  const pw = w * SCALE
  const ph = h * SCALE
  const pd = d * SCALE
  switch (face) {
    case 'front': return { width: `${pw}px`, height: `${ph}px`, transform: `translateZ(${pd / 2}px)` }
    case 'back': return { width: `${pw}px`, height: `${ph}px`, transform: `rotateY(180deg) translateZ(${pd / 2}px)` }
    case 'right': return { width: `${pd}px`, height: `${ph}px`, left: `${(pw - pd) / 2}px`, transform: `rotateY(-90deg) translateZ(${pw / 2}px)` }
    case 'left': return { width: `${pd}px`, height: `${ph}px`, left: `${(pw - pd) / 2}px`, transform: `rotateY(90deg) translateZ(${pw / 2}px)` }
    case 'top': return { width: `${pw}px`, height: `${pd}px`, top: `${(ph - pd) / 2}px`, transform: `rotateX(90deg) translateZ(${ph / 2}px)` }
    case 'bottom': return { width: `${pw}px`, height: `${pd}px`, top: `${(ph - pd) / 2}px`, transform: `rotateX(-90deg) translateZ(${ph / 2}px)` }
  }
  return {}
}

function texturedFaceStyle(w: number, h: number, d: number, f: { name: string; url: string }) {
  const base = faceStyle(w, h, d, f.name)
  return {
    ...base,
    backgroundImage: f.url ? `url(${f.url})` : 'none',
    backgroundSize: '100% 100%',
    backgroundRepeat: 'no-repeat'
  }
}

function tick(ts: number) {
  if (!lastTs) lastTs = ts
  const dt = Math.min(64, ts - lastTs)
  lastTs = ts
  if (autoSpin.value && !dragging.value) {
    yaw.value = (yaw.value + dt * 0.025) % 360
  }
  rafId = requestAnimationFrame(tick)
}

watch(() => props.entry?.id, () => {
  showHelm.value = true
  showChest.value = true
  showLegs.value = true
  showBoots.value = true
  showOrnaments.value = true
  reloadTextures()
})

onMounted(() => {
  ready.value = true
  reloadTextures()
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    rafId = requestAnimationFrame(tick)
  } else {
    autoSpin.value = false
  }
})

onBeforeUnmount(() => {
  if (rafId !== null) cancelAnimationFrame(rafId)
})
</script>

<style scoped>
.viewer-shell {
  display: grid;
  gap: 10px;
}
.viewer-stage {
  position: relative;
  height: 410px;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid rgba(212, 175, 55, 0.34);
  background:
    radial-gradient(circle at 50% 42%, rgba(85, 199, 217, 0.14), rgba(7, 13, 23, 0.96) 66%),
    #060b14;
  display: flex;
  align-items: center;
  justify-content: center;
  perspective: 980px;
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.viewer-stage.is-dragging {
  cursor: grabbing;
}
.stage-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(212, 175, 55, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(212, 175, 55, 0.05) 1px, transparent 1px);
  background-size: 32px 32px;
  pointer-events: none;
}
.stage-badge {
  position: absolute;
  top: 10px;
  left: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 9px;
  border-radius: 3px;
  background: rgba(7, 13, 23, 0.78);
  border: 1px solid rgba(212, 175, 55, 0.25);
  pointer-events: none;
  z-index: 5;
}
.scene {
  position: relative;
  width: 0;
  height: 0;
  transform-style: preserve-3d;
  transition: transform 60ms linear;
}
.pedestal {
  position: absolute;
  width: 144px;
  height: 144px;
  border-radius: 50%;
  border: 2px solid rgba(212, 175, 55, 0.35);
  background: radial-gradient(circle, rgba(212, 175, 55, 0.14), rgba(85, 199, 217, 0.05) 55%, transparent 72%);
  pointer-events: none;
}
.box {
  position: absolute;
  transform-style: preserve-3d;
}
.face {
  position: absolute;
  top: 0;
  left: 0;
  backface-visibility: visible;
}
.face.is-mannequin {
  background: rgba(24, 34, 52, 0.88);
  border: 1px solid rgba(114, 184, 204, 0.12);
}
.fallback-preview {
  display: flex;
  align-items: center;
  justify-content: center;
}
.viewer-controls {
  display: grid;
  gap: 7px;
}
.ctrl-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.ctrl-btn,
.ctrl-chip {
  appearance: none;
  min-height: 34px;
  padding: 0 11px;
  border-radius: 3px;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  color: var(--text-secondary);
  background: rgba(12, 20, 34, 0.9);
  border: 1px solid rgba(212, 175, 55, 0.22);
  transition: border-color 140ms var(--ease-tide), color 140ms var(--ease-tide), background-color 140ms var(--ease-tide);
}
.ctrl-btn:hover,
.ctrl-chip:hover {
  color: var(--text-primary);
  border-color: var(--gold-light);
}
.ctrl-btn.active,
.ctrl-chip.active {
  color: #070d17;
  background: var(--gold-primary);
  border-color: var(--gold-light);
}
.ctrl-chip.is-gold.active {
  background: #55c7d9;
  border-color: #7dd3fc;
  color: #070d17;
}
.pixelated {
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}
</style>

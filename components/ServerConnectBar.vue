<template>
  <section
    class="connect-plaque chronicle-panel chronicle-panel-ornate"
    :aria-label="t('home.ipAria')"
  >
    <div class="connect-cell">
      <div class="min-w-0">
        <div class="connect-label">{{ t('home.javaLabel') }}</div>
        <div class="connect-value">amorfati.raznar.net</div>
      </div>
      <button
        type="button"
        class="copy-btn"
        :class="{ 'is-copied': copiedSide === 'java' }"
        @click="copyIp('java', 'amorfati.raznar.net', 'toast.javaCopied')"
      >
        {{ copiedSide === 'java' ? (isEn ? 'Copied' : 'Tersalin') : t('common.copy') }}
      </button>
    </div>

    <div class="connect-cell connect-divider">
      <div class="min-w-0">
        <div class="connect-label">{{ t('home.bedrockLabel') }}</div>
        <div class="connect-value">{{ t('home.bedrockVal') }}</div>
      </div>
      <button
        type="button"
        class="copy-btn"
        :class="{ 'is-copied': copiedSide === 'bedrock' }"
        @click="copyIp('bedrock', 'amorfati.raznar.net:19132', 'toast.bedrockCopied')"
      >
        {{ copiedSide === 'bedrock' ? (isEn ? 'Copied' : 'Tersalin') : t('common.copy') }}
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
const { t, isEn } = useI18n()
const { copyByKey } = useToast()
const copiedSide = ref<'java' | 'bedrock' | null>(null)
let timer: ReturnType<typeof setTimeout> | null = null

async function copyIp(side: 'java' | 'bedrock', addr: string, key: string) {
  await copyByKey(addr, key)
  copiedSide.value = side
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    copiedSide.value = null
  }, 1400)
}
</script>

<style scoped>
.connect-plaque {
  width: min(920px, 100%);
  margin: 26px auto 0;
  position: relative;
  z-index: 10;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  text-align: left;
  background: rgba(8, 15, 26, 0.92);
  backdrop-filter: blur(10px);
}
.connect-cell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 20px;
}
.connect-divider {
  border-left: 1px solid rgba(212, 175, 55, 0.16);
}
.connect-label {
  font-size: 0.76rem;
  color: var(--text-muted);
  margin-bottom: 3px;
}
.connect-value {
  font-family: var(--font-mono);
  font-size: clamp(0.8rem, 0.72rem + 0.45vw, 0.95rem);
  font-weight: 500;
  color: var(--text-primary);
  overflow-wrap: anywhere;
}
.copy-btn {
  min-height: 38px;
  padding: 0 14px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.36);
  background: rgba(19, 34, 56, 0.85);
  color: var(--gold-light);
  font-size: 0.8rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 150ms var(--ease-tide), background-color 150ms var(--ease-tide), color 150ms var(--ease-tide);
}
.copy-btn:hover {
  border-color: var(--gold-bright);
  background: rgba(212, 175, 55, 0.16);
}
.copy-btn.is-copied {
  border-color: #4ADE80;
  color: #4ADE80;
  background: rgba(74, 222, 128, 0.1);
}

@media (max-width: 820px) {
  .connect-plaque {
    grid-template-columns: 1fr;
    margin-top: 20px;
  }
  .connect-divider {
    border-left: 0;
    border-top: 1px solid rgba(212, 175, 55, 0.16);
  }
  .copy-btn {
    min-height: 44px;
    padding: 0 16px;
  }
}
</style>

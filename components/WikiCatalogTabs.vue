<template>
  <nav
    class="flex flex-wrap items-center gap-2 p-1.5 rounded-[4px] border border-[rgba(212,175,55,0.22)] bg-[rgba(7,13,23,0.78)]"
    :aria-label="ariaLabel"
  >
    <NuxtLink
      v-for="tab in tabs"
      :key="tab.to"
      :to="tab.to"
      class="wct-pill"
      :class="{ 'is-active': isActive(tab.to) }"
      :aria-current="isActive(tab.to) ? 'page' : undefined"
    >
      <span class="wct-code">{{ tab.code }}</span>
      <span>{{ t(tab.labelKey) }}</span>
    </NuxtLink>
  </nav>
</template>

<script setup lang="ts">
import { CATALOG_TAB_GROUPS } from '~/utils/wikiChapters'

const props = defineProps<{
  group: 'dungeons-datapacks' | 'equipment'
}>()

const route = useRoute()
const { t, isEn } = useI18n()

const tabs = computed(() => CATALOG_TAB_GROUPS[props.group])

const ariaLabel = computed(() => {
  if (props.group === 'dungeons-datapacks') {
    return isEn.value ? 'Dungeons and Datapacks navigation' : 'Navigasi Dungeon dan Datapack'
  }
  return isEn.value ? 'Equipment and Recipes navigation' : 'Navigasi Equipment dan Resep'
})

function isActive(targetPath: string) {
  const cur = (route.path || '').replace(/\/+$/, '') || '/'
  const tgt = targetPath.replace(/\/+$/, '') || '/'
  return cur === tgt
}
</script>

<style scoped>
.wct-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 9px 18px;
  border-radius: 6px;
  border: 1.5px solid color-mix(in srgb, var(--gold-primary) 26%, rgba(5, 8, 15, 0.92));
  background: var(--bg-raised);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    inset 0 -3px 0 rgba(0, 0, 0, 0.46),
    0 4px 12px rgba(2, 6, 14, 0.42);
  color: var(--text-primary);
  font-family: var(--font-sans);
  font-size: 0.86rem;
  font-weight: 600;
  text-decoration: none;
  transition: filter 150ms var(--ease-tide), border-color 150ms var(--ease-tide), background-color 150ms var(--ease-tide), color 150ms var(--ease-tide), transform 90ms var(--ease-tide), box-shadow 120ms var(--ease-tide);
}
.wct-pill:hover {
  filter: brightness(1.08);
  border-color: color-mix(in srgb, var(--gold-light) 55%, rgba(5, 8, 15, 0.9));
  color: var(--gold-bright);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.2),
    inset 0 -3px 0 rgba(0, 0, 0, 0.48),
    0 6px 18px rgba(2, 6, 14, 0.5);
}
.wct-pill:active {
  transform: translateY(2px);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.1),
    inset 0 -1px 0 rgba(0, 0, 0, 0.48),
    0 1px 4px rgba(2, 6, 14, 0.4);
}
.wct-pill:focus-visible {
  outline: 2px solid var(--gold-light);
  outline-offset: 2px;
}
.wct-pill.is-active {
  background: linear-gradient(180deg, rgba(212, 175, 55, 0.22), rgba(212, 175, 55, 0.1)), var(--bg-raised);
  border-color: var(--gold-light);
  color: var(--gold-bright);
  box-shadow:
    inset 0 1px 0 rgba(255, 243, 196, 0.24),
    inset 0 -3px 0 rgba(0, 0, 0, 0.48),
    0 5px 16px rgba(2, 6, 14, 0.48);
}
.wct-code {
  font-family: var(--font-mono);
  font-size: 0.69rem;
  letter-spacing: 0.08em;
  opacity: 0.9;
}
@media (prefers-reduced-motion: reduce) {
  .wct-pill {
    transition: none;
  }
  .wct-pill:hover,
  .wct-pill:active {
    transform: none;
  }
}
</style>

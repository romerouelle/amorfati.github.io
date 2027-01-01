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
  min-height: 40px;
  padding: 6px 14px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.2);
  background: rgba(10, 18, 30, 0.72);
  color: var(--text-secondary);
  font-size: 0.83rem;
  font-weight: 600;
  text-decoration: none;
  transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1), border-color 180ms cubic-bezier(0.22, 1, 0.36, 1), color 180ms cubic-bezier(0.22, 1, 0.36, 1), transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
}
.wct-pill:hover {
  border-color: var(--gold-light);
  color: var(--text-primary);
  transform: translateY(-1px);
}
.wct-pill:active {
  transform: scale(0.985);
}
.wct-pill:focus-visible {
  outline: 2px solid var(--gold-light);
  outline-offset: 2px;
}
.wct-pill.is-active {
  background: rgba(212, 175, 55, 0.18);
  border-color: var(--gold-primary);
  color: var(--gold-light);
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

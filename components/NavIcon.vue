<template>
  <svg
    class="nav-icon"
    :class="`nav-icon--${name}`"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path v-if="name === 'chevron-left'" d="m15 18-6-6 6-6" />
    <path v-else-if="name === 'chevron-right'" d="m9 18 6-6-6-6" />
    <template v-else-if="name === 'arrow-right'">
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </template>
    <template v-else-if="name === 'external'">
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </template>
  </svg>
</template>

<script setup lang="ts">
export type NavIconName = 'chevron-left' | 'chevron-right' | 'arrow-right' | 'external'

withDefaults(
  defineProps<{
    name: NavIconName
    size?: number
    strokeWidth?: number
  }>(),
  {
    size: 16,
    strokeWidth: 2
  }
)
</script>

<style scoped>
.nav-icon {
  display: inline-block;
  flex-shrink: 0;
  vertical-align: middle;
  transition: transform 200ms var(--ease-tide);
}
@media (prefers-reduced-motion: reduce) {
  .nav-icon {
    transition: none;
  }
}
</style>

<template>
  <div class="medallion-frame">
    <img
      v-if="src"
      :src="src"
      :alt="alt"
      :width="size"
      :height="size"
      class="mc-pixel object-contain"
      loading="lazy"
      decoding="async"
    />
    <slot v-else />
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    src?: string
    alt?: string
    size?: number
  }>(),
  {
    src: '',
    alt: '',
    size: 24
  }
)
</script>

<style scoped>
.medallion-frame {
  display: inline-grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 9999px;
  border: 1px solid rgba(212, 175, 55, 0.48);
  box-shadow: inset 0 0 0 2px rgba(7, 13, 23, 0.9);
  background: radial-gradient(circle at 35% 28%, rgba(29, 58, 79, 0.72), #070D17 85%);
  color: var(--gold-light);
  flex-shrink: 0;
}
</style>

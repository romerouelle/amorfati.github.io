<template>
  <component
    :is="tag"
    class="chronicle-panel"
    :class="[
      ornate ? 'chronicle-panel-ornate' : '',
      accentLeft ? 'border-l-[3px] border-l-amber-gold' : '',
      paddingClass
    ]"
  >
    <slot />
  </component>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    tag?: string
    ornate?: boolean
    accentLeft?: boolean
    paddingClass?: string
  }>(),
  {
    tag: 'div',
    ornate: false,
    accentLeft: false,
    paddingClass: 'p-6'
  }
)
</script>

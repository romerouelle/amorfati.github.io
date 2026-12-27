<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup lang="ts">
const { initLang } = useI18n()

onMounted(() => {
  initLang()
})
</script>

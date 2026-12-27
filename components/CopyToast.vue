<template>
  <Transition name="toast-pop">
    <div
      v-if="visible"
      class="toast-bar"
      role="status"
      aria-live="polite"
    >
      <span class="toast-diamond" aria-hidden="true" />
      <span>{{ message }}</span>
    </div>
  </Transition>
</template>

<script setup lang="ts">
const { message, visible } = useToast()
</script>

<style scoped>
.toast-bar {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 100;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 11px 18px;
  border-radius: 3px;
  border: 1px solid rgba(212, 175, 55, 0.45);
  background: rgba(8, 15, 26, 0.96);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
  color: var(--text-primary);
  font-size: 0.86rem;
  font-weight: 500;
}
.toast-diamond {
  width: 6px;
  height: 6px;
  transform: rotate(45deg);
  background: var(--gold-light);
  flex-shrink: 0;
}
.toast-pop-enter-active,
.toast-pop-leave-active {
  transition: opacity 180ms var(--ease-tide), transform 180ms var(--ease-tide);
}
.toast-pop-enter-from,
.toast-pop-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>

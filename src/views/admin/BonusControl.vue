<template>
  <!-- One bonus per player per league: give it, or take it back -->
  <button v-if="!bonus" type="button" :disabled="busy" @click="$emit('give')"
    class="rounded-lg border-2 border-dashed border-sky-line px-3 py-1 text-xs font-extrabold text-ink-soft transition-colors hover:border-green-500 hover:text-green-700 disabled:opacity-50">
    ＋ بونص
  </button>
  <button v-else type="button" class="remove" :disabled="busy" :title="bonus.note || 'شيل البونص'" @click="$emit('change', bonus, 0)">
    <svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
    بونص
  </button>
</template>
<script setup>
defineProps({ bonus: Object, busy: Boolean });
// change(bonus, 0): remove the bonus (the page asks first)
defineEmits(['give', 'change']);
</script>
<style scoped>
/* Has a bonus: one red button that takes it back */
.remove {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  border: 2px solid #dc2626;
  border-radius: 0.5rem;
  background: #dc2626;
  padding: 0.2rem 0.75rem;
  font-size: 0.75rem;
  font-weight: 800;
  color: #fff;
  transition: background 0.15s, border-color 0.15s;
}
.remove:hover:not(:disabled) {
  background: #b91c1c;
  border-color: #b91c1c;
}
.remove:disabled {
  opacity: 0.5;
}
</style>

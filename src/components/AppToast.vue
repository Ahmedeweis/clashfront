<template>
  <transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="translate-y-2 opacity-0"
    leave-active-class="transition duration-150 ease-in"
    leave-to-class="translate-y-2 opacity-0"
  >
    <div v-if="message" role="status" aria-live="polite"
      class="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-black px-4 py-2.5 text-sm font-semibold text-white shadow-lg">
      {{ message }}
    </div>
  </transition>
</template>

<script setup>
import { useToast } from '../composables/useToast';

const message = useToast();
</script>

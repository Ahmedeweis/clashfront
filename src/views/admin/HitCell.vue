<template>
  <!-- Defense: fewer stars conceded is better, so its colors are the other way round -->
  <span v-if="hit" class="hit" :class="`s${kind === 'def' ? 3 - (hit.stars ?? 0) : hit.stars ?? 0}`" :title="title">
    {{ hit.stars }}★<small>{{ Math.round(hit.pct ?? 0) }}%</small>
  </span>
  <span v-else class="hit none" :title="kind === 'def' ? 'محدش هاجمه' : 'مهاجمش'">—</span>
</template>
<script setup>
import { computed } from 'vue';

// One attack or defense of a war: { stars, pct, th } or null
const props = defineProps({ hit: { type: Object, default: null }, kind: { type: String, default: 'atk' } });
const title = computed(() => {
  const h = props.hit;
  const who = props.kind === 'def' ? 'اتهاجم' : 'هجوم';
  return `${who}: ${h.stars} نجوم ${h.pct}%${h.th ? ` · TH${h.th}` : ''}`;
});
</script>
<style scoped>
.hit {
  display: inline-flex;
  min-width: 3.6rem;
  align-items: baseline;
  justify-content: center;
  gap: 0.15rem;
  border-radius: 0.4rem;
  padding: 0.15rem 0.4rem;
  font-size: 0.86rem;
  font-weight: 800;
  white-space: nowrap;
}
.hit small {
  font-size: 0.72rem;
  font-weight: 700;
  opacity: 0.8;
}
.s3 { background: #dcfce7; color: #166534; }
.s2 { background: #fef3c7; color: #92400e; }
.s1 { background: #ffedd5; color: #9a3412; }
.s0 { background: #fee2e2; color: #991b1b; }
.none { color: #94a3b8; }
</style>

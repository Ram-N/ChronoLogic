<template>
  <div class="flex items-center gap-4 text-sm">
    <div class="text-center">
      <span class="text-ink-700 font-bold">{{ score }}</span>
      <span class="text-ink-300 ml-1">pts</span>
    </div>
    <div v-if="streak > 0" class="text-accent-copper font-medium">
      {{ streak }}x
    </div>
    <div class="text-ink-300">
      R{{ round }}
    </div>
  </div>
</template>

<script setup>
defineProps({
  score: { type: Number, default: 0 },
  streak: { type: Number, default: 0 },
  round: { type: Number, default: 1 },
})
</script>

<template>
  <div class="w-full max-w-sm space-y-2">
    <button
      v-for="(range, index) in ranges"
      :key="index"
      @click="$emit('select', index)"
      class="w-full bg-white/70 hover:bg-white/90 active:scale-[0.98] text-ink-700
             rounded-xl px-4 py-3 text-center shadow-sm hover:shadow-md transition-all touch-target"
    >
      <span class="font-medium text-sm">{{ formatYear(range[0]) }}–{{ formatYear(range[1]) }}</span>
    </button>
  </div>
</template>

<script setup>
defineProps({
  ranges: { type: Array, required: true },
})

defineEmits(['select'])

function formatYear(year) {
  if (year < 0) return `${Math.abs(year)} BCE`
  return `${year}`
}
</script>

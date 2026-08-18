<template>
  <div class="w-full max-w-sm space-y-2">
    <button
      v-for="bucketIndex in visibleBuckets"
      :key="bucketIndex"
      @click="$emit('select', bucketIndex)"
      class="w-full bg-white/70 hover:bg-white/90 active:scale-[0.98] text-ink-700
             rounded-xl px-4 py-3 text-sm font-medium transition-all touch-target
             text-left shadow-sm hover:shadow-md"
    >
      {{ BUCKETS[bucketIndex].label }}
    </button>
  </div>
</template>

<script setup>
import { BUCKETS } from '@/utils/scoring'

defineProps({
  visibleBuckets: {
    type: Array,
    required: true,
  },
})

defineEmits(['select'])
</script>

<template>
  <div class="w-full max-w-sm space-y-2">
    <button
      v-for="(bucket, index) in BUCKETS"
      :key="index"
      @click="$emit('select', index)"
      class="w-full bg-white/70 hover:bg-white/90 active:scale-[0.98] text-ink-700
             rounded-xl px-4 py-3 text-sm font-medium transition-all touch-target
             text-left shadow-sm hover:shadow-md"
    >
      {{ bucket.label }}
    </button>
  </div>
</template>

<script setup>
import { BUCKETS } from '@/utils/scoring'

defineEmits(['select'])
</script>

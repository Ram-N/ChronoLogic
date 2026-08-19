<template>
  <div class="w-full max-w-lg flex flex-col items-center">
    <p class="text-ink-300 text-sm mb-6">Which 2 people were alive at the same time?</p>
    <PairSelector :people="roundData.people" @answer="$emit('answer', $event)" />
  </div>
</template>

<script setup>
import PairSelector from '@/components/game/PairSelector.vue'

defineProps({
  roundData: { type: Object, required: true },
})

defineEmits(['answer'])
</script>

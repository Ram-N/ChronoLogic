<template>
  <div class="w-full max-w-lg flex flex-col items-center">
    <p class="text-ink-300 text-sm mb-6">Which pair of people had overlapping lifetimes?</p>

    <div class="w-full max-w-sm space-y-2">
      <PairOptionButton
        v-for="(pair, index) in roundData.pairs"
        :key="index"
        :person-a="pair[0]"
        :person-b="pair[1]"
        @select="$emit('answer', index)"
      />
    </div>
  </div>
</template>

<script setup>
import PairOptionButton from '@/components/game/PairOptionButton.vue'

defineProps({
  roundData: { type: Object, required: true },
})

defineEmits(['answer'])
</script>

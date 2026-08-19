<template>
  <div class="w-full max-w-lg flex flex-col items-center">
    <p class="text-ink-300 text-sm mb-6">How far apart did they live?</p>

    <div class="flex flex-col sm:flex-row gap-4 mb-8 w-full">
      <PersonCard :person="roundData.personA" />
      <div class="flex items-center justify-center">
        <span class="text-ink-300 text-2xl font-serif">vs</span>
      </div>
      <PersonCard :person="roundData.personB" />
    </div>

    <AnswerButtons :visibleBuckets="roundData.visibleBuckets" @select="$emit('answer', $event)" />
  </div>
</template>

<script setup>
import PersonCard from '@/components/game/PersonCard.vue'
import AnswerButtons from '@/components/game/AnswerButtons.vue'

defineProps({
  roundData: { type: Object, required: true },
})

defineEmits(['answer'])
</script>

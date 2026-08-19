<template>
  <div class="w-full max-w-2xl space-y-6">
    <!-- Score feedback -->
    <div class="text-center">
      <p class="text-2xl font-bold" :class="score.exact ? 'text-accent-teal' : 'text-red-500'">
        {{ score.exact ? 'Correct!' : 'Not quite' }}
      </p>
      <p class="text-ink-300 text-sm mt-1">
        +{{ score.total }} points
        <span v-if="streak > 1" class="text-accent-copper">
          ({{ streak }}x streak!)
        </span>
      </p>
    </div>

    <!-- Show correct pair -->
    <div class="text-center text-sm text-ink-500">
      <span class="text-accent-teal font-medium">{{ roundData.correctPeople[0].name }}</span>
      and
      <span class="text-accent-teal font-medium">{{ roundData.correctPeople[1].name }}</span>
      were alive at the same time
    </div>

    <!-- Timeline of all people -->
    <MultiPersonTimeline :people="roundData.people" />

    <!-- Bios of correct pair -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <BiographyCard :person="roundData.correctPeople[0]" side="a" />
      <BiographyCard :person="roundData.correctPeople[1]" side="b" />
    </div>
  </div>
</template>

<script setup>
import MultiPersonTimeline from '@/components/game/MultiPersonTimeline.vue'
import BiographyCard from '@/components/game/BiographyCard.vue'

defineProps({
  roundData: { type: Object, required: true },
  playerAnswer: { required: true },
  score: { type: Object, required: true },
  streak: { type: Number, default: 0 },
})
</script>

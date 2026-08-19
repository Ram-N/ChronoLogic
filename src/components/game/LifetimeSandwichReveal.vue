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

    <!-- Show correct answer -->
    <div class="text-center text-sm text-ink-500">
      <span class="text-accent-teal font-medium">{{ roundData.correctPerson.name }}</span>
      lived between {{ roundData.earlier.name }} and {{ roundData.later.name }}
    </div>

    <!-- Timeline: all three -->
    <MultiPersonTimeline
      :people="[roundData.earlier, roundData.correctPerson, roundData.later]"
      :highlights="{ correct: 1 }"
    />

    <!-- Bios -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <BiographyCard :person="roundData.earlier" side="a" />
      <BiographyCard :person="roundData.correctPerson" side="b" />
      <BiographyCard :person="roundData.later" side="a" />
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

<template>
  <div class="w-full max-w-2xl space-y-6">
    <!-- Score feedback -->
    <div class="text-center">
      <p class="text-2xl font-bold" :class="feedbackColor">
        {{ feedbackText }}
      </p>
      <p class="text-ink-300 text-sm mt-1">
        +{{ score.total }} points
        <span v-if="streak > 1" class="text-accent-copper">
          ({{ streak }}x streak!)
        </span>
      </p>
      <!-- Show correct answer when player was wrong -->
      <div v-if="score.distance > 0" class="mt-3 text-sm">
        <p class="text-ink-300">
          You said: <span class="text-ink-500 font-medium">{{ BUCKETS[playerAnswer].label }}</span>
        </p>
        <p class="text-ink-300">
          Answer: <span class="text-accent-teal font-medium">{{ BUCKETS[roundData.correctBucket].label }}</span>
        </p>
      </div>
    </div>

    <!-- Timeline -->
    <TimelineVisualization
      :person-a="roundData.personA"
      :person-b="roundData.personB"
    />

    <!-- Bios -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <BiographyCard :person="roundData.personA" side="a" />
      <BiographyCard :person="roundData.personB" side="b" />
    </div>

    <!-- Connection -->
    <ConnectionCard
      :person-a="roundData.personA"
      :person-b="roundData.personB"
      :time-gap="roundData.gap"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { BUCKETS } from '@/utils/scoring'
import TimelineVisualization from '@/components/game/TimelineVisualization.vue'
import BiographyCard from '@/components/game/BiographyCard.vue'
import ConnectionCard from '@/components/game/ConnectionCard.vue'

const props = defineProps({
  roundData: { type: Object, required: true },
  playerAnswer: { required: true },
  score: { type: Object, required: true },
  streak: { type: Number, default: 0 },
})

const feedbackText = computed(() => {
  const d = props.score.distance
  if (d === 0) return 'Exact!'
  if (d === 1) return 'Close!'
  if (d === 2) return 'Not bad'
  return 'Not quite'
})

const feedbackColor = computed(() => {
  const d = props.score.distance
  if (d === 0) return 'text-accent-teal'
  if (d === 1) return 'text-accent-copper'
  if (d === 2) return 'text-ink-500'
  return 'text-red-500'
})
</script>

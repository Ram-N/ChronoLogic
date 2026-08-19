<template>
  <div class="w-full max-w-2xl space-y-6">
    <!-- Score feedback -->
    <div class="text-center">
      <p class="text-2xl font-bold" :class="feedbackClass">
        {{ feedbackText }}
      </p>
      <p class="text-ink-300 text-sm mt-1">
        +{{ score.total }} points
        <span v-if="streak > 1" class="text-accent-copper">
          ({{ streak }}x streak!)
        </span>
      </p>
    </div>

    <!-- Ranked results -->
    <div class="space-y-2">
      <div
        v-for="(entry, rank) in roundData.ranked"
        :key="entry.person.id"
        class="rounded-xl px-4 py-3 flex items-center justify-between text-sm"
        :class="rank === 0 ? 'bg-accent-teal/10 border border-accent-teal/30' : 'bg-white/40'"
      >
        <div>
          <span class="font-medium" :class="rank === 0 ? 'text-accent-teal' : 'text-ink-700'">
            {{ entry.person.name }}
          </span>
          <span v-if="entry.originalIndex === playerAnswer && rank !== 0" class="ml-2 text-xs text-ink-300">
            (your pick)
          </span>
        </div>
        <span class="text-xs font-medium text-ink-400">
          Born {{ formatYear(entry.person.birthYear) }} — {{ entry.distance }}yr gap
        </span>
      </div>
    </div>

    <!-- Timeline -->
    <PersonEventTimeline
      :people="roundData.options"
      :events="[roundData.event]"
      :highlights="{ correct: roundData.correctIndex }"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import PersonEventTimeline from '@/components/game/PersonEventTimeline.vue'

const props = defineProps({
  roundData: { type: Object, required: true },
  playerAnswer: { required: true },
  score: { type: Object, required: true },
  streak: { type: Number, default: 0 },
})

const feedbackClass = computed(() => {
  if (props.score.exact) return 'text-accent-teal'
  if (props.score.playerRank === 1) return 'text-accent-copper'
  return 'text-red-500'
})

const feedbackText = computed(() => {
  if (props.score.exact) return 'Correct!'
  if (props.score.playerRank === 1) return 'Close — 2nd closest!'
  return 'Not quite'
})

function formatYear(year) {
  if (year < 0) return `${Math.abs(year)} BCE`
  return `${year}`
}
</script>

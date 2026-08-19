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

    <!-- Show ranges with status -->
    <div class="space-y-2">
      <div
        v-for="(range, index) in roundData.ranges"
        :key="index"
        class="rounded-xl px-4 py-3 flex items-center justify-between text-sm"
        :class="rangeClass(index)"
      >
        <span class="font-medium" :class="index === roundData.correctIndex ? 'text-accent-teal' : 'text-ink-700'">
          {{ formatYear(range[0]) }}–{{ formatYear(range[1]) }}
        </span>
        <span v-if="index === roundData.correctIndex" class="text-xs font-medium text-accent-teal">
          Correct overlap
        </span>
        <span v-else-if="index === playerAnswer" class="text-xs text-ink-300">
          (your pick)
        </span>
      </div>
    </div>

    <!-- Explanation -->
    <div class="bg-accent-teal/10 rounded-2xl p-5 border border-accent-teal/20 text-sm text-ink-700">
      <p>
        All three lived simultaneously from
        <span class="font-bold">{{ formatYear(roundData.correctRange[0]) }}</span> to
        <span class="font-bold">{{ formatYear(roundData.correctRange[1]) }}</span>
        ({{ roundData.correctRange[1] - roundData.correctRange[0] }} years of overlap).
      </p>
    </div>

    <!-- Timeline -->
    <MultiPersonTimeline :people="roundData.people" />
  </div>
</template>

<script setup>
import MultiPersonTimeline from '@/components/game/MultiPersonTimeline.vue'

const props = defineProps({
  roundData: { type: Object, required: true },
  playerAnswer: { required: true },
  score: { type: Object, required: true },
  streak: { type: Number, default: 0 },
})

function rangeClass(index) {
  if (index === props.roundData.correctIndex) return 'bg-accent-teal/10 border border-accent-teal/30'
  return 'bg-white/40'
}

function formatYear(year) {
  if (year < 0) return `${Math.abs(year)} BCE`
  return `${year}`
}
</script>

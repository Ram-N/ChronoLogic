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

    <!-- Show all pairs with status -->
    <div class="space-y-2">
      <div
        v-for="(pair, index) in roundData.pairs"
        :key="index"
        class="rounded-xl px-4 py-3 flex items-center justify-between text-sm"
        :class="pairClass(index)"
      >
        <div>
          <span class="font-medium text-ink-700">{{ pair[0].name }}</span>
          <span class="text-ink-300 mx-1">&amp;</span>
          <span class="font-medium text-ink-700">{{ pair[1].name }}</span>
          <span v-if="index === playerAnswer" class="ml-2 text-xs text-ink-300">(your pick)</span>
        </div>
        <span class="text-xs font-medium" :class="index === roundData.correctIndex ? 'text-accent-teal' : 'text-ink-300'">
          {{ overlapLabel(pair) }}
        </span>
      </div>
    </div>

    <!-- Timeline of correct pair -->
    <TimelineVisualization
      :person-a="roundData.correctPair[0]"
      :person-b="roundData.correctPair[1]"
    />
  </div>
</template>

<script setup>
import TimelineVisualization from '@/components/game/TimelineVisualization.vue'

const props = defineProps({
  roundData: { type: Object, required: true },
  playerAnswer: { required: true },
  score: { type: Object, required: true },
  streak: { type: Number, default: 0 },
})

const now = new Date().getFullYear()

function overlapYears(pair) {
  const aEnd = pair[0].deathYear ?? now
  const bEnd = pair[1].deathYear ?? now
  const overlap = Math.max(0, Math.min(aEnd, bEnd) - Math.max(pair[0].birthYear, pair[1].birthYear))
  return overlap
}

function overlapLabel(pair) {
  const years = overlapYears(pair)
  return years > 0 ? `${years}yr overlap` : 'No overlap'
}

function pairClass(index) {
  if (index === props.roundData.correctIndex) return 'bg-accent-teal/10 border border-accent-teal/30'
  return 'bg-white/40'
}
</script>

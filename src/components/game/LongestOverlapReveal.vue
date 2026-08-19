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

    <!-- Ranked options with overlap years -->
    <div class="space-y-2">
      <div
        v-for="entry in roundData.rankedOptions"
        :key="entry.person.id"
        class="rounded-xl px-4 py-3 flex items-center justify-between text-sm"
        :class="optionClass(entry)"
      >
        <div>
          <span class="font-medium" :class="entry === roundData.rankedOptions[0] ? 'text-ink-700' : 'text-ink-400'">
            {{ entry.person.name }}
          </span>
          <span v-if="entry.originalIndex === playerAnswer" class="ml-2 text-xs text-ink-300">(your pick)</span>
        </div>
        <span class="text-xs font-medium" :class="entry === roundData.rankedOptions[0] ? 'text-accent-teal' : 'text-ink-300'">
          {{ entry.overlap }} years overlap
        </span>
      </div>
    </div>

    <!-- Timeline: anchor + best option -->
    <TimelineVisualization
      :person-a="roundData.anchor"
      :person-b="roundData.rankedOptions[0].person"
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

function optionClass(entry) {
  if (entry === props.roundData.rankedOptions[0]) return 'bg-accent-teal/10 border border-accent-teal/30'
  return 'bg-white/40'
}
</script>

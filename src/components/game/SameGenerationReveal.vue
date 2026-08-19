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

    <!-- Options ranked by birth proximity -->
    <div class="space-y-2">
      <div
        v-for="entry in roundData.rankedOptions"
        :key="entry.person.id"
        class="rounded-xl px-4 py-3 flex items-center justify-between text-sm"
        :class="optionClass(entry)"
      >
        <div>
          <span class="font-medium" :class="entry.originalIndex === roundData.correctIndex ? 'text-ink-700' : 'text-ink-400'">
            {{ entry.person.name }}
          </span>
          <span v-if="entry.originalIndex === playerAnswer" class="ml-2 text-xs text-ink-300">(your pick)</span>
        </div>
        <span class="text-xs font-medium" :class="entry.originalIndex === roundData.correctIndex ? 'text-accent-teal' : 'text-ink-300'">
          {{ entry.gap }} years {{ entry.gap <= 20 ? '✓' : '' }}
        </span>
      </div>
    </div>

    <!-- Timeline: anchor + correct -->
    <TimelineVisualization
      :person-a="roundData.anchor"
      :person-b="roundData.correctPerson"
    />

    <!-- Bios -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <BiographyCard :person="roundData.anchor" side="a" />
      <BiographyCard :person="roundData.correctPerson" side="b" />
    </div>
  </div>
</template>

<script setup>
import TimelineVisualization from '@/components/game/TimelineVisualization.vue'
import BiographyCard from '@/components/game/BiographyCard.vue'

const props = defineProps({
  roundData: { type: Object, required: true },
  playerAnswer: { required: true },
  score: { type: Object, required: true },
  streak: { type: Number, default: 0 },
})

function optionClass(entry) {
  if (entry.originalIndex === props.roundData.correctIndex) return 'bg-accent-teal/10 border border-accent-teal/30'
  return 'bg-white/40'
}
</script>

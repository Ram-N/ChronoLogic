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

    <!-- Explanation -->
    <div class="bg-accent-teal/10 rounded-2xl p-5 border border-accent-teal/20 text-sm text-ink-700 text-center">
      <p>
        <span class="font-medium">{{ roundData.person.name }}</span>
        was born in {{ formatYear(roundData.person.birthYear) }}.
        The <span class="font-medium">{{ roundData.event.name }}</span>
        started in {{ formatYear(roundData.event.startYear) }},
        making them <span class="font-bold text-accent-teal">{{ roundData.correctAge }} years old</span>.
      </p>
    </div>

    <!-- Timeline -->
    <PersonEventTimeline
      :people="[roundData.person]"
      :events="[roundData.event]"
    />
  </div>
</template>

<script setup>
import PersonEventTimeline from '@/components/game/PersonEventTimeline.vue'

defineProps({
  roundData: { type: Object, required: true },
  playerAnswer: { required: true },
  score: { type: Object, required: true },
  streak: { type: Number, default: 0 },
})

function formatYear(year) {
  if (year < 0) return `${Math.abs(year)} BCE`
  return `${year}`
}
</script>

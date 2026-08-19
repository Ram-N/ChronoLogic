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
      were born just {{ roundData.birthGap }} years apart
    </div>

    <!-- All people with birth years -->
    <div class="space-y-2">
      <div
        v-for="(person, index) in roundData.people"
        :key="person.id"
        class="rounded-xl px-4 py-3 flex items-center justify-between text-sm"
        :class="isCorrectPerson(index) ? 'bg-accent-teal/10 border border-accent-teal/30' : 'bg-white/40'"
      >
        <span class="font-medium" :class="isCorrectPerson(index) ? 'text-ink-700' : 'text-ink-400'">
          {{ person.name }}
        </span>
        <span class="text-xs font-medium text-ink-400">
          Born {{ formatYear(person.birthYear) }}
        </span>
      </div>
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

function isCorrectPerson(index) {
  return props.roundData.correctPair.includes(index)
}

function formatYear(year) {
  if (year == null) return 'present'
  if (year < 0) return `${Math.abs(year)} BCE`
  return `${year}`
}
</script>

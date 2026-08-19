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

    <!-- Show all people with their birth years -->
    <div class="space-y-2">
      <div
        v-for="(person, index) in roundData.people"
        :key="person.id"
        class="rounded-xl px-4 py-3 flex items-center justify-between text-sm"
        :class="personClass(index)"
      >
        <div>
          <span class="font-medium" :class="index === roundData.correctIndex ? 'text-red-600' : 'text-ink-700'">
            {{ person.name }}
          </span>
          <span v-if="index === roundData.correctIndex" class="ml-2 text-xs text-red-500 font-medium">
            OUTLIER
          </span>
          <span v-if="index === playerAnswer && index !== roundData.correctIndex" class="ml-2 text-xs text-ink-300">
            (your pick)
          </span>
        </div>
        <span class="text-xs font-medium text-ink-400">
          Born {{ formatYear(person.birthYear) }}
        </span>
      </div>
    </div>

    <!-- Explanation -->
    <div class="bg-accent-teal/10 rounded-2xl p-5 border border-accent-teal/20 text-sm text-ink-700">
      <p>
        {{ roundData.cluster.map(p => p.name).join(', ') }} were all born around
        {{ formatYear(roundData.clusterAvgBirth) }}, while
        <span class="font-medium text-red-600">{{ roundData.outlier.name }}</span>
        was born in {{ formatYear(roundData.outlier.birthYear) }} —
        {{ Math.abs(roundData.outlier.birthYear - roundData.clusterAvgBirth) }} years away.
      </p>
    </div>

    <!-- Timeline -->
    <MultiPersonTimeline :people="roundData.people" :highlights="{ wrong: roundData.correctIndex }" />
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

function personClass(index) {
  if (index === props.roundData.correctIndex) return 'bg-red-50 border border-red-200'
  return 'bg-accent-teal/5 border border-accent-teal/20'
}

function formatYear(year) {
  if (year == null) return 'present'
  if (year < 0) return `${Math.abs(year)} BCE`
  return `${year}`
}
</script>

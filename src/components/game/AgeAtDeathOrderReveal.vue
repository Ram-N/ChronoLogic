<template>
  <div class="w-full max-w-2xl space-y-6">
    <!-- Score feedback -->
    <div class="text-center">
      <p class="text-2xl font-bold" :class="score.exact ? 'text-accent-teal' : 'text-red-500'">
        {{ score.exact ? 'Perfect Order!' : `${score.correctPositions}/4 Correct` }}
      </p>
      <p class="text-ink-300 text-sm mt-1">
        +{{ score.total }} points
        <span v-if="streak > 1" class="text-accent-copper">
          ({{ streak }}x streak!)
        </span>
      </p>
    </div>

    <!-- Correct order list -->
    <div class="space-y-2">
      <div
        v-for="(person, index) in roundData.correctOrder"
        :key="person.id"
        class="rounded-xl px-4 py-3 flex items-center gap-3 text-sm"
        :class="playerCorrect(person.id, index) ? 'bg-accent-teal/10 border border-accent-teal/30' : 'bg-white/60'"
      >
        <span class="w-7 h-7 rounded-full bg-accent-teal/20 text-accent-teal flex items-center justify-center
                     text-sm font-bold flex-shrink-0">
          {{ index + 1 }}
        </span>
        <div>
          <span class="font-medium text-ink-700">{{ person.name }}</span>
          <span class="text-ink-300 text-xs ml-2">
            Lived {{ roundData.ages[person.id] }} years
            ({{ formatYear(person.birthYear) }}–{{ formatYear(person.deathYear) }})
          </span>
        </div>
      </div>
    </div>

    <!-- Timeline -->
    <MultiPersonTimeline :people="roundData.correctOrder" />
  </div>
</template>

<script setup>
import MultiPersonTimeline from '@/components/game/MultiPersonTimeline.vue'

const props = defineProps({
  roundData: { type: Object, required: true },
  playerAnswer: { type: Array, required: true },
  score: { type: Object, required: true },
  streak: { type: Number, default: 0 },
})

function playerCorrect(personId, correctIndex) {
  return props.playerAnswer[correctIndex] === personId
}

function formatYear(year) {
  if (year < 0) return `${Math.abs(year)} BCE`
  return `${year}`
}
</script>

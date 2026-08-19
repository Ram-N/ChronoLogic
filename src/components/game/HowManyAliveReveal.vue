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
      <p class="text-ink-400 text-sm mt-1">
        You said {{ playerAnswer }}, correct answer is {{ roundData.correctCount }}
      </p>
    </div>

    <!-- Show people with alive/not-alive status -->
    <div class="space-y-2">
      <div
        v-for="(person, index) in roundData.people"
        :key="person.id"
        class="rounded-xl px-4 py-3 flex items-center justify-between text-sm"
        :class="roundData.aliveList[index] ? 'bg-accent-teal/10 border border-accent-teal/30' : 'bg-white/40'"
      >
        <span class="font-medium text-ink-700">{{ person.name }}</span>
        <span class="text-xs font-medium" :class="roundData.aliveList[index] ? 'text-accent-teal' : 'text-ink-300'">
          {{ formatYear(person.birthYear) }}–{{ formatYear(person.deathYear) }}
          {{ roundData.aliveList[index] ? '(alive)' : '' }}
        </span>
      </div>
    </div>

    <!-- Timeline -->
    <PersonEventTimeline
      :people="roundData.people"
      :events="[roundData.event]"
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
  if (props.score.diff === 1) return 'text-accent-copper'
  return 'text-red-500'
})

const feedbackText = computed(() => {
  if (props.score.exact) return 'Exact!'
  if (props.score.diff === 1) return 'Close!'
  return 'Not quite'
})

function formatYear(year) {
  if (year == null) return 'present'
  if (year < 0) return `${Math.abs(year)} BCE`
  return `${year}`
}
</script>

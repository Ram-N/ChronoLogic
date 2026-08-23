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

    <!-- Answer explanation -->
    <div class="bg-white/70 rounded-2xl p-5 text-sm text-ink-700 text-center">
      <p>
        <span class="font-medium text-accent-teal">{{ roundData.correctEvent.name }}</span>
        ({{ formatYear(roundData.correctEvent.startYear) }})
        occurred during
        <span class="font-medium">{{ roundData.person.name }}</span>'s
        lifetime ({{ formatYear(roundData.person.birthYear) }}–{{ formatYear(roundData.person.deathYear) }}).
      </p>
    </div>

    <!-- Options list -->
    <div class="space-y-2">
      <div
        v-for="(event, index) in roundData.options"
        :key="event.id"
        class="rounded-xl px-4 py-3 flex items-center justify-between text-sm"
        :class="index === roundData.correctIndex
          ? 'bg-accent-teal/10 border border-accent-teal/30'
          : index === playerAnswer
            ? 'bg-red-50 border border-red-200'
            : 'bg-white/40'"
      >
        <span class="font-medium" :class="index === roundData.correctIndex ? 'text-accent-teal' : 'text-ink-700'">
          {{ event.name }}
        </span>
        <span class="text-xs text-ink-400">{{ formatYear(event.startYear) }}</span>
      </div>
    </div>

    <!-- Timeline -->
    <PersonEventTimeline
      :people="[roundData.person]"
      :events="roundData.options"
      :highlights="{ correctEvent: roundData.correctIndex }"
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
  if (year == null) return 'present'
  if (year < 0) return `${Math.abs(year)} BCE`
  return `${year}`
}
</script>

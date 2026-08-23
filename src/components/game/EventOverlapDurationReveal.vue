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

    <!-- Ranked results -->
    <div class="space-y-2">
      <div
        v-for="(person, index) in roundData.options"
        :key="person.id"
        class="rounded-xl px-4 py-3 flex items-center justify-between text-sm"
        :class="index === roundData.correctIndex
          ? 'bg-accent-teal/10 border border-accent-teal/30'
          : index === playerAnswer
            ? 'bg-red-50 border border-red-200'
            : 'bg-white/40'"
      >
        <div>
          <span class="font-medium" :class="index === roundData.correctIndex ? 'text-accent-teal' : 'text-ink-700'">
            {{ person.name }}
          </span>
          <span v-if="index === playerAnswer && index !== roundData.correctIndex" class="ml-2 text-xs text-ink-300">
            (your pick)
          </span>
        </div>
        <span class="text-xs font-medium text-ink-400">
          {{ roundData.overlaps[index] }} yr overlap
        </span>
      </div>
    </div>

    <!-- Timeline -->
    <PersonEventTimeline
      :people="roundData.options"
      :events="[roundData.event]"
      :highlights="{ correct: roundData.correctIndex }"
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
</script>

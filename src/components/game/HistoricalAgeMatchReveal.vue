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

    <!-- Reference info -->
    <div class="bg-white/70 rounded-2xl p-5 text-sm text-ink-700 text-center">
      <p>
        <span class="font-medium">{{ roundData.reference.name }}</span>
        was <span class="font-bold text-accent-teal">{{ roundData.refAge }}</span> years old
        at the start of the {{ roundData.event.name }}.
      </p>
    </div>

    <!-- Show all candidates with ages -->
    <div class="space-y-2">
      <div
        v-for="(person, index) in roundData.options"
        :key="person.id"
        class="rounded-xl px-4 py-3 flex items-center justify-between text-sm"
        :class="optionClass(index)"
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
          Age {{ roundData.optionAges[index] }}
          <span v-if="index === roundData.correctIndex" class="text-accent-teal ml-1">
            (closest match)
          </span>
        </span>
      </div>
    </div>

    <!-- Timeline -->
    <PersonEventTimeline
      :people="[roundData.reference, ...roundData.options]"
      :events="[roundData.event]"
    />
  </div>
</template>

<script setup>
import PersonEventTimeline from '@/components/game/PersonEventTimeline.vue'

const props = defineProps({
  roundData: { type: Object, required: true },
  playerAnswer: { required: true },
  score: { type: Object, required: true },
  streak: { type: Number, default: 0 },
})

function optionClass(index) {
  if (index === props.roundData.correctIndex) return 'bg-accent-teal/10 border border-accent-teal/30'
  return 'bg-white/40'
}
</script>

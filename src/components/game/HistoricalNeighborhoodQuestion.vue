<template>
  <div class="w-full max-w-lg flex flex-col items-center">
    <p class="text-ink-300 text-sm mb-4">Which of these events happened during this person's lifetime?</p>

    <div class="mb-6 w-full">
      <PersonCard :person="roundData.person" />
    </div>

    <div class="w-full max-w-sm space-y-2">
      <button
        v-for="(event, index) in roundData.options"
        :key="event.id"
        @click="$emit('answer', index)"
        class="w-full bg-white/70 hover:bg-white/90 active:scale-[0.98] text-ink-700
               rounded-xl px-4 py-3 text-left shadow-sm hover:shadow-md transition-all touch-target"
      >
        <span class="font-medium text-sm">{{ event.name }}</span>
        <span class="text-ink-300 text-xs ml-2">{{ formatYear(event.startYear) }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import PersonCard from '@/components/game/PersonCard.vue'

defineProps({
  roundData: { type: Object, required: true },
})

defineEmits(['answer'])

function formatYear(year) {
  if (year < 0) return `${Math.abs(year)} BCE`
  return `${year}`
}
</script>

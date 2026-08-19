<template>
  <div class="w-full max-w-lg flex flex-col items-center">
    <p class="text-ink-300 text-sm mb-4">How old was this person when this event started?</p>

    <div class="flex gap-4 mb-6 w-full">
      <PersonCard :person="roundData.person" />
      <EventCard :event="roundData.event" />
    </div>

    <div class="w-full max-w-sm space-y-2">
      <button
        v-for="(age, index) in roundData.ageOptions"
        :key="index"
        @click="$emit('answer', index)"
        class="w-full bg-white/70 hover:bg-white/90 active:scale-[0.98] text-ink-700
               rounded-xl px-4 py-3 text-center shadow-sm hover:shadow-md transition-all touch-target"
      >
        <span class="font-medium text-sm">{{ age }} years old</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import PersonCard from '@/components/game/PersonCard.vue'
import EventCard from '@/components/game/EventCard.vue'

defineProps({
  roundData: { type: Object, required: true },
})

defineEmits(['answer'])
</script>

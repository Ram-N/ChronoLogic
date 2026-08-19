<template>
  <div class="w-full max-w-lg flex flex-col items-center">
    <p class="text-ink-300 text-sm mb-6">Was this person alive during this event?</p>

    <div class="flex gap-4 mb-6 w-full">
      <PersonCard :person="roundData.person" />
      <EventCard :event="roundData.event" />
    </div>

    <div class="flex gap-3">
      <button
        @click="$emit('answer', true)"
        class="bg-accent-teal/80 hover:bg-accent-teal text-white px-8 py-3 rounded-xl
               font-semibold shadow-sm hover:shadow-md active:scale-95 transition-all touch-target"
      >
        Yes
      </button>
      <button
        @click="$emit('answer', false)"
        class="bg-red-400/80 hover:bg-red-400 text-white px-8 py-3 rounded-xl
               font-semibold shadow-sm hover:shadow-md active:scale-95 transition-all touch-target"
      >
        No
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

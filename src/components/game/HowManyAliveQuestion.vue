<template>
  <div class="w-full max-w-lg flex flex-col items-center">
    <p class="text-ink-300 text-sm mb-4">How many of these people were alive during this event?</p>

    <div class="mb-4 w-full">
      <EventCard :event="roundData.event" />
    </div>

    <div class="grid grid-cols-2 gap-3 mb-6 w-full">
      <PersonCard v-for="person in roundData.people" :key="person.id" :person="person" />
    </div>

    <CountSelector @select="$emit('answer', $event)" />
  </div>
</template>

<script setup>
import EventCard from '@/components/game/EventCard.vue'
import PersonCard from '@/components/game/PersonCard.vue'
import CountSelector from '@/components/game/CountSelector.vue'

defineProps({
  roundData: { type: Object, required: true },
})

defineEmits(['answer'])
</script>

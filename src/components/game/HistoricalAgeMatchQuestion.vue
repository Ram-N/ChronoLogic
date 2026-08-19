<template>
  <div class="w-full max-w-lg flex flex-col items-center">
    <p class="text-ink-300 text-sm mb-4">
      At the start of the <span class="font-medium text-ink-500">{{ roundData.event.name }}</span>,
      who was approximately the same age as
      <span class="font-medium text-ink-500">{{ roundData.reference.name }}</span>?
    </p>

    <div class="flex gap-4 mb-6 w-full">
      <PersonCard :person="roundData.reference" />
      <EventCard :event="roundData.event" />
    </div>

    <div class="w-full max-w-sm space-y-2">
      <button
        v-for="(person, index) in roundData.options"
        :key="person.id"
        @click="$emit('answer', index)"
        class="w-full bg-white/70 hover:bg-white/90 active:scale-[0.98] text-ink-700
               rounded-xl px-4 py-3 text-left shadow-sm hover:shadow-md transition-all touch-target"
      >
        <span class="font-medium text-sm">{{ person.name }}</span>
        <span class="text-ink-300 text-xs ml-2">{{ person.categories.join(', ') }}</span>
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

<template>
  <div class="w-full max-w-lg flex flex-col items-center">
    <p class="text-ink-300 text-sm mb-4">These 3 people all lived at the same time. When did their lifetimes overlap?</p>

    <div class="flex gap-3 mb-6 w-full">
      <PersonCard v-for="person in roundData.people" :key="person.id" :person="person" />
    </div>

    <DateRangeSelector :ranges="roundData.ranges" @select="$emit('answer', $event)" />
  </div>
</template>

<script setup>
import PersonCard from '@/components/game/PersonCard.vue'
import DateRangeSelector from '@/components/game/DateRangeSelector.vue'

defineProps({
  roundData: { type: Object, required: true },
})

defineEmits(['answer'])
</script>

<template>
  <div class="bg-amber-50/70 rounded-2xl p-6 flex-1 text-center shadow-sm border border-amber-200/30">
    <div class="w-16 h-16 rounded-full bg-amber-100 mx-auto mb-3 flex items-center justify-center">
      <Calendar :size="28" class="text-amber-600" />
    </div>
    <h3 class="font-serif text-lg font-bold text-ink-700">{{ event.name }}</h3>
    <p class="text-amber-700 text-sm font-medium mt-1">
      {{ formatYear(event.startYear) }}<template v-if="event.endYear !== event.startYear">–{{ formatYear(event.endYear) }}</template>
    </p>
    <p class="text-ink-300 text-xs mt-1">{{ event.categories.join(', ') }}</p>
  </div>
</template>

<script setup>
import { Calendar } from 'lucide-vue-next'

defineProps({
  event: { type: Object, required: true },
})

function formatYear(year) {
  if (year < 0) return `${Math.abs(year)} BCE`
  return `${year}`
}
</script>

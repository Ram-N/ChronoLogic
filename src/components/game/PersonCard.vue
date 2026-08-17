<template>
  <div class="bg-white/70 rounded-2xl p-6 flex-1 text-center shadow-sm">
    <div class="w-16 h-16 rounded-full bg-parchment-200 mx-auto mb-3 flex items-center justify-center">
      <User :size="28" class="text-ink-300" />
    </div>
    <h3 class="font-serif text-lg font-bold text-ink-700">{{ person.name }}</h3>
    <p class="text-ink-300 text-xs mt-1">{{ person.categories.join(', ') }}</p>
  </div>
</template>

<script setup>
import { User } from 'lucide-vue-next'

defineProps({
  person: { type: Object, required: true },
})
</script>

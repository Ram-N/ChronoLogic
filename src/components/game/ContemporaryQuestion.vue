<template>
  <div class="w-full max-w-lg">
    <!-- Anchor person -->
    <div class="mb-6">
      <PersonCard :person="anchor" />
    </div>

    <p class="text-ink-300 text-sm mb-4 text-center">
      Who lived closest to <span class="text-ink-700 font-medium">{{ anchor.name }}</span>?
    </p>

    <!-- Three option buttons -->
    <div class="space-y-2">
      <button
        v-for="(person, index) in options"
        :key="person.id"
        @click="$emit('select', index)"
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

defineProps({
  anchor: { type: Object, required: true },
  options: { type: Array, required: true },
})

defineEmits(['select'])
</script>

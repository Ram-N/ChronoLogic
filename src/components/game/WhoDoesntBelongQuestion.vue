<template>
  <div class="w-full max-w-lg flex flex-col items-center">
    <p class="text-ink-300 text-sm mb-6">One of these people lived in a different era. Who doesn't belong?</p>

    <div class="w-full max-w-sm space-y-2">
      <button
        v-for="(person, index) in roundData.people"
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
defineProps({
  roundData: { type: Object, required: true },
})

defineEmits(['answer'])
</script>

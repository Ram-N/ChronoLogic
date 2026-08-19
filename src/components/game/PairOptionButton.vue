<template>
  <button
    @click="$emit('select')"
    class="w-full rounded-xl px-4 py-3 text-left shadow-sm transition-all touch-target"
    :class="selected
      ? 'bg-accent-teal/10 border border-accent-teal/30'
      : 'bg-white/70 hover:bg-white/90 active:scale-[0.98] hover:shadow-md'"
  >
    <div class="flex items-center gap-2">
      <span class="font-medium text-sm text-ink-700">{{ personA.name }}</span>
      <span class="text-ink-300 text-xs">&amp;</span>
      <span class="font-medium text-sm text-ink-700">{{ personB.name }}</span>
    </div>
    <div class="text-ink-300 text-xs mt-1">
      {{ personA.categories[0] }} &middot; {{ personB.categories[0] }}
    </div>
  </button>
</template>

<script setup>
defineProps({
  personA: { type: Object, required: true },
  personB: { type: Object, required: true },
  selected: { type: Boolean, default: false },
})

defineEmits(['select'])
</script>

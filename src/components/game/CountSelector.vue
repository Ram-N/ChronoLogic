<template>
  <div class="flex gap-2 justify-center">
    <button
      v-for="n in 5"
      :key="n - 1"
      @click="$emit('select', n - 1)"
      class="w-14 h-14 rounded-xl bg-white/70 hover:bg-white/90 active:scale-95
             text-ink-700 font-bold text-lg shadow-sm hover:shadow-md transition-all touch-target"
    >
      {{ n - 1 }}
    </button>
  </div>
</template>

<script setup>
defineEmits(['select'])
</script>

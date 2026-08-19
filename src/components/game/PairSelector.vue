<template>
  <div class="w-full max-w-sm space-y-2">
    <p class="text-ink-300 text-xs text-center mb-2">Select exactly 2 people</p>

    <button
      v-for="(person, index) in people"
      :key="person.id"
      @click="toggle(index)"
      class="w-full rounded-xl px-4 py-3 text-left shadow-sm transition-all touch-target
             flex items-center gap-3"
      :class="selected.includes(index)
        ? 'bg-accent-teal/10 border border-accent-teal/30 hover:bg-accent-teal/20'
        : 'bg-white/70 hover:bg-white/90 active:scale-[0.98]'"
    >
      <span
        v-if="selected.includes(index)"
        class="w-6 h-6 rounded-full bg-accent-teal text-white flex items-center justify-center
               text-xs font-bold flex-shrink-0"
      >
        &#10003;
      </span>
      <span
        v-else
        class="w-6 h-6 rounded-full bg-ink-300/20 flex-shrink-0"
      ></span>
      <div>
        <span class="font-medium text-sm text-ink-700">{{ person.name }}</span>
        <span class="text-ink-300 text-xs ml-2">{{ person.categories.join(', ') }}</span>
      </div>
    </button>

    <button
      v-if="selected.length === 2"
      @click="submit"
      class="w-full bg-accent-teal text-white px-6 py-3 rounded-xl text-sm font-semibold
             hover:bg-accent-teal/90 active:scale-95 transition-all touch-target mt-4"
    >
      Confirm Selection
    </button>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  people: { type: Array, required: true },
})

const emit = defineEmits(['answer'])

const selected = ref([])

function toggle(index) {
  const pos = selected.value.indexOf(index)
  if (pos >= 0) {
    selected.value.splice(pos, 1)
  } else if (selected.value.length < 2) {
    selected.value.push(index)
  }
}

function submit() {
  emit('answer', [...selected.value])
}
</script>

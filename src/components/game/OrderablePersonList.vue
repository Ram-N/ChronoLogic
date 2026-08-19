<template>
  <div class="w-full max-w-sm space-y-2">
    <p class="text-ink-300 text-xs text-center mb-2">Tap to assign position (1st, 2nd, 3rd, 4th)</p>

    <div
      v-for="(person, index) in people"
      :key="person.id"
      @click="toggleAssignment(index)"
      class="w-full rounded-xl px-4 py-3 text-left shadow-sm transition-all touch-target cursor-pointer
             flex items-center gap-3"
      :class="assigned[index] != null
        ? 'bg-accent-teal/10 border border-accent-teal/30 hover:bg-accent-teal/20'
        : 'bg-white/70 hover:bg-white/90 active:scale-[0.98]'"
    >
      <span
        v-if="assigned[index] != null"
        class="w-7 h-7 rounded-full bg-accent-teal text-white flex items-center justify-center
               text-sm font-bold flex-shrink-0"
      >
        {{ assigned[index] + 1 }}
      </span>
      <span
        v-else
        class="w-7 h-7 rounded-full bg-ink-300/20 flex items-center justify-center
               text-sm text-ink-300 flex-shrink-0"
      >
        ?
      </span>
      <div>
        <span class="font-medium text-sm text-ink-700">{{ person.name }}</span>
        <span class="text-ink-300 text-xs ml-2">{{ person.categories.join(', ') }}</span>
      </div>
    </div>

    <!-- Submit button -->
    <button
      v-if="allAssigned"
      @click="submit"
      class="w-full bg-accent-teal text-white px-6 py-3 rounded-xl text-sm font-semibold
             hover:bg-accent-teal/90 active:scale-95 transition-all touch-target mt-4"
    >
      Lock In Order
    </button>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  people: { type: Array, required: true },
})

const emit = defineEmits(['answer'])

// assigned[personIndex] = position (0-based) or null
const assigned = ref(Array(props.people.length).fill(null))
const nextPosition = ref(0)

const allAssigned = computed(() =>
  assigned.value.every(v => v != null)
)

function toggleAssignment(index) {
  if (assigned.value[index] != null) {
    // Unassign this person and shift down positions above
    const removedPos = assigned.value[index]
    assigned.value[index] = null
    // Shift down all positions above the removed one
    for (let i = 0; i < assigned.value.length; i++) {
      if (assigned.value[i] != null && assigned.value[i] > removedPos) {
        assigned.value[i]--
      }
    }
    nextPosition.value--
  } else {
    // Assign next position
    assigned.value[index] = nextPosition.value
    nextPosition.value++
  }
  // Trigger reactivity
  assigned.value = [...assigned.value]
}

function submit() {
  // Convert to ordered array of person IDs
  const ordered = props.people
    .map((person, index) => ({ person, position: assigned.value[index] }))
    .sort((a, b) => a.position - b.position)
    .map(entry => entry.person.id)
  emit('answer', ordered)
}
</script>

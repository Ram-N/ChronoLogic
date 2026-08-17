<template>
  <div class="min-h-screen px-6 py-12 relative z-10">
    <div class="max-w-md mx-auto">
      <div class="flex items-center gap-3 mb-8">
        <button @click="$router.back()" class="text-ink-300 hover:text-ink-500 touch-target">
          <ArrowLeft :size="20" />
        </button>
        <h2 class="font-serif text-2xl font-bold text-ink-700">Settings</h2>
      </div>

      <!-- Difficulty -->
      <div class="mb-8">
        <h3 class="text-ink-500 font-medium mb-3">Difficulty</h3>
        <div class="flex gap-2 flex-wrap">
          <button
            v-for="level in difficultyLevels"
            :key="level.value"
            @click="gameStore.setDifficulty(level.value)"
            class="px-4 py-2 rounded-full text-sm font-medium transition-colors touch-target"
            :class="gameStore.difficulty === level.value
              ? 'bg-accent-teal text-white'
              : 'bg-parchment-200 text-ink-500 hover:bg-parchment-300'"
          >
            {{ level.label }}
          </button>
        </div>
      </div>

      <!-- Categories -->
      <div class="mb-8">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-ink-500 font-medium">Categories</h3>
          <button
            @click="clearCategories"
            class="text-accent-teal text-xs font-medium"
          >
            {{ gameStore.selectedCategories.length > 0 ? 'Clear All' : 'All Selected' }}
          </button>
        </div>
        <div class="flex gap-2 flex-wrap">
          <button
            v-for="cat in peopleStore.allCategories"
            :key="cat"
            @click="toggleCategory(cat)"
            class="px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
            :class="gameStore.selectedCategories.includes(cat)
              ? 'bg-accent-copper text-white'
              : 'bg-parchment-200 text-ink-500 hover:bg-parchment-300'"
          >
            {{ cat }}
          </button>
        </div>
      </div>

      <!-- Info -->
      <div class="bg-white/60 rounded-xl p-4">
        <p class="text-ink-500 text-sm">
          <strong>{{ poolSize }}</strong> figures available with current filters
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ArrowLeft } from 'lucide-vue-next'
import { usePeopleStore } from '@/stores/people'
import { useGameStore } from '@/stores/game'

const peopleStore = usePeopleStore()
const gameStore = useGameStore()

const difficultyLevels = [
  { value: 'all', label: 'All' },
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'expert', label: 'Expert' },
]

const poolSize = computed(() => {
  let pool = peopleStore.allPeople
  if (gameStore.difficulty !== 'all') {
    pool = pool.filter(p => p.difficulty === gameStore.difficulty)
  }
  if (gameStore.selectedCategories.length > 0) {
    pool = pool.filter(p =>
      p.categories.some(c => gameStore.selectedCategories.includes(c))
    )
  }
  return pool.length
})

function toggleCategory(cat) {
  const cats = [...gameStore.selectedCategories]
  const idx = cats.indexOf(cat)
  if (idx >= 0) cats.splice(idx, 1)
  else cats.push(cat)
  gameStore.setCategories(cats)
}

function clearCategories() {
  gameStore.setCategories([])
}
</script>

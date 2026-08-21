<template>
  <div class="min-h-screen flex flex-col items-center justify-center px-6 py-12 relative z-10">
    <div class="text-center max-w-md mx-auto">
      <!-- Title -->
      <h1 class="font-serif text-4xl font-bold text-ink-700 mb-2">ChronoLogic</h1>
      <p class="text-ink-300 text-lg mb-10">How well do you know the timeline of history?</p>

      <!-- Description -->
      <p class="text-ink-500 mb-10 leading-relaxed">
        Two historical figures appear. You guess how far apart they lived.
        Build your intuition for how history fits together.
      </p>

      <!-- Difficulty Selection -->
      <div class="mb-6">
        <p class="text-ink-500 text-sm font-medium mb-3">Difficulty</p>
        <div class="flex gap-2 justify-center flex-wrap">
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

      <!-- Category Filter -->
      <div class="mb-10" v-if="peopleStore.allCategories.length > 0">
        <p class="text-ink-500 text-sm font-medium mb-3">Categories</p>
        <div class="flex gap-2 justify-center flex-wrap">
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
        <p class="text-ink-300 text-xs mt-2" v-if="gameStore.selectedCategories.length === 0">
          All categories selected
        </p>
      </div>

      <!-- Daily Challenge Button -->
      <button
        @click="startDaily"
        class="w-full bg-accent-copper text-white px-10 py-4 rounded-2xl text-lg font-semibold
               hover:bg-accent-copper/90 active:scale-95 transition-all touch-target shadow-lg mb-3"
      >
        Daily Challenge
      </button>

      <!-- Start Button -->
      <button
        @click="startGame"
        :disabled="peopleStore.isLoading"
        class="bg-accent-teal text-white px-10 py-4 rounded-2xl text-lg font-semibold
               hover:bg-accent-teal/90 active:scale-95 transition-all touch-target
               disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
      >
        {{ peopleStore.isLoading ? 'Loading...' : 'Start Playing' }}
      </button>

      <p v-if="peopleStore.error" class="text-red-600 mt-4 text-sm">
        {{ peopleStore.error }}
      </p>

      <p class="text-ink-300 text-xs mt-6">
        {{ peopleStore.peopleCount }} historical figures across {{ peopleStore.allCategories.length }} categories
      </p>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { usePeopleStore } from '@/stores/people'
import { useGameStore } from '@/stores/game'

const router = useRouter()
const peopleStore = usePeopleStore()
const gameStore = useGameStore()

const difficultyLevels = [
  { value: 'all', label: 'All' },
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'expert', label: 'Expert' },
]

function toggleCategory(cat) {
  const cats = [...gameStore.selectedCategories]
  const idx = cats.indexOf(cat)
  if (idx >= 0) {
    cats.splice(idx, 1)
  } else {
    cats.push(cat)
  }
  gameStore.setCategories(cats)
}

async function startGame() {
  gameStore.resetSession()
  await gameStore.startNewRound()
  router.push('/play')
}

function startDaily() {
  router.push('/daily')
}
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center px-6 py-12 relative z-10">
    <div class="max-w-md w-full">
      <h2 class="font-serif text-3xl font-bold text-ink-700 text-center mb-8">Session Results</h2>

      <!-- Stats Grid -->
      <div class="grid grid-cols-2 gap-4 mb-8">
        <div class="bg-white/60 rounded-xl p-4 text-center">
          <p class="text-3xl font-bold text-accent-teal">{{ gameStore.totalScore }}</p>
          <p class="text-ink-300 text-sm">Total Score</p>
        </div>
        <div class="bg-white/60 rounded-xl p-4 text-center">
          <p class="text-3xl font-bold text-accent-copper">{{ gameStore.accuracy }}%</p>
          <p class="text-ink-300 text-sm">Accuracy</p>
        </div>
        <div class="bg-white/60 rounded-xl p-4 text-center">
          <p class="text-3xl font-bold text-ink-700">{{ gameStore.totalRounds }}</p>
          <p class="text-ink-300 text-sm">Rounds Played</p>
        </div>
        <div class="bg-white/60 rounded-xl p-4 text-center">
          <p class="text-3xl font-bold text-ink-700">{{ gameStore.bestStreak }}</p>
          <p class="text-ink-300 text-sm">Best Streak</p>
        </div>
      </div>

      <!-- Round History -->
      <div v-if="gameStore.roundHistory.length > 0" class="mb-8">
        <h3 class="font-serif text-lg font-bold text-ink-700 mb-3">Round History</h3>
        <div class="space-y-2 max-h-64 overflow-y-auto">
          <div
            v-for="(round, i) in gameStore.roundHistory"
            :key="i"
            class="bg-white/60 rounded-lg px-4 py-2 flex items-center justify-between text-sm"
          >
            <div class="flex-1 min-w-0">
              <p class="text-ink-700 truncate">
                <template v-if="round.roundType === 'closest-contemporary'">
                  {{ round.anchor.name }} &rarr; {{ round.options[round.correctChoice].name }}
                </template>
                <template v-else>
                  {{ round.personA.name }} & {{ round.personB.name }}
                </template>
              </p>
              <span class="text-ink-300 text-xs">
                {{ round.roundType === 'closest-contemporary' ? 'Closest' : 'Time Gap' }}
              </span>
            </div>
            <div class="flex items-center gap-2 ml-2">
              <span
                class="w-2 h-2 rounded-full"
                :class="round.exact ? 'bg-accent-teal' : 'bg-ink-300'"
              ></span>
              <span class="text-ink-500 font-medium">+{{ round.score }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex flex-col gap-3">
        <button
          @click="playAgain"
          class="bg-accent-teal text-white px-8 py-3 rounded-xl text-base font-semibold
                 hover:bg-accent-teal/90 active:scale-95 transition-all touch-target w-full"
        >
          Play Again
        </button>
        <button
          @click="$router.push('/')"
          class="bg-parchment-200 text-ink-500 px-8 py-3 rounded-xl text-base font-semibold
                 hover:bg-parchment-300 active:scale-95 transition-all touch-target w-full"
        >
          Home
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'

const router = useRouter()
const gameStore = useGameStore()

function playAgain() {
  gameStore.resetSession()
  gameStore.startNewRound()
  router.push('/play')
}
</script>

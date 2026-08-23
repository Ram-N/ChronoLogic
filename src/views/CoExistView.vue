<template>
  <div class="min-h-screen flex flex-col relative z-10">
    <!-- Top Bar -->
    <div class="flex items-center justify-between px-4 py-3 safe-top">
      <button @click="$router.push('/')" class="text-ink-300 hover:text-ink-500 touch-target flex items-center gap-1">
        <ArrowLeft :size="20" />
      </button>
      <ScoreDisplay
        :score="gameStore.totalScore"
        :streak="gameStore.streak"
        :round="gameStore.totalRounds + (gameStore.isRevealed ? 0 : 1)"
      />
      <button @click="$router.push('/results')" class="text-ink-300 hover:text-ink-500 touch-target">
        <BarChart3 :size="20" />
      </button>
    </div>

    <!-- Game Content -->
    <div class="flex-1 flex flex-col items-center justify-center px-4 pb-6">
      <template v-if="gameStore.roundData">
        <!-- Question Phase -->
        <template v-if="!gameStore.isRevealed">
          <component
            :is="questionComponent"
            :round-data="gameStore.roundData"
            @answer="handleAnswer"
          />
        </template>

        <!-- Reveal Phase -->
        <template v-else>
          <component
            :is="revealComponent"
            :round-data="gameStore.roundData"
            :player-answer="gameStore.playerAnswer"
            :score="gameStore.currentScore"
            :streak="gameStore.streak"
          />
          <div class="text-center pt-2 pb-8">
            <button
              @click="nextRound"
              class="bg-accent-teal text-white px-8 py-3 rounded-xl text-base font-semibold
                     hover:bg-accent-teal/90 active:scale-95 transition-all touch-target shadow-md"
            >
              Next Round
            </button>
          </div>
        </template>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed, defineAsyncComponent } from 'vue'
import { ArrowLeft, BarChart3 } from 'lucide-vue-next'
import { useGameStore } from '@/stores/game'
import { getQuestionType } from '@/questionTypes/registry'
import ScoreDisplay from '@/components/game/ScoreDisplay.vue'

const gameStore = useGameStore()

const questionComponent = computed(() => {
  const type = getQuestionType(gameStore.roundType)
  if (!type) return null
  return defineAsyncComponent(type.questionComponent)
})

const revealComponent = computed(() => {
  const type = getQuestionType(gameStore.roundType)
  if (!type) return null
  return defineAsyncComponent(type.revealComponent)
})

function handleAnswer(answer) {
  gameStore.submitAnswer(answer)
}

async function nextRound() {
  await gameStore.startNewRound()
}
</script>

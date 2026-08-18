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

      <!-- === CLOSEST CONTEMPORARY === -->
      <template v-if="gameStore.roundType === 'closest-contemporary' && gameStore.anchorPerson">
        <!-- Question Phase -->
        <template v-if="!gameStore.isRevealed">
          <ContemporaryQuestion
            :anchor="gameStore.anchorPerson"
            :options="gameStore.optionPeople"
            @select="handleContemporaryAnswer"
          />
        </template>

        <!-- Reveal Phase -->
        <template v-else>
          <ContemporaryReveal
            :anchor="gameStore.anchorPerson"
            :sorted-options="gameStore.sortedOptions"
            :player-choice="gameStore.playerOptionChoice"
            :score="gameStore.currentRoundScore"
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

      <!-- === TIME GAP (existing) === -->
      <template v-else-if="gameStore.personA && gameStore.personB">
        <!-- Question Phase -->
        <template v-if="!gameStore.isRevealed">
          <p class="text-ink-300 text-sm mb-6">How far apart did they live?</p>

          <div class="flex flex-col sm:flex-row gap-4 mb-8 w-full max-w-lg">
            <PersonCard :person="gameStore.personA" />
            <div class="flex items-center justify-center">
              <span class="text-ink-300 text-2xl font-serif">vs</span>
            </div>
            <PersonCard :person="gameStore.personB" />
          </div>

          <AnswerButtons :visibleBuckets="gameStore.visibleBuckets" @select="handleAnswer" />
        </template>

        <!-- Reveal Phase -->
        <template v-else>
          <div class="w-full max-w-2xl space-y-6">
            <!-- Score feedback -->
            <div class="text-center">
              <p class="text-2xl font-bold" :class="feedbackColor">
                {{ feedbackText }}
              </p>
              <p class="text-ink-300 text-sm mt-1" v-if="gameStore.currentRoundScore">
                +{{ gameStore.currentRoundScore.total }} points
                <span v-if="gameStore.streak > 1" class="text-accent-copper">
                  ({{ gameStore.streak }}x streak!)
                </span>
              </p>
              <!-- Show correct answer when player was wrong -->
              <div v-if="gameStore.currentRoundScore && gameStore.currentRoundScore.distance > 0" class="mt-3 text-sm">
                <p class="text-ink-300">
                  You said: <span class="text-ink-500 font-medium">{{ BUCKETS[gameStore.playerAnswer].label }}</span>
                </p>
                <p class="text-ink-300">
                  Answer: <span class="text-accent-teal font-medium">{{ BUCKETS[gameStore.correctBucket].label }}</span>
                </p>
              </div>
            </div>

            <!-- Timeline -->
            <TimelineVisualization
              :person-a="gameStore.personA"
              :person-b="gameStore.personB"
            />

            <!-- Bios -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <BiographyCard :person="gameStore.personA" side="a" />
              <BiographyCard :person="gameStore.personB" side="b" />
            </div>

            <!-- Connection -->
            <ConnectionCard
              :person-a="gameStore.personA"
              :person-b="gameStore.personB"
              :time-gap="gameStore.timeGap"
            />

            <!-- Next button -->
            <div class="text-center pt-2 pb-8">
              <button
                @click="nextRound"
                class="bg-accent-teal text-white px-8 py-3 rounded-xl text-base font-semibold
                       hover:bg-accent-teal/90 active:scale-95 transition-all touch-target shadow-md"
              >
                Next Pair
              </button>
            </div>
          </div>
        </template>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ArrowLeft, BarChart3 } from 'lucide-vue-next'
import { useGameStore } from '@/stores/game'
import { BUCKETS } from '@/utils/scoring'
import PersonCard from '@/components/game/PersonCard.vue'
import AnswerButtons from '@/components/game/AnswerButtons.vue'
import TimelineVisualization from '@/components/game/TimelineVisualization.vue'
import BiographyCard from '@/components/game/BiographyCard.vue'
import ConnectionCard from '@/components/game/ConnectionCard.vue'
import ScoreDisplay from '@/components/game/ScoreDisplay.vue'
import ContemporaryQuestion from '@/components/game/ContemporaryQuestion.vue'
import ContemporaryReveal from '@/components/game/ContemporaryReveal.vue'

const gameStore = useGameStore()

const feedbackText = computed(() => {
  if (!gameStore.currentRoundScore) return ''
  const d = gameStore.currentRoundScore.distance
  if (d === 0) return 'Exact!'
  if (d === 1) return 'Close!'
  if (d === 2) return 'Not bad'
  return 'Not quite'
})

const feedbackColor = computed(() => {
  if (!gameStore.currentRoundScore) return 'text-ink-500'
  const d = gameStore.currentRoundScore.distance
  if (d === 0) return 'text-accent-teal'
  if (d === 1) return 'text-accent-copper'
  if (d === 2) return 'text-ink-500'
  return 'text-red-500'
})

function handleAnswer(bucketIndex) {
  gameStore.submitAnswer(bucketIndex)
}

function handleContemporaryAnswer(optionIndex) {
  gameStore.submitAnswer(optionIndex)
}

function nextRound() {
  gameStore.startNewRound()
}
</script>

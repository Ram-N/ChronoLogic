<template>
  <div class="min-h-screen flex flex-col relative z-10">

    <!-- Top bar -->
    <div class="flex items-center justify-between px-4 py-3 safe-top">
      <button
        @click="$router.push('/')"
        class="text-ink-300 hover:text-ink-500 touch-target flex items-center gap-1"
      >
        <ArrowLeft :size="20" />
      </button>
      <span class="font-semibold text-ink-600 text-sm tracking-wide">Daily Challenge</span>
      <div class="w-8" />
    </div>

    <!-- Loading -->
    <div v-if="dailyStore.isLoading" class="flex-1 flex items-center justify-center">
      <p class="text-ink-400 text-sm">Loading today's puzzle...</p>
    </div>

    <!-- Error: no puzzle file found -->
    <div v-else-if="dailyStore.error" class="flex-1 flex items-center justify-center px-6">
      <div class="text-center max-w-sm">
        <p class="text-ink-600 font-medium mb-2">Puzzle unavailable</p>
        <p class="text-ink-400 text-sm mb-6">{{ dailyStore.error }}</p>
        <button @click="$router.push('/')" class="text-accent-teal text-sm underline">
          Back to home
        </button>
      </div>
    </div>

    <!-- Already completed today -->
    <div
      v-else-if="dailyStore.alreadyCompleted && !dailyStore.completed"
      class="flex-1 flex items-center justify-center px-6"
    >
      <!-- shouldn't normally show — alreadyCompleted always implies completed too -->
    </div>

    <template v-else-if="dailyStore.puzzle">

      <!-- Completed: navigating to results -->
      <div v-if="dailyStore.completed && !pendingReveal" class="flex-1 flex items-center justify-center">
        <p class="text-ink-400 text-sm">Loading results...</p>
      </div>

      <!-- Active game -->
      <div v-else class="flex-1 flex flex-col items-center px-4 pb-6">

        <!-- Progress bar -->
        <div class="w-full max-w-md mt-2 mb-5">
          <div class="flex gap-1.5">
            <div
              v-for="(q, i) in dailyStore.puzzle.questions"
              :key="q.id"
              class="flex-1 h-1.5 rounded-full transition-colors duration-300"
              :class="scoreColorForBar(i)"
            />
          </div>
          <p class="text-ink-300 text-xs text-center mt-2">
            <template v-if="pendingReveal">
              Q{{ pendingReveal.questionNumber }} of {{ dailyStore.puzzle.questions.length }}
              · {{ pendingReveal.question.points }} pts
            </template>
            <template v-else>
              Q{{ dailyStore.currentQuestionIndex + 1 }} of {{ dailyStore.puzzle.questions.length }}
              · {{ dailyStore.currentQuestion?.points }} pts
            </template>
          </p>
        </div>

        <!-- Question phase -->
        <template v-if="!pendingReveal && dailyStore.currentQuestion">
          <component
            :is="questionComponent"
            :round-data="dailyStore.currentQuestion.roundData"
            @answer="handleAnswer"
          />
        </template>

        <!-- Reveal phase -->
        <template v-else-if="pendingReveal">
          <component
            :is="revealComponent"
            :round-data="pendingReveal.question.roundData"
            :player-answer="pendingReveal.answer"
            :score="pendingReveal.score"
            :streak="0"
          />
          <div class="text-center pt-2 pb-8">
            <button
              @click="advance"
              class="bg-accent-teal text-white px-8 py-3 rounded-xl text-base font-semibold
                     hover:bg-accent-teal/90 active:scale-95 transition-all touch-target shadow-md"
            >
              {{ isLastQuestion ? 'See Results' : 'Next Question' }}
            </button>
          </div>
        </template>

      </div>
    </template>

  </div>
</template>

<script setup>
import { ref, computed, defineAsyncComponent, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import { useDailyStore } from '@/stores/daily'
import { getQuestionType } from '@/questionTypes/registry'

const router = useRouter()
const dailyStore = useDailyStore()

// pendingReveal holds the question data while the reveal component is shown.
// We capture it before submitAnswer() advances currentQuestionIndex.
const pendingReveal = ref(null) // { question, questionNumber, answer, score }

const isLastQuestion = computed(() =>
  pendingReveal.value &&
  dailyStore.puzzle &&
  pendingReveal.value.questionNumber >= dailyStore.puzzle.questions.length
)

const questionComponent = computed(() => {
  const q = dailyStore.currentQuestion
  if (!q) return null
  const type = getQuestionType(q.type)
  if (!type) return null
  return defineAsyncComponent(type.questionComponent)
})

const revealComponent = computed(() => {
  const q = pendingReveal.value?.question
  if (!q) return null
  const type = getQuestionType(q.type)
  if (!type) return null
  return defineAsyncComponent(type.revealComponent)
})

function scoreColorForBar(i) {
  const answeredCount = dailyStore.scores.length
  if (i < answeredCount) {
    return dailyStore.scores[i].exact ? 'bg-accent-teal' : 'bg-red-400'
  }
  if (i === dailyStore.currentQuestionIndex && !pendingReveal.value) {
    return 'bg-accent-teal/40'
  }
  return 'bg-parchment-300'
}

function handleAnswer(answer) {
  const question = dailyStore.currentQuestion
  if (!question) return

  // Compute score info for the reveal component
  const type = getQuestionType(question.type)
  let exact = false
  let scoreResult = { exact: false, base: 0, total: 0, streakMultiplier: 1 }

  if (type) {
    scoreResult = type.scoreAnswer(question.roundData, answer, 0)
    exact = scoreResult.exact
  }

  const earned = exact ? question.points : 0
  const questionNumber = dailyStore.currentQuestionIndex + 1

  // Snapshot before store advances the index
  pendingReveal.value = {
    question,
    questionNumber,
    answer,
    score: {
      ...scoreResult,
      base: earned,
      total: earned,
    },
  }

  // Advances currentQuestionIndex (and may set completed = true)
  dailyStore.submitAnswer(answer)
}

function advance() {
  const wasLast = isLastQuestion.value
  pendingReveal.value = null

  if (wasLast) {
    router.push('/daily/results')
  }
}

onMounted(async () => {
  // If already completed (from previous session or current), go to results
  if (dailyStore.alreadyCompleted || dailyStore.completed) {
    router.replace('/daily/results')
    return
  }

  // If puzzle isn't loaded yet (e.g. navigated directly to /daily), load it
  if (!dailyStore.puzzle) {
    await dailyStore.loadTodaysPuzzle()
    if (dailyStore.alreadyCompleted || dailyStore.completed) {
      router.replace('/daily/results')
    }
  }
})
</script>

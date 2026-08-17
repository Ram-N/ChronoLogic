import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { usePeopleStore } from './people'
import { calculateTimeGap, determineCorrectBucket, scoreAnswer } from '@/utils/scoring'

export const useGameStore = defineStore('game', () => {
  // Current round
  const personA = ref(null)
  const personB = ref(null)
  const playerAnswer = ref(null)
  const isRevealed = ref(false)

  // Session
  const totalRounds = ref(0)
  const correctCount = ref(0)
  const streak = ref(0)
  const bestStreak = ref(0)
  const totalScore = ref(0)
  const roundHistory = ref([])

  // Settings
  const difficulty = ref('all')
  const selectedCategories = ref([])

  // Recently shown people (avoid repeats)
  const recentPeopleIds = ref([])

  // Computed
  const correctBucket = computed(() => {
    if (!personA.value || !personB.value) return null
    const gap = calculateTimeGap(personA.value, personB.value)
    return determineCorrectBucket(gap)
  })

  const currentRoundScore = computed(() => {
    if (playerAnswer.value === null || correctBucket.value === null) return null
    return scoreAnswer(playerAnswer.value, correctBucket.value, streak.value)
  })

  const timeGap = computed(() => {
    if (!personA.value || !personB.value) return null
    return calculateTimeGap(personA.value, personB.value)
  })

  const accuracy = computed(() => {
    if (totalRounds.value === 0) return 0
    return Math.round((correctCount.value / totalRounds.value) * 100)
  })

  // Actions
  function startNewRound() {
    const peopleStore = usePeopleStore()
    let pool = [...peopleStore.allPeople]

    // Filter by difficulty
    if (difficulty.value !== 'all') {
      pool = pool.filter(p => p.difficulty === difficulty.value)
    }

    // Filter by categories
    if (selectedCategories.value.length > 0) {
      pool = pool.filter(p =>
        p.categories.some(c => selectedCategories.value.includes(c))
      )
    }

    // Remove recently shown
    const available = pool.filter(p => !recentPeopleIds.value.includes(p.id))
    const pickFrom = available.length >= 2 ? available : pool

    // Pick two random different people
    const shuffled = pickFrom.sort(() => Math.random() - 0.5)
    personA.value = shuffled[0]
    personB.value = shuffled[1]
    playerAnswer.value = null
    isRevealed.value = false

    // Track recent
    recentPeopleIds.value.push(shuffled[0].id, shuffled[1].id)
    if (recentPeopleIds.value.length > 20) {
      recentPeopleIds.value = recentPeopleIds.value.slice(-20)
    }
  }

  function submitAnswer(bucketIndex) {
    playerAnswer.value = bucketIndex
    isRevealed.value = true
    totalRounds.value++

    const score = scoreAnswer(bucketIndex, correctBucket.value, streak.value)

    if (bucketIndex === correctBucket.value) {
      correctCount.value++
      streak.value++
      if (streak.value > bestStreak.value) {
        bestStreak.value = streak.value
      }
    } else {
      streak.value = 0
    }

    totalScore.value += score.total

    roundHistory.value.push({
      personA: { id: personA.value.id, name: personA.value.name },
      personB: { id: personB.value.id, name: personB.value.name },
      playerAnswer: bucketIndex,
      correctAnswer: correctBucket.value,
      score: score.total,
      exact: bucketIndex === correctBucket.value,
    })
  }

  function resetSession() {
    personA.value = null
    personB.value = null
    playerAnswer.value = null
    isRevealed.value = false
    totalRounds.value = 0
    correctCount.value = 0
    streak.value = 0
    bestStreak.value = 0
    totalScore.value = 0
    roundHistory.value = []
    recentPeopleIds.value = []
  }

  function setDifficulty(level) {
    difficulty.value = level
  }

  function setCategories(cats) {
    selectedCategories.value = cats
  }

  return {
    personA,
    personB,
    playerAnswer,
    isRevealed,
    totalRounds,
    correctCount,
    streak,
    bestStreak,
    totalScore,
    roundHistory,
    difficulty,
    selectedCategories,
    correctBucket,
    currentRoundScore,
    timeGap,
    accuracy,
    startNewRound,
    submitAnswer,
    resetSession,
    setDifficulty,
    setCategories,
  }
})

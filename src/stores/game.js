import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { usePeopleStore } from './people'
import { useEventsStore } from './events'
import { pickRandomType, getQuestionType } from '@/questionTypes/registry'

export const useGameStore = defineStore('game', () => {
  // Current round — generic
  const roundType = ref(null)       // question type id string
  const roundData = ref(null)       // opaque object from generateRound()
  const playerAnswer = ref(null)    // whatever the player submitted
  const isRevealed = ref(false)
  const currentScore = ref(null)    // result from scoreAnswer()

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
  const activeGame = ref('chronologic') // 'chronologic' | 'coexist' | 'historia'

  // Derived from difficulty: controls which event importance levels appear on timeline markers
  // easy → Level 1 only, medium → Level 1+2, all/expert → all levels
  const markerImportance = computed(() => {
    if (difficulty.value === 'easy')   return 1
    if (difficulty.value === 'medium') return 2
    return 3
  })

  // Recently shown people (avoid repeats)
  const recentPeopleIds = ref([])

  // Computed
  const accuracy = computed(() => {
    if (totalRounds.value === 0) return 0
    return Math.round((correctCount.value / totalRounds.value) * 100)
  })

  // Shared helpers (passed to generateRound)
  function getFilteredPool() {
    const peopleStore = usePeopleStore()
    let pool = [...peopleStore.allPeople]

    if (difficulty.value !== 'all') {
      pool = pool.filter(p => p.difficulty === difficulty.value)
    }
    if (selectedCategories.value.length > 0) {
      pool = pool.filter(p =>
        p.categories.some(c => selectedCategories.value.includes(c))
      )
    }
    return pool
  }

  function pickAvailable(pool, count) {
    const available = pool.filter(p => !recentPeopleIds.value.includes(p.id))
    const pickFrom = available.length >= count ? available : pool
    return pickFrom.sort(() => Math.random() - 0.5).slice(0, count)
  }

  function trackRecent(ids) {
    recentPeopleIds.value.push(...ids)
    if (recentPeopleIds.value.length > 20) {
      recentPeopleIds.value = recentPeopleIds.value.slice(-20)
    }
  }

  // Actions
  async function startNewRound() {
    const type = pickRandomType(activeGame.value)
    if (!type) {
      console.error('No question types registered')
      return
    }

    const pool = getFilteredPool()

    // Load events if this type needs them
    let events = []
    if (type.requiresEvents) {
      const eventsStore = useEventsStore()
      await eventsStore.loadEvents()
      events = eventsStore.allEvents
    }

    const data = type.generateRound(pool, pickAvailable, events)

    if (!data) {
      // Type couldn't generate (e.g. not enough people) — fall back to a safe type for this game
      const fallbackId = activeGame.value === 'chronologic' ? 'time-gap'
                       : activeGame.value === 'coexist'     ? 'shared-lifetime'
                       : 'who-alive-during'
      const fallback = getQuestionType(fallbackId)
      let fallbackEvents = []
      if (fallback.requiresEvents) {
        const eventsStore = useEventsStore()
        await eventsStore.loadEvents()
        fallbackEvents = eventsStore.allEvents
      }
      const fallbackData = fallback.generateRound(pool, pickAvailable, fallbackEvents)
      roundType.value = fallback.id
      roundData.value = fallbackData
    } else {
      roundType.value = type.id
      roundData.value = data
    }

    playerAnswer.value = null
    isRevealed.value = false
    currentScore.value = null

    if (roundData.value?.usedPeopleIds) {
      trackRecent(roundData.value.usedPeopleIds)
    }
  }

  function submitAnswer(answer) {
    const type = getQuestionType(roundType.value)
    if (!type) return

    playerAnswer.value = answer
    isRevealed.value = true
    totalRounds.value++

    const scoreResult = type.scoreAnswer(roundData.value, answer, streak.value)
    currentScore.value = scoreResult

    if (scoreResult.exact) {
      correctCount.value++
      streak.value++
      if (streak.value > bestStreak.value) {
        bestStreak.value = streak.value
      }
    } else {
      streak.value = 0
    }

    totalScore.value += scoreResult.total

    const historyEntry = type.buildHistoryEntry(roundData.value, answer, scoreResult)
    roundHistory.value.push(historyEntry)
  }

  function resetSession() {
    roundType.value = null
    roundData.value = null
    playerAnswer.value = null
    isRevealed.value = false
    currentScore.value = null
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

  function setActiveGame(game) {
    activeGame.value = game
  }

  return {
    roundType,
    roundData,
    playerAnswer,
    isRevealed,
    currentScore,
    totalRounds,
    correctCount,
    streak,
    bestStreak,
    totalScore,
    roundHistory,
    difficulty,
    selectedCategories,
    activeGame,
    markerImportance,
    accuracy,
    startNewRound,
    submitAnswer,
    resetSession,
    setDifficulty,
    setCategories,
    setActiveGame,
  }
})

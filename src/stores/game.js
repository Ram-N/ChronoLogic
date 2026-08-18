import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { usePeopleStore } from './people'
import {
  calculateTimeGap,
  determineCorrectBucket,
  scoreAnswer,
  getVisibleBuckets,
  calculateClosestContemporary,
  scoreContemporaryAnswer,
  timeDist,
} from '@/utils/scoring'

export const useGameStore = defineStore('game', () => {
  // Current round
  const personA = ref(null)
  const personB = ref(null)
  const playerAnswer = ref(null)
  const isRevealed = ref(false)

  // Round type: 'time-gap' or 'closest-contemporary'
  const roundType = ref('time-gap')

  // Closest-contemporary state
  const anchorPerson = ref(null)
  const optionPeople = ref([])       // array of 3
  const playerOptionChoice = ref(null) // index into optionPeople
  const sortedOptions = ref([])       // cached sorted results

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

  // Computed — time-gap
  const correctBucket = computed(() => {
    if (!personA.value || !personB.value) return null
    const gap = calculateTimeGap(personA.value, personB.value)
    return determineCorrectBucket(gap)
  })

  const visibleBuckets = computed(() => {
    if (correctBucket.value === null) return [0, 1, 2, 3, 4]
    return getVisibleBuckets(correctBucket.value)
  })

  const currentRoundScore = computed(() => {
    if (roundType.value === 'closest-contemporary') {
      if (playerOptionChoice.value === null || sortedOptions.value.length === 0) return null
      const correctIdx = sortedOptions.value[0].originalIndex
      return scoreContemporaryAnswer(playerOptionChoice.value, correctIdx, sortedOptions.value, streak.value)
    }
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

  // Computed — closest-contemporary
  const correctOptionIndex = computed(() => {
    if (sortedOptions.value.length === 0) return null
    return sortedOptions.value[0].originalIndex
  })

  // Helpers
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
  function startNewRound() {
    // Alternate between question types
    const type = Math.random() < 0.5 ? 'time-gap' : 'closest-contemporary'
    roundType.value = type

    if (type === 'closest-contemporary') {
      startContemporaryRound()
    } else {
      startTimeGapRound()
    }
  }

  function startTimeGapRound() {
    const pool = getFilteredPool()
    const picked = pickAvailable(pool, 2)

    personA.value = picked[0]
    personB.value = picked[1]
    playerAnswer.value = null
    isRevealed.value = false

    // Clear contemporary state
    anchorPerson.value = null
    optionPeople.value = []
    playerOptionChoice.value = null
    sortedOptions.value = []

    trackRecent([picked[0].id, picked[1].id])
  }

  function startContemporaryRound() {
    const pool = getFilteredPool()
    if (pool.length < 4) {
      // Not enough people, fall back to time-gap
      roundType.value = 'time-gap'
      startTimeGapRound()
      return
    }

    // Pick 4 people: 1 anchor + 3 options
    const picked = pickAvailable(pool, 4)
    const anchor = picked[0]
    const options = picked.slice(1)

    // Check that the closest is meaningfully closer than runner-up
    const sorted = calculateClosestContemporary(anchor, options)
    const closestDist = sorted[0].distance
    const runnerUpDist = sorted[1].distance

    // Require at least 30% closer OR 50+ years closer
    const hasGoodSpread = runnerUpDist > 0 &&
      (closestDist < runnerUpDist * 0.7 || (runnerUpDist - closestDist) >= 50)

    if (!hasGoodSpread) {
      // Try a few more times with different picks
      for (let attempt = 0; attempt < 5; attempt++) {
        const retry = pickAvailable(pool, 4)
        const rAnchor = retry[0]
        const rOptions = retry.slice(1)
        const rSorted = calculateClosestContemporary(rAnchor, rOptions)
        const rClosest = rSorted[0].distance
        const rRunner = rSorted[1].distance

        if (rRunner > 0 && (rClosest < rRunner * 0.7 || (rRunner - rClosest) >= 50)) {
          setContemporaryState(rAnchor, rOptions, rSorted)
          return
        }
      }
      // Accept whatever we have after retries
    }

    setContemporaryState(anchor, options, sorted)
  }

  function setContemporaryState(anchor, options, sorted) {
    anchorPerson.value = anchor
    optionPeople.value = options
    sortedOptions.value = sorted
    playerOptionChoice.value = null
    isRevealed.value = false

    // Clear time-gap state
    personA.value = null
    personB.value = null
    playerAnswer.value = null

    trackRecent([anchor.id, ...options.map(o => o.id)])
  }

  function submitAnswer(answer) {
    if (roundType.value === 'closest-contemporary') {
      submitContemporaryAnswer(answer)
    } else {
      submitTimeGapAnswer(answer)
    }
  }

  function submitTimeGapAnswer(bucketIndex) {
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
      roundType: 'time-gap',
      personA: { id: personA.value.id, name: personA.value.name },
      personB: { id: personB.value.id, name: personB.value.name },
      playerAnswer: bucketIndex,
      correctAnswer: correctBucket.value,
      score: score.total,
      exact: bucketIndex === correctBucket.value,
    })
  }

  function submitContemporaryAnswer(optionIndex) {
    playerOptionChoice.value = optionIndex
    isRevealed.value = true
    totalRounds.value++

    const correctIdx = sortedOptions.value[0].originalIndex
    const score = scoreContemporaryAnswer(optionIndex, correctIdx, sortedOptions.value, streak.value)

    if (score.exact) {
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
      roundType: 'closest-contemporary',
      anchor: { id: anchorPerson.value.id, name: anchorPerson.value.name },
      options: optionPeople.value.map(p => ({ id: p.id, name: p.name })),
      playerChoice: optionIndex,
      correctChoice: correctIdx,
      score: score.total,
      exact: score.exact,
    })
  }

  function resetSession() {
    personA.value = null
    personB.value = null
    playerAnswer.value = null
    isRevealed.value = false
    roundType.value = 'time-gap'
    anchorPerson.value = null
    optionPeople.value = []
    playerOptionChoice.value = null
    sortedOptions.value = []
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
    roundType,
    anchorPerson,
    optionPeople,
    playerOptionChoice,
    sortedOptions,
    correctOptionIndex,
    totalRounds,
    correctCount,
    streak,
    bestStreak,
    totalScore,
    roundHistory,
    difficulty,
    selectedCategories,
    correctBucket,
    visibleBuckets,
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

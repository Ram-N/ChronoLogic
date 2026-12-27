import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getQuestionType } from '@/questionTypes/registry'

export const useDailyStore = defineStore('daily', () => {
  const puzzle = ref(null)
  const isLoading = ref(false)
  const error = ref(null)

  const currentQuestionIndex = ref(0)
  const answers = ref([])
  // scores: [{ earned, max, exact }]
  const scores = ref([])
  const startTime = ref(null)
  const endTime = ref(null)
  const completed = ref(false)
  const alreadyCompleted = ref(false)

  const totalScore = computed(() => scores.value.reduce((sum, s) => sum + s.earned, 0))
  const maxScore = computed(() => puzzle.value?.questions.reduce((sum, q) => sum + q.points, 0) ?? 100)

  const currentQuestion = computed(() => {
    if (!puzzle.value) return null
    return puzzle.value.questions[currentQuestionIndex.value] ?? null
  })

  function storageKey(dateStr) {
    return `chronologic-daily-${dateStr}`
  }

  function todayDateStr() {
    return new Date().toISOString().slice(0, 10)
  }

  async function loadTodaysPuzzle() {
    return loadPuzzle(todayDateStr())
  }

  async function loadPuzzle(dateStr) {
    isLoading.value = true
    error.value = null

    try {
      const res = await fetch(`/data/daily/${dateStr}.json`)
      if (!res.ok) throw new Error(`No puzzle available for ${dateStr} (${res.status})`)
      puzzle.value = await res.json()

      const stored = localStorage.getItem(storageKey(dateStr))
      if (stored) {
        // Already completed — restore saved state
        const saved = JSON.parse(stored)
        scores.value = saved.scores
        answers.value = saved.answers
        startTime.value = saved.startTime
        endTime.value = saved.endTime
        currentQuestionIndex.value = puzzle.value.questions.length
        completed.value = true
        alreadyCompleted.value = true
      } else {
        // Fresh game
        currentQuestionIndex.value = 0
        answers.value = []
        scores.value = []
        startTime.value = Date.now()
        endTime.value = null
        completed.value = false
        alreadyCompleted.value = false
      }
    } catch (err) {
      error.value = err.message
    } finally {
      isLoading.value = false
    }
  }

  function submitAnswer(answer) {
    if (!puzzle.value || completed.value) return

    const question = puzzle.value.questions[currentQuestionIndex.value]
    if (!question) return

    // Determine correctness via the registered question type's scorer
    let exact = false
    const type = getQuestionType(question.type)
    if (type) {
      const result = type.scoreAnswer(question.roundData, answer, 0)
      exact = result.exact
    } else {
      // Fallback: structural equality against stored correctAnswer
      exact = JSON.stringify(answer) === JSON.stringify(question.correctAnswer)
    }

    answers.value.push(answer)
    scores.value.push({ earned: exact ? question.points : 0, max: question.points, exact })
    currentQuestionIndex.value++

    if (currentQuestionIndex.value >= puzzle.value.questions.length) {
      completed.value = true
      endTime.value = Date.now()
      saveResult()
    }
  }

  function saveResult() {
    if (!puzzle.value) return
    const key = storageKey(puzzle.value.puzzle_id)
    localStorage.setItem(key, JSON.stringify({
      puzzle_id: puzzle.value.puzzle_id,
      scores: scores.value,
      answers: answers.value,
      startTime: startTime.value,
      endTime: endTime.value,
      totalScore: totalScore.value,
    }))
  }

  /** Consecutive days with a finished daily on this device, ending today (or yesterday, if today isn't played yet). */
  function currentStreak() {
    const day = new Date(`${todayDateStr()}T00:00:00Z`)
    const played = () => localStorage.getItem(storageKey(day.toISOString().slice(0, 10))) !== null
    if (!played()) day.setUTCDate(day.getUTCDate() - 1)
    let streak = 0
    while (played()) {
      streak++
      day.setUTCDate(day.getUTCDate() - 1)
    }
    return streak
  }

  function elapsedSeconds() {
    if (!startTime.value) return 0
    return Math.floor(((endTime.value ?? Date.now()) - startTime.value) / 1000)
  }

  return {
    puzzle,
    isLoading,
    error,
    currentQuestionIndex,
    answers,
    scores,
    startTime,
    endTime,
    completed,
    alreadyCompleted,
    totalScore,
    maxScore,
    currentQuestion,
    loadTodaysPuzzle,
    loadPuzzle,
    submitAnswer,
    elapsedSeconds,
    currentStreak,
  }
})

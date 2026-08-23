export default {
  id: 'lifetime-sandwich',
  name: 'Lifetime Sandwich',
  game: 'coexist',
  difficulty: 'medium',
  requiresEvents: false,

  generateRound(pool, pickAvailable) {
    if (pool.length < 6) return null

    const now = new Date().getFullYear()

    function midpoint(p) {
      return (p.birthYear + (p.deathYear ?? now)) / 2
    }

    for (let attempt = 0; attempt < 10; attempt++) {
      const picked = pickAvailable(pool, 6)

      // Sort by midpoint to find clear earlier/later anchors
      const sorted = [...picked].sort((a, b) => midpoint(a) - midpoint(b))
      const earlier = sorted[0]
      const later = sorted[sorted.length - 1]
      const candidates = sorted.slice(1, -1) // middle 4

      const earlierMid = midpoint(earlier)
      const laterMid = midpoint(later)

      // Find candidates whose midpoint falls between anchors
      const between = candidates.filter(p => {
        const m = midpoint(p)
        return m > earlierMid && m < laterMid
      })

      const outside = candidates.filter(p => {
        const m = midpoint(p)
        return m <= earlierMid || m >= laterMid
      })

      if (between.length >= 1 && outside.length >= 3) {
        const correctPerson = between[0]
        const distractors = outside.slice(0, 3)
        const options = [correctPerson, ...distractors].sort(() => Math.random() - 0.5)
        const correctIndex = options.indexOf(correctPerson)

        return {
          earlier,
          later,
          options,
          correctIndex,
          correctPerson,
          usedPeopleIds: [earlier.id, later.id, ...options.map(p => p.id)],
        }
      }
    }

    return null
  },

  scoreAnswer(roundData, playerAnswer, streak) {
    const exact = playerAnswer === roundData.correctIndex
    const base = exact ? 100 : 0
    const streakMultiplier = exact ? 1 + (streak * 0.1) : 1
    const total = Math.round(base * streakMultiplier)
    return { base, total, exact, streakMultiplier }
  },

  buildHistoryEntry(roundData, playerAnswer, scoreResult) {
    return {
      roundType: 'lifetime-sandwich',
      earlier: { id: roundData.earlier.id, name: roundData.earlier.name },
      later: { id: roundData.later.id, name: roundData.later.name },
      correctPerson: { id: roundData.correctPerson.id, name: roundData.correctPerson.name },
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: `${roundData.earlier.name} ← ? → ${roundData.later.name}`,
      typeLabel: 'Lifetime Sandwich',
    }
  },

  questionComponent: () => import('@/components/game/LifetimeSandwichQuestion.vue'),
  revealComponent: () => import('@/components/game/LifetimeSandwichReveal.vue'),
}

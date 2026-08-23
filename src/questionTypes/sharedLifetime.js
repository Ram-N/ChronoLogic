export default {
  id: 'shared-lifetime',
  name: 'Shared Lifetime',
  game: 'coexist',
  difficulty: 'medium',
  requiresEvents: false,

  generateRound(pool, pickAvailable) {
    if (pool.length < 8) return null

    const now = new Date().getFullYear()

    function hasOverlap(a, b) {
      const aEnd = a.deathYear ?? now
      const bEnd = b.deathYear ?? now
      return a.birthYear < bEnd && b.birthYear < aEnd
    }

    function overlapYears(a, b) {
      const aEnd = a.deathYear ?? now
      const bEnd = b.deathYear ?? now
      return Math.max(0, Math.min(aEnd, bEnd) - Math.max(a.birthYear, b.birthYear))
    }

    // Try to find 1 overlapping pair + 3 non-overlapping pairs
    for (let attempt = 0; attempt < 10; attempt++) {
      const picked = pickAvailable(pool, 8)
      const pairs = []
      for (let i = 0; i < 8; i += 2) {
        pairs.push([picked[i], picked[i + 1]])
      }

      const overlapping = pairs.filter(([a, b]) => hasOverlap(a, b))
      const nonOverlapping = pairs.filter(([a, b]) => !hasOverlap(a, b))

      if (overlapping.length >= 1 && nonOverlapping.length >= 3) {
        // Pick the best overlapping pair (most overlap years)
        overlapping.sort((x, y) => overlapYears(y[0], y[1]) - overlapYears(x[0], x[1]))
        const correctPair = overlapping[0]
        const distractors = nonOverlapping.slice(0, 3)
        const allPairs = [correctPair, ...distractors].sort(() => Math.random() - 0.5)
        const correctIndex = allPairs.indexOf(correctPair)

        return {
          pairs: allPairs,
          correctIndex,
          correctPair,
          usedPeopleIds: allPairs.flat().map(p => p.id),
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
    const correct = roundData.correctPair
    return {
      roundType: 'shared-lifetime',
      correctPair: correct.map(p => ({ id: p.id, name: p.name })),
      playerChoice: playerAnswer,
      correctChoice: roundData.correctIndex,
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: `${correct[0].name} & ${correct[1].name}`,
      typeLabel: 'Shared Lifetime',
    }
  },

  questionComponent: () => import('@/components/game/SharedLifetimeQuestion.vue'),
  revealComponent: () => import('@/components/game/SharedLifetimeReveal.vue'),
}

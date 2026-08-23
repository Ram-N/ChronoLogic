export default {
  id: 'longest-overlap',
  name: 'Longest Overlap',
  game: 'chronologic',
  difficulty: 'medium',
  requiresEvents: false,

  generateRound(pool, pickAvailable) {
    if (pool.length < 4) return null

    const now = new Date().getFullYear()

    function overlapYears(a, b) {
      const aEnd = a.deathYear ?? now
      const bEnd = b.deathYear ?? now
      return Math.max(0, Math.min(aEnd, bEnd) - Math.max(a.birthYear, b.birthYear))
    }

    for (let attempt = 0; attempt < 10; attempt++) {
      const picked = pickAvailable(pool, 4)
      const anchor = picked[0]
      const options = picked.slice(1)

      // Calculate overlaps
      const ranked = options
        .map((person, originalIndex) => ({
          person,
          originalIndex,
          overlap: overlapYears(anchor, person),
        }))
        .sort((a, b) => b.overlap - a.overlap)

      // Need at least the top option to have some overlap
      if (ranked[0].overlap > 0) {
        // Need meaningful spread between top and runner-up
        if (ranked.length >= 2 && ranked[0].overlap > ranked[1].overlap) {
          return {
            anchor,
            options,
            rankedOptions: ranked,
            usedPeopleIds: [anchor.id, ...options.map(p => p.id)],
          }
        }
      }
    }

    return null
  },

  scoreAnswer(roundData, playerAnswer, streak) {
    // Find where player's pick ranks (0 = most overlap)
    const rank = roundData.rankedOptions.findIndex(o => o.originalIndex === playerAnswer)

    let base = 0
    let exact = false
    if (rank === 0) { base = 100; exact = true }
    else if (rank === 1) base = 30

    const streakMultiplier = exact ? 1 + (streak * 0.1) : 1
    const total = Math.round(base * streakMultiplier)

    return { base, total, exact, streakMultiplier, rank }
  },

  buildHistoryEntry(roundData, playerAnswer, scoreResult) {
    const best = roundData.rankedOptions[0]
    return {
      roundType: 'longest-overlap',
      anchor: { id: roundData.anchor.id, name: roundData.anchor.name },
      bestOption: { id: best.person.id, name: best.person.name },
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: `${roundData.anchor.name} → ${best.person.name}`,
      typeLabel: 'Longest Overlap',
    }
  },

  questionComponent: () => import('@/components/game/LongestOverlapQuestion.vue'),
  revealComponent: () => import('@/components/game/LongestOverlapReveal.vue'),
}

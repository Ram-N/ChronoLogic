export default {
  id: 'same-generation',
  name: 'Same Generation?',
  game: 'chronologic',
  difficulty: 'easy',
  requiresEvents: false,

  generateRound(pool, pickAvailable) {
    if (pool.length < 4) return null

    for (let attempt = 0; attempt < 10; attempt++) {
      const picked = pickAvailable(pool, 4)
      const anchor = picked[0]
      const options = picked.slice(1)

      // Score each option by how close their birth year is to anchor's
      const scored = options.map((person, originalIndex) => ({
        person,
        originalIndex,
        gap: Math.abs(person.birthYear - anchor.birthYear),
      })).sort((a, b) => a.gap - b.gap)

      // Best candidate should be within ±20 years
      // Others should be further away (>40 years ideally)
      if (scored[0].gap <= 20 && scored[1].gap > 40) {
        return {
          anchor,
          options,
          rankedOptions: scored,
          correctIndex: scored[0].originalIndex,
          correctPerson: scored[0].person,
          usedPeopleIds: [anchor.id, ...options.map(p => p.id)],
        }
      }
    }

    // Fallback: just pick the closest regardless
    const picked = pickAvailable(pool, 4)
    const anchor = picked[0]
    const options = picked.slice(1)
    const scored = options.map((person, originalIndex) => ({
      person,
      originalIndex,
      gap: Math.abs(person.birthYear - anchor.birthYear),
    })).sort((a, b) => a.gap - b.gap)

    return {
      anchor,
      options,
      rankedOptions: scored,
      correctIndex: scored[0].originalIndex,
      correctPerson: scored[0].person,
      usedPeopleIds: [anchor.id, ...options.map(p => p.id)],
    }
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
      roundType: 'same-generation',
      anchor: { id: roundData.anchor.id, name: roundData.anchor.name },
      correctPerson: { id: roundData.correctPerson.id, name: roundData.correctPerson.name },
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: `${roundData.anchor.name} → ${roundData.correctPerson.name}`,
      typeLabel: 'Same Generation?',
    }
  },

  questionComponent: () => import('@/components/game/SameGenerationQuestion.vue'),
  revealComponent: () => import('@/components/game/SameGenerationReveal.vue'),
}

export default {
  id: 'who-came-first',
  name: 'Who Came First?',
  game: 'chronologic',
  difficulty: 'easy',
  requiresEvents: false,

  generateRound(pool, pickAvailable) {
    if (pool.length < 4) return null

    // Pick 4 people with distinct birth years
    for (let attempt = 0; attempt < 6; attempt++) {
      const picked = pickAvailable(pool, 4)
      const birthYears = picked.map(p => p.birthYear)
      const unique = new Set(birthYears)
      if (unique.size === 4) {
        // Shuffle the display order
        const displayOrder = [...picked].sort(() => Math.random() - 0.5)
        const correctOrder = [...picked].sort((a, b) => a.birthYear - b.birthYear)

        return {
          people: displayOrder,
          correctOrder,
          usedPeopleIds: picked.map(p => p.id),
        }
      }
    }

    // Accept even with some duplicates
    const picked = pickAvailable(pool, 4)
    const displayOrder = [...picked].sort(() => Math.random() - 0.5)
    const correctOrder = [...picked].sort((a, b) => a.birthYear - b.birthYear)

    return {
      people: displayOrder,
      correctOrder,
      usedPeopleIds: picked.map(p => p.id),
    }
  },

  scoreAnswer(roundData, playerAnswer, streak) {
    // playerAnswer is array of person ids in player's order
    const correctIds = roundData.correctOrder.map(p => p.id)
    let correctPositions = 0
    for (let i = 0; i < correctIds.length; i++) {
      if (playerAnswer[i] === correctIds[i]) correctPositions++
    }

    const exact = correctPositions === correctIds.length
    const base = correctPositions * 25
    const streakMultiplier = exact ? 1 + (streak * 0.1) : 1
    const total = Math.round(base * streakMultiplier)

    return { base, total, exact, streakMultiplier, correctPositions }
  },

  buildHistoryEntry(roundData, playerAnswer, scoreResult) {
    return {
      roundType: 'who-came-first',
      people: roundData.people.map(p => ({ id: p.id, name: p.name })),
      playerOrder: playerAnswer,
      correctOrder: roundData.correctOrder.map(p => p.id),
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: roundData.people.map(p => p.name.split(' ').pop()).join(', '),
      typeLabel: 'Who Came First?',
    }
  },

  questionComponent: () => import('@/components/game/WhoCameFirstQuestion.vue'),
  revealComponent: () => import('@/components/game/WhoCameFirstReveal.vue'),
}

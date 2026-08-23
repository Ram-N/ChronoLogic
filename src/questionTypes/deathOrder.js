const now = new Date().getFullYear()

export default {
  id: 'death-order',
  name: 'Death Order',
  game: 'chronologic',
  difficulty: 'medium',
  requiresEvents: false,

  generateRound(pool, pickAvailable) {
    // Only people who have died
    const deceased = pool.filter(p => p.deathYear != null)
    if (deceased.length < 4) return null

    for (let attempt = 0; attempt < 6; attempt++) {
      const picked = pickAvailable(deceased, 4)
      const deathYears = new Set(picked.map(p => p.deathYear))
      if (deathYears.size === 4) {
        const displayOrder = [...picked].sort(() => Math.random() - 0.5)
        const correctOrder = [...picked].sort((a, b) => a.deathYear - b.deathYear)

        return {
          people: displayOrder,
          correctOrder,
          usedPeopleIds: picked.map(p => p.id),
        }
      }
    }

    const picked = pickAvailable(deceased, 4)
    const displayOrder = [...picked].sort(() => Math.random() - 0.5)
    const correctOrder = [...picked].sort((a, b) => a.deathYear - b.deathYear)

    return {
      people: displayOrder,
      correctOrder,
      usedPeopleIds: picked.map(p => p.id),
    }
  },

  scoreAnswer(roundData, playerAnswer, streak) {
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
      roundType: 'death-order',
      people: roundData.people.map(p => ({ id: p.id, name: p.name })),
      playerOrder: playerAnswer,
      correctOrder: roundData.correctOrder.map(p => p.id),
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: roundData.people.map(p => p.name.split(' ').pop()).join(', '),
      typeLabel: 'Death Order',
    }
  },

  questionComponent: () => import('@/components/game/DeathOrderQuestion.vue'),
  revealComponent: () => import('@/components/game/DeathOrderReveal.vue'),
}

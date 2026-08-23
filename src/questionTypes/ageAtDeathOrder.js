export default {
  id: 'age-at-death-order',
  name: 'Age-at-Death Order',
  game: 'chronologic',
  difficulty: 'hard',
  requiresEvents: false,

  generateRound(pool, pickAvailable) {
    const deceased = pool.filter(p => p.deathYear != null)
    if (deceased.length < 4) return null

    for (let attempt = 0; attempt < 8; attempt++) {
      const picked = pickAvailable(deceased, 4)
      const ages = picked.map(p => p.deathYear - p.birthYear)
      const unique = new Set(ages)

      // Want distinct ages with meaningful spread
      if (unique.size >= 3) {
        const sorted = [...ages].sort((a, b) => a - b)
        const spread = sorted[sorted.length - 1] - sorted[0]
        if (spread >= 15 || attempt >= 6) {
          const displayOrder = [...picked].sort(() => Math.random() - 0.5)
          const correctOrder = [...picked].sort(
            (a, b) => (a.deathYear - a.birthYear) - (b.deathYear - b.birthYear)
          )

          return {
            people: displayOrder,
            correctOrder,
            ages: Object.fromEntries(picked.map(p => [p.id, p.deathYear - p.birthYear])),
            usedPeopleIds: picked.map(p => p.id),
          }
        }
      }
    }

    const picked = pickAvailable(deceased, 4)
    const displayOrder = [...picked].sort(() => Math.random() - 0.5)
    const correctOrder = [...picked].sort(
      (a, b) => (a.deathYear - a.birthYear) - (b.deathYear - b.birthYear)
    )

    return {
      people: displayOrder,
      correctOrder,
      ages: Object.fromEntries(picked.map(p => [p.id, p.deathYear - p.birthYear])),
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
      roundType: 'age-at-death-order',
      people: roundData.people.map(p => ({ id: p.id, name: p.name })),
      playerOrder: playerAnswer,
      correctOrder: roundData.correctOrder.map(p => p.id),
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: roundData.people.map(p => p.name.split(' ').pop()).join(', '),
      typeLabel: 'Lifespan Order',
    }
  },

  questionComponent: () => import('@/components/game/AgeAtDeathOrderQuestion.vue'),
  revealComponent: () => import('@/components/game/AgeAtDeathOrderReveal.vue'),
}

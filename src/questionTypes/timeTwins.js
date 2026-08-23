export default {
  id: 'time-twins',
  name: 'Time Twins',
  game: 'chronologic',
  difficulty: 'medium',
  requiresEvents: false,

  generateRound(pool, pickAvailable) {
    if (pool.length < 4) return null

    for (let attempt = 0; attempt < 10; attempt++) {
      const picked = pickAvailable(pool, 4)

      // Find the closest pair by birth year
      let bestDist = Infinity
      let bestPair = null
      const allDistances = []

      for (let i = 0; i < picked.length; i++) {
        for (let j = i + 1; j < picked.length; j++) {
          const dist = Math.abs(picked[i].birthYear - picked[j].birthYear)
          allDistances.push({ indices: [i, j], dist })
          if (dist < bestDist) {
            bestDist = dist
            bestPair = [i, j]
          }
        }
      }

      // Ensure the closest pair is meaningfully closer than runner-up
      allDistances.sort((a, b) => a.dist - b.dist)
      if (allDistances.length >= 2 && allDistances[0].dist < allDistances[1].dist) {
        return {
          people: picked,
          correctPair: bestPair,
          correctPeople: [picked[bestPair[0]], picked[bestPair[1]]],
          birthGap: bestDist,
          allDistances,
          usedPeopleIds: picked.map(p => p.id),
        }
      }
    }

    // Accept whatever we have
    const picked = pickAvailable(pool, 4)
    let bestDist = Infinity
    let bestPair = [0, 1]
    const allDistances = []

    for (let i = 0; i < picked.length; i++) {
      for (let j = i + 1; j < picked.length; j++) {
        const dist = Math.abs(picked[i].birthYear - picked[j].birthYear)
        allDistances.push({ indices: [i, j], dist })
        if (dist < bestDist) {
          bestDist = dist
          bestPair = [i, j]
        }
      }
    }

    return {
      people: picked,
      correctPair: bestPair,
      correctPeople: [picked[bestPair[0]], picked[bestPair[1]]],
      birthGap: bestDist,
      allDistances,
      usedPeopleIds: picked.map(p => p.id),
    }
  },

  scoreAnswer(roundData, playerAnswer, streak) {
    const correct = [...roundData.correctPair].sort((a, b) => a - b)
    const player = [...playerAnswer].sort((a, b) => a - b)
    const exact = correct[0] === player[0] && correct[1] === player[1]

    const base = exact ? 100 : 0
    const streakMultiplier = exact ? 1 + (streak * 0.1) : 1
    const total = Math.round(base * streakMultiplier)
    return { base, total, exact, streakMultiplier }
  },

  buildHistoryEntry(roundData, playerAnswer, scoreResult) {
    return {
      roundType: 'time-twins',
      correctPair: roundData.correctPeople.map(p => ({ id: p.id, name: p.name })),
      birthGap: roundData.birthGap,
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: `${roundData.correctPeople[0].name} & ${roundData.correctPeople[1].name}`,
      typeLabel: 'Time Twins',
    }
  },

  questionComponent: () => import('@/components/game/TimeTwinsQuestion.vue'),
  revealComponent: () => import('@/components/game/TimeTwinsReveal.vue'),
}

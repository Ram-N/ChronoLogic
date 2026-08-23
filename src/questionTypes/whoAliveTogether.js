export default {
  id: 'who-alive-together',
  name: 'Who Was Alive Together?',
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

    for (let attempt = 0; attempt < 10; attempt++) {
      const picked = pickAvailable(pool, 4)

      // Find all overlapping pairs
      const overlappingPairs = []
      const nonOverlappingPairs = []
      for (let i = 0; i < picked.length; i++) {
        for (let j = i + 1; j < picked.length; j++) {
          if (hasOverlap(picked[i], picked[j])) {
            overlappingPairs.push([i, j])
          } else {
            nonOverlappingPairs.push([i, j])
          }
        }
      }

      // Need exactly 1 overlapping pair for a clear answer
      if (overlappingPairs.length === 1) {
        const [ci, cj] = overlappingPairs[0]
        return {
          people: picked,
          correctPair: [ci, cj],
          correctPeople: [picked[ci], picked[cj]],
          usedPeopleIds: picked.map(p => p.id),
        }
      }
    }

    // Fallback: try with more people for better odds
    for (let attempt = 0; attempt < 5; attempt++) {
      const picked = pickAvailable(pool, 4)
      const overlappingPairs = []
      for (let i = 0; i < picked.length; i++) {
        for (let j = i + 1; j < picked.length; j++) {
          if (hasOverlap(picked[i], picked[j])) {
            overlappingPairs.push([i, j])
          }
        }
      }
      if (overlappingPairs.length >= 1) {
        // Pick the pair with most overlap
        const best = overlappingPairs.sort((a, b) => {
          const overA = Math.min((picked[a[0]].deathYear ?? now), (picked[a[1]].deathYear ?? now)) -
                        Math.max(picked[a[0]].birthYear, picked[a[1]].birthYear)
          const overB = Math.min((picked[b[0]].deathYear ?? now), (picked[b[1]].deathYear ?? now)) -
                        Math.max(picked[b[0]].birthYear, picked[b[1]].birthYear)
          return overB - overA
        })[0]

        return {
          people: picked,
          correctPair: best,
          correctPeople: [picked[best[0]], picked[best[1]]],
          allOverlappingPairs: overlappingPairs,
          usedPeopleIds: picked.map(p => p.id),
        }
      }
    }

    return null
  },

  scoreAnswer(roundData, playerAnswer, streak) {
    // playerAnswer is [indexA, indexB] sorted
    const correct = [...roundData.correctPair].sort((a, b) => a - b)
    const player = [...playerAnswer].sort((a, b) => a - b)

    // Also accept any overlapping pair if multiple exist
    let exact = correct[0] === player[0] && correct[1] === player[1]
    if (!exact && roundData.allOverlappingPairs) {
      exact = roundData.allOverlappingPairs.some(([i, j]) => {
        const sorted = [i, j].sort((a, b) => a - b)
        return sorted[0] === player[0] && sorted[1] === player[1]
      })
    }

    const base = exact ? 100 : 0
    const streakMultiplier = exact ? 1 + (streak * 0.1) : 1
    const total = Math.round(base * streakMultiplier)
    return { base, total, exact, streakMultiplier }
  },

  buildHistoryEntry(roundData, playerAnswer, scoreResult) {
    return {
      roundType: 'who-alive-together',
      people: roundData.people.map(p => ({ id: p.id, name: p.name })),
      correctPair: roundData.correctPeople.map(p => ({ id: p.id, name: p.name })),
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: `${roundData.correctPeople[0].name} & ${roundData.correctPeople[1].name}`,
      typeLabel: 'Alive Together',
    }
  },

  questionComponent: () => import('@/components/game/WhoAliveTogetherQuestion.vue'),
  revealComponent: () => import('@/components/game/WhoAliveTogetherReveal.vue'),
}

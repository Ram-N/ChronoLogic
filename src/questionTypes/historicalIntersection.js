const now = new Date().getFullYear()

export default {
  id: 'historical-intersection',
  name: 'Historical Intersection',
  game: 'coexist',
  difficulty: 'hard',
  requiresEvents: false,

  generateRound(pool, pickAvailable) {
    if (pool.length < 6) return null

    for (let attempt = 0; attempt < 15; attempt++) {
      const candidates = pickAvailable(pool, 6)

      // Try all combinations of 3 from candidates
      for (let i = 0; i < 4; i++) {
        for (let j = i + 1; j < 5; j++) {
          for (let k = j + 1; k < 6; k++) {
            const trio = [candidates[i], candidates[j], candidates[k]]
            const overlapStart = Math.max(...trio.map(p => p.birthYear))
            const overlapEnd = Math.min(...trio.map(p => p.deathYear ?? now))

            if (overlapEnd > overlapStart) {
              const span = overlapEnd - overlapStart
              if (span < 3) continue // Too tiny

              const correctRange = [overlapStart, overlapEnd]

              // Generate 3 plausible wrong ranges
              const wrongRanges = generateWrongRanges(correctRange, trio)
              if (!wrongRanges) continue

              const allRanges = [correctRange, ...wrongRanges].sort(() => Math.random() - 0.5)
              const correctIndex = allRanges.findIndex(r => r[0] === correctRange[0] && r[1] === correctRange[1])

              return {
                people: trio,
                ranges: allRanges,
                correctIndex,
                correctRange,
                usedPeopleIds: trio.map(p => p.id),
              }
            }
          }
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
      roundType: 'historical-intersection',
      people: roundData.people.map(p => ({ id: p.id, name: p.name })),
      correctRange: roundData.correctRange,
      playerChoice: playerAnswer,
      correctChoice: roundData.correctIndex,
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: `${roundData.people.map(p => p.name).join(', ')}`,
      typeLabel: 'Intersection',
    }
  },

  questionComponent: () => import('@/components/game/HistoricalIntersectionQuestion.vue'),
  revealComponent: () => import('@/components/game/HistoricalIntersectionReveal.vue'),
}

function generateWrongRanges(correct, trio) {
  const span = correct[1] - correct[0]
  const wrongs = []

  // Shift earlier
  wrongs.push([correct[0] - span - 10, correct[0] - 10])
  // Shift later
  wrongs.push([correct[1] + 10, correct[1] + span + 10])
  // Wider range (using outermost birth/death)
  const earliest = Math.min(...trio.map(p => p.birthYear))
  const latest = Math.max(...trio.map(p => p.deathYear ?? new Date().getFullYear()))
  wrongs.push([earliest, latest])

  // Ensure no duplicates with correct
  const valid = wrongs.filter(w => w[0] !== correct[0] || w[1] !== correct[1])
  return valid.length >= 3 ? valid.slice(0, 3) : null
}

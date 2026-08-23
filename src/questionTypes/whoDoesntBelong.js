export default {
  id: 'who-doesnt-belong',
  name: "Who Doesn't Belong?",
  game: 'coexist',
  difficulty: 'medium',
  requiresEvents: false,

  generateRound(pool, pickAvailable) {
    if (pool.length < 10) return null

    for (let attempt = 0; attempt < 10; attempt++) {
      const picked = pickAvailable(pool, 10)

      // Find 3 people born within ~50 years of each other
      const sorted = [...picked].sort((a, b) => a.birthYear - b.birthYear)

      for (let i = 0; i < sorted.length - 2; i++) {
        const cluster = [sorted[i]]
        for (let j = i + 1; j < sorted.length && cluster.length < 3; j++) {
          if (Math.abs(sorted[j].birthYear - sorted[i].birthYear) <= 50) {
            cluster.push(sorted[j])
          }
        }

        if (cluster.length === 3) {
          // Find outlier: born 200+ years away from cluster average
          const avgBirth = cluster.reduce((s, p) => s + p.birthYear, 0) / 3
          const outliers = picked.filter(p =>
            !cluster.includes(p) && Math.abs(p.birthYear - avgBirth) >= 200
          )

          if (outliers.length >= 1) {
            const outlier = outliers[Math.floor(Math.random() * outliers.length)]
            const allFour = [...cluster, outlier].sort(() => Math.random() - 0.5)
            const correctIndex = allFour.indexOf(outlier)

            return {
              people: allFour,
              correctIndex,
              outlier,
              cluster,
              clusterAvgBirth: Math.round(avgBirth),
              usedPeopleIds: allFour.map(p => p.id),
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
      roundType: 'who-doesnt-belong',
      outlier: { id: roundData.outlier.id, name: roundData.outlier.name },
      cluster: roundData.cluster.map(p => ({ id: p.id, name: p.name })),
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: `Outlier: ${roundData.outlier.name}`,
      typeLabel: "Who Doesn't Belong?",
    }
  },

  questionComponent: () => import('@/components/game/WhoDoesntBelongQuestion.vue'),
  revealComponent: () => import('@/components/game/WhoDoesntBelongReveal.vue'),
}

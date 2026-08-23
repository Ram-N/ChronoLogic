export default {
  id: 'closest-event',
  name: 'Closest Event',
  game: 'historia',
  difficulty: 'medium',
  requiresEvents: true,

  generateRound(pool, pickAvailable, events) {
    if (pool.length < 1 || events.length < 4) return null

    for (let attempt = 0; attempt < 10; attempt++) {
      const [person] = pickAvailable(pool, 1)
      const shuffled = [...events].sort(() => Math.random() - 0.5).slice(0, 4)

      const ranked = shuffled
        .map((event, i) => ({ event, distance: Math.abs(event.startYear - person.birthYear), originalIndex: i }))
        .sort((a, b) => a.distance - b.distance)

      // Ensure the closest is meaningfully closer than second
      const gap = ranked[1].distance - ranked[0].distance
      if (gap >= 10 || attempt >= 8) {
        return {
          person,
          options: shuffled,
          ranked,
          correctIndex: ranked[0].originalIndex,
          correctEvent: ranked[0].event,
          usedPeopleIds: [person.id],
        }
      }
    }

    return null
  },

  scoreAnswer(roundData, playerAnswer, streak) {
    const playerRank = roundData.ranked.findIndex(r => r.originalIndex === playerAnswer)
    let base = 0
    if (playerRank === 0) base = 100
    else if (playerRank === 1) base = 30

    const exact = playerRank === 0
    const streakMultiplier = exact ? 1 + (streak * 0.1) : 1
    const total = Math.round(base * streakMultiplier)
    return { base, total, exact, streakMultiplier, playerRank }
  },

  buildHistoryEntry(roundData, playerAnswer, scoreResult) {
    return {
      roundType: 'closest-event',
      person: { id: roundData.person.id, name: roundData.person.name },
      options: roundData.options.map(e => ({ id: e.id, name: e.name })),
      playerChoice: playerAnswer,
      correctChoice: roundData.correctIndex,
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: `${roundData.person.name} → ${roundData.correctEvent.name}`,
      typeLabel: 'Closest Event',
    }
  },

  questionComponent: () => import('@/components/game/ClosestEventQuestion.vue'),
  revealComponent: () => import('@/components/game/ClosestEventReveal.vue'),
}

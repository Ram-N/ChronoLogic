export default {
  id: 'birth-closest-event',
  name: 'Born Closest to Event',
  game: 'historia',
  difficulty: 'medium',
  requiresEvents: true,

  generateRound(pool, pickAvailable, events) {
    if (pool.length < 4 || events.length < 1) return null

    for (let attempt = 0; attempt < 10; attempt++) {
      const event = events[Math.floor(Math.random() * events.length)]
      const people = pickAvailable(pool, 4)

      const ranked = people
        .map((p, i) => ({ person: p, distance: Math.abs(p.birthYear - event.startYear), originalIndex: i }))
        .sort((a, b) => a.distance - b.distance)

      // Ensure the closest is meaningfully closer than second
      const gap = ranked[1].distance - ranked[0].distance
      if (gap >= 10 || attempt >= 8) {
        return {
          event,
          options: people,
          ranked,
          correctIndex: ranked[0].originalIndex,
          correctPerson: ranked[0].person,
          usedPeopleIds: people.map(p => p.id),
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
      roundType: 'birth-closest-event',
      event: { id: roundData.event.id, name: roundData.event.name },
      options: roundData.options.map(p => ({ id: p.id, name: p.name })),
      playerChoice: playerAnswer,
      correctChoice: roundData.correctIndex,
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: `${roundData.event.name} → ${roundData.correctPerson.name}`,
      typeLabel: 'Born Closest',
    }
  },

  questionComponent: () => import('@/components/game/BirthClosestEventQuestion.vue'),
  revealComponent: () => import('@/components/game/BirthClosestEventReveal.vue'),
}

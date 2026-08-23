const now = new Date().getFullYear()

function happenedDuring(event, person) {
  const death = person.deathYear ?? now
  return event.startYear >= person.birthYear && event.startYear <= death
}

export default {
  id: 'historical-neighborhood',
  name: 'Historical Neighborhood',
  game: 'historia',
  difficulty: 'medium',
  requiresEvents: true,

  generateRound(pool, pickAvailable, events) {
    if (pool.length < 1 || events.length < 4) return null

    for (let attempt = 0; attempt < 15; attempt++) {
      const [person] = pickAvailable(pool, 1)
      const shuffled = [...events].sort(() => Math.random() - 0.5)

      const inside = shuffled.filter(e => happenedDuring(e, person))
      const outside = shuffled.filter(e => !happenedDuring(e, person))

      if (inside.length < 1 || outside.length < 3) continue

      const correct = inside[0]
      const distractors = outside.slice(0, 3)
      const options = [correct, ...distractors].sort(() => Math.random() - 0.5)
      const correctIndex = options.indexOf(correct)

      return {
        person,
        options,
        correctIndex,
        correctEvent: correct,
        usedPeopleIds: [person.id],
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
      roundType: 'historical-neighborhood',
      person: { id: roundData.person.id, name: roundData.person.name },
      options: roundData.options.map(e => ({ id: e.id, name: e.name })),
      playerChoice: playerAnswer,
      correctChoice: roundData.correctIndex,
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: `${roundData.person.name} → ${roundData.correctEvent.name}`,
      typeLabel: 'Historical Neighborhood',
    }
  },

  questionComponent: () => import('@/components/game/HistoricalNeighborhoodQuestion.vue'),
  revealComponent: () => import('@/components/game/HistoricalNeighborhoodReveal.vue'),
}

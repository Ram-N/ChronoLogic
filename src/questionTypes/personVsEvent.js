const now = new Date().getFullYear()

function wasAliveDuring(person, event) {
  const deathYear = person.deathYear ?? now
  return person.birthYear <= event.endYear && deathYear >= event.startYear
}

export default {
  id: 'person-vs-event',
  name: 'Person vs Event',
  game: 'historia',
  difficulty: 'easy',
  requiresEvents: true,

  generateRound(pool, pickAvailable, events) {
    if (pool.length < 1 || events.length < 1) return null

    for (let attempt = 0; attempt < 10; attempt++) {
      const [person] = pickAvailable(pool, 1)
      const event = events[Math.floor(Math.random() * events.length)]
      const alive = wasAliveDuring(person, event)

      // Try to get a ~50/50 balance — flip if needed
      if (attempt < 5 || Math.random() < 0.5) {
        return {
          person,
          event,
          correctAnswer: alive,
          usedPeopleIds: [person.id],
        }
      }
    }

    // Fallback: just pick anything
    const [person] = pickAvailable(pool, 1)
    const event = events[Math.floor(Math.random() * events.length)]
    return {
      person,
      event,
      correctAnswer: wasAliveDuring(person, event),
      usedPeopleIds: [person.id],
    }
  },

  scoreAnswer(roundData, playerAnswer, streak) {
    const exact = playerAnswer === roundData.correctAnswer
    const base = exact ? 100 : 0
    const streakMultiplier = exact ? 1 + (streak * 0.1) : 1
    const total = Math.round(base * streakMultiplier)
    return { base, total, exact, streakMultiplier }
  },

  buildHistoryEntry(roundData, playerAnswer, scoreResult) {
    return {
      roundType: 'person-vs-event',
      person: { id: roundData.person.id, name: roundData.person.name },
      event: { id: roundData.event.id, name: roundData.event.name },
      playerChoice: playerAnswer,
      correctAnswer: roundData.correctAnswer,
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: `${roundData.person.name} × ${roundData.event.name}`,
      typeLabel: 'Person vs Event',
    }
  },

  questionComponent: () => import('@/components/game/PersonVsEventQuestion.vue'),
  revealComponent: () => import('@/components/game/PersonVsEventReveal.vue'),
}

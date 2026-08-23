const now = new Date().getFullYear()

function wasAliveDuring(person, event) {
  const deathYear = person.deathYear ?? now
  return person.birthYear <= event.endYear && deathYear >= event.startYear
}

export default {
  id: 'how-many-alive',
  name: 'How Many Were Alive?',
  game: 'historia',
  difficulty: 'hard',
  requiresEvents: true,

  generateRound(pool, pickAvailable, events) {
    if (pool.length < 4 || events.length < 1) return null

    for (let attempt = 0; attempt < 10; attempt++) {
      const event = events[Math.floor(Math.random() * events.length)]
      const people = pickAvailable(pool, 4)
      const aliveCount = people.filter(p => wasAliveDuring(p, event)).length
      const aliveList = people.map(p => wasAliveDuring(p, event))

      // Prefer counts that aren't 0 or 4 (more interesting)
      if (aliveCount >= 1 && aliveCount <= 3 || attempt >= 8) {
        return {
          event,
          people,
          correctCount: aliveCount,
          aliveList,
          usedPeopleIds: people.map(p => p.id),
        }
      }
    }

    return null
  },

  scoreAnswer(roundData, playerAnswer, streak) {
    const diff = Math.abs(playerAnswer - roundData.correctCount)
    let base = 0
    if (diff === 0) base = 100
    else if (diff === 1) base = 50

    const exact = diff === 0
    const streakMultiplier = exact ? 1 + (streak * 0.1) : 1
    const total = Math.round(base * streakMultiplier)
    return { base, total, exact, streakMultiplier, diff }
  },

  buildHistoryEntry(roundData, playerAnswer, scoreResult) {
    return {
      roundType: 'how-many-alive',
      event: { id: roundData.event.id, name: roundData.event.name },
      people: roundData.people.map(p => ({ id: p.id, name: p.name })),
      playerChoice: playerAnswer,
      correctCount: roundData.correctCount,
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: `${roundData.event.name}: ${roundData.correctCount}/4 alive`,
      typeLabel: 'How Many Alive',
    }
  },

  questionComponent: () => import('@/components/game/HowManyAliveQuestion.vue'),
  revealComponent: () => import('@/components/game/HowManyAliveReveal.vue'),
}

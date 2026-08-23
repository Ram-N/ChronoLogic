const now = new Date().getFullYear()

function wasAliveDuring(person, event) {
  const deathYear = person.deathYear ?? now
  return person.birthYear <= event.endYear && deathYear >= event.startYear
}

export default {
  id: 'who-alive-during',
  name: 'Who Was Alive During?',
  game: 'historia',
  difficulty: 'medium',
  requiresEvents: true,

  generateRound(pool, pickAvailable, events) {
    if (pool.length < 4 || events.length < 1) return null

    for (let attempt = 0; attempt < 15; attempt++) {
      const event = events[Math.floor(Math.random() * events.length)]
      const candidates = pickAvailable(pool, 8)

      const alive = candidates.filter(p => wasAliveDuring(p, event))
      const notAlive = candidates.filter(p => !wasAliveDuring(p, event))

      if (alive.length >= 1 && notAlive.length >= 3) {
        const correct = alive[0]
        const distractors = notAlive.slice(0, 3)
        const options = [correct, ...distractors].sort(() => Math.random() - 0.5)
        const correctIndex = options.indexOf(correct)

        return {
          event,
          options,
          correctIndex,
          correctPerson: correct,
          usedPeopleIds: options.map(p => p.id),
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
      roundType: 'who-alive-during',
      event: { id: roundData.event.id, name: roundData.event.name },
      options: roundData.options.map(p => ({ id: p.id, name: p.name })),
      playerChoice: playerAnswer,
      correctChoice: roundData.correctIndex,
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: `${roundData.event.name} → ${roundData.correctPerson.name}`,
      typeLabel: 'Alive During',
    }
  },

  questionComponent: () => import('@/components/game/WhoAliveDuringQuestion.vue'),
  revealComponent: () => import('@/components/game/WhoAliveDuringReveal.vue'),
}

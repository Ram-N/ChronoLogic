const now = new Date().getFullYear()

function wasAliveDuring(person, event) {
  const deathYear = person.deathYear ?? now
  return person.birthYear <= event.endYear && deathYear >= event.startYear
}

export default {
  id: 'who-was-older',
  name: 'Who Was Older at the Event?',
  game: 'historia',
  difficulty: 'hard',
  requiresEvents: true,

  generateRound(pool, pickAvailable, events) {
    if (pool.length < 3 || events.length < 1) return null

    for (let attempt = 0; attempt < 15; attempt++) {
      const event = events[Math.floor(Math.random() * events.length)]
      const candidates = pickAvailable(pool, 8)
      const alive = candidates.filter(p => wasAliveDuring(p, event))

      if (alive.length < 3) continue

      const people = alive.slice(0, 3)
      const ages = people.map(p => ({
        person: p,
        age: event.startYear - p.birthYear,
      }))

      // Ensure meaningful age differences
      ages.sort((a, b) => b.age - a.age)
      const gap = ages[0].age - ages[1].age
      if (gap < 3 && attempt < 12) continue

      const options = people.sort(() => Math.random() - 0.5)
      const oldest = ages[0].person
      const correctIndex = options.indexOf(oldest)

      return {
        event,
        options,
        ages: options.map(p => event.startYear - p.birthYear),
        correctIndex,
        correctPerson: oldest,
        usedPeopleIds: options.map(p => p.id),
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
      roundType: 'who-was-older',
      event: { id: roundData.event.id, name: roundData.event.name },
      options: roundData.options.map(p => ({ id: p.id, name: p.name })),
      playerChoice: playerAnswer,
      correctChoice: roundData.correctIndex,
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: `${roundData.event.name} → ${roundData.correctPerson.name}`,
      typeLabel: 'Who Was Older',
    }
  },

  questionComponent: () => import('@/components/game/WhoWasOlderQuestion.vue'),
  revealComponent: () => import('@/components/game/WhoWasOlderReveal.vue'),
}

const now = new Date().getFullYear()

function wasAliveDuring(person, event) {
  const deathYear = person.deathYear ?? now
  return person.birthYear <= event.endYear && deathYear >= event.startYear
}

export default {
  id: 'historical-age-match',
  name: 'Historical Age Match',
  game: 'historia',
  difficulty: 'expert',
  requiresEvents: true,

  generateRound(pool, pickAvailable, events) {
    if (pool.length < 6 || events.length < 1) return null

    for (let attempt = 0; attempt < 20; attempt++) {
      const event = events[Math.floor(Math.random() * events.length)]
      const candidates = pickAvailable(pool, 10)
      const alive = candidates.filter(p => wasAliveDuring(p, event))

      if (alive.length < 4) continue

      const reference = alive[0]
      const refAge = event.startYear - reference.birthYear
      if (refAge < 5) continue

      // Find candidates and rank by age-similarity to reference
      const others = alive.slice(1)
      const withAgeDiff = others.map(p => ({
        person: p,
        age: event.startYear - p.birthYear,
        diff: Math.abs((event.startYear - p.birthYear) - refAge),
      }))

      withAgeDiff.sort((a, b) => a.diff - b.diff)

      // Need at least 1 close match and 2 distant ones
      if (withAgeDiff.length < 3) continue

      const closest = withAgeDiff[0]
      if (closest.diff > 10 && attempt < 15) continue // Too different

      // Pick 2 distractors that are meaningfully different
      const distractors = withAgeDiff.filter(c => c.diff > closest.diff + 5).slice(0, 2)
      if (distractors.length < 2) continue

      const options = [closest, ...distractors].sort(() => Math.random() - 0.5)
      const correctIndex = options.indexOf(closest)

      return {
        reference,
        refAge,
        event,
        options: options.map(o => o.person),
        optionAges: options.map(o => o.age),
        correctIndex,
        correctPerson: closest.person,
        usedPeopleIds: [reference.id, ...options.map(o => o.person.id)],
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
      roundType: 'historical-age-match',
      reference: { id: roundData.reference.id, name: roundData.reference.name },
      event: { id: roundData.event.id, name: roundData.event.name },
      options: roundData.options.map(p => ({ id: p.id, name: p.name })),
      playerChoice: playerAnswer,
      correctChoice: roundData.correctIndex,
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: `${roundData.reference.name} ≈ ${roundData.correctPerson.name}`,
      typeLabel: 'Age Match',
    }
  },

  questionComponent: () => import('@/components/game/HistoricalAgeMatchQuestion.vue'),
  revealComponent: () => import('@/components/game/HistoricalAgeMatchReveal.vue'),
}

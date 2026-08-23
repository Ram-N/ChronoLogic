export default {
  id: 'event-between',
  name: 'Event Between Lifetimes',
  game: 'historia',
  difficulty: 'hard',
  requiresEvents: true,

  generateRound(pool, pickAvailable, events) {
    if (pool.length < 4 || events.length < 4) return null

    const now = new Date().getFullYear()

    for (let attempt = 0; attempt < 15; attempt++) {
      const people = pickAvailable(pool, 2)
      const earlier = people[0].deathYear < people[1].deathYear ? people[0] : people[1]
      const later = earlier === people[0] ? people[1] : people[0]

      const earlierEnd = earlier.deathYear ?? now
      const laterStart = later.birthYear

      // Need a gap between them
      if (laterStart <= earlierEnd) continue
      const gapStart = earlierEnd
      const gapEnd = laterStart

      // Shuffle events and find a correct one and 3 distractors
      const shuffled = [...events].sort(() => Math.random() - 0.5)
      const correct = shuffled.find(e => e.startYear > gapStart && e.startYear < gapEnd)
      if (!correct) continue

      const distractors = shuffled.filter(e => e !== correct && (e.startYear <= gapStart || e.startYear >= gapEnd)).slice(0, 3)
      if (distractors.length < 3) continue

      const options = [correct, ...distractors].sort(() => Math.random() - 0.5)
      const correctIndex = options.indexOf(correct)

      return {
        earlier,
        later,
        gapStart,
        gapEnd,
        options,
        correctIndex,
        correctEvent: correct,
        usedPeopleIds: [earlier.id, later.id],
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
      roundType: 'event-between',
      earlier: { id: roundData.earlier.id, name: roundData.earlier.name },
      later: { id: roundData.later.id, name: roundData.later.name },
      options: roundData.options.map(e => ({ id: e.id, name: e.name })),
      playerChoice: playerAnswer,
      correctChoice: roundData.correctIndex,
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: `${roundData.earlier.name} → ${roundData.later.name}`,
      typeLabel: 'Event Between',
    }
  },

  questionComponent: () => import('@/components/game/EventBetweenQuestion.vue'),
  revealComponent: () => import('@/components/game/EventBetweenReveal.vue'),
}

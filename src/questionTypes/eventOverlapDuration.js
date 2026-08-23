const now = new Date().getFullYear()

function overlapYears(person, event) {
  const birth = person.birthYear
  const death = person.deathYear ?? now
  const start = Math.max(birth, event.startYear)
  const end = Math.min(death, event.endYear)
  return Math.max(0, end - start)
}

export default {
  id: 'event-overlap-duration',
  name: 'Event Overlap Duration',
  game: 'historia',
  difficulty: 'hard',
  requiresEvents: true,

  generateRound(pool, pickAvailable, events) {
    if (pool.length < 4 || events.length < 1) return null

    // Only use period events (duration > 0) for this question
    const periodEvents = events.filter(e => e.endYear > e.startYear)
    if (periodEvents.length < 1) return null

    for (let attempt = 0; attempt < 15; attempt++) {
      const event = periodEvents[Math.floor(Math.random() * periodEvents.length)]
      const candidates = pickAvailable(pool, 8)

      // Score each candidate's overlap
      const scored = candidates
        .map((p, i) => ({ person: p, overlap: overlapYears(p, event), originalIndex: i }))
        .filter(s => s.overlap > 0)

      if (scored.length < 4) continue

      const options = scored.slice(0, 4).map(s => s.person)
      const overlaps = options.map(p => overlapYears(p, event))
      const maxOverlap = Math.max(...overlaps)

      // Ensure winner is distinct enough
      const sorted = [...overlaps].sort((a, b) => b - a)
      if (sorted[0] - sorted[1] < 2 && attempt < 12) continue

      const correctIndex = overlaps.indexOf(maxOverlap)

      return {
        event,
        options,
        overlaps,
        correctIndex,
        correctPerson: options[correctIndex],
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
      roundType: 'event-overlap-duration',
      event: { id: roundData.event.id, name: roundData.event.name },
      options: roundData.options.map(p => ({ id: p.id, name: p.name })),
      playerChoice: playerAnswer,
      correctChoice: roundData.correctIndex,
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: `${roundData.event.name} → ${roundData.correctPerson.name}`,
      typeLabel: 'Event Overlap',
    }
  },

  questionComponent: () => import('@/components/game/EventOverlapDurationQuestion.vue'),
  revealComponent: () => import('@/components/game/EventOverlapDurationReveal.vue'),
}

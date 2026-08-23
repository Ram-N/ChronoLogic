const now = new Date().getFullYear()

function wasAliveDuring(person, event) {
  const deathYear = person.deathYear ?? now
  return person.birthYear <= event.endYear && deathYear >= event.startYear
}

export default {
  id: 'age-at-event',
  name: 'Age at Event',
  game: 'historia',
  difficulty: 'hard',
  requiresEvents: true,

  generateRound(pool, pickAvailable, events) {
    if (pool.length < 1 || events.length < 1) return null

    for (let attempt = 0; attempt < 15; attempt++) {
      const event = events[Math.floor(Math.random() * events.length)]
      const candidates = pickAvailable(pool, 6)
      const alive = candidates.filter(p => wasAliveDuring(p, event))

      if (alive.length < 1) continue

      const person = alive[0]
      const correctAge = event.startYear - person.birthYear

      if (correctAge < 1) continue

      // Generate 3 wrong ages
      const wrongAges = generateWrongAges(correctAge)
      const allAges = [correctAge, ...wrongAges].sort(() => Math.random() - 0.5)
      const correctIndex = allAges.indexOf(correctAge)

      return {
        person,
        event,
        correctAge,
        ageOptions: allAges,
        correctIndex,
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
      roundType: 'age-at-event',
      person: { id: roundData.person.id, name: roundData.person.name },
      event: { id: roundData.event.id, name: roundData.event.name },
      correctAge: roundData.correctAge,
      playerChoice: playerAnswer,
      correctChoice: roundData.correctIndex,
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: `${roundData.person.name} at ${roundData.event.name}`,
      typeLabel: 'Age at Event',
    }
  },

  questionComponent: () => import('@/components/game/AgeAtEventQuestion.vue'),
  revealComponent: () => import('@/components/game/AgeAtEventReveal.vue'),
}

function generateWrongAges(correct) {
  const wrongs = new Set()
  const offsets = [
    Math.floor(correct * 0.5),
    Math.ceil(correct * 1.5),
    correct + 15,
    correct - 15,
    correct + 25,
    correct - 10,
  ]

  for (const age of offsets) {
    if (age > 0 && age !== correct) wrongs.add(age)
    if (wrongs.size >= 3) break
  }

  // Fallback if not enough
  let delta = 10
  while (wrongs.size < 3) {
    const candidate = correct + delta
    if (candidate > 0 && candidate !== correct) wrongs.add(candidate)
    delta = delta > 0 ? -delta : -delta + 7
  }

  return [...wrongs].slice(0, 3)
}

import {
  calculateTimeGap,
  determineCorrectBucket,
  getVisibleBuckets,
  scoreAnswer,
  BUCKETS,
} from '@/utils/scoring'

export default {
  id: 'time-gap',
  name: 'Time Gap',
  game: 'chronologic',
  difficulty: 'easy',
  requiresEvents: false,

  generateRound(pool, pickAvailable) {
    const picked = pickAvailable(pool, 2)
    const personA = picked[0]
    const personB = picked[1]
    const gap = calculateTimeGap(personA, personB)
    const correctBucket = determineCorrectBucket(gap)
    const visibleBuckets = getVisibleBuckets(correctBucket)

    return {
      personA,
      personB,
      gap,
      correctBucket,
      visibleBuckets,
      usedPeopleIds: [personA.id, personB.id],
    }
  },

  scoreAnswer(roundData, playerAnswer, streak) {
    const result = scoreAnswer(playerAnswer, roundData.correctBucket, streak)
    return {
      base: result.base,
      total: result.total,
      exact: result.distance === 0,
      streakMultiplier: result.streakMultiplier,
      distance: result.distance,
    }
  },

  buildHistoryEntry(roundData, playerAnswer, scoreResult) {
    return {
      roundType: 'time-gap',
      personA: { id: roundData.personA.id, name: roundData.personA.name },
      personB: { id: roundData.personB.id, name: roundData.personB.name },
      playerAnswer,
      correctAnswer: roundData.correctBucket,
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: `${roundData.personA.name} & ${roundData.personB.name}`,
      typeLabel: 'Time Gap',
    }
  },

  questionComponent: () => import('@/components/game/TimeGapQuestion.vue'),
  revealComponent: () => import('@/components/game/TimeGapReveal.vue'),
}

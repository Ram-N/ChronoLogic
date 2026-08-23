import {
  calculateClosestContemporary,
  scoreContemporaryAnswer,
} from '@/utils/scoring'

export default {
  id: 'closest-contemporary',
  name: 'Closest Contemporary',
  game: 'chronologic',
  difficulty: 'medium',
  requiresEvents: false,

  generateRound(pool, pickAvailable) {
    if (pool.length < 4) return null

    // Try up to 6 times to find a good spread
    for (let attempt = 0; attempt < 6; attempt++) {
      const picked = pickAvailable(pool, 4)
      const anchor = picked[0]
      const options = picked.slice(1)
      const sorted = calculateClosestContemporary(anchor, options)
      const closestDist = sorted[0].distance
      const runnerUpDist = sorted[1].distance

      const hasGoodSpread = runnerUpDist > 0 &&
        (closestDist < runnerUpDist * 0.7 || (runnerUpDist - closestDist) >= 50)

      if (hasGoodSpread || attempt === 5) {
        return {
          anchor,
          options,
          sortedOptions: sorted,
          usedPeopleIds: [anchor.id, ...options.map(o => o.id)],
        }
      }
    }
  },

  scoreAnswer(roundData, playerAnswer, streak) {
    const correctIdx = roundData.sortedOptions[0].originalIndex
    return scoreContemporaryAnswer(playerAnswer, correctIdx, roundData.sortedOptions, streak)
  },

  buildHistoryEntry(roundData, playerAnswer, scoreResult) {
    const correctIdx = roundData.sortedOptions[0].originalIndex
    return {
      roundType: 'closest-contemporary',
      anchor: { id: roundData.anchor.id, name: roundData.anchor.name },
      options: roundData.options.map(p => ({ id: p.id, name: p.name })),
      playerChoice: playerAnswer,
      correctChoice: correctIdx,
      score: scoreResult.total,
      exact: scoreResult.exact,
      label: `${roundData.anchor.name} → ${roundData.options[correctIdx].name}`,
      typeLabel: 'Closest',
    }
  },

  questionComponent: () => import('@/components/game/ContemporaryQuestion.vue'),
  revealComponent: () => import('@/components/game/ContemporaryReveal.vue'),
}

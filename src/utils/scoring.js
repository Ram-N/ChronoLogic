export const BUCKETS = [
  { label: 'Contemporaries', description: 'Their lifetimes overlapped' },
  { label: 'Less than 50 years', description: 'Less than 50 years apart' },
  { label: '50–100 years', description: '50 to 100 years apart' },
  { label: '100–250 years', description: '100 to 250 years apart' },
  { label: '250–500 years', description: '250 to 500 years apart' },
  { label: '500–1000 years', description: '500 to 1,000 years apart' },
  { label: '1000+ years', description: 'More than 1,000 years apart' },
]

/**
 * Calculate the time gap between two people.
 * Returns an object with gap (years between closest endpoints)
 * and overlap (years of overlapping lifetimes, 0 if none).
 */
export function calculateTimeGap(personA, personB) {
  const aStart = personA.birthYear
  const aEnd = personA.deathYear ?? new Date().getFullYear()
  const bStart = personB.birthYear
  const bEnd = personB.deathYear ?? new Date().getFullYear()

  const overlapStart = Math.max(aStart, bStart)
  const overlapEnd = Math.min(aEnd, bEnd)
  const overlap = Math.max(0, overlapEnd - overlapStart)

  let gap = 0
  if (overlap === 0) {
    // Gap = distance between the later birth and the earlier death
    if (aEnd <= bStart) {
      gap = bStart - aEnd
    } else {
      gap = aStart - bEnd
    }
  }

  return { gap, overlap }
}

/**
 * Map a time gap to the correct bucket index.
 */
export function determineCorrectBucket({ gap, overlap }) {
  if (overlap > 0) return 0
  if (gap < 50) return 1
  if (gap < 100) return 2
  if (gap < 250) return 3
  if (gap < 500) return 4
  if (gap < 1000) return 5
  return 6
}

/**
 * Score the player's answer.
 */
export function scoreAnswer(playerBucket, correctBucket, currentStreak) {
  const distance = Math.abs(playerBucket - correctBucket)

  let base = 0
  if (distance === 0) base = 100
  else if (distance === 1) base = 50
  else if (distance === 2) base = 20

  const streakMultiplier = distance === 0 ? 1 + (currentStreak * 0.1) : 1
  const total = Math.round(base * streakMultiplier)

  return { base, streakMultiplier, total, distance }
}

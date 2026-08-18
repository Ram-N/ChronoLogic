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
 * Return 5 visible bucket indices as a contiguous window centered on the correct answer.
 */
export function getVisibleBuckets(correctBucketIndex) {
  const start = Math.min(Math.max(correctBucketIndex - 2, 0), 2)
  return [start, start + 1, start + 2, start + 3, start + 4]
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

/**
 * Calculate the absolute time distance between two people.
 * Uses the midpoint of each person's life for a simple, consistent measure.
 */
export function timeDist(a, b) {
  const midA = a.birthYear + ((a.deathYear ?? new Date().getFullYear()) - a.birthYear) / 2
  const midB = b.birthYear + ((b.deathYear ?? new Date().getFullYear()) - b.birthYear) / 2
  return Math.abs(midA - midB)
}

/**
 * Given an anchor and an array of option people, return the options
 * sorted by proximity (closest first) with their distances.
 */
export function calculateClosestContemporary(anchor, options) {
  return options
    .map((person, originalIndex) => ({
      person,
      originalIndex,
      distance: timeDist(anchor, person),
    }))
    .sort((a, b) => a.distance - b.distance)
}

/**
 * Score a closest-contemporary answer.
 * playerChoice and correctChoice are indices into the options array.
 * sortedOptions is the result of calculateClosestContemporary.
 */
export function scoreContemporaryAnswer(playerChoice, correctChoice, sortedOptions, currentStreak) {
  // Find where the player's pick ranks (0 = closest, 1 = middle, 2 = farthest)
  const rank = sortedOptions.findIndex(o => o.originalIndex === playerChoice)

  let base = 0
  let exact = false
  if (rank === 0) { base = 100; exact = true }
  else if (rank === 1) base = 30

  const streakMultiplier = exact ? 1 + (currentStreak * 0.1) : 1
  const total = Math.round(base * streakMultiplier)

  return { base, streakMultiplier, total, exact, rank }
}

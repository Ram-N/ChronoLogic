/**
 * Generate a connection description between two historical figures.
 */
export function getConnection(personA, personB, timeGap) {
  const { gap, overlap } = timeGap

  const aLife = (personA.deathYear ?? new Date().getFullYear()) - personA.birthYear
  const bLife = (personB.deathYear ?? new Date().getFullYear()) - personB.birthYear

  // Determine who came first
  const [earlier, later] = personA.birthYear <= personB.birthYear
    ? [personA, personB]
    : [personB, personA]

  if (overlap > 0) {
    if (overlap > 20) {
      return `${earlier.name} and ${later.name} were alive at the same time for ${overlap} years. They could have met!`
    }
    return `${earlier.name} and ${later.name} overlapped by ${overlap} years — ${later.name} was born ${later.birthYear - earlier.birthYear} years after ${earlier.name}.`
  }

  if (gap < 50) {
    return `${later.name} was born just ${gap} years after ${earlier.name} died. They barely missed each other.`
  }

  if (gap < 200) {
    return `${later.name} was born ${gap} years after ${earlier.name} died — about ${Math.round(gap / 25)} generations apart.`
  }

  if (gap < 500) {
    return `${gap} years separated ${earlier.name} and ${later.name}. ${earlier.name} lived ${aLife} years (${earlier.birthYear}–${earlier.deathYear ?? 'present'}), while ${later.name} lived ${bLife} years (${later.birthYear}–${later.deathYear ?? 'present'}).`
  }

  return `An enormous ${gap} years separated these two figures. ${earlier.name} (${earlier.birthYear}–${earlier.deathYear ?? 'present'}) and ${later.name} (${later.birthYear}–${later.deathYear ?? 'present'}) lived in entirely different worlds.`
}

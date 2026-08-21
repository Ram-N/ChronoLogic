#!/usr/bin/env node
/**
 * generateDaily.mjs
 *
 * Generates a daily puzzle JSON file at public/data/daily/YYYY-MM-DD.json
 *
 * Usage:
 *   node scripts/generateDaily.mjs 2026-08-21
 *   node scripts/generateDaily.mjs              # defaults to today
 */

import { readFileSync, writeFileSync, mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')

// ---------------------------------------------------------------------------
// Seeded PRNG — mulberry32
// ---------------------------------------------------------------------------
function mulberry32(seed) {
  return function () {
    seed |= 0
    seed = (seed + 0x6D2B79F5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function dateToSeed(dateStr) {
  return parseInt(dateStr.replace(/-/g, ''), 10)
}

// ---------------------------------------------------------------------------
// Data loading
// ---------------------------------------------------------------------------
function loadPeople() {
  return JSON.parse(readFileSync(join(ROOT, 'public/data/people.json'), 'utf-8'))
}

function loadEvents() {
  return JSON.parse(readFileSync(join(ROOT, 'public/data/events.json'), 'utf-8'))
}

// ---------------------------------------------------------------------------
// Seeded array utilities
// ---------------------------------------------------------------------------
function shuffle(arr, rng) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function pickN(arr, n, rng) {
  return shuffle(arr, rng).slice(0, n)
}

// ---------------------------------------------------------------------------
// Question generators (pure Node.js — no Vue imports)
// Each returns { type, roundData, correctAnswer, usedIds } or null
// ---------------------------------------------------------------------------

function genWhoCameFirst(pool, usedIds, rng) {
  const avail = pool.filter(p => !usedIds.has(p.id))
  if (avail.length < 4) return null

  for (let attempt = 0; attempt < 10; attempt++) {
    const picked = pickN(avail, 4, rng)
    if (new Set(picked.map(p => p.birthYear)).size >= 3) {
      const displayOrder = shuffle(picked, rng)
      const correctOrder = [...picked].sort((a, b) => a.birthYear - b.birthYear)
      return {
        type: 'who-came-first',
        roundData: { people: displayOrder, correctOrder, usedPeopleIds: picked.map(p => p.id) },
        correctAnswer: correctOrder.map(p => p.id),
        usedIds: picked.map(p => p.id),
      }
    }
  }

  const picked = pickN(avail, 4, rng)
  const displayOrder = shuffle(picked, rng)
  const correctOrder = [...picked].sort((a, b) => a.birthYear - b.birthYear)
  return {
    type: 'who-came-first',
    roundData: { people: displayOrder, correctOrder, usedPeopleIds: picked.map(p => p.id) },
    correctAnswer: correctOrder.map(p => p.id),
    usedIds: picked.map(p => p.id),
  }
}

function genSharedLifetime(pool, usedIds, rng) {
  const avail = pool.filter(p => !usedIds.has(p.id))
  if (avail.length < 8) return null

  const now = new Date().getFullYear()

  const hasOverlap = (a, b) => {
    const aEnd = a.deathYear ?? now
    const bEnd = b.deathYear ?? now
    return a.birthYear < bEnd && b.birthYear < aEnd
  }

  const overlapYears = (a, b) => {
    const aEnd = a.deathYear ?? now
    const bEnd = b.deathYear ?? now
    return Math.max(0, Math.min(aEnd, bEnd) - Math.max(a.birthYear, b.birthYear))
  }

  for (let attempt = 0; attempt < 20; attempt++) {
    const picked = pickN(avail, 8, rng)
    const pairs = []
    for (let i = 0; i < 8; i += 2) pairs.push([picked[i], picked[i + 1]])

    const overlapping = pairs.filter(([a, b]) => hasOverlap(a, b))
    const nonOverlapping = pairs.filter(([a, b]) => !hasOverlap(a, b))

    if (overlapping.length >= 1 && nonOverlapping.length >= 3) {
      overlapping.sort((x, y) => overlapYears(y[0], y[1]) - overlapYears(x[0], x[1]))
      const correctPair = overlapping[0]
      const distractors = nonOverlapping.slice(0, 3)
      const allPairs = shuffle([correctPair, ...distractors], rng)
      const correctIndex = allPairs.indexOf(correctPair)
      return {
        type: 'shared-lifetime',
        roundData: {
          pairs: allPairs,
          correctIndex,
          correctPair,
          usedPeopleIds: allPairs.flat().map(p => p.id),
        },
        correctAnswer: correctIndex,
        usedIds: allPairs.flat().map(p => p.id),
      }
    }
  }

  return null
}

function genWhoDoesntBelong(pool, usedIds, rng) {
  const avail = pool.filter(p => !usedIds.has(p.id))
  if (avail.length < 10) return null

  for (let attempt = 0; attempt < 15; attempt++) {
    const picked = pickN(avail, 10, rng)
    const sorted = [...picked].sort((a, b) => a.birthYear - b.birthYear)

    for (let i = 0; i < sorted.length - 2; i++) {
      const cluster = [sorted[i]]
      for (let j = i + 1; j < sorted.length && cluster.length < 3; j++) {
        if (Math.abs(sorted[j].birthYear - sorted[i].birthYear) <= 50) cluster.push(sorted[j])
      }

      if (cluster.length === 3) {
        const avgBirth = cluster.reduce((s, p) => s + p.birthYear, 0) / 3
        const outliers = picked.filter(p => !cluster.includes(p) && Math.abs(p.birthYear - avgBirth) >= 200)

        if (outliers.length >= 1) {
          const outlier = outliers[Math.floor(rng() * outliers.length)]
          const allFour = shuffle([...cluster, outlier], rng)
          const correctIndex = allFour.indexOf(outlier)
          return {
            type: 'who-doesnt-belong',
            roundData: {
              people: allFour,
              correctIndex,
              outlier,
              cluster,
              clusterAvgBirth: Math.round(avgBirth),
              usedPeopleIds: allFour.map(p => p.id),
            },
            correctAnswer: correctIndex,
            usedIds: allFour.map(p => p.id),
          }
        }
      }
    }
  }

  return null
}

function genLifetimeSandwich(pool, usedIds, rng) {
  const avail = pool.filter(p => !usedIds.has(p.id))
  if (avail.length < 6) return null

  const now = new Date().getFullYear()
  const midpoint = p => (p.birthYear + (p.deathYear ?? now)) / 2

  for (let attempt = 0; attempt < 20; attempt++) {
    const picked = pickN(avail, 6, rng)
    const sorted = [...picked].sort((a, b) => midpoint(a) - midpoint(b))
    const earlier = sorted[0]
    const later = sorted[sorted.length - 1]
    const candidates = sorted.slice(1, -1)

    const earlierMid = midpoint(earlier)
    const laterMid = midpoint(later)

    const between = candidates.filter(p => { const m = midpoint(p); return m > earlierMid && m < laterMid })
    const outside = candidates.filter(p => { const m = midpoint(p); return m <= earlierMid || m >= laterMid })

    if (between.length >= 1 && outside.length >= 3) {
      const correctPerson = between[0]
      const distractors = outside.slice(0, 3)
      const options = shuffle([correctPerson, ...distractors], rng)
      const correctIndex = options.indexOf(correctPerson)
      return {
        type: 'lifetime-sandwich',
        roundData: {
          earlier,
          later,
          options,
          correctIndex,
          correctPerson,
          usedPeopleIds: [earlier.id, later.id, ...options.map(p => p.id)],
        },
        correctAnswer: correctIndex,
        usedIds: [earlier.id, later.id, ...options.map(p => p.id)],
      }
    }
  }

  return null
}

function genLongestOverlap(pool, usedIds, rng) {
  const avail = pool.filter(p => !usedIds.has(p.id))
  if (avail.length < 4) return null

  const now = new Date().getFullYear()
  const overlapYears = (a, b) => {
    const aEnd = a.deathYear ?? now
    const bEnd = b.deathYear ?? now
    return Math.max(0, Math.min(aEnd, bEnd) - Math.max(a.birthYear, b.birthYear))
  }

  for (let attempt = 0; attempt < 20; attempt++) {
    const picked = pickN(avail, 4, rng)
    const anchor = picked[0]
    const options = picked.slice(1)

    const ranked = options
      .map((person, originalIndex) => ({ person, originalIndex, overlap: overlapYears(anchor, person) }))
      .sort((a, b) => b.overlap - a.overlap)

    if (ranked[0].overlap > 0 && ranked.length >= 2 && ranked[0].overlap > ranked[1].overlap) {
      return {
        type: 'longest-overlap',
        roundData: {
          anchor,
          options,
          rankedOptions: ranked,
          usedPeopleIds: [anchor.id, ...options.map(p => p.id)],
        },
        correctAnswer: ranked[0].originalIndex,
        usedIds: [anchor.id, ...options.map(p => p.id)],
      }
    }
  }

  return null
}

function genTimeTwins(pool, usedIds, rng) {
  const avail = pool.filter(p => !usedIds.has(p.id))
  if (avail.length < 4) return null

  function tryWith(picked) {
    let bestDist = Infinity
    let bestPair = [0, 1]
    const allDistances = []

    for (let i = 0; i < picked.length; i++) {
      for (let j = i + 1; j < picked.length; j++) {
        const dist = Math.abs(picked[i].birthYear - picked[j].birthYear)
        allDistances.push({ indices: [i, j], dist })
        if (dist < bestDist) { bestDist = dist; bestPair = [i, j] }
      }
    }
    allDistances.sort((a, b) => a.dist - b.dist)
    return { picked, bestPair, bestDist, allDistances }
  }

  for (let attempt = 0; attempt < 15; attempt++) {
    const { picked, bestPair, bestDist, allDistances } = tryWith(pickN(avail, 4, rng))
    if (allDistances.length >= 2 && allDistances[0].dist < allDistances[1].dist) {
      return {
        type: 'time-twins',
        roundData: {
          people: picked,
          correctPair: bestPair,
          correctPeople: [picked[bestPair[0]], picked[bestPair[1]]],
          birthGap: bestDist,
          allDistances,
          usedPeopleIds: picked.map(p => p.id),
        },
        correctAnswer: bestPair,
        usedIds: picked.map(p => p.id),
      }
    }
  }

  const { picked, bestPair, bestDist, allDistances } = tryWith(pickN(avail, 4, rng))
  return {
    type: 'time-twins',
    roundData: {
      people: picked,
      correctPair: bestPair,
      correctPeople: [picked[bestPair[0]], picked[bestPair[1]]],
      birthGap: bestDist,
      allDistances,
      usedPeopleIds: picked.map(p => p.id),
    },
    correctAnswer: bestPair,
    usedIds: picked.map(p => p.id),
  }
}

function genSameGeneration(pool, usedIds, rng) {
  const avail = pool.filter(p => !usedIds.has(p.id))
  if (avail.length < 4) return null

  function tryWith(picked) {
    const anchor = picked[0]
    const options = picked.slice(1)
    const scored = options
      .map((person, originalIndex) => ({ person, originalIndex, gap: Math.abs(person.birthYear - anchor.birthYear) }))
      .sort((a, b) => a.gap - b.gap)
    return { anchor, options, scored }
  }

  for (let attempt = 0; attempt < 15; attempt++) {
    const { anchor, options, scored } = tryWith(pickN(avail, 4, rng))
    if (scored[0].gap <= 20 && scored[1].gap > 40) {
      return {
        type: 'same-generation',
        roundData: {
          anchor,
          options,
          rankedOptions: scored,
          correctIndex: scored[0].originalIndex,
          correctPerson: scored[0].person,
          usedPeopleIds: [anchor.id, ...options.map(p => p.id)],
        },
        correctAnswer: scored[0].originalIndex,
        usedIds: [anchor.id, ...options.map(p => p.id)],
      }
    }
  }

  const { anchor, options, scored } = tryWith(pickN(avail, 4, rng))
  return {
    type: 'same-generation',
    roundData: {
      anchor,
      options,
      rankedOptions: scored,
      correctIndex: scored[0].originalIndex,
      correctPerson: scored[0].person,
      usedPeopleIds: [anchor.id, ...options.map(p => p.id)],
    },
    correctAnswer: scored[0].originalIndex,
    usedIds: [anchor.id, ...options.map(p => p.id)],
  }
}

function genDeathOrder(pool, usedIds, rng) {
  const deceased = pool.filter(p => p.deathYear != null && !usedIds.has(p.id))
  if (deceased.length < 4) return null

  for (let attempt = 0; attempt < 10; attempt++) {
    const picked = pickN(deceased, 4, rng)
    if (new Set(picked.map(p => p.deathYear)).size === 4) {
      const displayOrder = shuffle(picked, rng)
      const correctOrder = [...picked].sort((a, b) => a.deathYear - b.deathYear)
      return {
        type: 'death-order',
        roundData: { people: displayOrder, correctOrder, usedPeopleIds: picked.map(p => p.id) },
        correctAnswer: correctOrder.map(p => p.id),
        usedIds: picked.map(p => p.id),
      }
    }
  }

  const picked = pickN(deceased, 4, rng)
  const displayOrder = shuffle(picked, rng)
  const correctOrder = [...picked].sort((a, b) => a.deathYear - b.deathYear)
  return {
    type: 'death-order',
    roundData: { people: displayOrder, correctOrder, usedPeopleIds: picked.map(p => p.id) },
    correctAnswer: correctOrder.map(p => p.id),
    usedIds: picked.map(p => p.id),
  }
}

function genHistoricalIntersection(pool, usedIds, rng) {
  const avail = pool.filter(p => !usedIds.has(p.id))
  if (avail.length < 6) return null

  const now = new Date().getFullYear()

  function wrongRanges(correct, trio) {
    const span = correct[1] - correct[0]
    const earliest = Math.min(...trio.map(p => p.birthYear))
    const latest = Math.max(...trio.map(p => p.deathYear ?? now))
    const candidates = [
      [correct[0] - span - 10, correct[0] - 10],
      [correct[1] + 10, correct[1] + span + 10],
      [earliest, latest],
    ].filter(w => w[0] !== correct[0] || w[1] !== correct[1])
    return candidates.length >= 3 ? candidates.slice(0, 3) : null
  }

  for (let attempt = 0; attempt < 20; attempt++) {
    const candidates = pickN(avail, 6, rng)

    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 5; j++) {
        for (let k = j + 1; k < 6; k++) {
          const trio = [candidates[i], candidates[j], candidates[k]]
          const overlapStart = Math.max(...trio.map(p => p.birthYear))
          const overlapEnd = Math.min(...trio.map(p => p.deathYear ?? now))

          if (overlapEnd > overlapStart && overlapEnd - overlapStart >= 3) {
            const correctRange = [overlapStart, overlapEnd]
            const wrongs = wrongRanges(correctRange, trio)
            if (!wrongs) continue

            const allRanges = shuffle([correctRange, ...wrongs], rng)
            const correctIndex = allRanges.findIndex(r => r[0] === correctRange[0] && r[1] === correctRange[1])

            return {
              type: 'historical-intersection',
              roundData: {
                people: trio,
                ranges: allRanges,
                correctIndex,
                correctRange,
                usedPeopleIds: trio.map(p => p.id),
              },
              correctAnswer: correctIndex,
              usedIds: trio.map(p => p.id),
            }
          }
        }
      }
    }
  }

  return null
}

function genAgeAtEvent(pool, usedIds, events, rng) {
  const avail = pool.filter(p => !usedIds.has(p.id))
  if (avail.length < 1 || events.length < 1) return null

  const now = new Date().getFullYear()

  const wasAliveDuring = (person, event) => {
    const deathYear = person.deathYear ?? now
    return person.birthYear <= event.endYear && deathYear >= event.startYear
  }

  function wrongAges(correct) {
    const wrongs = new Set()
    for (const age of [Math.floor(correct * 0.5), Math.ceil(correct * 1.5), correct + 15, correct - 15, correct + 25, correct - 10]) {
      if (age > 0 && age !== correct) wrongs.add(age)
      if (wrongs.size >= 3) break
    }
    let delta = 10
    while (wrongs.size < 3) {
      const c = correct + delta
      if (c > 0 && c !== correct) wrongs.add(c)
      delta = delta > 0 ? -delta : -delta + 7
    }
    return [...wrongs].slice(0, 3)
  }

  const shuffledEvents = shuffle(events, rng)

  for (const event of shuffledEvents.slice(0, 50)) {
    const candidates = pickN(avail, 8, rng)
    const alive = candidates.filter(p => wasAliveDuring(p, event))
    if (alive.length < 1) continue

    const person = alive[0]
    const correctAge = event.startYear - person.birthYear
    if (correctAge < 1) continue

    const allAges = shuffle([correctAge, ...wrongAges(correctAge)], rng)
    const correctIndex = allAges.indexOf(correctAge)

    return {
      type: 'age-at-event',
      roundData: { person, event, correctAge, ageOptions: allAges, correctIndex, usedPeopleIds: [person.id] },
      correctAnswer: correctIndex,
      usedIds: [person.id],
    }
  }

  return null
}

// ---------------------------------------------------------------------------
// Type selection & puzzle assembly
// ---------------------------------------------------------------------------

const EASY_TYPES = ['who-came-first', 'shared-lifetime', 'who-doesnt-belong']
const MEDIUM_TYPES = ['lifetime-sandwich', 'longest-overlap', 'time-twins', 'same-generation']
const HARD_TYPES = ['death-order', 'historical-intersection', 'age-at-event']
const QUESTION_POINTS = [10, 10, 20, 20, 40]

function selectTypes(rng) {
  const easy = shuffle([...EASY_TYPES], rng)
  const medium = shuffle([...MEDIUM_TYPES], rng)
  const hard = shuffle([...HARD_TYPES], rng)
  return [easy[0], easy[1], medium[0], medium[1], hard[0]]
}

function generateQuestion(type, pool, usedIds, events, rng) {
  switch (type) {
    case 'who-came-first':        return genWhoCameFirst(pool, usedIds, rng)
    case 'shared-lifetime':       return genSharedLifetime(pool, usedIds, rng)
    case 'who-doesnt-belong':     return genWhoDoesntBelong(pool, usedIds, rng)
    case 'lifetime-sandwich':     return genLifetimeSandwich(pool, usedIds, rng)
    case 'longest-overlap':       return genLongestOverlap(pool, usedIds, rng)
    case 'time-twins':            return genTimeTwins(pool, usedIds, rng)
    case 'same-generation':       return genSameGeneration(pool, usedIds, rng)
    case 'death-order':           return genDeathOrder(pool, usedIds, rng)
    case 'historical-intersection': return genHistoricalIntersection(pool, usedIds, rng)
    case 'age-at-event':          return genAgeAtEvent(pool, usedIds, events, rng)
    default:                      return null
  }
}

function tierFor(index) {
  if (index < 2) return { types: EASY_TYPES, label: 'easy' }
  if (index < 4) return { types: MEDIUM_TYPES, label: 'medium' }
  return { types: HARD_TYPES, label: 'hard' }
}

function generatePuzzle(dateStr) {
  const rng = mulberry32(dateToSeed(dateStr))
  const allPeople = loadPeople()
  const allEvents = loadEvents()

  const types = selectTypes(rng)
  console.log(`  Types: ${types.join(', ')}`)

  const usedIds = new Set()
  const questions = []

  for (let i = 0; i < types.length; i++) {
    const primaryType = types[i]
    const points = QUESTION_POINTS[i]
    const { types: tierTypes, label } = tierFor(i)

    let result = generateQuestion(primaryType, allPeople, usedIds, allEvents, rng)

    if (!result) {
      console.warn(`  Warning: ${primaryType} failed, trying fallbacks...`)
      for (const fallback of tierTypes) {
        if (fallback === primaryType) continue
        result = generateQuestion(fallback, allPeople, usedIds, allEvents, rng)
        if (result) { console.log(`    Fallback: ${fallback}`); break }
      }
    }

    if (!result) {
      throw new Error(`Could not generate Q${i + 1} (${label}) after all fallbacks`)
    }

    for (const id of result.usedIds) usedIds.add(id)

    questions.push({
      id: `q${i + 1}`,
      type: result.type,
      difficulty: label,
      points,
      roundData: result.roundData,
      correctAnswer: result.correctAnswer,
    })
  }

  return { puzzle_id: dateStr, version: 1, questions }
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

const dateStr = process.argv[2] ?? new Date().toISOString().slice(0, 10)

if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
  console.error('Usage: node scripts/generateDaily.mjs YYYY-MM-DD')
  process.exit(1)
}

console.log(`Generating puzzle for ${dateStr}...`)

try {
  const puzzle = generatePuzzle(dateStr)

  const outDir = join(ROOT, 'public/data/daily')
  mkdirSync(outDir, { recursive: true })

  const outPath = join(outDir, `${dateStr}.json`)
  writeFileSync(outPath, JSON.stringify(puzzle, null, 2))

  console.log(`Written to ${outPath}`)
  console.log('Questions:')
  puzzle.questions.forEach(q => {
    console.log(`  ${q.id}: ${q.type} (${q.difficulty}, ${q.points}pts)`)
  })
} catch (err) {
  console.error('Error:', err.message)
  process.exit(1)
}

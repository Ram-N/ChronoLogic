# ChronoLogic — Question Type Registry & Gameplay Extension

**Date:** 2026-08-19
**Status:** Phases 0–2 implemented, Phases 3–6 planned

---

## What Was Built

A question type registry system that replaces the hardcoded two-type architecture, plus 8 new question types (10 total). Adding a new question type now requires one JS module, two Vue components, and one line in `index.js` — no changes to `game.js` or `GameView.vue`.

---

## Architecture: Question Type Registry (Phase 0)

### Problem

The original `game.js` had type-specific refs (`personA`, `personB`, `anchorPerson`, `optionPeople`, etc.) and `GameView.vue` used `v-if`/`v-else` branching for each type. Every new type would add more state, more branches, and more inline template blocks.

### Solution

Each question type is a plain object conforming to this interface:

```js
{
  id: 'time-gap',                    // unique identifier
  name: 'Time Gap',                  // display name
  difficulty: 'easy',                // inherent type difficulty
  requiresEvents: false,             // whether events.json data is needed

  generateRound(pool, pickAvailable),  // → roundData object
  scoreAnswer(roundData, playerAnswer, streak),  // → score result
  buildHistoryEntry(roundData, playerAnswer, scoreResult),  // → history entry

  questionComponent: () => import('./TimeGapQuestion.vue'),  // lazy-loaded
  revealComponent: () => import('./TimeGapReveal.vue'),      // lazy-loaded
}
```

### Registry API (`src/questionTypes/registry.js`)

| Function | Purpose |
|----------|---------|
| `registerQuestionType(type)` | Add a type to the `Map`-based registry |
| `getQuestionType(id)` | Look up a type by its string id |
| `getEnabledTypes()` | Return all registered types as an array |
| `pickRandomType()` | Return a random registered type |

### Component Contract

- **Question components** receive prop `roundData`, emit `@answer`
- **Reveal components** receive props `roundData`, `playerAnswer`, `score`, `streak`
- `GameView.vue` uses `<component :is>` with `defineAsyncComponent` — it never inspects roundData

### Score Contract

All `scoreAnswer()` functions return:

```js
{ base: Number, total: Number, exact: Boolean, streakMultiplier: Number, ...extras }
```

- `exact` drives streak increment/reset in `game.js`
- `total` is added to `totalScore`

### History Contract

All `buildHistoryEntry()` functions return objects with at minimum:

```js
{ roundType, score, exact, label, typeLabel }
```

- `label` — short summary shown in results (e.g., "Lincoln & Darwin")
- `typeLabel` — human-readable type name (e.g., "Time Gap", "Who Came First?")

### Files Changed in Refactor

| File | Before → After |
|------|----------------|
| `src/stores/game.js` | 328 lines → 132 lines. Type-specific refs replaced with generic `roundData` ref. |
| `src/views/GameView.vue` | 177 lines → 63 lines. `v-if`/`v-else` branching replaced with dynamic `<component :is>`. |
| `src/views/ResultsView.vue` | Updated to use generic `label`/`typeLabel` fields from history entries. |
| `src/main.js` | Added `registerAllQuestionTypes()` call at startup. |
| `ContemporaryQuestion.vue` | Changed from individual props (`anchor`, `options`) to `roundData` prop. |
| `ContemporaryReveal.vue` | Changed from individual props to `roundData`, `playerAnswer`, `score`, `streak` props. |

### New Files Created

| File | Purpose |
|------|---------|
| `src/questionTypes/registry.js` | Map-based registry |
| `src/questionTypes/index.js` | Imports all types, calls `registerQuestionType()` for each |
| `src/questionTypes/timeGap.js` | Extracted time-gap logic from `game.js` + `scoring.js` |
| `src/questionTypes/closestContemporary.js` | Extracted closest-contemporary logic |
| `src/components/game/TimeGapQuestion.vue` | Extracted from `GameView.vue` inline template |
| `src/components/game/TimeGapReveal.vue` | Extracted from `GameView.vue` inline template |

---

## Phase 1: Core New Types (4 types)

All use existing `people.json` data only.

### 1. Who Came First? (`who-came-first`)

- **Difficulty:** easy
- **Mechanic:** Show 4 people, player orders them by birth year (earliest first)
- **Interaction:** Tap-to-number via `OrderablePersonList.vue` (tap person = assign next position, tap assigned person = unassign)
- **Scoring:** 25 pts per correct position, `exact` = all 4 correct
- **Generation:** Picks 4 people with distinct birth years, shuffles display order
- **Files:** `whoCameFirst.js`, `WhoCameFirstQuestion.vue`, `WhoCameFirstReveal.vue`

### 2. Shared Lifetime (`shared-lifetime`)

- **Difficulty:** medium
- **Mechanic:** Show 4 pairs of people, pick the pair whose lifetimes overlapped
- **Scoring:** Binary (100 or 0)
- **Generation:** Picks 8 people, forms 4 pairs, ensures exactly 1 has lifetime overlap and 3 don't. Retries up to 10 times for good quality. Selects the pair with most overlap years.
- **Files:** `sharedLifetime.js`, `SharedLifetimeQuestion.vue`, `SharedLifetimeReveal.vue`

### 3. Lifetime Sandwich (`lifetime-sandwich`)

- **Difficulty:** medium
- **Mechanic:** Show 2 anchor people (earlier + later). Pick which of 4 candidates lived between them.
- **"Between"** = candidate's lifetime midpoint falls between the anchors' midpoints
- **Scoring:** Binary (100 or 0)
- **Generation:** Picks 6 people, sorts by midpoint, uses extremes as anchors, classifies middle 4 as between/outside. Needs at least 1 between and 3 outside.
- **Files:** `lifetimeSandwich.js`, `LifetimeSandwichQuestion.vue`, `LifetimeSandwichReveal.vue`

### 4. Who Doesn't Belong? (`who-doesnt-belong`)

- **Difficulty:** medium
- **Mechanic:** 4 people, 3 from same era (born within ~50 years), 1 outlier (200+ years away). Pick the outlier.
- **Scoring:** Binary (100 or 0)
- **Generation:** Picks 10 people, finds a cluster of 3 born within 50 years, then finds an outlier 200+ years from the cluster average. Retries up to 10 times.
- **Files:** `whoDoesntBelong.js`, `WhoDoesntBelongQuestion.vue`, `WhoDoesntBelongReveal.vue`

---

## Phase 2: Deeper People Questions (4 types)

Still use only `people.json` data.

### 5. Who Was Alive Together? (`who-alive-together`)

- **Difficulty:** medium
- **Mechanic:** Show 4 people, player selects 2 who had overlapping lifetimes
- **Interaction:** `PairSelector.vue` — select exactly 2, then confirm
- **Scoring:** Binary (100 or 0). Accepts any valid overlapping pair if multiple exist.
- **Generation:** Picks 4 people, looks for exactly 1 overlapping pair for a clear answer. Falls back to accepting any overlapping pair.
- **Files:** `whoAliveTogether.js`, `WhoAliveTogetherQuestion.vue`, `WhoAliveTogetherReveal.vue`

### 6. Longest Overlap (`longest-overlap`)

- **Difficulty:** medium
- **Mechanic:** Anchor person + 3 options. Pick whose lifetime overlapped most with anchor.
- **Scoring:** 100/30/0 based on rank (0 = most overlap, 1 = second most, 2 = least)
- **Generation:** Needs at least 1 option with positive overlap and meaningful spread between top and runner-up.
- **Files:** `longestOverlap.js`, `LongestOverlapQuestion.vue`, `LongestOverlapReveal.vue`

### 7. Time Twins (`time-twins`)

- **Difficulty:** medium
- **Mechanic:** 4 people, pick the 2 closest in birth year
- **Interaction:** `PairSelector.vue`
- **Scoring:** Binary (100 or 0)
- **Generation:** Picks 4, computes all 6 pairwise birth-year distances, identifies the closest pair. Tries for meaningful spread between closest and runner-up.
- **Files:** `timeTwins.js`, `TimeTwinsQuestion.vue`, `TimeTwinsReveal.vue`

### 8. Same Generation? (`same-generation`)

- **Difficulty:** easy
- **Mechanic:** Anchor + 3 candidates. Pick who was born within ±20 years of anchor.
- **Scoring:** Binary (100 or 0)
- **Generation:** Looks for best candidate within 20 years of anchor and others 40+ years away. Falls back to closest if ideal spread isn't found.
- **Files:** `sameGeneration.js`, `SameGenerationQuestion.vue`, `SameGenerationReveal.vue`

---

## Shared Components Created

| Component | Purpose | Used By |
|-----------|---------|---------|
| `MultiPersonTimeline.vue` | N horizontal bars on shared time axis (extends `TimelineVisualization` to N people). Supports highlight props for correct/wrong markers. | Who Came First, Lifetime Sandwich, Who Doesn't Belong, Alive Together, Time Twins reveals |
| `OrderablePersonList.vue` | Tap-to-number ordering interaction. Tap unassigned = assign next position, tap assigned = unassign. "Lock In Order" button when all assigned. | Who Came First |
| `PairOptionButton.vue` | Renders "Person A & Person B" as a selectable button with category info. | Shared Lifetime |
| `PairSelector.vue` | Select exactly 2 from N people with checkmarks. "Confirm Selection" button when 2 selected. | Alive Together, Time Twins |
| `AnchorOptionsQuestion.vue` | Generic "anchor person + N option buttons" layout with customizable question text. | Longest Overlap, Same Generation |

---

## Updated Project Structure

```
src/
├── questionTypes/
│   ├── registry.js               # Map-based type registry
│   ├── index.js                  # Registers all 10 types
│   ├── timeGap.js                # Phase 0: extracted
│   ├── closestContemporary.js    # Phase 0: extracted
│   ├── whoCameFirst.js           # Phase 1
│   ├── sharedLifetime.js         # Phase 1
│   ├── lifetimeSandwich.js       # Phase 1
│   ├── whoDoesntBelong.js        # Phase 1
│   ├── whoAliveTogether.js       # Phase 2
│   ├── longestOverlap.js         # Phase 2
│   ├── timeTwins.js              # Phase 2
│   └── sameGeneration.js         # Phase 2
├── components/game/
│   ├── PersonCard.vue            # (unchanged)
│   ├── AnswerButtons.vue         # (unchanged)
│   ├── TimelineVisualization.vue # (unchanged, 2-person)
│   ├── BiographyCard.vue         # (unchanged)
│   ├── ConnectionCard.vue        # (unchanged)
│   ├── ScoreDisplay.vue          # (unchanged)
│   ├── ContemporaryQuestion.vue  # (updated props)
│   ├── ContemporaryReveal.vue    # (updated props)
│   ├── TimeGapQuestion.vue       # Phase 0: extracted
│   ├── TimeGapReveal.vue         # Phase 0: extracted
│   ├── MultiPersonTimeline.vue   # Phase 1: shared
│   ├── OrderablePersonList.vue   # Phase 1: shared
│   ├── PairOptionButton.vue      # Phase 1: shared
│   ├── PairSelector.vue          # Phase 2: shared
│   ├── AnchorOptionsQuestion.vue # Phase 2: shared
│   ├── WhoCameFirstQuestion.vue          # Phase 1
│   ├── WhoCameFirstReveal.vue            # Phase 1
│   ├── SharedLifetimeQuestion.vue        # Phase 1
│   ├── SharedLifetimeReveal.vue          # Phase 1
│   ├── LifetimeSandwichQuestion.vue      # Phase 1
│   ├── LifetimeSandwichReveal.vue        # Phase 1
│   ├── WhoDoesntBelongQuestion.vue       # Phase 1
│   ├── WhoDoesntBelongReveal.vue         # Phase 1
│   ├── WhoAliveTogetherQuestion.vue      # Phase 2
│   ├── WhoAliveTogetherReveal.vue        # Phase 2
│   ├── LongestOverlapQuestion.vue        # Phase 2
│   ├── LongestOverlapReveal.vue          # Phase 2
│   ├── TimeTwinsQuestion.vue             # Phase 2
│   ├── TimeTwinsReveal.vue               # Phase 2
│   ├── SameGenerationQuestion.vue        # Phase 2
│   └── SameGenerationReveal.vue          # Phase 2
├── stores/
│   ├── game.js                   # Refactored: generic roundData
│   └── people.js                 # (unchanged)
├── utils/
│   ├── scoring.js                # (unchanged, used as utility library)
│   └── connections.js            # (unchanged)
└── views/
    ├── GameView.vue              # Refactored: dynamic <component :is>
    ├── ResultsView.vue           # Updated for generic history entries
    ├── HomeView.vue              # (unchanged)
    └── SettingsView.vue          # (unchanged)
```

---

## Build Output

All 10 question types are code-split into separate chunks. Production build: 38 chunks, ~39KB gzipped for Vue vendor, ~7KB for app core, each question type ~0.4–1.2KB gzipped.

---

## How to Add a New Question Type

1. Create `src/questionTypes/myNewType.js` implementing `generateRound`, `scoreAnswer`, `buildHistoryEntry`, and lazy component imports
2. Create `src/components/game/MyNewTypeQuestion.vue` (receives `roundData`, emits `@answer`)
3. Create `src/components/game/MyNewTypeReveal.vue` (receives `roundData`, `playerAnswer`, `score`, `streak`)
4. Add `import myNewType from './myNewType'` and `registerQuestionType(myNewType)` in `src/questionTypes/index.js`

No other files need to change.

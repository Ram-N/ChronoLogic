# ChronoLogic — Daily Challenge: Phase 1 Implementation

**Date implemented:** 2026-08-21
**Status:** Complete
**Spec:** See `08_Daily_Challenge.md`

---

## Overview

Phase 1 delivers a fully playable Daily Challenge mode using `localStorage` only (no backend, no auth). Every player receives the same five questions for a given date, generated offline by a seeded script. Results are stored locally and persist across browser sessions for the day.

---

## Files Created / Modified

### New files

| File | Purpose |
|------|---------|
| `scripts/generateDaily.mjs` | CLI: generates one daily puzzle JSON |
| `public/data/daily/YYYY-MM-DD.json` | Generated puzzle files (one per day) |
| `src/stores/daily.js` | Pinia store: puzzle loading, answer submission, localStorage |
| `src/views/DailyView.vue` | Daily gameplay UI |
| `src/views/DailyResultsView.vue` | Results: score breakdown + share text |

### Modified files

| File | Change |
|------|--------|
| `src/router/index.js` | Added `/daily` and `/daily/results` routes |
| `src/views/HomeView.vue` | Added "Daily Challenge" button (copper accent, above "Start Playing") |

---

## Generator Script

### Usage

```bash
node scripts/generateDaily.mjs 2026-08-21   # specific date
node scripts/generateDaily.mjs              # defaults to today
```

Output: `public/data/daily/2026-08-21.json`

The script is idempotent — running it twice for the same date produces identical output.

### How it works

1. Loads `public/data/people.json` and `public/data/events.json` directly via Node `fs`
2. Seeds a mulberry32 PRNG with the date (e.g. `20260821` → integer seed)
3. Selects question types: 2 easy (no repeats) + 2 medium (no repeats) + 1 hard
4. Generates each question in order, tracking used person IDs across all five questions
5. Falls back to other types in the same difficulty tier if generation fails
6. Writes the puzzle JSON to `public/data/daily/`

The script is standalone — it does **not** import any Vue components or use `@/` path aliases. Generation logic for each question type is ported inline (pure data functions).

### Available question types by difficulty tier

| Tier | Types |
|------|-------|
| Easy | `who-came-first`, `shared-lifetime`, `who-doesnt-belong` |
| Medium | `lifetime-sandwich`, `longest-overlap`, `time-twins`, `same-generation` |
| Hard | `death-order`, `historical-intersection`, `age-at-event` |

Two easy types are always distinct (no repeat). Same for medium. Hard picks one from three.

### Why a standalone script (not using existing modules)

`src/questionTypes/*.js` files import Vue components at the top level (e.g. `questionComponent: () => import('@/components/...')`). These resolve as lazy functions in Vite/browser but would fail in plain Node.js. Rather than restructuring those files, the generator reimplements generation logic inline. The `scoreAnswer` functions remain in the original modules and are used client-side.

---

## Puzzle JSON Format

**Path:** `public/data/daily/YYYY-MM-DD.json`

```json
{
  "puzzle_id": "2026-08-21",
  "version": 1,
  "questions": [
    {
      "id": "q1",
      "type": "who-came-first",
      "difficulty": "easy",
      "points": 10,
      "roundData": { ... },
      "correctAnswer": ["person-a-id", "person-b-id", "person-c-id", "person-d-id"]
    },
    {
      "id": "q2",
      "type": "shared-lifetime",
      "difficulty": "easy",
      "points": 10,
      "roundData": { ... },
      "correctAnswer": 2
    }
  ]
}
```

`roundData` is the full object that the corresponding Vue question component expects — the same shape as `generateRound()` would return at runtime. This means question components receive their data unchanged.

`correctAnswer` format depends on the question type:

| Question type | `correctAnswer` format |
|---------------|------------------------|
| `who-came-first`, `death-order` | Array of person IDs in correct order |
| `time-twins` | Array of two indices `[i, j]` |
| All others (multiple-choice) | Integer index of correct option |

`correctAnswer` is included in the client-side JSON for Phase 1. When server-side answer validation is added in Phase 5, it moves out of the public JSON into a Supabase Edge Function.

---

## Daily Pinia Store (`src/stores/daily.js`)

### State

| Field | Type | Description |
|-------|------|-------------|
| `puzzle` | Object \| null | Loaded puzzle JSON |
| `isLoading` | Boolean | Fetch in progress |
| `error` | String \| null | Load error message |
| `currentQuestionIndex` | Number | 0–4 during play, 5 when done |
| `answers` | Array | Player's submitted answers |
| `scores` | Array | `[{ earned, max, exact }]` per question |
| `startTime` | Number | `Date.now()` at puzzle load |
| `endTime` | Number \| null | `Date.now()` on last answer |
| `completed` | Boolean | All 5 questions answered |
| `alreadyCompleted` | Boolean | Found in localStorage at load time |

### Key actions

**`loadTodaysPuzzle()`** — fetches `/data/daily/YYYY-MM-DD.json`. If a saved result exists in `localStorage`, restores that state and sets `alreadyCompleted = true`.

**`submitAnswer(answer)`** — calls `type.scoreAnswer(roundData, answer, 0)` from the registered question type to determine `exact`, then awards `question.points` (binary: full or zero in Phase 1). Advances `currentQuestionIndex`. On the final answer, sets `completed = true` and calls `saveResult()`.

**`elapsedSeconds()`** — returns seconds between `startTime` and `endTime`.

### localStorage schema

Key: `chronologic-daily-YYYY-MM-DD`

```json
{
  "puzzle_id": "2026-08-21",
  "scores": [
    { "earned": 10, "max": 10, "exact": true },
    { "earned": 0,  "max": 10, "exact": false },
    { "earned": 20, "max": 20, "exact": true },
    { "earned": 20, "max": 20, "exact": true },
    { "earned": 0,  "max": 40, "exact": false }
  ],
  "answers": [ ... ],
  "startTime": 1753084800000,
  "endTime":   1753085080000,
  "totalScore": 50
}
```

This schema is intentionally identical to what a future Supabase `daily_results` row would contain. Migration path: read from localStorage → insert into Supabase → delete localStorage entry.

---

## DailyView.vue

### Gameplay flow

1. `onMounted`: check if already completed → redirect to `/daily/results`
2. Load puzzle via `dailyStore.loadTodaysPuzzle()`
3. Show progress bar (5 segments, green = correct, red = wrong, dimmed = unanswered)
4. Render current question's component via `defineAsyncComponent(type.questionComponent)`
5. On `@answer` emit: snapshot current question into `pendingReveal`, call `submitAnswer()`, show reveal
6. On "Next Question": clear `pendingReveal`, move to next question
7. On "See Results" (after Q5): navigate to `/daily/results`

### The `pendingReveal` pattern

`submitAnswer()` advances `currentQuestionIndex` immediately. To keep showing the just-answered question's reveal component, `DailyView` captures the question data in `pendingReveal` *before* calling `submitAnswer()`:

```js
const question = dailyStore.currentQuestion   // capture Q1
pendingReveal.value = { question, answer, score }
dailyStore.submitAnswer(answer)               // index advances to Q2
// template renders pendingReveal.question (Q1) in reveal component
```

### Reuse of existing components

`DailyView` uses the same `defineAsyncComponent(type.questionComponent)` and `defineAsyncComponent(type.revealComponent)` pattern as `GameView`. The question components receive `roundData` directly from the puzzle JSON — no `generateRound()` call is needed.

The reveal components receive `streak: 0` (no streak bonus in daily mode).

---

## DailyResultsView.vue

Displays after all five questions are answered, or when navigating directly to `/daily/results` after a previous completion.

```
ChronoLogic Daily
August 21, 2026

50 / 100

Q1  Who Came First?      10/10  ✓
Q2  Shared Lifetime       0/10  ✗
Q3  Time Twins           20/20  ✓
Q4  Same Generation      20/20  ✓
Q5  Age at Event          0/40  ✗

Completed in 4m 40s

[Copy Result]  [Back to home]
```

The "Copy Result" button writes spoiler-free text to the clipboard:

```
ChronoLogic Daily
2026-08-21 — 50/100
🟩🟥🟩🟩🟥
10 | 0 | 20 | 20 | 0
```

---

## Routing

```
/daily          → DailyView.vue
/daily/results  → DailyResultsView.vue
```

Both routes are lazy-loaded. `DailyResultsView` calls `loadTodaysPuzzle()` on mount if the store isn't populated, and redirects to `/daily` if the puzzle hasn't been completed.

---

## Phase 1 Scoring

All questions are scored **binary** in Phase 1:

- Correct answer → full question points (10 / 10 / 20 / 20 / 40)
- Any other answer → 0 points

For ordering questions (`who-came-first`, `death-order`, `time-twins`), "correct" means *all positions exactly right*. Partial credit for ordering types is Phase 2 work.

Scoring is delegated to `type.scoreAnswer(roundData, answer, 0)` from the existing question type registry — the `exact` field determines the binary outcome.

---

## Verification Checklist

1. **Generator runs**: `node scripts/generateDaily.mjs 2026-08-21` → file appears at `public/data/daily/2026-08-21.json`
2. **Determinism**: running the generator twice for the same date produces identical JSON
3. **Different dates differ**: `node scripts/generateDaily.mjs 2026-08-22` → different question types and people
4. **No person repeats**: all `usedPeopleIds` across the five questions are unique within a puzzle
5. **Home screen**: "Daily Challenge" button (copper) visible above "Start Playing"
6. **Gameplay**: clicking through all 5 questions works, progress bar updates
7. **Results**: score breakdown matches answers given
8. **Persistence**: refreshing the page goes to `/daily/results` with correct scores intact
9. **Share**: "Copy Result" produces correct spoiler-free text

---

## Pre-generating Puzzles

Generate puzzles ahead of time for any date range before deploying:

```bash
# Single date
node scripts/generateDaily.mjs 2026-09-01

# Range via shell loop
for i in $(seq 1 30); do
  date=$(date -d "2026-09-$(printf '%02d' $i)" '+%Y-%m-%d' 2>/dev/null \
       || date -v "+${i}d" -v "2026-09-01" '+%Y-%m-%d')
  node scripts/generateDaily.mjs "$date"
done
```

Generated JSON files are committed to the repository and served as static assets. No server-side generation is needed in Phase 1.

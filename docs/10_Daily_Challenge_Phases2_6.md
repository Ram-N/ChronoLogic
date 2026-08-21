# ChronoLogic — Daily Challenge: Phases 2–6 Roadmap

**Status:** Planned (Phase 1 complete as of 2026-08-21)
**Reference:** `08_Daily_Challenge.md` (original spec), `09_Daily_Challenge_Phase1.md` (Phase 1 impl)

---

## Architecture trajectory

```
Phase 1    localStorage only, no auth
    ↓
Phase 2    Partial credit scoring
    ↓
Phase 3    Quality & diversity engine in generator
    ↓
Phase 4    Supabase + Google Auth, streak tracking
    ↓
Phase 5    Classes, leaderboards, server-side answer validation
    ↓
Phase 6    Analytics, adaptive practice
```

The daily puzzle itself remains **immutable and pre-generated** at every phase. Phases 4–6 add how results are stored and compared, not how puzzles are made.

---

## Phase 2 — Partial Credit

### Problem

Ordering questions (`who-came-first`, `death-order`) currently award 0 points for any imperfect answer, even when the player gets 3 of 4 positions correct. This feels punishing and doesn't reflect actual knowledge.

### Scope

- Define a partial-credit rubric for ordering question types
- All regular multiple-choice types remain binary (full or zero)
- Maximum per question stays the same (10/10/20/20/40 = 100 total)
- Update `DailyResultsView` to show e.g. `22/40` rather than `0/40`

### Proposed rubric for ordering questions

**4-item ordering** (e.g. `who-came-first`, `death-order`):

| Correct positions | Points awarded (out of max) |
|---|---|
| 4 of 4 | 100% |
| 3 of 4 | 62.5% |
| 2 of 4 | 25% |
| 1 of 4 | 0% |
| 0 of 4 | 0% |

Applied to the 40-point hard question: 4/4 = 40, 3/4 = 25, 2/4 = 10, 1–0/4 = 0.

This matches the existing `scoreAnswer` logic in the question modules (which already returns `correctPositions`). The daily store just needs to use that count rather than only the `exact` flag.

**`time-twins`** (pick the closest pair from 4 people): binary — either you pick the right pair or not. No partial credit.

### Key changes

**`src/stores/daily.js` — `submitAnswer()`**

Replace:
```js
const earned = exact ? question.points : 0
```

With a per-type scoring function that reads `scoreResult.correctPositions` for ordering types:

```js
function dailyPoints(question, scoreResult) {
  const orderingTypes = ['who-came-first', 'death-order', 'age-at-death-order']
  if (orderingTypes.includes(question.type)) {
    const positions = scoreResult.correctPositions ?? 0
    const total = question.roundData.correctOrder?.length ?? 4
    const tiers = { 4: 1.0, 3: 0.625, 2: 0.25, 1: 0, 0: 0 }
    return Math.round(question.points * (tiers[positions] ?? 0))
  }
  return scoreResult.exact ? question.points : 0
}
```

**`src/views/DailyResultsView.vue`**

Already shows `earned/max` — no template changes needed. Results like `25/40` will render correctly.

**`scripts/generateDaily.mjs`**

No changes needed — the puzzle format doesn't change.

### Non-goals for Phase 2

- No changes to the share text format (partial credit scores are already included)
- No new question types
- No server-side involvement

---

## Phase 3 — Quality & Diversity Engine

### Problem

The current generator picks question types deterministically per date but does not constrain:
- Which historical periods appear
- Which geographic regions appear
- Whether the people involved are too similar or too obscure
- Whether distractors are strong enough (e.g. a wrong answer 1000 years off is too easy)

### Scope

Upgrade `scripts/generateDaily.mjs` with constraint-based generation and a validation pass.

### Constraints to enforce

**Diversity constraints:**
- No question type may appear twice (already enforced)
- No person may appear in more than one question (already enforced)
- No more than 2 questions from the same century (birth-year based)
- No more than 3 questions from the same region

**Quality constraints:**
- Ordering questions: all 4 items must have birth/death years that differ by at least 5 years from each other (avoid near-ties that make the question ambiguous)
- Multiple-choice distractors: the wrong options should be within a plausible range — not obviously centuries off
- `shared-lifetime`: the correct overlapping pair should have at least 10 years of overlap
- `age-at-event`: the correct age should be in the range 15–85 (no one died as a child or at 110)

### Metadata fields to add to puzzle JSON

Add a `meta` block to each question for analysis and future difficulty tuning:

```json
{
  "id": "q3",
  "type": "time-twins",
  "difficulty": "medium",
  "points": 20,
  "meta": {
    "people_ids": ["person-a", "person-b", "person-c", "person-d"],
    "centuries": [19, 20],
    "regions": ["Europe", "Americas"],
    "skill": "proximity"
  },
  "roundData": { ... },
  "correctAnswer": [1, 3]
}
```

`skill` values: `"ordering"`, `"proximity"`, `"overlap"`, `"event"`, `"outlier"`, `"intersection"`

### Batch generation

Add a `--month YYYY-MM` flag:

```bash
node scripts/generateDaily.mjs --month 2026-09
# generates public/data/daily/2026-09-01.json through 2026-09-30.json
```

### Stats block in puzzle JSON

Add a top-level `stats` block for post-analysis:

```json
{
  "puzzle_id": "2026-09-01",
  "version": 1,
  "stats": {
    "centuries_covered": [19, 20],
    "regions_covered": ["Europe", "Americas", "Asia"],
    "skill_types": ["ordering", "overlap", "proximity", "event", "intersection"],
    "person_count": 18
  },
  "questions": [ ... ]
}
```

---

## Phase 4 — Student Progress (Supabase + Google Auth)

### Overview

Introduce authentication so students can accumulate streaks, see their history, and be identified in class leaderboards (Phase 5).

### Backend: Supabase

**Auth:** Google OAuth via Supabase Auth (`supabase.auth.signInWithOAuth({ provider: 'google' })`)

**Table: `daily_results`**

```sql
CREATE TABLE daily_results (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  puzzle_id        text NOT NULL,
  user_id          uuid NOT NULL REFERENCES auth.users(id),
  score            integer NOT NULL,
  question_scores  jsonb NOT NULL,   -- [{ earned, max, exact }]
  answers          jsonb NOT NULL,
  completed_at     timestamptz NOT NULL DEFAULT now(),
  completion_secs  integer NOT NULL,
  UNIQUE (puzzle_id, user_id)
);
```

**Table: `user_stats`**

```sql
CREATE TABLE user_stats (
  user_id            uuid PRIMARY KEY REFERENCES auth.users(id),
  current_streak     integer NOT NULL DEFAULT 0,
  best_streak        integer NOT NULL DEFAULT 0,
  total_played       integer NOT NULL DEFAULT 0,
  total_perfect      integer NOT NULL DEFAULT 0,
  avg_score          numeric(5,2),
  best_score         integer,
  by_question_type   jsonb,          -- { "who-came-first": { played: 12, avg: 8.3 } }
  updated_at         timestamptz NOT NULL DEFAULT now()
);
```

### Migration from Phase 1 localStorage

The Phase 1 localStorage schema is a deliberate superset of what `daily_results` needs. On first sign-in:

1. Read all `chronologic-daily-*` keys from `localStorage`
2. Batch-insert into `daily_results` (skip conflicts via `ON CONFLICT DO NOTHING`)
3. Recompute `user_stats` from inserted rows
4. Clear migrated localStorage keys

### In-app additions

**Home screen:**
- "Sign in with Google" link (small, below the two play buttons)
- When signed in: current streak badge (e.g. "🔥 5 day streak")

**Results screen (additions):**
- Streak display: "Current streak: 6 days" / "Best streak: 14 days"
- Running lifetime stats: played / avg score / best score

**New: History view (`/daily/history`)**
- Calendar grid: which days completed, color-coded by score range
- Click a day → show that day's question types and scores

**New: Stats view (`/daily/stats`)**
- Performance by question type: `Who Came First? — avg 8.3/10 (12 played)`
- Best and worst question types

### Supabase client setup

```bash
npm install @supabase/supabase-js
```

Create `src/lib/supabase.js`:
```js
import { createClient } from '@supabase/supabase-js'
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)
```

Environment variables go in `.env.local` (not committed):
```
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

### Auth store (`src/stores/auth.js`)

```js
// Key actions:
// signInWithGoogle()   → supabase.auth.signInWithOAuth
// signOut()            → supabase.auth.signOut
// onAuthStateChange()  → sync user ref
// migrateLocalStorage() → called after first sign-in
```

### Updated daily store save flow

```js
async function saveResult() {
  // Always save to localStorage (offline fallback)
  localStorage.setItem(key, JSON.stringify(result))

  // If signed in, also save to Supabase
  const { data: { user } } = await supabase.auth.getUser()
  if (user) {
    await supabase.from('daily_results').upsert({ ...result, user_id: user.id })
    await updateUserStats(user.id)
  }
}
```

---

## Phase 5 — Social / Classroom

### Class system

A teacher creates a class and receives a **class code** (e.g. `HIST-42`). Students enter the code to join. The class aggregates daily results for comparison.

**Tables:**

```sql
CREATE TABLE classes (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code       text UNIQUE NOT NULL,
  name       text NOT NULL,
  teacher_id uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE class_members (
  class_id  uuid REFERENCES classes(id),
  user_id   uuid REFERENCES auth.users(id),
  joined_at timestamptz DEFAULT now(),
  PRIMARY KEY (class_id, user_id)
);
```

### Leaderboard visibility (teacher-controlled)

| Setting | What students see |
|---------|-------------------|
| Full | Names + scores for everyone |
| Anonymous | Rank only ("You are #3 of 24") |
| Class average | Only the class mean score |
| Personal only | Only your own results |

### Percentile display

After submitting results (once enough players have completed):

```
You scored better than 84% of players today
Class average: 67 / 100
```

Percentiles are computed server-side via a Postgres function and exposed through a Supabase RPC call.

### Server-side answer validation

Move `correctAnswer` out of the public puzzle JSON.

**Current (Phase 1–4):** `correctAnswer` is in `public/data/daily/YYYY-MM-DD.json` — anyone can inspect it before playing.

**Phase 5 approach:**
1. Remove `correctAnswer` from public JSON
2. Create a Supabase Edge Function: `POST /validate-answer`
   - Input: `{ puzzle_id, question_id, answer, user_id }`
   - Returns: `{ correct, points_earned }`
   - Stores result in `daily_results` atomically
3. Client sends each answer to the edge function instead of scoring locally

This prevents trivial cheating once leaderboards are meaningful. The change is backward compatible — the `roundData` field (which drives the UI) remains in the public JSON.

### Shareable result card (Open Graph)

Extend the Phase 1 share button to generate an Open Graph image for social sharing:

- Supabase Edge Function generates a PNG from a template (puzzle date + emoji grid + score)
- Returned as a URL; included in the share text and `<meta property="og:image">`

---

## Phase 6 — Advanced Analytics

### Per-student analytics

**Radar chart — question type mastery:**

Show a spider chart with one axis per question type. Axis value = average score percentage across all attempts.

**Historical period mastery:**

Group questions by the centuries represented in `meta.centuries` (Phase 3 field). Show which centuries the student knows well vs. poorly.

```
18th century:  ████████░░  83%
19th century:  ██████░░░░  61%
20th century:  ████░░░░░░  43%
Ancient/Classical: █████████░ 91%
```

**Recommendations:**

```
You score 51% on Historical Intersection — lower than your other types.
Try practicing similar questions in Free Play.
```

The recommendation engine reads `user_stats.by_question_type` and surfaces the bottom-performing type with enough sample size (≥5 attempts).

### Daily difficulty rating

Computed from aggregate scores after the day closes:

```
Today's challenge was harder than 73% of recent days
Average score: 58 / 100
```

Calculated server-side once a day and stored in a `puzzle_stats` table:
```sql
CREATE TABLE puzzle_stats (
  puzzle_id      text PRIMARY KEY,
  avg_score      numeric(5,2),
  completion_ct  integer,
  difficulty_pct integer,   -- percentile vs last 30 days
  computed_at    timestamptz
);
```

### Adaptive practice mode (separate from daily)

Not a modification to the immutable daily puzzle — a separate "Practice" mode that personalises question selection based on `user_stats.by_question_type`:

- Weight question type selection toward types the student underperforms
- Show a brief explanation after each question ("Here's why this is the correct order")
- Track progress separately from the daily challenge

This is a standalone feature, not a change to how the daily puzzle works.

---

## Implementation order summary

| Phase | Prerequisite | Key unlock |
|-------|-------------|------------|
| 2 | Phase 1 complete | More satisfying scoring on ordering Qs |
| 3 | Phase 2 complete | Higher-quality puzzles, batch generation |
| 4 | Phase 3 complete | Student identity, streaks, history |
| 5 | Phase 4 deployed, class system designed | Classroom comparison, leaderboards |
| 6 | Phase 5 with sufficient data | Meaningful analytics |

Phases 2 and 3 are pure client/script work — no backend dependency. Phase 4 requires a Supabase project to be set up and Google OAuth configured. Phases 5 and 6 build on Phase 4's infrastructure.

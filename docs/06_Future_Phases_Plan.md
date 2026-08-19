# ChronoSense — Future Phases Plan (3–6)

**Date:** 2026-08-19
**Status:** Phases 3–5 implemented. Phases 6–7 remain as future TODOs.

---

## Overview

Phases 0–2 are implemented (see `05_Question_Type_Registry.md`). This document covers the remaining planned phases. Each phase is independently shippable. Each question type within a phase can be shipped independently too.

### Prerequisite

Before starting Phase 3, play-test the existing 10 question types thoroughly. Verify:
- All types generate valid rounds consistently
- Scoring and streaks work correctly across type transitions
- Round history displays correctly in ResultsView
- No generation failures with the current people.json dataset (~109 figures)

---

## Phase 3: Historical Events (New Data Model)

### Data: `public/data/events.json`

Start with 50–100 well-dated historical events:

```json
{
  "id": "french-revolution",
  "name": "French Revolution",
  "startYear": 1789,
  "endYear": 1799,
  "description": "Political upheaval in France that overthrew the monarchy",
  "categories": ["revolution"],
  "region": "Europe"
}
```

Event selection criteria:
- Must have well-established dates (no vague "around 300 BCE" events)
- Spread across eras and regions to match the people dataset
- Mix of wars, revolutions, cultural movements, scientific breakthroughs, construction projects

### Infrastructure to Build

| File | Purpose |
|------|---------|
| `src/stores/events.js` | Pinia store mirroring `people.js`: `loadEvents()`, `allEvents`, filtering by category/region |
| `src/components/game/EventCard.vue` | Renders event name + date range, visually distinct from PersonCard (different icon, color accent) |
| `src/components/game/PersonEventTimeline.vue` | Renders people + events on a shared timeline axis. Events shown as spans/markers distinct from person bars. |

Modify `game.js`: pass both people pool and events pool to `generateRound()` when `type.requiresEvents === true`. The `generateRound` signature stays the same — just make pool objects richer.

### Question Type 9: Person vs. Event (`person-vs-event`)

- **Difficulty:** easy
- **Mechanic:** Was person X alive during event Y? Yes/No.
- **Generation:** Pick 1 person + 1 event. Ensure ~50/50 yes/no distribution across rounds.
- **Scoring:** Binary (100 or 0)
- **Components:** Simple yes/no buttons, reveal shows person lifespan + event span on timeline

### Question Type 10: Who Was Alive During...? (`who-alive-during`)

- **Difficulty:** medium
- **Mechanic:** Show event + 4 people, pick who was alive during the event
- **Generation:** Ensure exactly 1 person's lifetime overlaps the event span
- **Scoring:** Binary (100 or 0)
- **Components:** EventCard at top, 4 person option buttons below

### Question Type 11: How Many Were Alive? (`how-many-alive`)

- **Difficulty:** hard
- **Mechanic:** Event + 4 people, enter how many (0–4) were alive during it
- **New component:** `CountSelector.vue` — row of buttons 0, 1, 2, 3, 4
- **Scoring:** 100 exact, 50 off-by-one, 0 otherwise
- **Generation:** Pick event + 4 people, pre-compute the count

### Question Type 12: Birth Closest to Event (`birth-closest-event`)

- **Difficulty:** medium
- **Mechanic:** Event anchor + 4 people, pick whose birth is closest to event start year
- **Components:** Reuses `AnchorOptionsQuestion.vue` with EventCard as anchor instead of PersonCard
- **Scoring:** 100/30/0 based on rank (same pattern as closest-contemporary)

### Phase 3 Effort Estimate

The main work is:
1. Curating 50–100 events (research task, not coding)
2. Building 3 infrastructure pieces (events store, EventCard, PersonEventTimeline)
3. 4 question types following the established pattern

---

## Phase 4: Advanced Time Reasoning

All require events data (Phase 3 must be complete). Difficulty: hard/expert.

### Question Type 13: Historical Intersection (`historical-intersection`)

- **Mechanic:** Show 3 people whose lifetimes all overlap. Player picks the correct overlapping period from 4 date-range options.
- **New component:** `DateRangeSelector.vue` — 4 buttons showing year ranges (e.g., "1810–1835")
- **Generation:** Find 3 people with mutual lifetime overlap. Generate 1 correct range + 3 plausible wrong ranges. Hardest generation logic in the game.
- **Scoring:** Binary (100 or 0)

### Question Type 14: Age at Event (`age-at-event`)

- **Mechanic:** Person + event. Pick their age from 4 options.
- **Calculation:** `eventStartYear - birthYear`
- **Generation:** Person must be alive during event. Generate 4 age options with reasonable spread.
- **Scoring:** Binary (100 or 0)

### Question Type 15: Who Was Older (`who-was-older`)

- **Mechanic:** Event + 2–3 people who were all alive during it. Pick who was oldest at the time.
- **Generation:** All candidates must be alive during the event. Their ages at the event should differ meaningfully.
- **Scoring:** Binary (100 or 0)

### Question Type 16: Historical Age Match (`historical-age-match`)

- **Difficulty:** expert
- **Mechanic:** "At event X, which candidate was approximately the same age as person Y?"
- **Generation:** Reference person + event → compute reference age. Find candidates whose age at the event is close/far from reference age.
- **Scoring:** Binary (100 or 0)
- **Note:** This is the hardest question type. Consider gating behind an expert difficulty setting.

### Phase 4 Notes

- BCE date edge cases need careful handling (person born in 500 BCE, event in 450 BCE → age = 50)
- Generation functions will need more retries since the constraints are tighter
- Consider adding `validateRound(roundData)` to the type interface for Phase 4+ types to catch edge cases

---

## Phase 5: Geography (`could-they-have-met`)

### Question Type 17: Could They Have Met?

- **Mechanic:** Evaluates lifetime overlap + geographic proximity
- **Two conditions for "yes":** lifetimes overlapped AND they lived in the same region/country

### Prerequisites

This phase requires enriching `people.json` with geographic data. Options:

1. **Structured location** — Add `primaryRegion` or `activeRegions: ["France", "Italy"]` to each person. Simpler to implement, less precise.
2. **Coordinates** — Add `lat`/`lng` for primary location. Enables distance calculations but harder to source accurately for historical figures.
3. **Hybrid** — Structured region for matching, coordinates for map visualization later.

Recommendation: Start with option 1 (structured regions). The `region` field already exists in `people.json` but is too coarse ("Modern Europe" covers all of Europe). Need finer-grained location data.

### Implementation

- Define "proximity" as same country or same city (for well-known residences)
- Question shows 2 people, asks "Could they have met?" (Yes/No)
- Reveal shows map or text explanation of geographic + temporal relationship

### Phase 5 Effort

Most of the work is data enrichment, not code. The question type itself is straightforward (binary yes/no like Person vs. Event).

---

## Phase 6: Advanced Puzzle Modes

### Question Type 18: Historical Chain

- **Mechanic:** Given 2 people who never overlapped, connect them through a chain of people with overlapping lifetimes
- **Example:** Cleopatra → Marcus Aurelius → ... → Shakespeare → Newton → Darwin
- **Interaction:** Player builds a chain by selecting from a pool of candidate people
- **This is fundamentally different** from other question types — it's a multi-step puzzle, not a single-answer question

### Question Type 19: Shortest Historical Chain

- **Mechanic:** Same as Historical Chain, but scored on finding the fewest links
- **Requires:** BFS/DFS over a person graph where edges = overlapping lifetimes
- **Pre-computation:** Build an adjacency graph of all people on app load, then find shortest paths

### Architecture Considerations

These puzzle modes should be a **separate game mode** in the router (e.g., `/chain`), not just another question type in the random rotation. They could still register in the type system for scoring/history purposes, but the interaction model is too different from "show question → pick answer → reveal."

Consider:
- Separate route: `/chain` with its own `ChainGameView.vue`
- Time limit per chain (60 seconds?)
- Show the shortest possible chain after player submits
- Leaderboard potential (fewest links, fastest time)

### Phase 6 is a stretch goal. Only start after Phases 1–4 are solid and play-tested.

---

## Summary of All Question Types

| # | Type | Phase | Difficulty | Data | Status |
|---|------|-------|-----------|------|--------|
| 1 | Time Gap | 0 | easy | people | Implemented |
| 2 | Closest Contemporary | 0 | medium | people | Implemented |
| 3 | Who Came First? | 1 | easy | people | Implemented |
| 4 | Shared Lifetime | 1 | medium | people | Implemented |
| 5 | Lifetime Sandwich | 1 | medium | people | Implemented |
| 6 | Who Doesn't Belong? | 1 | medium | people | Implemented |
| 7 | Who Was Alive Together? | 2 | medium | people | Implemented |
| 8 | Longest Overlap | 2 | medium | people | Implemented |
| 9 | Time Twins | 2 | medium | people | Implemented |
| 10 | Same Generation? | 2 | easy | people | Implemented |
| 11 | Person vs. Event | 3 | easy | events | Implemented |
| 12 | Who Was Alive During? | 3 | medium | events | Implemented |
| 13 | How Many Were Alive? | 3 | hard | events | Implemented |
| 14 | Birth Closest to Event | 3 | medium | events | Implemented |
| 15 | Historical Intersection | 4 | hard | people | Implemented |
| 16 | Age at Event | 4 | hard | events | Implemented |
| 17 | Who Was Older | 4 | hard | events | Implemented |
| 18 | Historical Age Match | 4 | expert | events | Implemented |
| 19 | Death Order | 5 | medium | people | Implemented |
| 20 | Age-at-Death Order | 5 | hard | people | Implemented |
| 21 | Could They Have Met? | 6 | medium | geo | TODO |
| 22 | Historical Chain | 7 | hard | people | TODO |
| 23 | Shortest Historical Chain | 7 | expert | people | TODO |

---

## Shared Components

All shared components have been built:

| Component | Phase | Purpose | Status |
|-----------|-------|---------|--------|
| `EventCard.vue` | 3 | Renders event name + date range | Done |
| `PersonEventTimeline.vue` | 3 | People + events on shared axis | Done |
| `CountSelector.vue` | 3 | Buttons for 0–4 count selection | Done |
| `DateRangeSelector.vue` | 4 | 4 year-range option buttons | Done |

---

## Remaining Work

See `07_Remaining_Phases_Plan.md` for details on Phases 6–7:
- **Phase 6** — Could They Have Met? (requires geographic data enrichment)
- **Phase 7** — Historical Chain puzzle modes (separate game mode)

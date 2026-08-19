# ChronoSense — Remaining Phases Plan (6–7)

**Date:** 2026-08-19
**Status:** Phases 0–5 complete (20 question types). Phases 6–7 are future TODOs.

---

## Current State

| Phase | Types | Data | Status |
|-------|-------|------|--------|
| 0 | Time Gap, Closest Contemporary | people | Done |
| 1 | Who Came First, Shared Lifetime, Lifetime Sandwich, Who Doesn't Belong | people | Done |
| 2 | Who Alive Together, Longest Overlap, Time Twins, Same Generation | people | Done |
| 3 | Person vs Event, Who Alive During, How Many Alive, Birth Closest to Event | people + events | Done |
| 4 | Historical Intersection, Age at Event, Who Was Older, Historical Age Match | people + events | Done |
| 5 | Death Order, Age-at-Death Order | people | Done |

**Data:** 806 people in `people.json`, 75 events in `events.json`

---

## Phase 6: Geography — Could They Have Met?

### Data Enrichment Required

The `region` field in `people.json` is currently too coarse or empty for many entries. This phase requires enriching people data with finer-grained location info.

**Option A — Structured regions (recommended start):**
Add `activeRegions` array to each person:
```json
{
  "id": "leonardo-da-vinci",
  "activeRegions": ["Italy", "France"],
  ...
}
```

**Option B — Coordinates (for later map visualization):**
Add `lat`/`lng` for primary location. Harder to source for historical figures.

**Recommendation:** Start with Option A. The question type only needs region-level matching. Coordinates can come later if a map view is built.

### Type 21: Could They Have Met? (`could-they-have-met`)

- **Difficulty:** medium
- **Mechanic:** 2 people — "Could they have met?" Yes/No
- **Two conditions for "yes":**
  1. Lifetimes overlapped (standard overlap check)
  2. They shared at least one active region
- **Generation:** Pick 2 people. Ensure ~50/50 yes/no distribution. "No" can mean either no time overlap OR no geographic overlap.
- **Scoring:** Binary (100 or 0)
- **Reveal:** Show timeline + region info. Explain which condition(s) failed if "no."
- **Components:** Reuses `PersonCard.vue`, yes/no buttons (same as Person vs Event). Reveal shows timeline + text explanation of geographic relationship.

### Phase 6 Prerequisites

1. Populate `activeRegions` for all 806 people in `people.json` — this is the bulk of the work
2. Decide on region granularity (country-level? city-level? historical region names?)

### Phase 6 Effort

~80% data enrichment, ~20% code. The question type logic is similar to Person vs Event (binary yes/no), just with an added geographic check.

### Future Expansion: Map Visualization

If coordinates are added later, reveal could show an interactive map with both people's locations and a timeline overlay. This is a significant UI effort and should be treated as a separate feature.

---

## Phase 7: Historical Chain Puzzles

These are fundamentally different from all other question types. They are **multi-step puzzles**, not single-answer questions.

### Type 22: Historical Chain (`historical-chain`)

- **Difficulty:** expert
- **Mechanic:** Given 2 people who never overlapped, connect them through a chain of people with overlapping lifetimes
- **Example:** Cleopatra → Augustus → ... → Leonardo da Vinci → Napoleon
- **Interaction:** Player selects from a pool of candidate people to build the chain, one link at a time
- **Scoring:** Based on successfully completing the chain. Bonus for fewer links.

### Type 23: Shortest Historical Chain (`shortest-historical-chain`)

- **Difficulty:** expert
- **Mechanic:** Same as Historical Chain, but scored on finding the fewest links
- **Pre-computation:** Build an adjacency graph of all people (edge = overlapping lifetimes), run BFS to find shortest path between endpoints
- **Scoring:** Points based on ratio of player's chain length to shortest possible

### Architecture Considerations

These should be a **separate game mode**, not part of the random question rotation:

1. **Separate route:** `/chain` with its own `ChainGameView.vue`
2. **Different UI:** Chain-building interface with a candidate pool, a chain display, and undo
3. **Time limit:** Optional timer (60–120 seconds)
4. **Reveal:** Show the shortest possible chain alongside the player's chain
5. **Registration:** Can still register in the type system for scoring/history, but use `separateMode: true` flag to exclude from random rotation

### Pre-computation Requirements

On app load (or lazily on first chain game):
1. Build adjacency graph: for each pair of people, check if lifetimes overlap
2. Store as adjacency list (person ID → list of overlapping person IDs)
3. For any pair of endpoints, run BFS to find shortest path
4. If no path exists (e.g., someone from 2500 BCE to someone born in 2000), skip that pair

With 806 people, the graph has up to ~325K edges to check. This should run in under a second on modern hardware but should be computed once and cached.

### New Components Needed

| Component | Purpose |
|-----------|---------|
| `ChainGameView.vue` | Separate game view for chain puzzles |
| `ChainBuilder.vue` | Interactive chain-building UI |
| `CandidatePool.vue` | Searchable/filterable pool of available people |
| `ChainVisualization.vue` | Shows the chain as a connected timeline |

### Phase 7 Prerequisites

- Phases 0–4 stable (existing game working well)
- No additional data needed — uses existing `people.json`
- Significant new UI and game logic code

### Phase 7 Effort

This is the largest remaining phase. The chain-building UI, graph computation, and separate game mode represent a substantial feature. Consider breaking it into sub-phases:

1. **7a:** Build the adjacency graph and shortest-path computation (utility module)
2. **7b:** Build the chain game view and basic chain-building UI
3. **7c:** Add scoring, history tracking, and polish

---

## Summary of Remaining Types

| # | Type | Phase | Difficulty | Data Needed | Effort |
|---|------|-------|-----------|-------------|--------|
| 21 | Could They Have Met? | 6 | medium | people + geography | Medium (mostly data) |
| 22 | Historical Chain | 7 | expert | people (existing) | High |
| 23 | Shortest Historical Chain | 7 | expert | people (existing) | High |

---

## Recommended Implementation Order

1. **Phase 6** — Geography type, blocked on `activeRegions` data enrichment for 806 people
2. **Phase 7** — Chain puzzles, significant new feature, separate game mode

Phase 6 requires a data enrichment pass before any code. Phase 7 is a stretch goal.

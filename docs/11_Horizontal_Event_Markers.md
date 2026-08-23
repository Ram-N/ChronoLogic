# Horizontal Event Markers on Timeline

## Feature Rationale

The three timeline components render lifespan bars (Gantt-style) but previously had no temporal
reference points. A player could see bars spanning years without any visual anchor to know *when*
in history those bars fell.

Adding thin vertical marker lines at historically significant years (e.g. "French Revolution
1789", "WWII 1939–45") gives players a **visual vocabulary** — they can instantly see "this
person lived through the French Revolution" without reading dates.

## Visual Layout

```
  1789          1945
Fr. Rev…      World War II…
  |              |
██|██████        |
  |    █████████ | ████████████
```

- Year on line 1, truncated event name on line 2 (`text-[10px]` / `text-[9px]`)
- Labels are centered on the line (`-translate-x-1/2`), non-interactive (`pointer-events-none`)
- Dashed vertical line spans the full bar area (`border-l border-dashed border-slate-300/60`)
- Lines render **behind** bars (inserted before the bar `v-for` in the DOM)

## Marker Selection Algorithm

Implemented in `src/composables/useTimelineMarkers.js`.

### Category scoring

| Category     | Score |
|---|---|
| revolution   | 3     |
| war          | 2     |
| political    | 1     |
| scientific   | 1     |
| cultural     | 0     |
| construction | -1    |

### Per-event score

```
score = catScore × 2 + brevityScore + (midpointInRange ? 1 : 0)
```

- **catScore**: from table above (first category wins)
- **brevityScore**: `max(0, 1 − duration / span)` — shorter events make cleaner markers than
  multi-century spans
- **midpointInRange bonus**: +1 if the event's midpoint falls within the visible range

Up to `maxMarkers` (default 3) top-scoring candidates are shown.

### Range filter

Only events that *overlap* the visible range are candidates:
`event.startYear ≤ rangeEnd && event.endYear ≥ rangeStart`

### Exclusion

`PersonEventTimeline` passes `excludeIds` (the IDs of events already rendered as bars) so those
events don't also appear as marker lines.

## Affected Components

| Component | Change |
|---|---|
| `src/composables/useTimelineMarkers.js` | **New** — shared composable |
| `src/components/game/MultiPersonTimeline.vue` | Markers added (used in 13 reveals) |
| `src/components/game/TimelineVisualization.vue` | Markers added (used in 5 reveals) |
| `src/components/game/PersonEventTimeline.vue` | Markers added, with `excludeIds` |

The 20+ Reveal components that *use* these timelines required **zero changes**.

## Possible Future Extensions

- **Hover tooltips**: Show full event name and description on marker hover
- **Configurable max**: Expose `maxMarkers` as a timeline component prop
- **Category filter**: Allow callers to restrict which event categories appear as markers
- **Era shading**: Shade the timeline background for multi-decade events (e.g. WWII era)
- **Click-through**: Tap a marker to open the EventCard for that event

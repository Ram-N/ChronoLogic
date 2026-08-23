import { computed } from 'vue'
import { useEventsStore } from '@/stores/events'

// Higher score = shown first as a marker
const CATEGORY_SCORE = {
  revolution: 3,
  war: 2,
  political: 1,
  scientific: 1,
  cultural: 0,
  construction: -1,
}

/**
 * Selects historically significant event markers for a given year range.
 *
 * @param {import('vue').ComputedRef<number>} rangeStart - reactive start year
 * @param {import('vue').ComputedRef<number>} rangeEnd   - reactive end year
 * @param {{ maxMarkers?: number, excludeIds?: import('vue').ComputedRef<string[]> }} options
 * @returns {{ markers: import('vue').ComputedRef<Array> }}
 */
export function useTimelineMarkers(rangeStart, rangeEnd, options = {}) {
  const eventsStore = useEventsStore()
  eventsStore.loadEvents() // idempotent — no-op if already loaded

  const maxMarkers = options.maxMarkers ?? 3
  // excludeIds may be a ComputedRef<string[]> or a plain [] default
  const excludeIds = options.excludeIds ?? []

  const markers = computed(() => {
    const start = rangeStart.value
    const end = rangeEnd.value
    const span = end - start

    if (span <= 0 || eventsStore.allEvents.length === 0) return []

    // excludeIds.value works for ComputedRef; [].value is undefined → optional-chain returns undefined (falsy → passes)
    const candidates = eventsStore.allEvents.filter(
      e =>
        !excludeIds.value?.includes(e.id) &&
        e.startYear <= end &&
        e.endYear >= start, // overlaps visible range
    )

    const scored = candidates.map(e => {
      const duration = Math.max(1, e.endYear - e.startYear)
      const midpoint = (e.startYear + e.endYear) / 2
      const inRange = midpoint >= start && midpoint <= end
      const catScore = CATEGORY_SCORE[e.categories?.[0]] ?? 0
      const brevityScore = Math.max(0, 1 - duration / span) // shorter events = better markers
      return { e, score: catScore * 2 + brevityScore + (inRange ? 1 : 0) }
    })

    scored.sort((a, b) => b.score - a.score)

    return scored.slice(0, maxMarkers).map(({ e }) => {
      const markerYear = Math.round((e.startYear + e.endYear) / 2)
      const label = e.name.length > 22 ? e.name.slice(0, 20) + '…' : e.name
      return {
        id: e.id,
        year: markerYear,
        label,
        leftPercent: ((markerYear - start) / span) * 100,
      }
    })
  })

  return { markers }
}

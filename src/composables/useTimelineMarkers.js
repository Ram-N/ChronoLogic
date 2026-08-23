import { computed, isRef } from 'vue'
import { useEventsStore } from '@/stores/events'

/**
 * Selects historically significant event markers for a given year range.
 *
 * @param {import('vue').ComputedRef<number>} rangeStart - reactive start year
 * @param {import('vue').ComputedRef<number>} rangeEnd   - reactive end year
 * @param {{
 *   maxMarkers?:    number,
 *   maxImportance?: number | import('vue').ComputedRef<number>,  // 1 = Level 1 only, 2 = 1+2, 3 = all (default)
 *   excludeIds?:    import('vue').ComputedRef<string[]>
 * }} options
 * @returns {{ markers: import('vue').ComputedRef<Array> }}
 */
export function useTimelineMarkers(rangeStart, rangeEnd, options = {}) {
  const eventsStore = useEventsStore()
  eventsStore.loadEvents() // idempotent — no-op if already loaded

  const maxMarkers = options.maxMarkers ?? 3
  // maxImportance and excludeIds may be ComputedRefs or plain values
  const maxImportance = options.maxImportance ?? 3
  const excludeIds    = options.excludeIds    ?? []

  const markers = computed(() => {
    const start = rangeStart.value
    const end   = rangeEnd.value
    const span  = end - start

    if (span <= 0 || eventsStore.allEvents.length === 0) return []

    // Dereference if caller passed a ComputedRef (e.g. gameStore.markerImportance)
    const importanceCap = isRef(maxImportance) ? maxImportance.value : maxImportance

    // excludeIds.value works for ComputedRef; [].value is undefined → optional-chain returns undefined (falsy → passes)
    const candidates = eventsStore.allEvents.filter(
      e =>
        (e.importance ?? 2) <= importanceCap &&
        !excludeIds.value?.includes(e.id) &&
        e.startYear <= end &&
        e.endYear >= start, // overlaps visible range
    )

    const scored = candidates.map(e => {
      const duration = Math.max(1, e.endYear - e.startYear)
      const midpoint = (e.startYear + e.endYear) / 2
      const inRange  = midpoint >= start && midpoint <= end
      // importance 1 → importanceScore 3, importance 2 → 2, importance 3 → 1
      const importanceScore = 4 - (e.importance ?? 2)
      const brevityScore    = Math.max(0, 1 - duration / span) // shorter events = cleaner markers
      return { e, score: importanceScore * 3 + brevityScore + (inRange ? 1 : 0) }
    })

    scored.sort((a, b) => b.score - a.score)

    return scored.slice(0, maxMarkers).map(({ e }) => {
      const type       = e.type ?? 'period'
      const midpoint   = (e.startYear + e.endYear) / 2
      const markerYear = Math.round(midpoint)
      const label      = e.name.length > 22 ? e.name.slice(0, 20) + '…' : e.name
      return {
        id:          e.id,
        year:        markerYear,
        label,
        importance:  e.importance ?? 2,
        type,
        // Label is always centered on the event midpoint
        leftPercent: ((midpoint - start) / span) * 100,
        // Band dimensions used for period rendering
        bandLeft:    ((e.startYear - start) / span) * 100,
        bandWidth:   Math.max(0.5, ((e.endYear - e.startYear) / span) * 100),
      }
    })
  })

  return { markers }
}

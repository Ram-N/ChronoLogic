import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useEventsStore = defineStore('events', () => {
  const allEvents = ref([])
  const isLoading = ref(false)
  const error = ref(null)

  const eventsCount = computed(() => allEvents.value.length)

  const getByCategory = computed(() => (cat) =>
    allEvents.value.filter(e => e.categories.includes(cat))
  )

  const getByRegion = computed(() => (region) =>
    allEvents.value.filter(e => e.region === region)
  )

  const allCategories = computed(() => {
    const cats = new Set()
    allEvents.value.forEach(e => e.categories.forEach(c => cats.add(c)))
    return [...cats].sort()
  })

  const allRegions = computed(() => {
    const regions = new Set()
    allEvents.value.forEach(e => regions.add(e.region))
    return [...regions].sort()
  })

  async function loadEvents() {
    if (allEvents.value.length > 0) return

    isLoading.value = true
    error.value = null

    try {
      const response = await fetch('/data/events.json')
      if (!response.ok) throw new Error(`Failed to load events data: ${response.status}`)
      const data = await response.json()
      allEvents.value = data
    } catch (err) {
      error.value = err.message
      console.error('Failed to load events:', err)
    } finally {
      isLoading.value = false
    }
  }

  return {
    allEvents,
    isLoading,
    error,
    eventsCount,
    getByCategory,
    getByRegion,
    allCategories,
    allRegions,
    loadEvents,
  }
})

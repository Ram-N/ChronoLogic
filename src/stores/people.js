import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const usePeopleStore = defineStore('people', () => {
  const allPeople = ref([])
  const isLoading = ref(false)
  const error = ref(null)

  const peopleCount = computed(() => allPeople.value.length)

  const getByDifficulty = computed(() => (level) =>
    allPeople.value.filter(p => p.difficulty === level)
  )

  const getByCategory = computed(() => (cat) =>
    allPeople.value.filter(p => p.categories.includes(cat))
  )

  const getByRegion = computed(() => (region) =>
    allPeople.value.filter(p => p.region === region)
  )

  const allCategories = computed(() => {
    const cats = new Set()
    allPeople.value.forEach(p => p.categories.forEach(c => cats.add(c)))
    return [...cats].sort()
  })

  const allRegions = computed(() => {
    const regions = new Set()
    allPeople.value.forEach(p => regions.add(p.region))
    return [...regions].sort()
  })

  async function loadPeople() {
    if (allPeople.value.length > 0) return

    isLoading.value = true
    error.value = null

    try {
      const response = await fetch('/data/people.json')
      if (!response.ok) throw new Error(`Failed to load people data: ${response.status}`)
      const data = await response.json()
      allPeople.value = data
    } catch (err) {
      error.value = err.message
      console.error('Failed to load people:', err)
    } finally {
      isLoading.value = false
    }
  }

  return {
    allPeople,
    isLoading,
    error,
    peopleCount,
    getByDifficulty,
    getByCategory,
    getByRegion,
    allCategories,
    allRegions,
    loadPeople,
  }
})

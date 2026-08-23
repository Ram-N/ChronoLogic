<template>
  <div class="bg-white/70 rounded-2xl p-6 shadow-sm">
    <h4 class="text-ink-300 text-xs font-medium uppercase tracking-wide mb-4">Timeline</h4>

    <div class="relative">
      <!-- Time axis labels -->
      <div class="flex justify-between text-ink-300 text-xs mb-2">
        <span>{{ formatYear(rangeStart) }}</span>
        <span>{{ formatYear(rangeEnd) }}</span>
      </div>

      <!-- Axis line -->
      <div class="h-px bg-ink-300/30 mb-4"></div>

      <!-- Marker labels (above bars) -->
      <div v-if="markers.length" class="relative h-8 mb-1">
        <div
          v-for="m in markers"
          :key="m.id"
          class="absolute -translate-x-1/2 text-center pointer-events-none"
          :style="{ left: `${m.leftPercent}%` }"
        >
          <div class="text-[10px] text-slate-400 leading-tight">{{ m.year }}</div>
          <div class="text-[9px] text-slate-300 leading-tight truncate max-w-[72px]">{{ m.label }}</div>
        </div>
      </div>

      <!-- Bars area with marker lines overlaid behind bars -->
      <div class="relative">
        <template v-for="m in markers" :key="'line-' + m.id">
          <div
            v-if="m.type === 'point'"
            class="absolute top-0 bottom-0 w-px bg-slate-400/50 pointer-events-none"
            :style="{ left: `${m.leftPercent}%` }"
          />
          <div
            v-else
            class="absolute top-0 bottom-0 bg-slate-200/25 border-l border-r border-dashed border-slate-300/50 pointer-events-none"
            :style="{ left: `${m.bandLeft}%`, width: `${m.bandWidth}%` }"
          />
        </template>

        <!-- Event bars -->
        <div
          v-for="(event, index) in events"
          :key="'event-' + event.id"
          class="mb-3"
        >
          <div class="text-sm font-medium mb-1 text-amber-700">
            {{ event.name }}
            <span class="text-ink-300 text-xs font-normal ml-1">
              {{ formatYear(event.startYear) }}–{{ formatYear(event.endYear) }}
            </span>
          </div>
          <div class="relative h-5">
            <div
              class="absolute h-full rounded-md border-2 border-dashed border-amber-400 bg-amber-100/50 transition-all duration-700 ease-out"
              :style="eventBarStyle(event)"
            ></div>
          </div>
        </div>

        <!-- Person bars -->
        <div
          v-for="(person, index) in people"
          :key="person.id"
          class="mb-3"
        >
          <div class="text-sm font-medium mb-1" :class="labelClass(index)">
            {{ person.name }}
            <span class="text-ink-300 text-xs font-normal ml-1">
              {{ formatYear(person.birthYear) }}–{{ formatYear(person.deathYear) }}
            </span>
          </div>
          <div class="relative h-5">
            <div
              class="absolute h-full rounded-md transition-all duration-700 ease-out"
              :class="barClass(index)"
              :style="personBarStyle(person)"
            ></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useTimelineMarkers } from '@/composables/useTimelineMarkers'
import { useGameStore } from '@/stores/game'

const props = defineProps({
  people: { type: Array, required: true },
  events: { type: Array, default: () => [] },
  highlights: { type: Object, default: () => ({}) },
})

const barColors = [
  'bg-timeline-barA',
  'bg-timeline-barB',
  'bg-accent-copper/60',
  'bg-purple-400/60',
  'bg-emerald-400/60',
]

const textColors = [
  'text-ink-700',
  'text-ink-700',
  'text-ink-600',
  'text-ink-600',
  'text-ink-600',
]

const now = new Date().getFullYear()

const rangeStart = computed(() => {
  const personYears = props.people.map(p => p.birthYear)
  const eventYears = props.events.map(e => e.startYear)
  const min = Math.min(...personYears, ...eventYears)
  return min - 20
})

const rangeEnd = computed(() => {
  const personYears = props.people.map(p => (p.deathYear ?? now))
  const eventYears = props.events.map(e => e.endYear)
  const max = Math.max(...personYears, ...eventYears)
  return max + 20
})

const totalRange = computed(() => rangeEnd.value - rangeStart.value)

// Exclude events already shown as bars so they don't appear as duplicate marker lines
const excludeIds = computed(() => props.events.map(e => e.id))
const gameStore = useGameStore()
const { markers } = useTimelineMarkers(rangeStart, rangeEnd, { excludeIds, maxImportance: gameStore.markerImportance })

function toPercent(year) {
  return ((year - rangeStart.value) / totalRange.value) * 100
}

function personBarStyle(person) {
  const death = person.deathYear ?? now
  const left = toPercent(person.birthYear)
  const width = ((death - person.birthYear) / totalRange.value) * 100
  return { left: `${left}%`, width: `${Math.max(width, 1)}%` }
}

function eventBarStyle(event) {
  const left = toPercent(event.startYear)
  const span = event.endYear === event.startYear ? 1 : event.endYear - event.startYear
  const width = (span / totalRange.value) * 100
  return { left: `${left}%`, width: `${Math.max(width, 1)}%` }
}

function barClass(index) {
  if (props.highlights.correct === index) return 'bg-accent-teal/70'
  if (props.highlights.wrong === index) return 'bg-red-400/60'
  return barColors[index % barColors.length]
}

function labelClass(index) {
  if (props.highlights.correct === index) return 'text-accent-teal'
  return textColors[index % textColors.length]
}

function formatYear(year) {
  if (year == null) return 'present'
  if (year < 0) return `${Math.abs(year)} BCE`
  return `${year}`
}
</script>

<template>
  <div class="bg-white/70 rounded-2xl p-6 shadow-sm">
    <h4 class="text-ink-300 text-xs font-medium uppercase tracking-wide mb-4">Timeline</h4>

    <div class="relative" style="min-height: 100px">
      <!-- Time axis labels -->
      <div class="flex justify-between text-ink-300 text-xs mb-2">
        <span>{{ rangeStart }}</span>
        <span>{{ rangeEnd }}</span>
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

        <!-- Person A bar -->
        <div class="mb-3">
          <div class="text-sm text-ink-700 font-medium mb-1">
            {{ personA.name }}
            <span class="text-ink-300 text-xs font-normal ml-1">
              {{ formatYear(personA.birthYear) }}–{{ formatYear(personA.deathYear) }}
            </span>
          </div>
          <div class="relative h-6">
            <div
              class="absolute h-full rounded-md transition-all duration-700 ease-out bg-timeline-barA"
              :style="barStyle(personA)"
            ></div>
            <!-- Overlap portion on A -->
            <div
              v-if="overlapWidth > 0"
              class="absolute h-full rounded-r-md bg-timeline-overlap/50 transition-all duration-700 ease-out"
              :style="overlapStyleA"
            ></div>
          </div>
        </div>

        <!-- Person B bar -->
        <div>
          <div class="text-sm text-ink-700 font-medium mb-1">
            {{ personB.name }}
            <span class="text-ink-300 text-xs font-normal ml-1">
              {{ formatYear(personB.birthYear) }}–{{ formatYear(personB.deathYear) }}
            </span>
          </div>
          <div class="relative h-6">
            <div
              class="absolute h-full rounded-md transition-all duration-700 ease-out bg-timeline-barB"
              :style="barStyle(personB)"
            ></div>
            <!-- Overlap portion on B -->
            <div
              v-if="overlapWidth > 0"
              class="absolute h-full rounded-l-md bg-timeline-overlap/50 transition-all duration-700 ease-out"
              :style="overlapStyleB"
            ></div>
          </div>
        </div>
      </div>

      <!-- Gap/Overlap label -->
      <div class="text-center mt-4 text-sm text-ink-500">
        <template v-if="overlap > 0">
          <span class="text-accent-teal font-medium">Overlapped {{ overlap }} years</span>
        </template>
        <template v-else>
          <span class="text-accent-copper font-medium">{{ gap }} years apart</span>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useTimelineMarkers } from '@/composables/useTimelineMarkers'
import { useGameStore } from '@/stores/game'

const props = defineProps({
  personA: { type: Object, required: true },
  personB: { type: Object, required: true },
})

const now = new Date().getFullYear()
const deathA = computed(() => props.personA.deathYear ?? now)
const deathB = computed(() => props.personB.deathYear ?? now)

const rangeStart = computed(() => Math.min(props.personA.birthYear, props.personB.birthYear) - 20)
const rangeEnd = computed(() => Math.max(deathA.value, deathB.value) + 20)
const totalRange = computed(() => rangeEnd.value - rangeStart.value)

const gameStore = useGameStore()
const { markers } = useTimelineMarkers(rangeStart, rangeEnd, { maxImportance: gameStore.markerImportance })

const overlapStart = computed(() => Math.max(props.personA.birthYear, props.personB.birthYear))
const overlapEnd = computed(() => Math.min(deathA.value, deathB.value))
const overlap = computed(() => Math.max(0, overlapEnd.value - overlapStart.value))

const gap = computed(() => {
  if (overlap.value > 0) return 0
  if (deathA.value <= props.personB.birthYear) return props.personB.birthYear - deathA.value
  return props.personA.birthYear - deathB.value
})

const overlapWidth = computed(() => {
  if (overlap.value <= 0) return 0
  return (overlap.value / totalRange.value) * 100
})

function toPercent(year) {
  return ((year - rangeStart.value) / totalRange.value) * 100
}

function barStyle(person) {
  const death = person.deathYear ?? now
  const left = toPercent(person.birthYear)
  const width = ((death - person.birthYear) / totalRange.value) * 100
  return { left: `${left}%`, width: `${Math.max(width, 1)}%` }
}

const overlapStyleA = computed(() => {
  const left = toPercent(overlapStart.value)
  return { left: `${left}%`, width: `${overlapWidth.value}%` }
})

const overlapStyleB = computed(() => {
  const left = toPercent(overlapStart.value)
  return { left: `${left}%`, width: `${overlapWidth.value}%` }
})

function formatYear(year) {
  if (year == null) return 'present'
  if (year < 0) return `${Math.abs(year)} BCE`
  return `${year}`
}
</script>

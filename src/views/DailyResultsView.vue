<template>
  <div class="min-h-screen flex flex-col relative z-10">

    <!-- Top bar -->
    <div class="flex items-center justify-between px-4 py-3 safe-top">
      <button
        @click="$router.push('/')"
        class="text-ink-300 hover:text-ink-500 touch-target flex items-center gap-1"
      >
        <ArrowLeft :size="20" />
      </button>
      <span class="font-semibold text-ink-600 text-sm tracking-wide">Daily Results</span>
      <div class="w-8" />
    </div>

    <!-- Loading (e.g. navigated directly to /daily/results) -->
    <div v-if="dailyStore.isLoading" class="flex-1 flex items-center justify-center">
      <p class="text-ink-400 text-sm">Loading results...</p>
    </div>

    <!-- No data -->
    <div v-else-if="!dailyStore.puzzle || !dailyStore.completed" class="flex-1 flex items-center justify-center px-6">
      <div class="text-center">
        <p class="text-ink-500 mb-4">No results to show yet.</p>
        <button @click="$router.push('/daily')" class="text-accent-teal text-sm underline">
          Play today's challenge
        </button>
      </div>
    </div>

    <!-- Results -->
    <div v-else class="flex-1 flex flex-col items-center px-6 py-4">
      <div class="w-full max-w-sm">

        <!-- Header -->
        <div class="text-center mb-6">
          <h2 class="font-serif text-2xl font-bold text-ink-700 mb-1">ChronoLogic Daily</h2>
          <p class="text-ink-400 text-sm">{{ formattedDate }}</p>
        </div>

        <!-- Total score -->
        <div class="text-center mb-6">
          <div class="text-5xl font-bold mb-1" :class="scoreColorClass">
            {{ dailyStore.totalScore }}
            <span class="text-2xl text-ink-300 font-normal">/ {{ dailyStore.maxScore }}</span>
          </div>
          <p class="text-ink-400 text-sm">{{ scoreLabel }}</p>
        </div>

        <!-- Per-question breakdown -->
        <div class="space-y-2 mb-6">
          <div
            v-for="(question, i) in dailyStore.puzzle.questions"
            :key="question.id"
            class="flex items-center justify-between px-4 py-3 rounded-xl"
            :class="scoreResult(i).exact ? 'bg-emerald-50 border border-emerald-200' : 'bg-red-50 border border-red-200'"
          >
            <div class="flex items-center gap-3">
              <span class="text-xs font-medium text-ink-400 w-5">Q{{ i + 1 }}</span>
              <span class="text-sm text-ink-600">{{ typeName(question.type) }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm font-semibold" :class="scoreResult(i).exact ? 'text-emerald-600' : 'text-red-500'">
                {{ scoreResult(i).earned }}/{{ question.points }}
              </span>
              <span class="text-base">{{ scoreResult(i).exact ? '✓' : '✗' }}</span>
            </div>
          </div>
        </div>

        <!-- Elapsed time -->
        <p class="text-center text-ink-400 text-sm mb-8">
          Completed in {{ formattedTime }}
        </p>

        <!-- Share button -->
        <button
          @click="copyShareText"
          class="w-full bg-accent-teal text-white px-6 py-3 rounded-xl font-semibold
                 hover:bg-accent-teal/90 active:scale-95 transition-all shadow-md mb-3"
        >
          {{ copied ? 'Copied!' : 'Copy Result' }}
        </button>

        <button
          @click="$router.push('/')"
          class="w-full text-ink-400 text-sm py-2 hover:text-ink-600 transition-colors"
        >
          Back to home
        </button>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import { useDailyStore } from '@/stores/daily'

const router = useRouter()
const dailyStore = useDailyStore()
const copied = ref(false)

const TYPE_NAMES = {
  'who-came-first': 'Who Came First?',
  'shared-lifetime': 'Shared Lifetime',
  'who-doesnt-belong': "Who Doesn't Belong?",
  'lifetime-sandwich': 'Lifetime Sandwich',
  'longest-overlap': 'Longest Overlap',
  'time-twins': 'Time Twins',
  'same-generation': 'Same Generation',
  'death-order': 'Death Order',
  'historical-intersection': 'Intersection',
  'age-at-event': 'Age at Event',
}

function typeName(type) {
  return TYPE_NAMES[type] ?? type
}

function scoreResult(i) {
  return dailyStore.scores[i] ?? { earned: 0, max: 0, exact: false }
}

const formattedDate = computed(() => {
  if (!dailyStore.puzzle) return ''
  const d = new Date(dailyStore.puzzle.puzzle_id + 'T12:00:00')
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
})

const formattedTime = computed(() => {
  const secs = dailyStore.elapsedSeconds()
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return m > 0 ? `${m}m ${s.toString().padStart(2, '0')}s` : `${s}s`
})

const scoreColorClass = computed(() => {
  const pct = dailyStore.maxScore > 0 ? dailyStore.totalScore / dailyStore.maxScore : 0
  if (pct >= 0.9) return 'text-emerald-600'
  if (pct >= 0.6) return 'text-accent-teal'
  if (pct >= 0.3) return 'text-accent-copper'
  return 'text-red-500'
})

const scoreLabel = computed(() => {
  const pct = dailyStore.maxScore > 0 ? dailyStore.totalScore / dailyStore.maxScore : 0
  if (pct === 1) return 'Perfect score!'
  if (pct >= 0.8) return 'Excellent work!'
  if (pct >= 0.6) return 'Good job!'
  if (pct >= 0.4) return 'Keep practicing!'
  return 'Better luck tomorrow!'
})

// The standard GenWise share message from games-api's share.js; a plain text if it didn't load
function buildShareText() {
  if (!dailyStore.puzzle) return ''
  const opts = {
    game: 'chronologic',
    date: dailyStore.puzzle.puzzle_id, // YYYY-MM-DD
    score: `${dailyStore.totalScore}/${dailyStore.maxScore}`,
    perfect: dailyStore.totalScore === dailyStore.maxScore,
    streak: dailyStore.currentStreak(), // this device's; ChronoLogic has no accounts yet
    grid: dailyStore.scores.map(s => s.exact ? '🟩' : '🟥').join(''),
    lines: [dailyStore.scores.map(s => s.earned).join(' | ')],
  }
  return window.genwiseShare?.text(opts)
    ?? [`ChronoLogic ${opts.date} — ${opts.score}`, opts.grid, ...(opts.streak >= 2 ? [`🔥 ${opts.streak}-day streak`] : []), ...opts.lines, 'https://chronologic.genwise.in/daily'].join('\n')
}

async function copyShareText() {
  const text = buildShareText()
  try {
    await navigator.clipboard.writeText(text)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } catch {
    // Fallback
    const el = document.createElement('textarea')
    el.value = text
    document.body.appendChild(el)
    el.select()
    document.execCommand('copy')
    document.body.removeChild(el)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  }
}

onMounted(async () => {
  // Handle direct navigation to /daily/results
  if (!dailyStore.puzzle || !dailyStore.completed) {
    await dailyStore.loadTodaysPuzzle()
    if (!dailyStore.completed) {
      router.replace('/daily')
    }
  }
})
</script>

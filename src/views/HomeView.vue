<template>
  <div class="min-h-screen flex flex-col items-center justify-center px-6 py-12 relative z-10">
    <div class="text-center max-w-md mx-auto">
      <!-- Every GenWise splash starts with the brand, linking to the games menu -->
      <a href="https://games.genwise.in" class="block w-fit mx-auto mb-8" title="More GenWise Games">
        <img src="/brand/genwise-games-on-light.svg" alt="GenWise Games" class="h-7" />
      </a>
      <!-- Title -->
      <h1 class="font-serif text-4xl font-bold text-ink-700 mb-2">{{ activeConfig.name }}</h1>
      <p class="text-ink-300 text-lg mb-10">{{ activeConfig.tagline }}</p>

      <!-- Description -->
      <p class="text-ink-500 mb-10 leading-relaxed">{{ activeConfig.description }}</p>

      <!-- Difficulty Selection -->
      <div class="mb-6">
        <p class="text-ink-500 text-sm font-medium mb-3">Difficulty</p>
        <div class="flex gap-2 justify-center flex-wrap">
          <button
            v-for="level in difficultyLevels"
            :key="level.value"
            @click="gameStore.setDifficulty(level.value)"
            class="px-4 py-2 rounded-full text-sm font-medium transition-colors touch-target"
            :class="gameStore.difficulty === level.value
              ? 'bg-accent-teal text-white'
              : 'bg-parchment-200 text-ink-500 hover:bg-parchment-300'"
          >
            {{ level.label }}
          </button>
        </div>
      </div>

      <!-- Customize (collapsible category filter) -->
      <div class="mb-8">
        <button
          @click="showCustomize = !showCustomize"
          class="flex items-center gap-1.5 mx-auto text-ink-400 text-sm font-medium
                 hover:text-ink-600 transition-colors"
        >
          <span>Customize</span>
          <span class="transition-transform duration-200" :class="showCustomize ? 'rotate-180' : ''">▾</span>
          <span
            v-if="gameStore.selectedCategories.length > 0"
            class="ml-1 bg-accent-copper text-white text-xs rounded-full px-1.5 py-0.5"
          >{{ activeChipCount }}</span>
        </button>

        <div v-if="showCustomize" class="mt-4 text-left space-y-5">
          <div v-for="group in CATEGORY_GROUPS" :key="group.name">
            <p class="text-ink-400 text-xs font-semibold uppercase tracking-wider mb-2">
              {{ group.name }}
            </p>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="sub in group.subcategories"
                :key="sub.label"
                @click="toggleSubcategory(sub)"
                class="px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
                :class="isSubcategoryActive(sub)
                  ? 'bg-accent-copper text-white'
                  : 'bg-parchment-200 text-ink-500 hover:bg-parchment-300'"
              >
                {{ sub.label }}
              </button>
            </div>
          </div>

          <button
            v-if="gameStore.selectedCategories.length > 0"
            @click="gameStore.setCategories([])"
            class="text-xs text-ink-300 hover:text-ink-500 transition-colors underline"
          >
            Clear all filters
          </button>
        </div>
      </div>

      <!-- Daily Challenge (ChronoLogic only) -->
      <!-- Same look as BorderLine's Daily Puzzle button, shared across the GenWise games -->
      <button v-if="activeConfig.showDaily" @click="startDaily" class="daily-cta touch-target mb-3">
        <span class="daily-cta-label">Daily Puzzle</span>
        <span class="daily-cta-date">{{ dailyDate }}</span>
      </button>

      <!-- Single-game mode: one Play button -->
      <template v-if="gameMode">
        <button
          @click="startGame(gameMode, activeConfig.route)"
          :disabled="peopleStore.isLoading"
          class="w-full bg-accent-teal text-white px-10 py-4 rounded-2xl text-lg font-semibold
                 hover:bg-accent-teal/90 active:scale-95 transition-all touch-target
                 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
        >
          {{ peopleStore.isLoading ? 'Loading...' : 'Play' }}
        </button>
      </template>

      <!-- Multi-game mode (dev / no env var): three named buttons -->
      <template v-else>
        <div class="flex flex-col gap-3">
          <button
            @click="startGame('chronologic', '/play')"
            :disabled="peopleStore.isLoading"
            class="w-full bg-accent-teal text-white px-6 py-4 rounded-2xl text-base font-semibold
                   hover:bg-accent-teal/90 active:scale-95 transition-all touch-target
                   disabled:opacity-50 disabled:cursor-not-allowed shadow-lg text-left"
          >
            <span class="block font-bold text-lg">ChronoLogic</span>
            <span class="block text-sm opacity-80">Estimate gaps &amp; rank people in time</span>
          </button>

          <button
            @click="startGame('coexist', '/coexist')"
            :disabled="peopleStore.isLoading"
            class="w-full bg-parchment-200 text-ink-700 px-6 py-4 rounded-2xl text-base font-semibold
                   hover:bg-parchment-300 active:scale-95 transition-all touch-target
                   disabled:opacity-50 disabled:cursor-not-allowed shadow-lg text-left"
          >
            <span class="block font-bold text-lg">CoExist</span>
            <span class="block text-sm opacity-60">Did their lives overlap? Find out.</span>
          </button>

          <button
            @click="startGame('historia', '/historia')"
            :disabled="peopleStore.isLoading"
            class="w-full bg-parchment-200 text-ink-700 px-6 py-4 rounded-2xl text-base font-semibold
                   hover:bg-parchment-300 active:scale-95 transition-all touch-target
                   disabled:opacity-50 disabled:cursor-not-allowed shadow-lg text-left"
          >
            <span class="block font-bold text-lg">Historia</span>
            <span class="block text-sm opacity-60">People &amp; the events that shaped their era</span>
          </button>
        </div>
      </template>

      <p v-if="peopleStore.error" class="text-red-600 mt-4 text-sm">
        {{ peopleStore.error }}
      </p>

      <p class="text-ink-300 text-xs mt-6">
        {{ peopleStore.peopleCount }} historical figures across {{ peopleStore.allCategories.length }} categories
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { usePeopleStore } from '@/stores/people'
import { useGameStore } from '@/stores/game'

const router = useRouter()
const peopleStore = usePeopleStore()
const gameStore = useGameStore()

const showCustomize = ref(false)

// ---------------------------------------------------------------------------
// Game-mode config (driven by VITE_GAME_MODE env var, set per Vercel project)
// ---------------------------------------------------------------------------
const GAME_CONFIGS = {
  chronologic: {
    name: 'ChronoLogic',
    tagline: 'How well do you know the timeline of history?',
    description: 'Two historical figures appear. Estimate how far apart they lived and rank them in time. Build your intuition for how history fits together.',
    route: '/play',
    showDaily: true,
  },
  coexist: {
    name: 'CoExist',
    tagline: 'Did their lives intersect?',
    description: 'Four historical figures appear. Discover who lived at the same time — and who never crossed paths.',
    route: '/coexist',
    showDaily: false,
  },
  historia: {
    name: 'Historia',
    tagline: 'People and the events that shaped their era.',
    description: 'Connect historical figures to the events that defined their world. Who was alive when history changed?',
    route: '/historia',
    showDaily: false,
  },
}

const MULTI_GAME_CONFIG = {
  name: 'ChronoLogic',
  tagline: 'How well do you know the timeline of history?',
  description: 'Three games. One shared cast of historical figures. Build your intuition for how history fits together.',
  showDaily: true,
}

const dailyDate = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

// The env var is baked in at build time per Vercel project
const gameMode = import.meta.env.VITE_GAME_MODE || ''
const activeConfig = gameMode ? GAME_CONFIGS[gameMode] ?? MULTI_GAME_CONFIG : MULTI_GAME_CONFIG

const difficultyLevels = [
  { value: 'all', label: 'All' },
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'expert', label: 'Expert' },
]

// ---------------------------------------------------------------------------
// Category groups: each subcategory chip maps to a set of raw category strings
// ---------------------------------------------------------------------------
const CATEGORY_GROUPS = [
  {
    name: 'Arts & Culture',
    subcategories: [
      {
        label: 'Musicians',
        cats: ['musician', 'composer', 'conductor', 'singer', 'songwriter', 'bandleader',
               'guitarist', 'pianist', 'saxophonist', 'trumpeter', 'violinist', 'lyricist',
               'jazz', 'jazz_musician', 'jazz_pioneer', 'blues', 'classical_music',
               'hip_hop', 'reggae', 'opera', 'Afrobeat', 'Afrobeats', 'rock_pioneer',
               'musical_theater', 'carnatic_music', 'sitarist', 'shehnai_player', 'Grammy_winner'],
      },
      {
        label: 'Visual Artists',
        cats: ['artist', 'painter', 'sculptor', 'photographer', 'engraver', 'animator',
               'cartoonist', 'Artists', 'abstract_expressionism', 'cubism', 'expressionism',
               'impressionism', 'modernism', 'post_impressionism', 'surrealism', 'pop_art',
               'contemporary_art', 'street_artist', 'futurist', 'neo_expressionism',
               'environmental_art'],
      },
      {
        label: 'Writers',
        cats: ['writer', 'novelist', 'poet', 'author', 'essayist', 'biographer', 'diarist',
               'memoirist', 'short_story_writer', 'literary_critic', 'critic', 'comic_book_writer',
               'journalist', 'historian', 'translator', 'lexicographer', 'satirist', 'humorist',
               'screenwriter', 'Writers', 'science_fiction', 'fantasy', 'gothic_fiction',
               'magical_realism', 'adventure_fiction', 'epic_poetry', 'beat_generation',
               'food_writer', 'war_correspondent'],
      },
      {
        label: 'Film & Theater',
        cats: ['actor', 'actress', 'film_actor', 'film_director', 'film_producer', 'filmmaker',
               'theater_director', 'director', 'comedian', 'Academy_Award_winner',
               'British_cinema', 'film'],
      },
      {
        label: 'Architects',
        cats: ['architect', 'patron_of_architecture'],
      },
    ],
  },
  {
    name: 'Science & Technology',
    subcategories: [
      {
        label: 'Scientists',
        cats: ['scientist', 'physicist', 'theoretical_physicist', 'chemist', 'astronomer',
               'astrophysicist', 'cosmologist', 'geographer', 'anthropologist', 'archaeologist',
               'entomologist', 'ecologist', 'natural_historian', 'Scientists', 'Nobel_Prize',
               'Nobel_laureate', 'father_of_modern_chemistry', 'periodic_table', 'atomic_theory',
               'quantum_mechanics', 'quantum_physics', 'nuclear_physics', 'thermodynamics',
               'electricity', 'electromagnetism', 'optics', 'evolution', 'taxonomy',
               'nuclear_chemistry', 'fission', 'science_communicator'],
      },
      {
        label: 'Doctors & Medicine',
        cats: ['physician', 'surgeon', 'anatomist', 'physiologist', 'geneticist', 'genetics',
               'microbiologist', 'biochemist', 'biophysicist', 'molecular_biologist', 'virologist',
               'immunologist', 'botanist', 'zoologist', 'naturalist', 'pharmacologist',
               'neuroscientist', 'neurologist', 'stem_cell_researcher', 'microscopist',
               'medical_researcher', 'medical_scientist', 'biologist', 'psychiatrist',
               'psychoanalyst', 'psychologist', 'vaccination', 'polio_vaccine',
               'antiseptic_surgery', 'mRNA', 'CRISPR', 'DNA', 'medicine', 'nurse'],
      },
      {
        label: 'Mathematicians',
        cats: ['mathematician', 'logician', 'statistician', 'mathematics', 'number_theory',
               'Fields_Medalist', 'information_theory'],
      },
      {
        label: 'Inventors & Engineers',
        cats: ['inventor', 'engineer', 'electrical_engineer', 'computer_engineer',
               'nuclear_engineer', 'mechanical_engineer', 'civil_engineer', 'Inventors',
               'technology_pioneer', 'integrated_circuit', 'microchip', 'microprocessor',
               'transistor', 'cotton_gin', 'telegraph', 'radio', 'wireless_communication',
               'Kevlar', 'Manhattan_Project'],
      },
      {
        label: 'Computing & Tech',
        cats: ['computer_scientist', 'computer_pioneer', 'programmer', 'artificial_intelligence',
               'internet_pioneer', 'deep_learning', 'Java', 'Linux', 'Unix',
               'Apple', 'Google', 'Intel', 'technology_executive'],
      },
      {
        label: 'Explorers & Astronauts',
        cats: ['explorer', 'adventurer', 'navigator', 'cartographer', 'polar_explorer',
               'mountaineer', 'aviator', 'pilot', 'sea_captain', 'Explorers',
               'expedition_leader', 'traveler', 'astronaut', 'cosmonaut', 'NASA',
               'space_pioneer', 'space_program', 'space_traveler', 'test_pilot',
               'sailor', 'aviation'],
      },
    ],
  },
  {
    name: 'Leadership & Power',
    subcategories: [
      {
        label: 'Monarchs & Royalty',
        cats: ['king', 'queen', 'emperor', 'empress', 'monarch', 'ruler', 'sultan', 'tsar',
               'shah', 'prince', 'princess', 'royal', 'royalty', 'consort', 'heir_apparent',
               'crown_prince', 'Rulers', 'maharaja', 'daimyo', 'British_Royal_Family',
               'British_royalty', 'queen_mother', 'abdication', 'absolute_monarchy', 'absolutist'],
      },
      {
        label: 'Politicians',
        cats: ['president', 'prime_minister', 'chancellor', 'politician', 'statesman',
               'stateswoman', 'diplomat', 'founding_father', 'democracy_leader', 'first_lady',
               'judge', 'jurist', 'UN_secretary_general', 'Political Leaders', 'minister',
               'orator', 'French_president', 'South_African_politics', 'Tanzanian_politics'],
      },
      {
        label: 'Military Leaders',
        cats: ['general', 'military_leader', 'military_officer', 'field_marshal', 'soldier',
               'conqueror', 'conquistador', 'wartime_leader', 'Military Leaders',
               'military_scientist', 'naval_officer', 'naval_administrator', 'rebel_leader',
               'privateer'],
      },
      {
        label: 'Revolutionaries',
        cats: ['revolutionary', 'activist', 'reformer', 'abolitionist', 'suffragette',
               'feminist', 'civil_rights_leader', 'civil_rights_activist', 'civil_rights_figure',
               'independence_leader', 'nationalist', 'pan_Africanist', 'socialist', 'communism',
               'labor_leader', 'trade_unionist', 'dissident', 'anti_apartheid_activist',
               'anti_colonial_leader', 'social_reformer', 'womens_rights_activist',
               'ANC_leader', 'democratization', 'Arab_nationalist', 'peace_activist'],
      },
    ],
  },
  {
    name: 'Religion & Philosophy',
    subcategories: [
      {
        label: 'Philosophers',
        cats: ['philosopher', 'political_philosopher', 'political_thinker', 'political_theorist',
               'Stoicism', 'existentialism', 'analytical_psychology', 'Philosophers',
               'transcendentalist', 'intellectual', 'thinker', 'public_intellectual',
               'cultural_critic', 'semiotician', 'developmental_psychology', 'psychoanalysis'],
      },
      {
        label: 'Religious Leaders',
        cats: ['religious_leader', 'religious_figure', 'pope', 'saint', 'cleric', 'missionary',
               'theologian', 'mystic', 'spiritual_leader', 'spiritual_teacher', 'Religious Leaders',
               'Christianity', 'Catholicism', 'Jesuits', 'Reformation', 'Christianization',
               'spiritualist'],
      },
    ],
  },
  {
    name: 'Sports',
    subcategories: [
      {
        label: 'Athletes & Olympians',
        cats: ['athlete', 'Olympic_champion', 'sprinter', 'middle_distance_runner',
               'long_distance_runner', 'track_and_field_athlete', 'gymnast', 'gymnastics',
               'sportsperson', 'cyclist', 'golfer', 'swimmer'],
      },
      {
        label: 'Football',
        cats: ['footballer', 'football_player', 'Argentine_sport', 'Brazilian_sport',
               'French_sport', 'German_sport', 'Spanish_sport', 'Portuguese_sport',
               'Romanian_sport', 'Serbian_sport', 'Swedish_sport', 'Swiss_sport'],
      },
      {
        label: 'Motorsport',
        cats: ['Formula_One', 'racing_driver'],
      },
      {
        label: 'Cricket',
        cats: ['cricketer'],
      },
      {
        label: 'Tennis',
        cats: ['tennis_player', 'tennis'],
      },
      {
        label: 'Combat & Other',
        cats: ['boxer', 'martial_artist', 'baseball_player', 'basketball_player',
               'hockey_player', 'chess_player', 'coach'],
      },
    ],
  },
  {
    name: 'History & Civilizations',
    subcategories: [
      {
        label: 'Ancient World',
        cats: ['ancient_Greece', 'ancient_history', 'Roman_history', 'Carthage', 'Egypt',
               'Kush', 'Persian_Empire', 'Achaemenid_Empire', 'Chola_Empire', 'Gupta_Empire',
               'Han_dynasty', 'Songhai_Empire', 'Greece'],
      },
      {
        label: 'Medieval & Renaissance',
        cats: ['Renaissance', 'renaissance', 'Viking', 'Norman', 'crusader', 'Plantagenet',
               'Lancaster', 'York', 'Tang_dynasty', 'Bourbon'],
      },
      {
        label: 'Empires & Dynasties',
        cats: ['Tudor', 'Stuart', 'Habsburg', 'Romanov', 'Hanover', 'Mughal_Empire',
               'Maratha_Empire', 'Ottoman_Empire', 'Safavid_Empire', 'British_Empire',
               'French_Empire', 'Spanish_Empire', 'Russian_Empire', 'Napoleonic_Empire',
               'Qing_dynasty', 'Sikh_Empire', 'Mysore', 'Chola_Empire'],
      },
      {
        label: 'World Wars',
        cats: ['World_War_I', 'World_War_II', 'Nazi_Germany', 'Holocaust', 'Manhattan_Project'],
      },
      {
        label: 'Enlightenment Era',
        cats: ['Enlightenment', 'French_Revolution', 'English_Civil_War', 'Restoration',
               'Italian_unification', 'Reformation'],
      },
    ],
  },
  {
    name: 'By Region',
    subcategories: [
      {
        label: 'British',
        cats: ['British_Empire', 'British_Royal_Family', 'British_royalty', 'British_cinema',
               'English_Civil_War'],
      },
      {
        label: 'French',
        cats: ['French_history', 'French_literature', 'French_politics', 'French_Revolution',
               'French_sport', 'French_Empire', 'French_president'],
      },
      {
        label: 'German',
        cats: ['German_history', 'German_literature', 'German_sport', 'Austrian_history',
               'Czech_history'],
      },
      {
        label: 'Russian',
        cats: ['Russian_history', 'Russian_literature', 'Russian_Empire', 'Soviet_history',
               'Romanov'],
      },
      {
        label: 'Indian',
        cats: ['Indian_history', 'Mughal_Empire', 'Maratha_Empire', 'Gupta_Empire',
               'Chola_Empire', 'Sikh_Empire', 'Mysore'],
      },
      {
        label: 'East Asian',
        cats: ['China', 'Han_dynasty', 'Tang_dynasty', 'Qing_dynasty', 'Japan', 'Korea',
               'Cambodia', 'Thailand'],
      },
      {
        label: 'African',
        cats: ['Ethiopian_history', 'Ghanaian_history', 'Kenyan_history', 'Rwandan_history',
               'West_African_history', 'Libyan_history', 'ANC_leader', 'South_African_politics',
               'Tanzanian_politics', 'Senegal', 'Morocco', 'Kush', 'Songhai_Empire',
               'Cameroon', 'Madagascar'],
      },
      {
        label: 'Middle Eastern',
        cats: ['Ottoman_Empire', 'Safavid_Empire', 'Persian_Empire', 'Arab_nationalist',
               'Jordan', 'Saudi_Arabia'],
      },
      {
        label: 'Spanish & Italian',
        cats: ['Spain', 'Spanish_Empire', 'Spanish_literature', 'Spanish_sport',
               'Italian_history', 'Italian_unification'],
      },
      {
        label: 'Americas',
        cats: ['founding_father', 'Argentine_sport', 'Brazilian_sport'],
      },
    ],
  },
]

// ---------------------------------------------------------------------------
// Chip state helpers
// ---------------------------------------------------------------------------

function isSubcategoryActive(sub) {
  if (gameStore.selectedCategories.length === 0) return false
  return sub.cats.some(c => gameStore.selectedCategories.includes(c))
}

function toggleSubcategory(sub) {
  const current = new Set(gameStore.selectedCategories)
  const allActive = sub.cats.every(c => current.has(c))

  if (allActive) {
    sub.cats.forEach(c => current.delete(c))
  } else {
    sub.cats.forEach(c => current.add(c))
  }

  gameStore.setCategories([...current])
}

const activeChipCount = computed(() => {
  let count = 0
  for (const group of CATEGORY_GROUPS) {
    for (const sub of group.subcategories) {
      if (isSubcategoryActive(sub)) count++
    }
  }
  return count
})

// ---------------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------------

async function startGame(game, route) {
  gameStore.setActiveGame(game)
  gameStore.resetSession()
  await gameStore.startNewRound()
  router.push(route)
}

function startDaily() {
  router.push('/daily')
}
</script>

<style scoped>
.daily-cta { display: flex; justify-content: space-between; align-items: center; width: 100%; padding: 16px 20px; background: #FF9800; color: #fff; border: 0; border-radius: 10px; cursor: pointer; font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial; text-align: left; transition: background 0.15s; }
.daily-cta:hover { background: #F57C00; }
.daily-cta-label { font-size: 1.15rem; font-weight: 700; }
.daily-cta-date { font-size: 0.9rem; opacity: 0.9; }
</style>
